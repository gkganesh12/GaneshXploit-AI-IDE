import OpenAI from 'openai';
import { logger } from '@/utils/logger';
import type { 
  AICompletionRequest, 
  AICompletionResponse, 
  SupportedLanguage 
} from '@ganeshxploit/shared';

export class AIService {
  private openai: OpenAI | null = null;
  private ollamaBaseUrl: string;

  constructor() {
    // Initialize OpenAI if API key is provided
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    this.ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  }

  async getCompletion(request: AICompletionRequest): Promise<AICompletionResponse> {
    try {
      // Try OpenAI first, fallback to Ollama
      if (this.openai) {
        return await this.getOpenAICompletion(request);
      } else {
        return await this.getOllamaCompletion(request);
      }
    } catch (error) {
      logger.error('AI completion failed:', error);
      throw new Error('Failed to generate completion');
    }
  }

  private async getOpenAICompletion(request: AICompletionRequest): Promise<AICompletionResponse> {
    if (!this.openai) throw new Error('OpenAI not initialized');

    const systemPrompt = this.getSystemPrompt(request.language, 'completion');
    const userPrompt = this.buildCompletionPrompt(request);

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: request.maxTokens || 150,
      temperature: request.temperature || 0.3,
      stop: ['\n\n', '```'],
    });

    const completion = response.choices[0]?.message?.content?.trim() || '';
    
    return {
      completion,
      confidence: 0.8, // Mock confidence score
      suggestions: [], // Could add alternative suggestions
    };
  }

  private async getOllamaCompletion(request: AICompletionRequest): Promise<AICompletionResponse> {
    try {
      const response = await fetch(`${this.ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'codellama:7b',
          prompt: this.buildCompletionPrompt(request),
          stream: false,
          options: {
            temperature: request.temperature || 0.3,
            num_predict: request.maxTokens || 150,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        completion: data.response?.trim() || '',
        confidence: 0.7,
        suggestions: [],
      };
    } catch (error) {
      logger.error('Ollama completion failed:', error);
      // Fallback to mock completion
      return this.getMockCompletion(request);
    }
  }

  private getMockCompletion(request: AICompletionRequest): AICompletionResponse {
    // Simple mock completion based on language
    let completion = '';
    
    switch (request.language) {
      case 'javascript':
      case 'typescript':
        completion = 'console.log("Hello, World!");';
        break;
      case 'python':
        completion = 'print("Hello, World!")';
        break;
      case 'java':
        completion = 'System.out.println("Hello, World!");';
        break;
      default:
        completion = '// Code completion';
    }

    return {
      completion,
      confidence: 0.5,
      suggestions: [],
    };
  }

  async explainCode(code: string, language: SupportedLanguage): Promise<string> {
    try {
      if (this.openai) {
        return await this.getOpenAIExplanation(code, language);
      } else {
        return await this.getOllamaExplanation(code, language);
      }
    } catch (error) {
      logger.error('Code explanation failed:', error);
      return this.getMockExplanation(code, language);
    }
  }

  private async getOpenAIExplanation(code: string, language: SupportedLanguage): Promise<string> {
    if (!this.openai) throw new Error('OpenAI not initialized');

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `You are a helpful coding assistant. Explain the provided ${language} code in a clear, concise manner. Focus on what the code does, how it works, and any important concepts.`
        },
        {
          role: 'user',
          content: `Please explain this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``
        }
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content?.trim() || 'Unable to explain code.';
  }

  private async getOllamaExplanation(code: string, language: SupportedLanguage): Promise<string> {
    const prompt = `Explain this ${language} code:\n\n${code}\n\nExplanation:`;
    
    try {
      const response = await fetch(`${this.ollamaBaseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'codellama:7b',
          prompt,
          stream: false,
        }),
      });

      const data = await response.json();
      return data.response?.trim() || 'Unable to explain code.';
    } catch (error) {
      return this.getMockExplanation(code, language);
    }
  }

  private getMockExplanation(code: string, language: SupportedLanguage): string {
    return `This ${language} code appears to contain ${code.split('\n').length} lines. It includes various programming constructs and logic. For a detailed explanation, please ensure AI services are properly configured.`;
  }

  async generateDocumentation(code: string, language: SupportedLanguage): Promise<string> {
    try {
      if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `Generate comprehensive documentation for the provided ${language} code. Include function descriptions, parameter explanations, return values, and usage examples.`
            },
            {
              role: 'user',
              content: `Generate documentation for this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``
            }
          ],
          max_tokens: 800,
          temperature: 0.2,
        });

        return response.choices[0]?.message?.content?.trim() || 'Unable to generate documentation.';
      }
    } catch (error) {
      logger.error('Documentation generation failed:', error);
    }

    return `/**\n * Generated documentation for ${language} code\n * TODO: Add detailed documentation\n */`;
  }

  async generateTests(code: string, language: SupportedLanguage): Promise<string> {
    try {
      if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `Generate comprehensive unit tests for the provided ${language} code. Use appropriate testing frameworks and cover edge cases.`
            },
            {
              role: 'user',
              content: `Generate unit tests for this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``
            }
          ],
          max_tokens: 1000,
          temperature: 0.2,
        });

        return response.choices[0]?.message?.content?.trim() || 'Unable to generate tests.';
      }
    } catch (error) {
      logger.error('Test generation failed:', error);
    }

    return `// Generated tests for ${language} code\n// TODO: Implement comprehensive test cases`;
  }

  async debugCode(code: string, language: SupportedLanguage, errorMessage?: string): Promise<string> {
    try {
      if (this.openai) {
        const prompt = errorMessage 
          ? `Debug this ${language} code that's producing the error: "${errorMessage}"\n\n\`\`\`${language}\n${code}\n\`\`\``
          : `Review this ${language} code for potential bugs and improvements:\n\n\`\`\`${language}\n${code}\n\`\`\``;

        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: 'You are an expert debugger. Analyze the code for bugs, suggest fixes, and explain the issues clearly.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 600,
          temperature: 0.2,
        });

        return response.choices[0]?.message?.content?.trim() || 'Unable to debug code.';
      }
    } catch (error) {
      logger.error('Code debugging failed:', error);
    }

    return 'Debug analysis: Please review your code for common issues like syntax errors, logic mistakes, or missing imports.';
  }

  async optimizeCode(code: string, language: SupportedLanguage): Promise<string> {
    try {
      if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `Optimize the provided ${language} code for better performance, readability, and maintainability. Return only the optimized code.`
            },
            {
              role: 'user',
              content: `Optimize this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``
            }
          ],
          max_tokens: 1000,
          temperature: 0.1,
        });

        return response.choices[0]?.message?.content?.trim() || code;
      }
    } catch (error) {
      logger.error('Code optimization failed:', error);
    }

    return code; // Return original code if optimization fails
  }

  async chatWithAI(message: string, context?: {
    code?: string;
    language?: SupportedLanguage;
    projectContext?: string;
  }): Promise<string> {
    try {
      if (this.openai) {
        let systemPrompt = 'You are a helpful AI coding assistant. Provide clear, accurate, and helpful responses about programming and software development.';
        
        if (context?.language) {
          systemPrompt += ` The user is working with ${context.language}.`;
        }

        let userMessage = message;
        if (context?.code) {
          userMessage += `\n\nHere's the current code context:\n\`\`\`${context.language || 'text'}\n${context.code}\n\`\`\``;
        }

        const response = await this.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          max_tokens: 800,
          temperature: 0.7,
        });

        return response.choices[0]?.message?.content?.trim() || 'I apologize, but I cannot provide a response at the moment.';
      }
    } catch (error) {
      logger.error('AI chat failed:', error);
    }

    return 'I\'m here to help with your coding questions! Please ensure AI services are properly configured for full functionality.';
  }

  async getAvailableModels(): Promise<string[]> {
    const models = ['gpt-4-turbo-preview', 'gpt-3.5-turbo'];
    
    try {
      // Check if Ollama is available
      const response = await fetch(`${this.ollamaBaseUrl}/api/tags`);
      if (response.ok) {
        const data = await response.json();
        const ollamaModels = data.models?.map((model: any) => model.name) || [];
        models.push(...ollamaModels);
      }
    } catch (error) {
      logger.debug('Ollama not available:', error);
    }

    return models;
  }

  private getSystemPrompt(language: SupportedLanguage, task: string): string {
    const prompts = {
      completion: `You are an expert ${language} developer. Provide accurate, concise code completions that follow best practices and conventions for ${language}.`,
      explanation: `You are a helpful coding tutor. Explain ${language} code clearly and educationally.`,
      documentation: `You are a technical writer. Generate clear, comprehensive documentation for ${language} code.`,
    };

    return prompts[task as keyof typeof prompts] || prompts.completion;
  }

  private buildCompletionPrompt(request: AICompletionRequest): string {
    let prompt = `Complete this ${request.language} code:\n\n${request.prompt}`;
    
    if (request.context) {
      prompt += `\n\nContext:\n${request.context}`;
    }

    return prompt;
  }
}
