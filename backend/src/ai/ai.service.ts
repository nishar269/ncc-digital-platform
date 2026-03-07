import {
    Injectable,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma';
import {
    AskQuestionDto,
    ChatMessage,
    Conversation,
    AskQuestionResponse,
} from './dto';
import { searchKnowledge, NCC_KNOWLEDGE_BASE } from './knowledge-base';

// Simple UUID generator
function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

// In-memory conversation storage (in production, use database)
const conversations: Map<string, Conversation> = new Map();

// Rate limiting tracker
const userRateLimits: Map<string, { count: number; resetTime: Date }> = new Map();
const RATE_LIMIT = 50; // Questions per hour per user
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in ms

// NCC Context for AI
const NCC_SYSTEM_PROMPT = `You are an expert NCC (National Cadet Corps) AI Assistant for India. You help cadets, ANOs (Associate NCC Officers), and other NCC members with questions about NCC.

Key NCC Facts:
- NCC Motto: "Unity and Discipline" (Ekta aur Anushasan)
- NCC Song: "Hum Sab Bharatiya Hain"
- NCC Day: November 22 (4th Sunday of November)
- Founded: 16 April 1948
- Headquarters: New Delhi
- Three Wings: Army, Navy (including Marines), Air Force

Provide accurate, helpful answers about NCC topics including:
- Ranks: CDT, LCPL, CPL, SGT, JUO (Junior Under Officer), SUO (Senior Under Officer), CUO
- Camps: CATC, ATC, NIC, RDC, TSC, VSC, NSC
- Certificates: A, B, C certificates and their exams
- Drill commands, uniforms, weapons training
- History, rules, and regulations

Be concise but comprehensive. Use bullet points where helpful.`;

@Injectable()
export class AIService {
    private readonly logger = new Logger(AIService.name);
    private apiKey: string | null = null;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        const key = this.configService.get<string>('GEMINI_API_KEY');
        if (key && key !== 'your-gemini-api-key-here') {
            this.apiKey = key;
            this.logger.log('Gemini API key configured');
        } else {
            this.logger.warn('GEMINI_API_KEY not set. AI will use local knowledge base only.');
        }
    }

    /**
     * Check rate limit for user
     */
    private checkRateLimit(userId: string): boolean {
        const now = new Date();
        const userLimit = userRateLimits.get(userId);

        if (!userLimit || userLimit.resetTime < now) {
            userRateLimits.set(userId, {
                count: 1,
                resetTime: new Date(now.getTime() + RATE_LIMIT_WINDOW),
            });
            return true;
        }

        if (userLimit.count >= RATE_LIMIT) {
            return false;
        }

        userLimit.count++;
        return true;
    }

    /**
     * Ask a question to the NCC AI Bot
     */
    async askQuestion(
        userId: string,
        dto: AskQuestionDto
    ): Promise<AskQuestionResponse> {
        // Check rate limit
        if (!this.checkRateLimit(userId)) {
            throw new BadRequestException(
                'Rate limit exceeded. You can ask up to 50 questions per hour. Please try again later.'
            );
        }

        // Get or create conversation
        let conversation: Conversation;
        if (dto.conversationId && conversations.has(dto.conversationId)) {
            conversation = conversations.get(dto.conversationId)!;
        } else {
            conversation = {
                id: generateUUID(),
                userId,
                messages: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            conversations.set(conversation.id, conversation);
        }

        // Add user message
        const userMessage: ChatMessage = {
            id: generateUUID(),
            role: 'user',
            content: dto.question,
            timestamp: new Date(),
        };
        conversation.messages.push(userMessage);

        // Try to get answer from Gemini AI first, fallback to knowledge base
        let answer: string;
        let sources: string[] = [];
        let confidence: number;
        let suggestedQuestions: string[] = [];

        if (this.apiKey) {
            try {
                const result = await this.callGeminiAPI(dto.question, conversation.messages);
                answer = result;
                confidence = 0.95;
                suggestedQuestions = this.generateFollowUpQuestions(dto.question);
                sources = ['NCC AI Assistant (Powered by Gemini)'];
                this.logger.log('Gemini response generated successfully');
            } catch (error: any) {
                this.logger.error('Gemini API error, using knowledge base:', error.message);
                // Fallback to knowledge base
                const kbResult = await this.getKnowledgeBaseResponse(dto.question);
                answer = kbResult.answer;
                sources = kbResult.sources;
                confidence = kbResult.confidence;
                suggestedQuestions = kbResult.suggestedQuestions;
            }
        } else {
            // Use local knowledge base
            const kbResult = await this.getKnowledgeBaseResponse(dto.question);
            answer = kbResult.answer;
            sources = kbResult.sources;
            confidence = kbResult.confidence;
            suggestedQuestions = kbResult.suggestedQuestions;
        }

        // Add assistant message
        const assistantMessage: ChatMessage = {
            id: generateUUID(),
            role: 'assistant',
            content: answer,
            timestamp: new Date(),
            sources,
        };
        conversation.messages.push(assistantMessage);
        conversation.updatedAt = new Date();

        this.logger.log(`[AI Bot] User: ${userId}, Q: ${dto.question.substring(0, 50)}...`);

        return {
            conversationId: conversation.id,
            messageId: assistantMessage.id,
            answer,
            sources,
            confidence,
            suggestedQuestions,
        };
    }

    /**
     * Call Gemini API directly via fetch with model fallback
     */
    private async callGeminiAPI(question: string, history: ChatMessage[]): Promise<string> {
        // List of models to try in order of preference (updated for 2026)
        const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
        let lastError: any;

        const prompt = `${NCC_SYSTEM_PROMPT}

Previous conversation:
${history.slice(-6).map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n')}

User Question: ${question}

Please provide a helpful, accurate, and complete answer about the NCC topic. Include relevant details, facts, and explanations. Format with bullet points where appropriate.`;

        const requestBody = {
            contents: [{
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            }
        };

        // Try each model until one succeeds
        for (const model of models) {
            try {
                this.logger.log(`Attempting to call Gemini model: ${model}`);
                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

                const response = await fetch(`${endpoint}?key=${this.apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    this.logger.warn(`Model ${model} failed: ${response.status} - ${errorText}`);

                    // If 400/403/404, try next model
                    // If 429 (rate limit), we might want to fail or wait, but here we'll try next just in case
                    if (response.status >= 400 && response.status < 500) {
                        lastError = new Error(`Model ${model} error: ${response.status}`);
                        continue;
                    }

                    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
                }

                const data = await response.json();

                if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                    this.logger.log(`Successfully generated response using ${model}`);
                    return data.candidates[0].content.parts[0].text;
                }
            } catch (error: any) {
                lastError = error;
                // Move to next model
            }
        }

        throw lastError || new Error('All Gemini models failed to respond');
    }

    /**
     * Get response from local knowledge base
     */
    private async getKnowledgeBaseResponse(question: string): Promise<{
        answer: string;
        sources: string[];
        confidence: number;
        suggestedQuestions: string[];
    }> {
        const query = question.toLowerCase();
        
        // Manual search in knowledge base entries
        const relevantEntries = await this.prisma.knowledgeEntry.findMany({
            where: {
                OR: [
                    { topic: { contains: query, mode: 'insensitive' } },
                    { content: { contains: query, mode: 'insensitive' } },
                    { keywords: { has: query } }
                ]
            },
            take: 3
        });

        if (relevantEntries.length > 0) {
            const primaryEntry = relevantEntries[0];
            let answer = primaryEntry.content;

            if (relevantEntries.length > 1) {
                answer += '\n\n---\n\n**Related Information:**\n';
                relevantEntries.slice(1, 3).forEach(entry => {
                    const snippet = entry.content.split('\n')[0];
                    answer += `\n• **${entry.topic}**: ${snippet.substring(0, 150)}...`;
                });
            }

            return {
                answer,
                sources: relevantEntries.map(e => e.topic),
                confidence: Math.min(0.9, 0.5 + relevantEntries.length * 0.15),
                suggestedQuestions: this.generateSuggestedQuestions(primaryEntry.category),
            };
        }

        return {
            answer: this.getDefaultResponse(question),
            sources: [],
            confidence: 0.3,
            suggestedQuestions: this.getDefaultSuggestions(),
        };
    }

    /**
     * Generate follow-up questions based on the topic
     */
    private generateFollowUpQuestions(question: string): string[] {
        const lowerQ = question.toLowerCase();

        if (lowerQ.includes('camp')) {
            return ['What should I pack for NCC camp?', 'How to get selected for RDC?', 'What is the duration of CATC?'];
        }
        if (lowerQ.includes('certificate') || lowerQ.includes('exam')) {
            return ['What is the C certificate syllabus?', 'What are the benefits of NCC certificate?', 'How to prepare for B certificate exam?'];
        }
        if (lowerQ.includes('rank') || lowerQ.includes('promotion') || lowerQ.includes('juo') || lowerQ.includes('suo')) {
            return ['What are the cadet ranks in NCC?', 'How do I become SUO?', 'What are JUO responsibilities?'];
        }
        if (lowerQ.includes('drill') || lowerQ.includes('parade')) {
            return ['What are the basic drill commands?', 'How to do rifle drill?', 'What is the slow march command?'];
        }
        if (lowerQ.includes('uniform')) {
            return ['What is the uniform for Army wing?', 'How to maintain NCC uniform?', 'What badges can I wear?'];
        }
        if (lowerQ.includes('weapon') || lowerQ.includes('rifle') || lowerQ.includes('lmg')) {
            return ['What weapons are used in NCC?', 'What is the full form of SLR?', 'How to handle weapons safely?'];
        }

        return ['What is NCC motto?', 'Tell me about NCC camps', 'What are NCC certificates?', 'Explain NCC ranks'];
    }

    /**
     * Get default response when no matching knowledge found
     */
    private getDefaultResponse(question: string): string {
        return `I understand you're asking about "${question.substring(0, 50)}..."

While I don't have specific information about this in my knowledge base, I can help you with:

• **NCC Organization** - Structure, wings, directorates
• **Ranks** - JUO, SUO, CUO, Sergeant, Corporal, etc.
• **Camps & Training** - CATC, ATC, RDC, TSC, NIC
• **Certificates** - A, B, C certificates and exams
• **Drill & Commands** - Parade, formations, salute
• **Weapons** - LMG, SLR, .22 Rifle training
• **Uniforms** - Dress code for all wings

Please try rephrasing your question or ask about one of these topics. You can also consult your ANO or the official NCC handbook.

Jai Hind! 🫡`;
    }

    /**
     * Generate suggested follow-up questions
     */
    private generateSuggestedQuestions(category: string): string[] {
        const suggestions: Record<string, string[]> = {
            'General NCC Information': ['What is the NCC motto?', 'What are the three wings of NCC?', 'When was NCC established?'],
            'Ranks & Structure': ['What are the cadet ranks in NCC?', 'How do promotions work?', 'What is JUO?'],
            'Camps & Training': ['What is Republic Day Camp?', 'What types of camps are available?', 'How to get selected for RDC?'],
            'Certificates & Exams': ['What is the difference between B and C certificate?', 'What is the exam syllabus?', 'What are the benefits of C certificate?'],
            'Drill & Commands': ['What are the basic drill commands?', 'How to do parade march?', 'What is the command for salute?'],
            'Uniform & Dress Code': ['What is the uniform for Army wing?', 'What are the uniform rules?', 'How to maintain the uniform?'],
            'Awards & Achievements': ['What awards are given in NCC?', 'What is Raksha Mantri Medal?', 'How to get Best Cadet award?'],
            'History & Heritage': ['When was NCC formed?', 'What is NCC Day?', 'Who was the founder of NCC?'],
            'Rules & Regulations': ['What is the minimum attendance?', 'What is the code of conduct?', 'What actions are prohibited?'],
            'Weapons & Training': ['What is LMG?', 'How to handle weapons safely?', 'What is firing position?'],
        };

        return suggestions[category] || this.getDefaultSuggestions();
    }

    private getDefaultSuggestions(): string[] {
        return ['What is NCC?', 'What are NCC camps?', 'How to get C certificate?', 'What is JUO?'];
    }

    /**
     * Get conversation history
     */
    async getConversation(userId: string, conversationId: string): Promise<Conversation | null> {
        const conversation = conversations.get(conversationId);
        if (!conversation || conversation.userId !== userId) {
            return null;
        }
        return conversation;
    }

    /**
     * Get all conversations for a user
     */
    async getUserConversations(userId: string): Promise<Conversation[]> {
        const userConversations: Conversation[] = [];
        conversations.forEach(conv => {
            if (conv.userId === userId) {
                userConversations.push(conv);
            }
        });
        return userConversations.sort((a, b) =>
            b.updatedAt.getTime() - a.updatedAt.getTime()
        );
    }

    /**
     * Delete conversation
     */
    async deleteConversation(userId: string, conversationId: string): Promise<boolean> {
        const conversation = conversations.get(conversationId);
        if (!conversation || conversation.userId !== userId) {
            return false;
        }
        conversations.delete(conversationId);
        return true;
    }

    /**
     * Get knowledge categories
     */
    async getKnowledgeCategories(): Promise<string[]> {
        const categories = await this.prisma.knowledgeEntry.findMany({
            select: { category: true },
            distinct: ['category'],
        });
        return categories.map(c => c.category);
    }

    /**
     * Get topics by category
     */
    async getTopicsByCategory(category: string): Promise<{ id: string; topic: string }[]> {
        return this.prisma.knowledgeEntry.findMany({
            where: { category },
            select: { id: true, topic: true },
        });
    }

    /**
     * Get specific topic content
     */
    async getTopicContent(topicId: string): Promise<any | null> {
        return this.prisma.knowledgeEntry.findUnique({
            where: { id: topicId }
        });
    }
}
