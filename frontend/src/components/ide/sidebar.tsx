'use client';

import { useState } from 'react';
import { useIDEStore } from '@/stores/ide-store';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Files, 
  Search, 
  GitBranch, 
  Settings,
  FolderOpen,
  FileText,
  Plus,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getLanguageFromExtension } from '@ganeshxploit/shared';

export function Sidebar() {
  const { currentProject, openFile } = useIDEStore();
  const [activeTab, setActiveTab] = useState('files');

  const handleFileClick = (file: any) => {
    openFile(file);
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    
    // Return appropriate icon based on file extension
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
        return '📄';
      case 'py':
        return '🐍';
      case 'java':
        return '☕';
      case 'cpp':
      case 'c':
        return '⚡';
      case 'html':
        return '🌐';
      case 'css':
        return '🎨';
      case 'json':
        return '📋';
      case 'md':
        return '📝';
      default:
        return '📄';
    }
  };

  return (
    <div className="h-full bg-muted/20 border-r flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">
            {currentProject?.name || 'No Project'}
          </h2>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Sidebar Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-4 h-12 bg-transparent">
          <TabsTrigger value="files" className="p-2">
            <Files className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="search" className="p-2">
            <Search className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="git" className="p-2">
            <GitBranch className="h-4 w-4" />
          </TabsTrigger>
          <TabsTrigger value="settings" className="p-2">
            <Settings className="h-4 w-4" />
          </TabsTrigger>
        </TabsList>

        {/* Files Tab */}
        <TabsContent value="files" className="flex-1 mt-0">
          <div className="p-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Files
              </span>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            
            {currentProject?.files ? (
              <div className="space-y-1">
                {currentProject.files.map((file) => (
                  <div
                    key={file.id}
                    className={cn(
                      "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-accent/50 transition-colors text-sm",
                      "file-tree-item"
                    )}
                    onClick={() => handleFileClick(file)}
                  >
                    <span className="text-base">{getFileIcon(file.name)}</span>
                    <span className="flex-1 truncate">{file.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FolderOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No files in project</p>
                <Button variant="ghost" size="sm" className="mt-2">
                  <Plus className="h-4 w-4 mr-2" />
                  New File
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Search Tab */}
        <TabsContent value="search" className="flex-1 mt-0">
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Search functionality</p>
              <p className="text-xs">Coming soon...</p>
            </div>
          </div>
        </TabsContent>

        {/* Git Tab */}
        <TabsContent value="git" className="flex-1 mt-0">
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <GitBranch className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Git integration</p>
              <p className="text-xs">Coming soon...</p>
            </div>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="flex-1 mt-0">
          <div className="p-4">
            <div className="text-center py-8 text-muted-foreground">
              <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">IDE Settings</p>
              <p className="text-xs">Coming soon...</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
