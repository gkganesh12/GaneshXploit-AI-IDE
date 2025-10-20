import express from 'express';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { AuthenticatedRequest } from '@/middleware/auth';
import { AIService } from '@/services/ai-service';
import { logger } from '@/utils/logger';
import { z } from 'zod';

const router = express.Router();
const aiService = new AIService();

// Validation schemas
const completionSchema = z.object({
  prompt: z.string().min(1).max(10000),
  language: z.string().min(1).max(50),
  context: z.string().optional(),
  maxTokens: z.number().min(1).max(4000).optional(),
  temperature: z.number().min(0).max(2).optional(),
});

const explainSchema = z.object({
  code: z.string().min(1).max(50000),
  language: z.string().min(1).max(50),
});

const chatSchema = z.object({
  message: z.string().min(1).max(5000),
  context: z.object({
    code: z.string().optional(),
    language: z.string().optional(),
    projectContext: z.string().optional(),
  }).optional(),
});

/**
 * @route   POST /api/ai/completion
 * @desc    Get AI code completion
 * @access  Private
 */
router.post('/completion', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = completionSchema.parse(req.body);
  
  try {
    const result = await aiService.getCompletion({
      prompt: validatedData.prompt,
      language: validatedData.language as any,
      context: validatedData.context,
      maxTokens: validatedData.maxTokens,
      temperature: validatedData.temperature,
    });

    logger.info('AI completion generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      promptLength: validatedData.prompt.length,
      completionLength: result.completion.length,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('AI completion failed:', error);
    throw new CustomError('Failed to generate completion', 500);
  }
}));

/**
 * @route   POST /api/ai/explain
 * @desc    Get AI code explanation
 * @access  Private
 */
router.post('/explain', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = explainSchema.parse(req.body);
  
  try {
    const explanation = await aiService.explainCode(
      validatedData.code,
      validatedData.language as any
    );

    logger.info('AI explanation generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      codeLength: validatedData.code.length,
    });

    res.json({
      success: true,
      data: { explanation },
    });
  } catch (error) {
    logger.error('AI explanation failed:', error);
    throw new CustomError('Failed to generate explanation', 500);
  }
}));

/**
 * @route   POST /api/ai/documentation
 * @desc    Generate AI documentation
 * @access  Private
 */
router.post('/documentation', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = explainSchema.parse(req.body);
  
  try {
    const documentation = await aiService.generateDocumentation(
      validatedData.code,
      validatedData.language as any
    );

    logger.info('AI documentation generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      codeLength: validatedData.code.length,
    });

    res.json({
      success: true,
      data: { documentation },
    });
  } catch (error) {
    logger.error('AI documentation failed:', error);
    throw new CustomError('Failed to generate documentation', 500);
  }
}));

/**
 * @route   POST /api/ai/tests
 * @desc    Generate AI unit tests
 * @access  Private
 */
router.post('/tests', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = explainSchema.parse(req.body);
  
  try {
    const tests = await aiService.generateTests(
      validatedData.code,
      validatedData.language as any
    );

    logger.info('AI tests generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      codeLength: validatedData.code.length,
    });

    res.json({
      success: true,
      data: { tests },
    });
  } catch (error) {
    logger.error('AI test generation failed:', error);
    throw new CustomError('Failed to generate tests', 500);
  }
}));

/**
 * @route   POST /api/ai/debug
 * @desc    Get AI debugging suggestions
 * @access  Private
 */
router.post('/debug', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const schema = explainSchema.extend({
    errorMessage: z.string().optional(),
  });
  
  const validatedData = schema.parse(req.body);
  
  try {
    const suggestion = await aiService.debugCode(
      validatedData.code,
      validatedData.language as any,
      validatedData.errorMessage
    );

    logger.info('AI debug suggestion generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      hasError: !!validatedData.errorMessage,
    });

    res.json({
      success: true,
      data: { suggestion },
    });
  } catch (error) {
    logger.error('AI debugging failed:', error);
    throw new CustomError('Failed to generate debug suggestion', 500);
  }
}));

/**
 * @route   POST /api/ai/optimize
 * @desc    Get AI code optimization
 * @access  Private
 */
router.post('/optimize', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = explainSchema.parse(req.body);
  
  try {
    const optimizedCode = await aiService.optimizeCode(
      validatedData.code,
      validatedData.language as any
    );

    logger.info('AI optimization generated:', {
      userId: req.user?.id,
      language: validatedData.language,
      originalLength: validatedData.code.length,
      optimizedLength: optimizedCode.length,
    });

    res.json({
      success: true,
      data: { optimizedCode },
    });
  } catch (error) {
    logger.error('AI optimization failed:', error);
    throw new CustomError('Failed to optimize code', 500);
  }
}));

/**
 * @route   POST /api/ai/chat
 * @desc    Chat with AI assistant
 * @access  Private
 */
router.post('/chat', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = chatSchema.parse(req.body);
  
  try {
    const reply = await aiService.chatWithAI(
      validatedData.message,
      validatedData.context
    );

    logger.info('AI chat response generated:', {
      userId: req.user?.id,
      messageLength: validatedData.message.length,
      hasContext: !!validatedData.context,
    });

    res.json({
      success: true,
      data: { reply },
    });
  } catch (error) {
    logger.error('AI chat failed:', error);
    throw new CustomError('Failed to get AI response', 500);
  }
}));

/**
 * @route   GET /api/ai/models
 * @desc    Get available AI models
 * @access  Private
 */
router.get('/models', asyncHandler(async (req: AuthenticatedRequest, res) => {
  try {
    const models = await aiService.getAvailableModels();

    res.json({
      success: true,
      data: { models },
    });
  } catch (error) {
    logger.error('Failed to get AI models:', error);
    throw new CustomError('Failed to get available models', 500);
  }
}));

/**
 * @route   GET /api/ai/usage
 * @desc    Get AI usage statistics
 * @access  Private
 */
router.get('/usage', asyncHandler(async (req: AuthenticatedRequest, res) => {
  try {
    // In a real app, you'd fetch usage stats from database
    const usage = {
      totalRequests: 0,
      tokensUsed: 0,
      remainingQuota: 10000,
      resetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    };

    res.json({
      success: true,
      data: { usage },
    });
  } catch (error) {
    logger.error('Failed to get AI usage:', error);
    throw new CustomError('Failed to get usage statistics', 500);
  }
}));

export default router;
