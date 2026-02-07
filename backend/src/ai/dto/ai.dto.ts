import { IsString, IsOptional, IsArray, MaxLength, IsUUID } from 'class-validator';

export class AskQuestionDto {
    @IsString()
    @MaxLength(1000)
    question: string;

    @IsOptional()
    @IsUUID()
    conversationId?: string;
}

export class RateResponseDto {
    @IsUUID()
    responseId: string;

    @IsOptional()
    rating?: number; // 1-5 stars

    @IsOptional()
    @IsString()
    feedback?: string;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    sources?: string[];
}

export interface Conversation {
    id: string;
    userId: string;
    messages: ChatMessage[];
    createdAt: Date;
    updatedAt: Date;
}

export interface AskQuestionResponse {
    conversationId: string;
    messageId: string;
    answer: string;
    sources: string[];
    confidence: number;
    suggestedQuestions?: string[];
}

// NCC Knowledge Base Categories
export const NCC_KNOWLEDGE_CATEGORIES = [
    'General NCC Information',
    'Ranks & Structure',
    'Camps & Training',
    'Certificates & Exams',
    'Drill & Commands',
    'Uniform & Dress Code',
    'Activities & Events',
    'Awards & Achievements',
    'History & Heritage',
    'Rules & Regulations',
] as const;

export type NCCKnowledgeCategory = typeof NCC_KNOWLEDGE_CATEGORIES[number];
