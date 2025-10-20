'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

// Simple implementation of resizable panels for the IDE
// In a real app, you'd use the actual react-resizable-panels library

interface ResizablePanelGroupProps {
  direction: 'horizontal' | 'vertical';
  children: React.ReactNode;
  className?: string;
}

interface ResizablePanelProps {
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  children: React.ReactNode;
  className?: string;
}

interface ResizableHandleProps {
  className?: string;
}

export function ResizablePanelGroup({ 
  direction, 
  children, 
  className 
}: ResizablePanelGroupProps) {
  return (
    <div 
      className={cn(
        'flex h-full w-full',
        direction === 'horizontal' ? 'flex-row' : 'flex-col',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ResizablePanel({ 
  defaultSize = 50, 
  children, 
  className 
}: ResizablePanelProps) {
  return (
    <div 
      className={cn('flex-1', className)}
      style={{ flexBasis: `${defaultSize}%` }}
    >
      {children}
    </div>
  );
}

export function ResizableHandle({ className }: ResizableHandleProps) {
  return (
    <div 
      className={cn(
        'bg-border hover:bg-accent transition-colors cursor-col-resize',
        className
      )}
    />
  );
}
