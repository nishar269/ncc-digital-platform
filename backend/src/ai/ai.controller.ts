import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
    NotFoundException,
} from '@nestjs/common';
import { AIService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AskQuestionDto } from './dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AIController {
    constructor(private readonly aiService: AIService) { }

    /**
     * Ask a question to the NCC AI Bot
     */
    @Post('ask')
    async askQuestion(
        @Request() req,
        @Body() dto: AskQuestionDto
    ) {
        return this.aiService.askQuestion(req.user.id, dto);
    }

    /**
     * Get conversation history
     */
    @Get('conversations/:conversationId')
    async getConversation(
        @Request() req,
        @Param('conversationId') conversationId: string
    ) {
        const conversation = await this.aiService.getConversation(req.user.id, conversationId);
        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }
        return conversation;
    }

    /**
     * Get all conversations for current user
     */
    @Get('conversations')
    async getUserConversations(@Request() req) {
        return this.aiService.getUserConversations(req.user.id);
    }

    /**
     * Delete a conversation
     */
    @Delete('conversations/:conversationId')
    async deleteConversation(
        @Request() req,
        @Param('conversationId') conversationId: string
    ) {
        const deleted = await this.aiService.deleteConversation(req.user.id, conversationId);
        if (!deleted) {
            throw new NotFoundException('Conversation not found');
        }
        return { success: true, message: 'Conversation deleted' };
    }

    /**
     * Get knowledge base categories
     */
    @Get('knowledge/categories')
    getKnowledgeCategories() {
        return {
            categories: this.aiService.getKnowledgeCategories(),
        };
    }

    /**
     * Get topics by category
     */
    @Get('knowledge/topics')
    getTopicsByCategory(@Query('category') category: string) {
        if (!category) {
            return { topics: [] };
        }
        return {
            category,
            topics: this.aiService.getTopicsByCategory(category),
        };
    }

    /**
     * Get specific topic content
     */
    @Get('knowledge/topic/:topicId')
    getTopicContent(@Param('topicId') topicId: string) {
        const topic = this.aiService.getTopicContent(topicId);
        if (!topic) {
            throw new NotFoundException('Topic not found');
        }
        return topic;
    }

    /**
     * Get suggested questions for quick access
     */
    @Get('suggestions')
    getSuggestions() {
        return {
            suggestions: [
                {
                    category: 'Getting Started', questions: [
                        'What is NCC?',
                        'What is the NCC motto?',
                        'When was NCC established?',
                    ]
                },
                {
                    category: 'Camps & Training', questions: [
                        'What types of camps are available in NCC?',
                        'What is the Republic Day Camp?',
                        'How to get selected for national camps?',
                    ]
                },
                {
                    category: 'Certificates', questions: [
                        'What is the difference between B and C certificate?',
                        'What are the benefits of C certificate?',
                        'What is the exam syllabus?',
                    ]
                },
                {
                    category: 'Drill & Uniform', questions: [
                        'What are the basic drill commands?',
                        'What is the NCC uniform?',
                        'What are parade movements?',
                    ]
                },
            ],
        };
    }
}
