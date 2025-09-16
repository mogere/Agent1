import { Injectable } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { AIMessageChunk } from '@langchain/core/messages';
import { PromptRequest } from '../proto/prompt.pb';

@Injectable()
export class PromptService {
  private llm: ChatOpenAI;

  constructor() {
    this.llm = new ChatOpenAI({
      model: 'gpt-4o-mini', // Or your preferred model
      temperature: 0.7,
      streaming: true, // Enable streaming
    });
  }

  async processPrompt(
    data: PromptRequest,
  ): Promise<AsyncIterable<AIMessageChunk>> {
    // Use LangChain to add context (e.g., via prompt template)
    const promptTemplate = ChatPromptTemplate.fromMessages([
      [
        'system',
        'You are a helpful assistant. Use this context: {context_hint}',
      ],
      ['human', '{user_query}'],
    ]);

    const chain = promptTemplate.pipe(this.llm);

    // Invoke with streaming
    const stream = await chain.stream({
      context_hint: data.context_hint || 'No additional context provided.',
      user_query: data.user_query,
    });

    return stream;
  }
}
