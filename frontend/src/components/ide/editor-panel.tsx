'use client';

import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useTheme } from 'next-themes';
import { useIDEStore } from '@/stores/ide-store';
import { useAI } from '@/hooks/use-ai';
import { useSocket } from '@/hooks/use-socket';
import { getLanguageFromExtension, debounce } from '@ganeshxploit/shared';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { X, Save, Play, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { editor } from 'monaco-editor';
import * as monaco from 'monaco-editor';

export function EditorPanel() {
  const { theme } = useTheme();
  const { 
    openFiles, 
    activeFileId, 
    currentProject,
    setActiveFile,
    closeFile,
    updateFileContent,
    saveFile 
  } = useIDEStore();
  
  const { getCompletion, explainCode } = useAI();
  const socket = useSocket();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const [isAILoading, setIsAILoading] = useState(false);

  const activeFile = openFiles.find(file => file.id === activeFileId);

  // Debounced content change handler
  const debouncedContentChange = debounce((content: string) => {
    if (activeFile) {
      updateFileContent(activeFile.id, content);
      
      // Emit changes to collaborators
      socket?.emit('file_change', {
        projectId: currentProject?.id,
        fileId: activeFile.id,
        content,
        userId: 'current-user' // TODO: Get from auth
      });
    }
  }, 300);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      debouncedContentChange(value);
    }
  };

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;

    // Register AI completion provider
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
      handleAICompletion();
    });

    // Register AI explanation command
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      handleAIExplanation();
    });

    // Register save command
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      handleSave();
    });

    // Register run command
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyR, () => {
      handleRun();
    });
  };

  const handleAICompletion = async () => {
    if (!editorRef.current || !activeFile) return;

    const editor = editorRef.current;
    const position = editor.getPosition();
    const model = editor.getModel();
    
    if (!position || !model) return;

    setIsAILoading(true);
    
    try {
      const textBeforeCursor = model.getValueInRange({
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });

      const completion = await getCompletion({
        prompt: textBeforeCursor,
        language: activeFile.language as any,
        context: model.getValue(),
      });

      if (completion.completion) {
        editor.executeEdits('ai-completion', [{
          range: {
            startLineNumber: position.lineNumber,
            startColumn: position.column,
            endLineNumber: position.lineNumber,
            endColumn: position.column,
          },
          text: completion.completion,
        }]);
      }
    } catch (error) {
      console.error('AI completion failed:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleAIExplanation = async () => {
    if (!editorRef.current || !activeFile) return;

    const editor = editorRef.current;
    const selection = editor.getSelection();
    const model = editor.getModel();
    
    if (!selection || !model) return;

    const selectedText = model.getValueInRange(selection);
    if (!selectedText.trim()) return;

    setIsAILoading(true);
    
    try {
      const explanation = await explainCode(selectedText, activeFile.language as any);
      
      // Show explanation in AI chat
      // TODO: Implement AI chat integration
      console.log('AI Explanation:', explanation);
    } catch (error) {
      console.error('AI explanation failed:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleSave = () => {
    if (activeFile) {
      saveFile(activeFile.id);
    }
  };

  const handleRun = () => {
    if (activeFile) {
      // TODO: Implement code execution
      console.log('Running code:', activeFile.content);
    }
  };

  const handleCloseFile = (fileId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    closeFile(fileId);
  };

  if (openFiles.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-muted/20">
        <div className="text-center">
          <div className="text-4xl mb-4">🚀</div>
          <h3 className="text-lg font-semibold mb-2">Welcome to GaneshXploit AI IDE</h3>
          <p className="text-muted-foreground mb-4">
            Open a file from the sidebar or create a new one to start coding with AI assistance.
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" size="sm">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Features
            </Button>
            <Button variant="outline" size="sm">
              Quick Start
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* File Tabs */}
      <div className="border-b bg-muted/20">
        <Tabs value={activeFileId || ''} onValueChange={setActiveFile}>
          <div className="flex items-center justify-between px-4 py-2">
            <TabsList className="h-8">
              {openFiles.map((file) => (
                <TabsTrigger
                  key={file.id}
                  value={file.id}
                  className="relative group px-3 py-1 text-sm"
                >
                  <span className="mr-2">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-destructive hover:text-destructive-foreground"
                    onClick={(e) => handleCloseFile(file.id, e)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                  {/* Modified indicator */}
                  {file.modified && (
                    <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Editor Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSave}
                disabled={!activeFile?.modified}
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRun}
                disabled={!activeFile}
              >
                <Play className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAICompletion}
                disabled={!activeFile || isAILoading}
              >
                <Sparkles className={cn("w-4 h-4", isAILoading && "animate-spin")} />
              </Button>
            </div>
          </div>

          {/* Editor Content */}
          {openFiles.map((file) => (
            <TabsContent key={file.id} value={file.id} className="mt-0 h-full">
              <div className="h-full">
                <Editor
                  height="100%"
                  language={file.language}
                  value={file.content}
                  theme={theme === 'dark' ? 'vs-dark' : 'light'}
                  onChange={handleEditorChange}
                  onMount={handleEditorDidMount}
                  options={{
                    minimap: { enabled: true },
                    fontSize: 14,
                    fontFamily: 'JetBrains Mono, Fira Code, Monaco, Consolas, monospace',
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    contextmenu: true,
                    quickSuggestions: true,
                    suggestOnTriggerCharacters: true,
                    acceptSuggestionOnEnter: 'on',
                    bracketPairColorization: { enabled: true },
                    guides: {
                      bracketPairs: true,
                      indentation: true,
                    },
                    cursorBlinking: 'smooth',
                    cursorSmoothCaretAnimation: 'on',
                    smoothScrolling: true,
                  }}
                />
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
