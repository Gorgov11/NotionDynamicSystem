import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, Database, Zap, Shield, Globe } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-6xl font-bold text-foreground">
                Your team's
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                  {' '}workspace
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                A connected workspace where better, faster work happens. Collaborate in real-time, 
                organize with databases, and build the future together.
              </p>
            </div>
            
            <div className="flex items-center justify-center space-x-4">
              <Button size="lg" className="px-8" data-testid="login-button">
                <a href="/api/login" className="flex items-center space-x-2">
                  <span>Get started</span>
                  <span className="text-sm opacity-75">→</span>
                </a>
              </Button>
              
              <Button variant="outline" size="lg" className="px-8">
                Learn more
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-bold text-foreground">Everything you need</h2>
          <p className="text-lg text-muted-foreground">
            Powerful building blocks for your team's productivity
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>Block-based Editor</CardTitle>
              <CardDescription>
                Create rich documents with our intuitive block-based editor. 
                Mix text, images, databases, and more.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Real-time Collaboration</CardTitle>
              <CardDescription>
                Work together in real-time. See who's online, track changes, 
                and collaborate seamlessly across your team.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Powerful Databases</CardTitle>
              <CardDescription>
                Create custom databases with multiple views: tables, kanban boards, 
                calendars, and galleries.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <CardTitle>Lightning Fast</CardTitle>
              <CardDescription>
                Built for speed with optimistic updates, intelligent caching, 
                and real-time synchronization.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <CardTitle>Enterprise Security</CardTitle>
              <CardDescription>
                Role-based permissions, audit logs, and enterprise-grade security 
                to keep your data safe.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <CardTitle>Public Sharing</CardTitle>
              <CardDescription>
                Share your work with the world. Create public pages and 
                collaborate with external stakeholders.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-muted/50 border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-foreground">
                Ready to get started?
              </h2>
              <p className="text-lg text-muted-foreground">
                Join thousands of teams already using our platform to build better together.
              </p>
            </div>
            
            <Button size="lg" className="px-12" data-testid="cta-login-button">
              <a href="/api/login" className="flex items-center space-x-2">
                <span>Start building</span>
                <span className="text-sm opacity-75">→</span>
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
