'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Github, Loader2 } from 'lucide-react';

export default function SimpleAuthPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleMockSignIn = async () => {
    setIsLoading(true);
    
    try {
      // Call our mock signin endpoint
      const response = await fetch('/api/auth/mock-signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Store mock session in localStorage for development
        const userData = {
          id: '1',
          name: 'Ganesh Khetawat',
          email: 'ganesh@example.com',
          image: 'https://github.com/gkganesh12.png',
          githubId: 'gkganesh12'
        };
        
        localStorage.setItem('mock-session', JSON.stringify(userData));
        
        // Redirect to IDE
        router.push('/ide');
      } else {
        console.error('Mock signin failed');
      }
    } catch (error) {
      console.error('Error during mock signin:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border rounded-lg p-8 text-center">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">GaneshXploit AI IDE</h1>
          <p className="text-muted-foreground">
            Development Mode Authentication
          </p>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={handleMockSignIn}
            disabled={isLoading}
            className="w-full gap-2"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Github className="w-4 h-4" />
            )}
            {isLoading ? 'Signing in...' : 'Continue to IDE (Dev Mode)'}
          </Button>

          <div className="text-xs text-muted-foreground">
            <p>This is a development authentication bypass.</p>
            <p>In production, this would use GitHub OAuth.</p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t">
          <p className="text-sm text-muted-foreground mb-2">
            Having OAuth issues?
          </p>
          <p className="text-xs text-muted-foreground">
            Use this temporary signin to access the IDE while we fix the GitHub OAuth configuration.
          </p>
        </div>
      </div>
    </div>
  );
}
