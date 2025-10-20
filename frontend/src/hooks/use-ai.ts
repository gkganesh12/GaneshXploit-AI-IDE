'use client';

import { useState, useCallback } from 'react';
import type { 
  AICompletionRequest, 
  AICompletionResponse, 
  SupportedLanguage 
} from '@ganeshxploit/shared';

interface UseAIOptions {
  apiUrl?: string;
}

export function useAI(options: UseAIOptions = {}) {
  const { apiUrl = '/api/backend' } = options;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makeRequest = async (endpoint: string, data: any) => {
    const response = await fetch(`${apiUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  };

  const getCompletion = useCallback(async (
    request: AICompletionRequest
  ): Promise<AICompletionResponse> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/completion', request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const explainCode = useCallback(async (
    code: string,
    language: SupportedLanguage
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/explain', {
        code,
        language,
      });
      return response.explanation;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const generateDocumentation = useCallback(async (
    code: string,
    language: SupportedLanguage
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/documentation', {
        code,
        language,
      });
      return response.documentation;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const generateTests = useCallback(async (
    code: string,
    language: SupportedLanguage
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/tests', {
        code,
        language,
      });
      return response.tests;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const debugCode = useCallback(async (
    code: string,
    language: SupportedLanguage,
    errorMessage?: string
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/debug', {
        code,
        language,
        errorMessage,
      });
      return response.suggestion;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const optimizeCode = useCallback(async (
    code: string,
    language: SupportedLanguage
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/optimize', {
        code,
        language,
      });
      return response.optimizedCode;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  const chatWithAI = useCallback(async (
    message: string,
    context?: {
      code?: string;
      language?: SupportedLanguage;
      projectContext?: string;
    }
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await makeRequest('/ai/chat', {
        message,
        context,
      });
      return response.reply;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  return {
    isLoading,
    error,
    getCompletion,
    explainCode,
    generateDocumentation,
    generateTests,
    debugCode,
    optimizeCode,
    chatWithAI,
  };
}
