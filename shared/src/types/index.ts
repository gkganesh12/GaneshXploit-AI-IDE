// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  githubId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Project and File Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  userId: string;
  isPublic: boolean;
  files: ProjectFile[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectFile {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

// AI Assistant Types
export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  projectId?: string;
  fileContext?: string[];
}

export interface AICompletionRequest {
  prompt: string;
  language: string;
  context?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AICompletionResponse {
  completion: string;
  confidence: number;
  suggestions?: string[];
}

// Code Execution Types
export interface CodeExecutionRequest {
  code: string;
  language: string;
  input?: string;
  timeout?: number;
}

export interface CodeExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
}

// Real-time Collaboration Types
export interface CollaborationEvent {
  type: 'cursor' | 'selection' | 'edit' | 'user_join' | 'user_leave';
  userId: string;
  projectId: string;
  data: any;
  timestamp: Date;
}

export interface CursorPosition {
  line: number;
  column: number;
  userId: string;
  userName: string;
  color: string;
}

// WebSocket Event Types
export type SocketEvent = 
  | 'join_project'
  | 'leave_project'
  | 'file_change'
  | 'cursor_move'
  | 'user_typing'
  | 'ai_completion'
  | 'code_execution';

export interface SocketMessage {
  event: SocketEvent;
  data: any;
  userId?: string;
  projectId?: string;
}

// Language and Editor Types
export type SupportedLanguage = 
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'go'
  | 'rust'
  | 'php'
  | 'ruby'
  | 'html'
  | 'css'
  | 'json'
  | 'markdown';

export interface EditorTheme {
  name: string;
  isDark: boolean;
  colors: {
    background: string;
    foreground: string;
    selection: string;
    lineNumber: string;
    cursor: string;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Configuration Types
export interface IDEConfig {
  theme: string;
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  aiEnabled: boolean;
  autoSave: boolean;
  autoSaveDelay: number;
}

// Git Integration Types
export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: Date;
  files: string[];
}

export interface GitBranch {
  name: string;
  current: boolean;
  remote?: string;
}

export interface GitStatus {
  branch: string;
  ahead: number;
  behind: number;
  modified: string[];
  added: string[];
  deleted: string[];
  untracked: string[];
}

// Plugin System Types
export interface Plugin {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface PluginAPI {
  registerCommand: (id: string, handler: Function) => void;
  registerLanguage: (language: SupportedLanguage, config: any) => void;
  onFileChange: (callback: (file: ProjectFile) => void) => void;
  showNotification: (message: string, type: 'info' | 'warning' | 'error') => void;
}
