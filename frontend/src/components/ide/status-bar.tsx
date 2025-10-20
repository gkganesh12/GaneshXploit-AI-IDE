'use client';

import { useIDEStore } from '@/stores/ide-store';
import { useSocket } from '@/hooks/use-socket';
import { Button } from '@/components/ui/button';
import { 
  Wifi, 
  WifiOff, 
  GitBranch, 
  AlertCircle, 
  CheckCircle, 
  Users,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatusBar() {
  const { activeFileId, openFiles, currentProject } = useIDEStore();
  const { isConnected } = useSocket();

  const activeFile = openFiles.find(file => file.id === activeFileId);
  const modifiedFiles = openFiles.filter(file => file.modified);

  return (
    <div className="h-6 bg-muted/50 border-t flex items-center justify-between px-4 text-xs">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        {/* Connection Status */}
        <div className="flex items-center gap-1">
          {isConnected ? (
            <>
              <Wifi className="w-3 h-3 text-green-500" />
              <span className="text-green-600">Connected</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 text-red-500" />
              <span className="text-red-600">Disconnected</span>
            </>
          )}
        </div>

        {/* Git Branch */}
        <div className="flex items-center gap-1 text-muted-foreground">
          <GitBranch className="w-3 h-3" />
          <span>main</span>
        </div>

        {/* File Status */}
        {modifiedFiles.length > 0 && (
          <div className="flex items-center gap-1 text-yellow-600">
            <AlertCircle className="w-3 h-3" />
            <span>{modifiedFiles.length} unsaved</span>
          </div>
        )}
      </div>

      {/* Center Section */}
      <div className="flex items-center gap-4 text-muted-foreground">
        {activeFile && (
          <>
            <span>{activeFile.name}</span>
            <span>•</span>
            <span className="capitalize">{activeFile.language}</span>
          </>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Collaboration Status */}
        <div className="flex items-center gap-1 text-muted-foreground">
          <Users className="w-3 h-3" />
          <span>1 user</span>
        </div>

        {/* AI Status */}
        <div className="flex items-center gap-1 text-primary">
          <Zap className="w-3 h-3" />
          <span>AI Ready</span>
        </div>

        {/* Project Status */}
        {currentProject && (
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle className="w-3 h-3" />
            <span>Project Loaded</span>
          </div>
        )}
      </div>
    </div>
  );
}
