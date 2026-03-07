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
import { ClerkAuthGuard } from '../auth/guards/clerk-auth.guard';
import { AskQuestionDto, AskQuestionResponse } from './dto';

@Controller('ai')
@UseGuards(ClerkAuthGuard)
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
    async getKnowledgeCategories() {
        return {
            categories: await this.aiService.getKnowledgeCategories(),
        };
    }

    /**
     * Get topics by category
     */
    @Get('knowledge/topics')
    async getTopicsByCategory(@Query('category') category: string) {
        if (!category) {
            return { topics: [] };
        }
        return {
            category,
            topics: await this.aiService.getTopicsByCategory(category),
        };
    }

    /**
     * Get specific topic content
     */
    @Get('knowledge/topic/:topicId')
    async getTopicContent(@Param('topicId') topicId: string) {
        const topic = await this.aiService.getTopicContent(topicId);
        if (!topic) {
            throw new NotFoundException('Topic not found');
        }
        return topic;
    }

    /**
     * Get suggested questions for quick access
     */
    @Get('suggestions')
    async getSuggestions() {
        const categories = await this.aiService.getKnowledgeCategories();
        
        // For each category, we can get some topics or just use static questions for specific categories if they match
        const suggestions = await Promise.all(categories.map(async (cat) => {
            const topics = await this.aiService.getTopicsByCategory(cat);
            return {
                category: cat,
                questions: topics.slice(0, 3).map(t => t.topic)
            };
        }));

        return { suggestions };
    }
}
