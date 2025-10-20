'use client';

import { useState, useEffect } from 'react';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/lib/react-resizable-panels';
import { Sidebar } from './sidebar';
import { EditorPanel } from './editor-panel';
import { AIChat } from './ai-chat';
import { Terminal } from './terminal';
import { StatusBar } from './status-bar';
import { TopBar } from './top-bar';
import { useIDEStore } from '@/stores/ide-store';
import { useSocket } from '@/hooks/use-socket';
import { cn } from '@/lib/utils';

export function IDELayout() {
  const { 
    sidebarVisible, 
    chatVisible, 
    terminalVisible,
    currentProject,
    setCurrentProject 
  } = useIDEStore();
  
  const socket = useSocket();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize IDE
    const initializeIDE = async () => {
      try {
        // Load user's projects and settings
        if (!currentProject) {
          // Create a default project if none exists
          const defaultProject = {
            id: 'default',
            name: 'My First Project',
            description: 'Welcome to GaneshXploit AI IDE!',
            userId: 'user',
            isPublic: false,
            files: [
              {
                id: 'welcome',
                name: 'welcome.js',
                path: '/welcome.js',
                content: `// Welcome to GaneshXploit AI IDE! 🚀
// This is your AI-powered coding environment

console.log("Hello, World!");

// Try these AI features:
// 1. Type '//' and ask a question for AI help
// 2. Select code and press Ctrl+K for AI explanation
// 3. Use Ctrl+Space for intelligent autocomplete

function greetUser(name) {
  return \`Hello, \${name}! Ready to code with AI?\`;
}

const message = greetUser("Developer");
console.log(message);

// Start coding and let AI assist you!`,
                language: 'javascript',
                projectId: 'default',
                createdAt: new Date(),
                updatedAt: new Date(),
              }
            ],
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          setCurrentProject(defaultProject);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize IDE:', error);
        setIsLoading(false);
      }
    };

    initializeIDE();
  }, [currentProject, setCurrentProject]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading IDE...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <TopBar />
      
      <div className="flex-1 flex overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Sidebar */}
          {sidebarVisible && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={40}>
                <Sidebar />
              </ResizablePanel>
              <ResizableHandle className="w-1 bg-border hover:bg-accent transition-colors" />
            </>
          )}

          {/* Main Editor Area */}
          <ResizablePanel defaultSize={chatVisible ? 60 : 80}>
            <ResizablePanelGroup direction="vertical">
              {/* Editor */}
              <ResizablePanel defaultSize={terminalVisible ? 70 : 100}>
                <EditorPanel />
              </ResizablePanel>

              {/* Terminal */}
              {terminalVisible && (
                <>
                  <ResizableHandle className="h-1 bg-border hover:bg-accent transition-colors" />
                  <ResizablePanel defaultSize={30} minSize={20}>
                    <Terminal />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>

          {/* AI Chat Panel */}
          {chatVisible && (
            <>
              <ResizableHandle className="w-1 bg-border hover:bg-accent transition-colors" />
              <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
                <AIChat />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      <StatusBar />
    </div>
  );
}
