'use client';

import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

export default function DebugPage() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Debug Information</h1>
        
        <div className="grid gap-6">
          {/* Session Info */}
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Session Status</h2>
            <div className="space-y-2">
              <p><strong>Status:</strong> {status}</p>
              <p><strong>Has Session:</strong> {session ? 'Yes' : 'No'}</p>
              {session && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Session Data:</h3>
                  <pre className="bg-muted p-4 rounded text-sm overflow-auto">
                    {JSON.stringify(session, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* URL Parameters */}
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">URL Parameters</h2>
            <div className="space-y-2">
              {Array.from(searchParams.entries()).map(([key, value]) => (
                <p key={key}><strong>{key}:</strong> {value}</p>
              ))}
              {searchParams.size === 0 && <p>No URL parameters</p>}
            </div>
          </div>

          {/* Environment Check */}
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Environment Check</h2>
            <div className="space-y-2">
              <p><strong>NEXTAUTH_URL:</strong> {process.env.NEXTAUTH_URL || 'Not set'}</p>
              <p><strong>NODE_ENV:</strong> {process.env.NODE_ENV || 'Not set'}</p>
            </div>
          </div>

          {/* Test Links */}
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Test Links</h2>
            <div className="space-y-2">
              <a href="/api/auth/signin" className="text-blue-600 hover:underline block">
                /api/auth/signin
              </a>
              <a href="/api/auth/providers" className="text-blue-600 hover:underline block">
                /api/auth/providers
              </a>
              <a href="/api/test-env" className="text-blue-600 hover:underline block">
                /api/test-env
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
