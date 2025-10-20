'use client';

import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { AlertCircle, Home } from 'lucide-react';
import Link from 'next/link';

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  const getErrorMessage = (error: string | null) => {
    switch (error) {
      case 'Configuration':
        return 'There is a problem with the server configuration. Please contact support.';
      case 'AccessDenied':
        return 'You cancelled the sign-in process or access was denied.';
      case 'Verification':
        return 'The verification token has expired or has already been used.';
      case 'Default':
        return 'An unexpected error occurred during authentication.';
      default:
        return errorDescription || 'An unknown authentication error occurred.';
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border rounded-lg p-6 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-full">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold mb-2">Authentication Error</h1>
        
        <p className="text-muted-foreground mb-6">
          {getErrorMessage(error)}
        </p>

        {error && (
          <div className="mb-6 p-3 bg-muted rounded text-sm text-left">
            <p><strong>Error Code:</strong> {error}</p>
            {errorDescription && (
              <p className="mt-1"><strong>Details:</strong> {errorDescription}</p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <Link href="/" className="w-full">
            <Button className="w-full gap-2">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>

        <div className="mt-6 pt-4 border-t text-sm text-muted-foreground">
          <p>If this problem persists, please check:</p>
          <ul className="mt-2 text-xs space-y-1">
            <li>• GitHub OAuth app configuration</li>
            <li>• Authorization callback URL settings</li>
            <li>• Environment variables</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
