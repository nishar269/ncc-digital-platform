import { apiClient } from './api.service';
import {
    AskQuestionRequest,
    AskQuestionResponse,
    Conversation,
    KnowledgeCategory,
    KnowledgeTopicsResponse,
    SuggestionsResponse,
} from '../types';

class AIService {
    private basePath = '/ai';

    /**
     * Ask a question to the NCC AI Bot
     */
    async askQuestion(request: AskQuestionRequest): Promise<AskQuestionResponse> {
        return apiClient.post<AskQuestionResponse>(`${this.basePath}/ask`, request);
    }

    /**
     * Get conversation history
     */
    async getConversation(conversationId: string): Promise<Conversation> {
        return apiClient.get<Conversation>(`${this.basePath}/conversations/${conversationId}`);
    }

    /**
     * Get all conversations for current user
     */
    async getUserConversations(): Promise<Conversation[]> {
        return apiClient.get<Conversation[]>(`${this.basePath}/conversations`);
    }

    /**
     * Delete a conversation
     */
    async deleteConversation(conversationId: string): Promise<{ success: boolean }> {
        return apiClient.delete<{ success: boolean }>(`${this.basePath}/conversations/${conversationId}`);
    }

    /**
     * Get knowledge base categories
     */
    async getKnowledgeCategories(): Promise<KnowledgeCategory> {
        return apiClient.get<KnowledgeCategory>(`${this.basePath}/knowledge/categories`);
    }

    /**
     * Get topics by category
     */
    async getTopicsByCategory(category: string): Promise<KnowledgeTopicsResponse> {
        return apiClient.get<KnowledgeTopicsResponse>(`${this.basePath}/knowledge/topics?category=${encodeURIComponent(category)}`);
    }

    /**
     * Get suggested questions
     */
    async getSuggestions(): Promise<SuggestionsResponse> {
        return apiClient.get<SuggestionsResponse>(`${this.basePath}/suggestions`);
    }
}

export const aiService = new AIService();
export default aiService;
