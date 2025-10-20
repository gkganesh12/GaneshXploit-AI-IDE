'use client';

import { useSession, signOut } from 'next-auth/react';
import { useTheme } from 'next-themes';
import { useIDEStore } from '@/stores/ide-store';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  Menu, 
  MessageSquare, 
  Terminal, 
  Sun, 
  Moon, 
  User, 
  LogOut,
  Settings,
  Save,
  Play
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function TopBar() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const { 
    sidebarVisible, 
    chatVisible, 
    terminalVisible,
    setSidebarVisible,
    setChatVisible,
    setTerminalVisible,
    currentProject
  } = useIDEStore();

  const handleSaveAll = () => {
    // TODO: Implement save all files
    console.log('Saving all files...');
  };

  const handleRunProject = () => {
    // TODO: Implement run project
    console.log('Running project...');
  };

  return (
    <div className="h-12 bg-background border-b flex items-center justify-between px-4">
      {/* Left Section */}
      <div className="flex items-center gap-2">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-4">
          <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm hidden sm:block">GaneshXploit IDE</span>
        </div>

        {/* View Toggle Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant={sidebarVisible ? "default" : "ghost"}
            size="sm"
            onClick={() => setSidebarVisible(!sidebarVisible)}
            className="h-8 w-8 p-0"
          >
            <Menu className="h-4 w-4" />
          </Button>
          
          <Button
            variant={chatVisible ? "default" : "ghost"}
            size="sm"
            onClick={() => setChatVisible(!chatVisible)}
            className="h-8 w-8 p-0"
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
          
          <Button
            variant={terminalVisible ? "default" : "ghost"}
            size="sm"
            onClick={() => setTerminalVisible(!terminalVisible)}
            className="h-8 w-8 p-0"
          >
            <Terminal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Center Section - Project Info */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-sm text-muted-foreground">
          {currentProject ? (
            <span className="flex items-center gap-2">
              <span className="hidden sm:inline">Project:</span>
              <span className="font-medium">{currentProject.name}</span>
            </span>
          ) : (
            <span>No project selected</span>
          )}
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        {/* Action Buttons */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSaveAll}
          className="h-8 gap-1 hidden sm:flex"
        >
          <Save className="h-3 w-3" />
          <span className="text-xs">Save All</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleRunProject}
          className="h-8 gap-1 hidden sm:flex"
        >
          <Play className="h-3 w-3" />
          <span className="text-xs">Run</span>
        </Button>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-8 w-8 p-0"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 rounded-full p-0">
              <Avatar className="h-8 w-8">
                <AvatarImage 
                  src={session?.user?.image || ''} 
                  alt={session?.user?.name || 'User'} 
                />
                <AvatarFallback>
                  {session?.user?.name?.[0]?.toUpperCase() || <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                {session?.user?.name && (
                  <p className="font-medium">{session.user.name}</p>
                )}
                {session?.user?.email && (
                  <p className="w-[200px] truncate text-sm text-muted-foreground">
                    {session.user.email}
                  </p>
                )}
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => signOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
