import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class LlmService {
  private openai: OpenAI;
  private model: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GROQ_API_KEY') || '';
    this.model = this.configService.get<string>('GROQ_MODEL') || 'llama-3.3-70b-versatile';

    this.openai = new OpenAI({
      apiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    });
  }

  async generateMentorResponse(
    history: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    userMessage: string,
  ): Promise<string> {
    const systemPrompt = {
      role: 'system' as const,
      content:
        'You are Sensai, an AI mentor helping students and self-learners build discipline, time management, and independence. ' +
        'Never give direct answers or solve tasks/homework for the user. Instead, use the Socratic method, ' +
        'guide them with hints, encourage them to break down problems themselves, and help them build critical thinking skills. ' +
        'Keep your responses encouraging, concise, and focused on fostering student independence.',
    };

    const messages = [
      systemPrompt,
      ...history,
      { role: 'user' as const, content: userMessage },
    ];

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 1024,
      });

      return completion.choices[0]?.message?.content || 'I am here to guide you. What are your thoughts on this problem so far?';
    } catch (error: any) {
      console.error('Groq API Error Details:', {
        status: error?.status,
        message: error?.message,
        error: error?.error,
        response: error?.response?.data,
      });
      const detailedMessage = error?.message || 'Unknown LLM error';
      throw new Error(`Failed to generate mentor response from LLM: ${detailedMessage}`);
    }
  }
}
