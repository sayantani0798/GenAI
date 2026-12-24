export type AIChatMode = 'general' | 'business';


export interface AIChatRequest {

  question: string;

}


export interface AIChatResponse {

  question: string;
  answer: string;
  model: string;

}


export interface ChatMessage {

  id: number;

  role: 'user' | 'assistant';

  content: string;

  timestamp: Date;

}