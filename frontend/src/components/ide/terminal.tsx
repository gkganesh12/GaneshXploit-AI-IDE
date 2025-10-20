'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Terminal as TerminalIcon, 
  X, 
  Plus, 
  Settings,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface TerminalSession {
  id: string;
  name: string;
  history: TerminalLine[];
  currentDirectory: string;
}

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

export function Terminal() {
  const [sessions, setSessions] = useState<TerminalSession[]>([
    {
      id: '1',
      name: 'Terminal 1',
      history: [
        {
          id: '1',
          type: 'output',
          content: 'Welcome to GaneshXploit AI IDE Terminal\nType "help" for available commands.',
          timestamp: new Date(),
        }
      ],
      currentDirectory: '~/project',
    }
  ]);
  
  const [activeSessionId, setActiveSessionId] = useState('1');
  const [input, setInput] = useState('');
  const [isMaximized, setIsMaximized] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  useEffect(() => {
    // Auto-focus input when terminal becomes active
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [activeSessionId]);

  useEffect(() => {
    // Auto-scroll to bottom when new content is added
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession?.history]);

  const addLine = (sessionId: string, line: Omit<TerminalLine, 'id' | 'timestamp'>) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? {
            ...session,
            history: [...session.history, {
              ...line,
              id: Date.now().toString(),
              timestamp: new Date(),
            }]
          }
        : session
    ));
  };

  const executeCommand = async (command: string) => {
    if (!activeSession) return;

    // Add input line to history
    addLine(activeSession.id, {
      type: 'input',
      content: `${activeSession.currentDirectory} $ ${command}`,
    });

    // Clear input
    setInput('');

    // Simulate command execution
    await simulateCommand(command, activeSession.id);
  };

  const simulateCommand = async (command: string, sessionId: string) => {
    // Add a small delay to simulate processing
    await new Promise(resolve => setTimeout(resolve, 100));

    const cmd = command.trim().toLowerCase();
    let output = '';
    let type: 'output' | 'error' = 'output';

    switch (cmd) {
      case 'help':
        output = `Available commands:
  help          - Show this help message
  ls            - List files and directories
  pwd           - Print working directory
  clear         - Clear terminal
  node --version - Show Node.js version
  npm --version - Show npm version
  git status    - Show git status
  echo <text>   - Echo text
  date          - Show current date and time`;
        break;

      case 'ls':
        output = `package.json
src/
node_modules/
README.md
.gitignore
tsconfig.json`;
        break;

      case 'pwd':
        output = '/Users/ganesh/projects/ganeshxploit-ai-ide';
        break;

      case 'clear':
        setSessions(prev => prev.map(session => 
          session.id === sessionId 
            ? { ...session, history: [] }
            : session
        ));
        return;

      case 'node --version':
        output = 'v18.17.0';
        break;

      case 'npm --version':
        output = '9.6.7';
        break;

      case 'git status':
        output = `On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working directory)

        modified:   src/components/ide/editor-panel.tsx
        modified:   src/stores/ide-store.ts

no changes added to commit (use "git add" or "git commit -a")`;
        break;

      case 'date':
        output = new Date().toString();
        break;

      default:
        if (cmd.startsWith('echo ')) {
          output = command.substring(5);
        } else {
          output = `Command not found: ${command}`;
          type = 'error';
        }
    }

    addLine(sessionId, { type, content: output });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (input.trim()) {
        executeCommand(input);
      }
    }
  };

  const createNewSession = () => {
    const newId = (sessions.length + 1).toString();
    const newSession: TerminalSession = {
      id: newId,
      name: `Terminal ${newId}`,
      history: [{
        id: '1',
        type: 'output',
        content: 'New terminal session started.',
        timestamp: new Date(),
      }],
      currentDirectory: '~/project',
    };
    
    setSessions(prev => [...prev, newSession]);
    setActiveSessionId(newId);
  };

  const closeSession = (sessionId: string) => {
    if (sessions.length === 1) return; // Don't close the last session
    
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    
    if (activeSessionId === sessionId) {
      const remainingSessions = sessions.filter(s => s.id !== sessionId);
      setActiveSessionId(remainingSessions[0]?.id || '');
    }
  };

  return (
    <div className={cn(
      "bg-black text-green-400 font-mono text-sm flex flex-col",
      isMaximized ? "fixed inset-0 z-50" : "h-full"
    )}>
      {/* Terminal Header */}
      <div className="bg-gray-900 border-b border-gray-700 p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4" />
          <span className="text-gray-300 text-xs font-medium">Terminal</span>
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={createNewSession}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <Plus className="w-3 h-3" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMaximized(!isMaximized)}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            {isMaximized ? (
              <Minimize2 className="w-3 h-3" />
            ) : (
              <Maximize2 className="w-3 h-3" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <Settings className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Terminal Tabs */}
      <Tabs value={activeSessionId} onValueChange={setActiveSessionId} className="flex-1 flex flex-col">
        <TabsList className="bg-gray-800 border-b border-gray-700 rounded-none h-8 p-0">
          {sessions.map((session) => (
            <TabsTrigger
              key={session.id}
              value={session.id}
              className="relative group px-3 py-1 text-xs text-gray-400 data-[state=active]:text-green-400 data-[state=active]:bg-gray-700 rounded-none border-r border-gray-600 last:border-r-0"
            >
              <span>{session.name}</span>
              {sessions.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeSession(session.id);
                  }}
                  className="h-4 w-4 p-0 ml-2 opacity-0 group-hover:opacity-100 hover:bg-red-600 hover:text-white"
                >
                  <X className="h-2 w-2" />
                </Button>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Terminal Content */}
        {sessions.map((session) => (
          <TabsContent key={session.id} value={session.id} className="flex-1 flex flex-col mt-0">
            <div className="flex-1 p-4 overflow-hidden">
              <ScrollArea className="h-full" ref={scrollRef}>
                <div className="space-y-1">
                  {session.history.map((line) => (
                    <div
                      key={line.id}
                      className={cn(
                        "whitespace-pre-wrap break-words",
                        line.type === 'input' && "text-white",
                        line.type === 'output' && "text-green-400",
                        line.type === 'error' && "text-red-400"
                      )}
                    >
                      {line.content}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Input Line */}
            <div className="border-t border-gray-700 p-4">
              <div className="flex items-center gap-2">
                <span className="text-blue-400 shrink-0">
                  {session.currentDirectory} $
                </span>
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 bg-transparent border-none text-green-400 focus:ring-0 focus:border-none p-0 h-auto"
                  placeholder="Type a command..."
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
