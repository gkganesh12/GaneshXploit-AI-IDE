import express from 'express';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { AuthenticatedRequest } from '@/middleware/auth';
import { getSocketService } from '@/services/socket-service';
import { logger } from '@/utils/logger';

const router = express.Router();

/**
 * @route   GET /api/collaboration/projects/:projectId/users
 * @desc    Get active users in a project
 * @access  Private
 */
router.get('/projects/:projectId/users', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { projectId } = req.params;
  
  try {
    const socketService = getSocketService();
    const users = socketService.getProjectUsers(projectId);

    logger.info('Project users fetched:', {
      userId: req.user?.id,
      projectId,
      activeUsers: users.length,
    });

    res.json({
      success: true,
      data: { users },
    });
  } catch (error) {
    logger.error('Failed to get project users:', error);
    throw new CustomError('Failed to get project users', 500);
  }
}));

/**
 * @route   POST /api/collaboration/projects/:projectId/invite
 * @desc    Invite a user to collaborate on a project
 * @access  Private
 */
router.post('/projects/:projectId/invite', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { projectId } = req.params;
  const { email, permissions = 'read' } = req.body;

  if (!email) {
    throw new CustomError('Email is required', 400);
  }

  try {
    // In a real app, you'd:
    // 1. Check if the project exists and user has permission to invite
    // 2. Create an invitation record in the database
    // 3. Send an email invitation
    // 4. Handle invitation acceptance/rejection

    logger.info('Collaboration invitation sent:', {
      userId: req.user?.id,
      projectId,
      inviteeEmail: email,
      permissions,
    });

    res.json({
      success: true,
      message: 'Invitation sent successfully',
      data: {
        projectId,
        inviteeEmail: email,
        permissions,
        invitedBy: req.user?.email,
        invitedAt: new Date(),
      },
    });
  } catch (error) {
    logger.error('Failed to send invitation:', error);
    throw new CustomError('Failed to send invitation', 500);
  }
}));

/**
 * @route   POST /api/collaboration/invitations/:invitationId/accept
 * @desc    Accept a collaboration invitation
 * @access  Private
 */
router.post('/invitations/:invitationId/accept', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { invitationId } = req.params;

  try {
    // In a real app, you'd:
    // 1. Find the invitation in the database
    // 2. Verify it's valid and not expired
    // 3. Add the user to the project collaborators
    // 4. Update the invitation status

    logger.info('Collaboration invitation accepted:', {
      userId: req.user?.id,
      invitationId,
    });

    res.json({
      success: true,
      message: 'Invitation accepted successfully',
    });
  } catch (error) {
    logger.error('Failed to accept invitation:', error);
    throw new CustomError('Failed to accept invitation', 500);
  }
}));

/**
 * @route   POST /api/collaboration/invitations/:invitationId/reject
 * @desc    Reject a collaboration invitation
 * @access  Private
 */
router.post('/invitations/:invitationId/reject', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { invitationId } = req.params;

  try {
    // In a real app, you'd update the invitation status in the database

    logger.info('Collaboration invitation rejected:', {
      userId: req.user?.id,
      invitationId,
    });

    res.json({
      success: true,
      message: 'Invitation rejected',
    });
  } catch (error) {
    logger.error('Failed to reject invitation:', error);
    throw new CustomError('Failed to reject invitation', 500);
  }
}));

/**
 * @route   GET /api/collaboration/invitations
 * @desc    Get user's pending invitations
 * @access  Private
 */
router.get('/invitations', asyncHandler(async (req: AuthenticatedRequest, res) => {
  try {
    // In a real app, you'd fetch invitations from the database
    const mockInvitations = [
      {
        id: '1',
        projectId: '1',
        projectName: 'Sample Project',
        inviterName: 'John Doe',
        inviterEmail: 'john@example.com',
        permissions: 'write',
        createdAt: new Date(),
        status: 'pending',
      }
    ];

    res.json({
      success: true,
      data: mockInvitations,
    });
  } catch (error) {
    logger.error('Failed to get invitations:', error);
    throw new CustomError('Failed to get invitations', 500);
  }
}));

/**
 * @route   DELETE /api/collaboration/projects/:projectId/collaborators/:userId
 * @desc    Remove a collaborator from a project
 * @access  Private
 */
router.delete('/projects/:projectId/collaborators/:userId', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { projectId, userId } = req.params;

  try {
    // In a real app, you'd:
    // 1. Check if the requesting user has permission to remove collaborators
    // 2. Remove the user from the project collaborators
    // 3. Notify the removed user via socket

    const socketService = getSocketService();
    socketService.emitToUser(userId, 'collaboration_removed', {
      projectId,
      removedBy: req.user?.id,
      timestamp: new Date(),
    });

    logger.info('Collaborator removed:', {
      userId: req.user?.id,
      projectId,
      removedUserId: userId,
    });

    res.json({
      success: true,
      message: 'Collaborator removed successfully',
    });
  } catch (error) {
    logger.error('Failed to remove collaborator:', error);
    throw new CustomError('Failed to remove collaborator', 500);
  }
}));

/**
 * @route   PUT /api/collaboration/projects/:projectId/collaborators/:userId/permissions
 * @desc    Update collaborator permissions
 * @access  Private
 */
router.put('/projects/:projectId/collaborators/:userId/permissions', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { projectId, userId } = req.params;
  const { permissions } = req.body;

  if (!permissions || !['read', 'write', 'admin'].includes(permissions)) {
    throw new CustomError('Valid permissions are required (read, write, admin)', 400);
  }

  try {
    // In a real app, you'd update the permissions in the database

    const socketService = getSocketService();
    socketService.emitToUser(userId, 'permissions_updated', {
      projectId,
      newPermissions: permissions,
      updatedBy: req.user?.id,
      timestamp: new Date(),
    });

    logger.info('Collaborator permissions updated:', {
      userId: req.user?.id,
      projectId,
      targetUserId: userId,
      newPermissions: permissions,
    });

    res.json({
      success: true,
      message: 'Permissions updated successfully',
      data: {
        userId,
        projectId,
        permissions,
      },
    });
  } catch (error) {
    logger.error('Failed to update permissions:', error);
    throw new CustomError('Failed to update permissions', 500);
  }
}));

export default router;
