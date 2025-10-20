'use client';

import { useState, useRef, useEffect } from 'react';
import { useAI } from '@/hooks/use-ai';
import { useIDEStore } from '@/stores/ide-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Send, 
  Sparkles, 
  Code, 
  FileText, 
  Bug, 
  Lightbulb,
  Copy,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  type?: 'text' | 'code' | 'suggestion';
}

export function AIChat() {
  const { chatWithAI, explainCode, generateDocumentation, debugCode, isLoading } = useAI();
  const { activeFileId, openFiles, currentProject } = useIDEStore();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'system',
      content: 'Hello! I\'m your AI coding assistant. I can help you with code completion, explanations, debugging, and more. How can I assist you today?',
      timestamp: new Date(),
      type: 'text'
    }
  ]);
  
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeFile = openFiles.find(file => file.id === activeFileId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    addMessage({
      role: 'user',
      content: userMessage,
      type: 'text'
    });

    try {
      // Prepare context
      const context = {
        code: activeFile?.content,
        language: activeFile?.language,
        projectContext: currentProject?.description,
      };

      // Get AI response
      const response = await chatWithAI(userMessage, context);

      // Add AI response
      addMessage({
        role: 'assistant',
        content: response,
        type: 'text'
      });
    } catch (error) {
      console.error('Chat error:', error);
      addMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        type: 'text'
      });
    }
  };

  const handleQuickAction = async (action: string) => {
    if (!activeFile) {
      addMessage({
        role: 'assistant',
        content: 'Please open a file first to use this feature.',
        type: 'text'
      });
      return;
    }

    addMessage({
      role: 'user',
      content: `${action} for ${activeFile.name}`,
      type: 'text'
    });

    try {
      let response = '';
      
      switch (action) {
        case 'Explain Code':
          response = await explainCode(activeFile.content, activeFile.language as any);
          break;
        case 'Generate Docs':
          response = await generateDocumentation(activeFile.content, activeFile.language as any);
          break;
        case 'Debug Help':
          response = await debugCode(activeFile.content, activeFile.language as any);
          break;
        case 'Optimize':
          response = 'Code optimization feature coming soon!';
          break;
        default:
          response = 'Unknown action';
      }

      addMessage({
        role: 'assistant',
        content: response,
        type: action === 'Generate Docs' ? 'code' : 'text'
      });
    } catch (error) {
      console.error('Quick action error:', error);
      addMessage({
        role: 'assistant',
        content: `Sorry, I couldn't ${action.toLowerCase()}. Please try again.`,
        type: 'text'
      });
    }
  };

  const copyToClipboard = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-full bg-muted/20 border-l flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">AI Assistant</h3>
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-2 mt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickAction('Explain Code')}
            disabled={!activeFile || isLoading}
            className="text-xs"
          >
            <Code className="w-3 h-3 mr-1" />
            Explain
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickAction('Generate Docs')}
            disabled={!activeFile || isLoading}
            className="text-xs"
          >
            <FileText className="w-3 h-3 mr-1" />
            Docs
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickAction('Debug Help')}
            disabled={!activeFile || isLoading}
            className="text-xs"
          >
            <Bug className="w-3 h-3 mr-1" />
            Debug
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickAction('Optimize')}
            disabled={!activeFile || isLoading}
            className="text-xs"
          >
            <Lightbulb className="w-3 h-3 mr-1" />
            Optimize
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={cn(
                  "ai-message",
                  message.role === 'user' && "user",
                  message.role === 'assistant' && "assistant",
                  message.role === 'system' && "system"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {message.role === 'assistant' && (
                        <Sparkles className="w-4 h-4 text-primary" />
                      )}
                      <span className="text-xs font-medium capitalize">
                        {message.role === 'system' ? 'AI Assistant' : message.role}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <div className={cn(
                      "text-sm whitespace-pre-wrap",
                      message.type === 'code' && "font-mono bg-muted/50 p-2 rounded border"
                    )}>
                      {message.content}
                    </div>
                  </div>
                  
                  {message.role === 'assistant' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(message.content, message.id)}
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                    >
                      {copiedId === message.id ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ai-message assistant"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary animate-spin" />
                <span className="text-sm">AI is thinking...</span>
              </div>
            </motion.div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI anything about your code..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            size="sm"
            className="px-3"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
