import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export interface LLMDecision {
  decision: 'BUY' | 'SKIP';
  confidence: number;
  reasoning: string;
}

export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'custom';
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

export class LLMClient {
  private config: LLMConfig;
  private openaiClient: OpenAI | null = null;
  private anthropicClient: Anthropic | null = null;

  constructor(config: LLMConfig) {
    this.config = config;
    
    if (config.provider === 'openai' || config.provider === 'custom') {
      this.openaiClient = new OpenAI({
        apiKey: config.apiKey,
        baseURL: config.baseUrl,
      });
    } else if (config.provider === 'anthropic') {
      this.anthropicClient = new Anthropic({
        apiKey: config.apiKey,
        baseURL: config.baseUrl || undefined,
      });
    }
  }

  async analyze(prompt: string): Promise<LLMDecision> {
    const response = await this.callLLM(prompt);
    return this.parseResponse(response);
  }

  private async callLLM(prompt: string): Promise<string> {
    if (this.openaiClient) {
      return await this.callOpenAI(prompt);
    } else if (this.anthropicClient) {
      return await this.callAnthropic(prompt);
    }
    throw new Error('No LLM client configured');
  }

  private async callOpenAI(prompt: string): Promise<string> {
    const response = await this.openaiClient!.chat.completions.create({
      model: this.config.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: this.config.maxTokens,
      temperature: this.config.temperature,
    });
    return response.choices[0]?.message?.content || '';
  }

  private async callAnthropic(prompt: string): Promise<string> {
    const response = await this.anthropicClient!.messages.create({
      model: this.config.model,
      max_tokens: this.config.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    });
    const content = response.content[0];
    if (!content || content.type !== 'text') {
      return '';
    }
    return content.text;
  }

  private parseResponse(response: string): LLMDecision {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          decision: parsed.decision || 'SKIP',
          confidence: Math.min(100, Math.max(0, parsed.confidence || 0)),
          reasoning: parsed.reasoning || 'No reasoning provided',
        };
      }
    } catch {
    }

    const upperResponse = response.toUpperCase();
    const decision = upperResponse.includes('BUY') ? 'BUY' : 'SKIP';
    const confidenceMatch = response.match(/confidence[:\s]*(\d+)/i);
    const confidence = confidenceMatch?.[1] ? parseInt(confidenceMatch[1]) : 50;

    return {
      decision,
      confidence: Math.min(100, Math.max(0, confidence)),
      reasoning: response.slice(0, 500),
    };
  }
}
