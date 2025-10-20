import express from 'express';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { AuthenticatedRequest } from '@/middleware/auth';
import { CodeExecutionService } from '@/services/code-execution-service';
import { logger } from '@/utils/logger';
import { z } from 'zod';

const router = express.Router();
const codeExecutionService = new CodeExecutionService();

// Validation schema
const executeCodeSchema = z.object({
  code: z.string().min(1).max(100000),
  language: z.enum(['javascript', 'typescript', 'python', 'java', 'cpp', 'go', 'rust']),
  input: z.string().max(10000).optional(),
  timeout: z.number().min(1000).max(30000).optional().default(10000),
});

/**
 * @route   POST /api/code/execute
 * @desc    Execute code in a sandboxed environment
 * @access  Private
 */
router.post('/execute', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = executeCodeSchema.parse(req.body);
  
  try {
    const result = await codeExecutionService.executeCode({
      code: validatedData.code,
      language: validatedData.language,
      input: validatedData.input,
      timeout: validatedData.timeout,
    });

    logger.info('Code executed:', {
      userId: req.user?.id,
      language: validatedData.language,
      success: result.success,
      executionTime: result.executionTime,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Code execution failed:', error);
    throw new CustomError('Code execution failed', 500);
  }
}));

/**
 * @route   GET /api/code/languages
 * @desc    Get supported programming languages
 * @access  Private
 */
router.get('/languages', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const languages = await codeExecutionService.getSupportedLanguages();

  res.json({
    success: true,
    data: { languages },
  });
}));

/**
 * @route   POST /api/code/validate
 * @desc    Validate code syntax without execution
 * @access  Private
 */
router.post('/validate', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { code, language } = req.body;
  
  if (!code || !language) {
    throw new CustomError('Code and language are required', 400);
  }

  try {
    const result = await codeExecutionService.validateSyntax(code, language);

    logger.info('Code validated:', {
      userId: req.user?.id,
      language,
      isValid: result.isValid,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Code validation failed:', error);
    throw new CustomError('Code validation failed', 500);
  }
}));

/**
 * @route   GET /api/code/templates/:language
 * @desc    Get code templates for a specific language
 * @access  Private
 */
router.get('/templates/:language', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { language } = req.params;
  
  try {
    const templates = await codeExecutionService.getCodeTemplates(language);

    res.json({
      success: true,
      data: { templates },
    });
  } catch (error) {
    logger.error('Failed to get code templates:', error);
    throw new CustomError('Failed to get code templates', 500);
  }
}));

export default router;
