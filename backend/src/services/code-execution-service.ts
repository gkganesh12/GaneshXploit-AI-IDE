import { spawn } from 'child_process';
import { writeFile, unlink, mkdir } from 'fs/promises';
import { join } from 'path';
import { logger } from '@/utils/logger';
import type { CodeExecutionRequest, CodeExecutionResult, SupportedLanguage } from '@ganeshxploit/shared';

export class CodeExecutionService {
  private tempDir: string;
  private dockerEnabled: boolean;

  constructor() {
    this.tempDir = process.env.TEMP_DIR || '/tmp/ganeshxploit-ide';
    this.dockerEnabled = process.env.NODE_ENV === 'production';
    this.ensureTempDir();
  }

  private async ensureTempDir() {
    try {
      await mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create temp directory:', error);
    }
  }

  async executeCode(request: CodeExecutionRequest): Promise<CodeExecutionResult> {
    const startTime = Date.now();
    
    try {
      if (this.dockerEnabled) {
        return await this.executeInDocker(request);
      } else {
        return await this.executeLocally(request);
      }
    } catch (error) {
      const executionTime = Date.now() - startTime;
      logger.error('Code execution error:', error);
      
      return {
        success: false,
        output: '',
        error: error instanceof Error ? error.message : 'Unknown execution error',
        executionTime,
      };
    }
  }

  private async executeInDocker(request: CodeExecutionRequest): Promise<CodeExecutionResult> {
    const { code, language, input, timeout = 10000 } = request;
    const startTime = Date.now();

    // Create temporary file
    const fileName = `code_${Date.now()}`;
    const fileExtension = this.getFileExtension(language);
    const filePath = join(this.tempDir, `${fileName}.${fileExtension}`);

    try {
      await writeFile(filePath, code);

      // Docker command based on language
      const dockerCommand = this.getDockerCommand(language, fileName, fileExtension);
      
      const result = await this.runCommand(dockerCommand, input, timeout);
      const executionTime = Date.now() - startTime;

      // Clean up
      await unlink(filePath).catch(() => {}); // Ignore cleanup errors

      return {
        success: result.exitCode === 0,
        output: result.stdout,
        error: result.stderr || undefined,
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      await unlink(filePath).catch(() => {});
      
      return {
        success: false,
        output: '',
        error: error instanceof Error ? error.message : 'Docker execution failed',
        executionTime,
      };
    }
  }

  private async executeLocally(request: CodeExecutionRequest): Promise<CodeExecutionResult> {
    const { code, language, input, timeout = 10000 } = request;
    const startTime = Date.now();

    // For security in development, we'll provide mock execution results
    // In a real production environment, you'd want proper sandboxing
    
    logger.warn('Executing code locally - this should only be used in development!');

    // Simulate execution delay
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 500));

    const executionTime = Date.now() - startTime;

    // Mock results based on language
    const mockResults = this.getMockExecutionResult(code, language);

    return {
      success: true,
      output: mockResults.output,
      error: mockResults.error,
      executionTime,
    };
  }

  private getMockExecutionResult(code: string, language: SupportedLanguage) {
    // Simple mock execution - in reality you'd need proper sandboxing
    switch (language) {
      case 'javascript':
        if (code.includes('console.log')) {
          const match = code.match(/console\.log\(['"`]([^'"`]+)['"`]\)/);
          return {
            output: match ? match[1] : 'Hello, World!',
            error: undefined,
          };
        }
        return { output: 'undefined', error: undefined };

      case 'python':
        if (code.includes('print')) {
          const match = code.match(/print\(['"`]([^'"`]+)['"`]\)/);
          return {
            output: match ? match[1] : 'Hello, World!',
            error: undefined,
          };
        }
        return { output: '', error: undefined };

      case 'java':
        if (code.includes('System.out.println')) {
          const match = code.match(/System\.out\.println\(['"`]([^'"`]+)['"`]\)/);
          return {
            output: match ? match[1] : 'Hello, World!',
            error: undefined,
          };
        }
        return { output: '', error: undefined };

      default:
        return {
          output: 'Mock execution completed successfully',
          error: undefined,
        };
    }
  }

  private getDockerCommand(language: SupportedLanguage, fileName: string, extension: string): string[] {
    const volumeMount = `-v ${this.tempDir}:/code`;
    const workDir = '-w /code';
    const timeout = '--ulimit cpu=10'; // 10 second CPU limit
    const memory = '--memory=128m'; // 128MB memory limit

    const baseArgs = ['docker', 'run', '--rm', timeout, memory, volumeMount, workDir];

    switch (language) {
      case 'javascript':
        return [...baseArgs, 'node:18-alpine', 'node', `${fileName}.${extension}`];
      
      case 'typescript':
        return [...baseArgs, 'node:18-alpine', 'sh', '-c', `npx tsx ${fileName}.${extension}`];
      
      case 'python':
        return [...baseArgs, 'python:3.11-alpine', 'python', `${fileName}.${extension}`];
      
      case 'java':
        return [...baseArgs, 'openjdk:17-alpine', 'sh', '-c', 
          `javac ${fileName}.${extension} && java ${fileName}`];
      
      case 'cpp':
        return [...baseArgs, 'gcc:latest', 'sh', '-c', 
          `g++ -o ${fileName} ${fileName}.${extension} && ./${fileName}`];
      
      case 'go':
        return [...baseArgs, 'golang:1.21-alpine', 'go', 'run', `${fileName}.${extension}`];
      
      case 'rust':
        return [...baseArgs, 'rust:1.70-alpine', 'sh', '-c', 
          `rustc ${fileName}.${extension} && ./${fileName}`];
      
      default:
        throw new Error(`Unsupported language: ${language}`);
    }
  }

  private getFileExtension(language: SupportedLanguage): string {
    const extensions: Record<SupportedLanguage, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      go: 'go',
      rust: 'rs',
      php: 'php',
      ruby: 'rb',
      html: 'html',
      css: 'css',
      json: 'json',
      markdown: 'md',
    };

    return extensions[language] || 'txt';
  }

  private async runCommand(
    command: string[],
    input?: string,
    timeout: number = 10000
  ): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    return new Promise((resolve, reject) => {
      const [cmd, ...args] = command;
      const process = spawn(cmd, args);

      let stdout = '';
      let stderr = '';

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        resolve({
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          exitCode: code || 0,
        });
      });

      process.on('error', (error) => {
        reject(error);
      });

      // Send input if provided
      if (input) {
        process.stdin.write(input);
        process.stdin.end();
      }

      // Set timeout
      const timeoutId = setTimeout(() => {
        process.kill('SIGKILL');
        reject(new Error('Execution timeout'));
      }, timeout);

      process.on('close', () => {
        clearTimeout(timeoutId);
      });
    });
  }

  async validateSyntax(code: string, language: string): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    // Simple syntax validation - in a real implementation, you'd use proper parsers
    const errors: string[] = [];
    
    try {
      switch (language) {
        case 'javascript':
        case 'typescript':
          // Basic JS/TS validation
          if (code.includes('console.log(') && !code.includes(')')) {
            errors.push('Unclosed parenthesis in console.log');
          }
          break;
        
        case 'python':
          // Basic Python validation
          const lines = code.split('\n');
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.endsWith(':') && i + 1 < lines.length) {
              const nextLine = lines[i + 1];
              if (nextLine.trim() && !nextLine.startsWith(' ') && !nextLine.startsWith('\t')) {
                errors.push(`Line ${i + 2}: Expected indentation after colon`);
              }
            }
          }
          break;
        
        case 'java':
          // Basic Java validation
          if (!code.includes('public class') && !code.includes('class ')) {
            errors.push('Java code should contain a class declaration');
          }
          break;
      }

      return {
        isValid: errors.length === 0,
        errors,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: ['Syntax validation failed'],
      };
    }
  }

  async getSupportedLanguages(): Promise<SupportedLanguage[]> {
    return [
      'javascript',
      'typescript', 
      'python',
      'java',
      'cpp',
      'go',
      'rust',
    ];
  }

  async getCodeTemplates(language: string): Promise<Array<{ name: string; code: string }>> {
    const templates: Record<string, Array<{ name: string; code: string }>> = {
      javascript: [
        {
          name: 'Hello World',
          code: 'console.log("Hello, World!");'
        },
        {
          name: 'Function',
          code: `function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));`
        },
        {
          name: 'Class',
          code: `class Person {
  constructor(name) {
    this.name = name;
  }
  
  greet() {
    return \`Hello, I'm \${this.name}\`;
  }
}

const person = new Person("Alice");
console.log(person.greet());`
        }
      ],
      python: [
        {
          name: 'Hello World',
          code: 'print("Hello, World!")'
        },
        {
          name: 'Function',
          code: `def greet(name):
    return f"Hello, {name}!"

print(greet("World"))`
        },
        {
          name: 'Class',
          code: `class Person:
    def __init__(self, name):
        self.name = name
    
    def greet(self):
        return f"Hello, I'm {self.name}"

person = Person("Alice")
print(person.greet())`
        }
      ],
      java: [
        {
          name: 'Hello World',
          code: `public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`
        },
        {
          name: 'Class with Method',
          code: `public class Person {
    private String name;
    
    public Person(String name) {
        this.name = name;
    }
    
    public String greet() {
        return "Hello, I'm " + this.name;
    }
    
    public static void main(String[] args) {
        Person person = new Person("Alice");
        System.out.println(person.greet());
    }
}`
        }
      ]
    };

    return templates[language] || [];
  }
}
