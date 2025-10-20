'use client';

import { useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Chrome, Sparkles, Code, Zap, Users, Shield, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';

export function LandingPage() {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const searchParams = useSearchParams();

  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signIn('google', { callbackUrl: '/ide' });
    } catch (error) {
      console.error('Sign in failed:', error);
      setIsSigningIn(false);
    }
  };

  const features = [
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'AI-Powered Coding',
      description: 'Get intelligent code completions, explanations, and suggestions powered by advanced AI models.',
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: 'Full IDE Experience',
      description: 'Complete development environment with syntax highlighting, debugging, and integrated terminal.',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Lightning Fast',
      description: 'Built with modern web technologies for blazing fast performance and smooth user experience.',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Real-time Collaboration',
      description: 'Work together with your team in real-time with live cursor tracking and synchronized editing.',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Secure Execution',
      description: 'Run code safely in isolated Docker containers with built-in security and resource management.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">GaneshXploit AI IDE</span>
          </div>
          
          <Button 
            onClick={handleSignIn} 
            disabled={isSigningIn}
            className="gap-2"
          >
            <Chrome className="w-4 h-4" />
            {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Code with AI
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            The next-generation IDE that combines the power of AI with a beautiful, 
            collaborative coding environment. Build faster, debug smarter, learn continuously.
          </p>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg max-w-md mx-auto">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Authentication Error</span>
              </div>
              <p className="text-sm text-red-600 dark:text-red-300 mt-1">
                {error === 'Configuration' 
                  ? 'GitHub OAuth configuration error. Please check your settings.' 
                  : errorDescription || 'An error occurred during sign in. Please try again.'}
              </p>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              onClick={handleSignIn}
              disabled={isSigningIn}
              className="gap-2 text-lg px-8 py-6"
            >
              <Chrome className="w-5 h-5" />
              {isSigningIn ? 'Signing in...' : 'Get Started Free'}
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </div>

          {/* Demo Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative max-w-6xl mx-auto"
          >
            <div className="bg-card border rounded-lg shadow-2xl overflow-hidden">
              <div className="bg-muted/50 px-4 py-2 flex items-center gap-2 border-b">
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-sm text-muted-foreground ml-4">GaneshXploit AI IDE</span>
              </div>
              <div className="aspect-video bg-gradient-to-br from-muted/20 to-muted/40 flex items-center justify-center">
                <div className="text-center">
                  <Code className="w-16 h-16 mx-auto mb-4 text-primary" />
                  <p className="text-lg text-muted-foreground">Interactive IDE Preview</p>
                  <p className="text-sm text-muted-foreground/60">Sign in to experience the full IDE</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything you need to code
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive development environment designed for modern developers
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="text-primary mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-card border rounded-lg p-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to revolutionize your coding?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of developers who are already coding faster and smarter with AI assistance.
          </p>
          <Button 
            size="lg" 
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="gap-2 text-lg px-8 py-6"
          >
            <Chrome className="w-5 h-5" />
            {isSigningIn ? 'Signing in...' : 'Start Coding Now'}
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/20">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">GaneshXploit AI IDE</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built with ❤️ by Ganesh Khetawat • Powered by AI
          </p>
        </div>
      </footer>
    </div>
  );
}
