import { SupportedLanguage } from '../types';

// Language detection utilities
export const getLanguageFromExtension = (filename: string): SupportedLanguage => {
  const extension = filename.split('.').pop()?.toLowerCase();
  
  const extensionMap: Record<string, SupportedLanguage> = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'cc': 'cpp',
    'cxx': 'cpp',
    'c++': 'cpp',
    'go': 'go',
    'rs': 'rust',
    'php': 'php',
    'rb': 'ruby',
    'html': 'html',
    'htm': 'html',
    'css': 'css',
    'json': 'json',
    'md': 'markdown',
    'markdown': 'markdown'
  };

  return extensionMap[extension || ''] || 'javascript';
};

// File path utilities
export const getFileName = (path: string): string => {
  return path.split('/').pop() || '';
};

export const getFileDirectory = (path: string): string => {
  const parts = path.split('/');
  return parts.slice(0, -1).join('/');
};

export const isValidFileName = (name: string): boolean => {
  const invalidChars = /[<>:"/\\|?*]/;
  return !invalidChars.test(name) && name.trim().length > 0;
};

// Code analysis utilities
export const extractImports = (code: string, language: SupportedLanguage): string[] => {
  const imports: string[] = [];
  
  switch (language) {
    case 'javascript':
    case 'typescript':
      const jsImportRegex = /import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/g;
      const requireRegex = /require\(['"`]([^'"`]+)['"`]\)/g;
      
      let match;
      while ((match = jsImportRegex.exec(code)) !== null) {
        imports.push(match[1]);
      }
      while ((match = requireRegex.exec(code)) !== null) {
        imports.push(match[1]);
      }
      break;
      
    case 'python':
      const pyImportRegex = /(?:from\s+(\S+)\s+)?import\s+([^\n]+)/g;
      while ((match = pyImportRegex.exec(code)) !== null) {
        if (match[1]) {
          imports.push(match[1]);
        }
        const modules = match[2].split(',').map(m => m.trim());
        imports.push(...modules);
      }
      break;
      
    case 'java':
      const javaImportRegex = /import\s+([^;]+);/g;
      while ((match = javaImportRegex.exec(code)) !== null) {
        imports.push(match[1]);
      }
      break;
  }
  
  return imports;
};

export const extractFunctions = (code: string, language: SupportedLanguage): string[] => {
  const functions: string[] = [];
  
  switch (language) {
    case 'javascript':
    case 'typescript':
      const jsFunctionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*=>|\([^)]*\)\s*{)|(\w+)\s*:\s*(?:async\s+)?(?:\([^)]*\)\s*=>|\([^)]*\)\s*{))/g;
      let match;
      while ((match = jsFunctionRegex.exec(code)) !== null) {
        const funcName = match[1] || match[2] || match[3];
        if (funcName) functions.push(funcName);
      }
      break;
      
    case 'python':
      const pyFunctionRegex = /def\s+(\w+)\s*\(/g;
      while ((match = pyFunctionRegex.exec(code)) !== null) {
        functions.push(match[1]);
      }
      break;
      
    case 'java':
      const javaMethodRegex = /(?:public|private|protected)?\s*(?:static)?\s*\w+\s+(\w+)\s*\(/g;
      while ((match = javaMethodRegex.exec(code)) !== null) {
        functions.push(match[1]);
      }
      break;
  }
  
  return functions;
};

// Formatting utilities
export const formatFileSize = (bytes: number): string => {
  const sizes = ['B', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 B';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatDate = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes === 0 ? 'Just now' : `${minutes}m ago`;
    }
    return `${hours}h ago`;
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days}d ago`;
  } else {
    return date.toLocaleDateString();
  }
};

// Validation utilities
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidProjectName = (name: string): boolean => {
  const nameRegex = /^[a-zA-Z0-9_-]+$/;
  return nameRegex.test(name) && name.length >= 3 && name.length <= 50;
};

// Color utilities for collaboration
export const generateUserColor = (userId: string): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};

// Debounce utility for performance
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle utility for performance
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};
