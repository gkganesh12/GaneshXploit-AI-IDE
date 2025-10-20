import express from 'express';
import jwt from 'jsonwebtoken';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { logger } from '@/utils/logger';

const router = express.Router();

// Mock user data - in a real app, this would come from your database
const mockUsers = [
  {
    id: '1',
    email: 'ganesh@example.com',
    name: 'Ganesh Khetawat',
    githubId: 'gkganesh12',
    avatar: 'https://github.com/gkganesh12.png',
  },
];

/**
 * @route   POST /api/auth/github
 * @desc    Authenticate with GitHub OAuth
 * @access  Public
 */
router.post('/github', asyncHandler(async (req, res) => {
  const { code, state } = req.body;

  if (!code) {
    throw new CustomError('Authorization code is required', 400);
  }

  try {
    // In a real app, you would:
    // 1. Exchange the code for an access token with GitHub
    // 2. Fetch user data from GitHub API
    // 3. Create or update user in your database
    // 4. Generate JWT token

    // For demo purposes, we'll use mock data
    const user = mockUsers[0];

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        githubId: user.githubId,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }
    );

    logger.info('User authenticated via GitHub:', {
      userId: user.id,
      email: user.email,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          githubId: user.githubId,
        },
        token,
      },
    });
  } catch (error) {
    logger.error('GitHub authentication failed:', error);
    throw new CustomError('Authentication failed', 500);
  }
}));

/**
 * @route   POST /api/auth/verify
 * @desc    Verify JWT token
 * @access  Public
 */
router.post('/verify', asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw new CustomError('Token is required', 400);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // In a real app, you'd fetch fresh user data from database
    const user = mockUsers.find(u => u.id === decoded.id);
    
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          githubId: user.githubId,
        },
        valid: true,
      },
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new CustomError('Invalid token', 401);
    } else if (error instanceof jwt.TokenExpiredError) {
      throw new CustomError('Token expired', 401);
    }
    throw error;
  }
}));

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh JWT token
 * @access  Public
 */
router.post('/refresh', asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw new CustomError('Token is required', 400);
  }

  try {
    // Verify the old token (even if expired)
    const decoded = jwt.verify(token, process.env.JWT_SECRET!, { ignoreExpiration: true }) as any;
    
    // In a real app, you'd check if the token is in a blacklist
    // and fetch fresh user data from database
    const user = mockUsers.find(u => u.id === decoded.id);
    
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Generate new token
    const newToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        githubId: user.githubId,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }
    );

    res.json({
      success: true,
      data: {
        token: newToken,
      },
    });
  } catch (error) {
    throw new CustomError('Token refresh failed', 401);
  }
}));

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (invalidate token)
 * @access  Private
 */
router.post('/logout', asyncHandler(async (req, res) => {
  // In a real app, you'd add the token to a blacklist
  // For now, we'll just return success
  
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}));

export default router;
