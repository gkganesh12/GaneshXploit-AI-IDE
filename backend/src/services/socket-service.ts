import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import type { SocketMessage, SocketEvent, CollaborationEvent } from '@ganeshxploit/shared';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userName?: string;
  currentProject?: string;
}

interface ProjectRoom {
  projectId: string;
  users: Map<string, {
    socketId: string;
    userId: string;
    userName: string;
    cursor?: { line: number; column: number };
  }>;
}

class SocketService {
  private io: SocketIOServer;
  private projectRooms: Map<string, ProjectRoom> = new Map();
  private userSockets: Map<string, string> = new Map(); // userId -> socketId

  constructor(io: SocketIOServer) {
    this.io = io;
    this.setupMiddleware();
    this.setupEventHandlers();
  }

  private setupMiddleware() {
    // Authentication middleware for Socket.IO
    this.io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.query.token;
        
        if (!token) {
          throw new Error('Authentication token required');
        }

        const decoded = jwt.verify(token as string, process.env.JWT_SECRET!) as any;
        
        socket.userId = decoded.id || decoded.sub;
        socket.userName = decoded.name || decoded.email;
        
        logger.info('Socket authenticated:', {
          socketId: socket.id,
          userId: socket.userId,
          userName: socket.userName,
        });
        
        next();
      } catch (error) {
        logger.error('Socket authentication failed:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      logger.info('User connected:', {
        socketId: socket.id,
        userId: socket.userId,
        userName: socket.userName,
      });

      // Store user socket mapping
      if (socket.userId) {
        this.userSockets.set(socket.userId, socket.id);
      }

      // Handle project joining
      socket.on('join_project', (data: { projectId: string }) => {
        this.handleJoinProject(socket, data.projectId);
      });

      // Handle project leaving
      socket.on('leave_project', (data: { projectId: string }) => {
        this.handleLeaveProject(socket, data.projectId);
      });

      // Handle file changes
      socket.on('file_change', (data: {
        projectId: string;
        fileId: string;
        content: string;
        changes?: any;
      }) => {
        this.handleFileChange(socket, data);
      });

      // Handle cursor movements
      socket.on('cursor_move', (data: {
        projectId: string;
        fileId: string;
        line: number;
        column: number;
      }) => {
        this.handleCursorMove(socket, data);
      });

      // Handle user typing indicators
      socket.on('user_typing', (data: {
        projectId: string;
        fileId: string;
        isTyping: boolean;
      }) => {
        this.handleUserTyping(socket, data);
      });

      // Handle AI completion requests
      socket.on('ai_completion', (data: {
        projectId: string;
        prompt: string;
        context: string;
      }) => {
        this.handleAICompletion(socket, data);
      });

      // Handle code execution
      socket.on('code_execution', (data: {
        projectId: string;
        code: string;
        language: string;
      }) => {
        this.handleCodeExecution(socket, data);
      });

      // Handle disconnection
      socket.on('disconnect', (reason) => {
        this.handleDisconnect(socket, reason);
      });
    });
  }

  private handleJoinProject(socket: AuthenticatedSocket, projectId: string) {
    if (!socket.userId || !socket.userName) return;

    socket.currentProject = projectId;
    socket.join(projectId);

    // Initialize project room if it doesn't exist
    if (!this.projectRooms.has(projectId)) {
      this.projectRooms.set(projectId, {
        projectId,
        users: new Map(),
      });
    }

    const room = this.projectRooms.get(projectId)!;
    room.users.set(socket.userId, {
      socketId: socket.id,
      userId: socket.userId,
      userName: socket.userName,
    });

    // Notify other users in the project
    socket.to(projectId).emit('user_joined', {
      userId: socket.userId,
      userName: socket.userName,
      timestamp: new Date(),
    });

    // Send current users list to the joining user
    const currentUsers = Array.from(room.users.values()).map(user => ({
      userId: user.userId,
      userName: user.userName,
      cursor: user.cursor,
    }));

    socket.emit('project_users', { users: currentUsers });

    logger.info('User joined project:', {
      userId: socket.userId,
      projectId,
      totalUsers: room.users.size,
    });
  }

  private handleLeaveProject(socket: AuthenticatedSocket, projectId: string) {
    if (!socket.userId) return;

    socket.leave(projectId);

    const room = this.projectRooms.get(projectId);
    if (room) {
      room.users.delete(socket.userId);

      // Notify other users
      socket.to(projectId).emit('user_left', {
        userId: socket.userId,
        userName: socket.userName,
        timestamp: new Date(),
      });

      // Clean up empty rooms
      if (room.users.size === 0) {
        this.projectRooms.delete(projectId);
      }
    }

    socket.currentProject = undefined;

    logger.info('User left project:', {
      userId: socket.userId,
      projectId,
    });
  }

  private handleFileChange(socket: AuthenticatedSocket, data: {
    projectId: string;
    fileId: string;
    content: string;
    changes?: any;
  }) {
    // Broadcast file changes to other users in the project
    socket.to(data.projectId).emit('file_changed', {
      fileId: data.fileId,
      content: data.content,
      changes: data.changes,
      userId: socket.userId,
      userName: socket.userName,
      timestamp: new Date(),
    });

    logger.debug('File change broadcasted:', {
      userId: socket.userId,
      projectId: data.projectId,
      fileId: data.fileId,
    });
  }

  private handleCursorMove(socket: AuthenticatedSocket, data: {
    projectId: string;
    fileId: string;
    line: number;
    column: number;
  }) {
    if (!socket.userId) return;

    // Update cursor position in room
    const room = this.projectRooms.get(data.projectId);
    if (room && room.users.has(socket.userId)) {
      const user = room.users.get(socket.userId)!;
      user.cursor = { line: data.line, column: data.column };
    }

    // Broadcast cursor position to other users
    socket.to(data.projectId).emit('cursor_moved', {
      fileId: data.fileId,
      userId: socket.userId,
      userName: socket.userName,
      line: data.line,
      column: data.column,
      timestamp: new Date(),
    });
  }

  private handleUserTyping(socket: AuthenticatedSocket, data: {
    projectId: string;
    fileId: string;
    isTyping: boolean;
  }) {
    socket.to(data.projectId).emit('user_typing_changed', {
      fileId: data.fileId,
      userId: socket.userId,
      userName: socket.userName,
      isTyping: data.isTyping,
      timestamp: new Date(),
    });
  }

  private async handleAICompletion(socket: AuthenticatedSocket, data: {
    projectId: string;
    prompt: string;
    context: string;
  }) {
    try {
      // This would integrate with your AI service
      // For now, we'll emit a mock response
      socket.emit('ai_completion_result', {
        completion: '// AI completion would go here',
        confidence: 0.8,
        timestamp: new Date(),
      });
    } catch (error) {
      socket.emit('ai_completion_error', {
        error: 'AI completion failed',
        timestamp: new Date(),
      });
    }
  }

  private async handleCodeExecution(socket: AuthenticatedSocket, data: {
    projectId: string;
    code: string;
    language: string;
  }) {
    try {
      // This would integrate with your code execution service
      // For now, we'll emit a mock response
      socket.emit('code_execution_result', {
        success: true,
        output: 'Code execution would happen here',
        executionTime: 123,
        timestamp: new Date(),
      });
    } catch (error) {
      socket.emit('code_execution_error', {
        error: 'Code execution failed',
        timestamp: new Date(),
      });
    }
  }

  private handleDisconnect(socket: AuthenticatedSocket, reason: string) {
    logger.info('User disconnected:', {
      socketId: socket.id,
      userId: socket.userId,
      reason,
    });

    // Clean up user from all rooms
    if (socket.userId) {
      this.userSockets.delete(socket.userId);

      // Remove from current project
      if (socket.currentProject) {
        const room = this.projectRooms.get(socket.currentProject);
        if (room) {
          room.users.delete(socket.userId);
          
          // Notify other users
          socket.to(socket.currentProject).emit('user_left', {
            userId: socket.userId,
            userName: socket.userName,
            timestamp: new Date(),
          });

          // Clean up empty rooms
          if (room.users.size === 0) {
            this.projectRooms.delete(socket.currentProject);
          }
        }
      }
    }
  }

  // Public methods for external use
  public emitToUser(userId: string, event: string, data: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  public emitToProject(projectId: string, event: string, data: any) {
    this.io.to(projectId).emit(event, data);
  }

  public getProjectUsers(projectId: string) {
    const room = this.projectRooms.get(projectId);
    return room ? Array.from(room.users.values()) : [];
  }
}

let socketService: SocketService;

export const setupSocketHandlers = (io: SocketIOServer) => {
  socketService = new SocketService(io);
  return socketService;
};

export const getSocketService = () => socketService;
