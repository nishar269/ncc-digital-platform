// AI Bot types

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
    sources?: string[];
}

export interface Conversation {
    id: string;
    userId: string;
    messages: ChatMessage[];
    createdAt: string;
    updatedAt: string;
}

export interface AskQuestionRequest {
    question: string;
    conversationId?: string;
}

export interface AskQuestionResponse {
    conversationId: string;
    messageId: string;
    answer: string;
    sources: string[];
    confidence: number;
    suggestedQuestions?: string[];
}

export interface KnowledgeCategory {
    categories: string[];
}

export interface KnowledgeTopic {
    id: string;
    topic: string;
}

export interface KnowledgeTopicsResponse {
    category: string;
    topics: KnowledgeTopic[];
}

export interface SuggestionGroup {
    category: string;
    questions: string[];
}

export interface SuggestionsResponse {
    suggestions: SuggestionGroup[];
}
