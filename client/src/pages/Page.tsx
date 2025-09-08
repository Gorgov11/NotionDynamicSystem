import React, { useEffect } from 'react';
import { useParams } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { BlockEditor } from '@/components/BlockEditor';
import { KanbanBoard } from '@/components/KanbanBoard';
import { UserPresence } from '@/components/UserPresence';
import { Button } from '@/components/ui/button';
import { Share, MoreHorizontal } from 'lucide-react';

export default function Page() {
  const { pageId } = useParams<{ pageId: string }>();
  const { user, isLoading: userLoading } = useAuth();
  const { toast } = useToast();

  const { data: page, error: pageError, isLoading: pageLoading } = useQuery({
    queryKey: ['/api/pages', pageId],
    enabled: !!pageId,
    retry: false,
  });

  const { data: blocks = [] } = useQuery({
    queryKey: ['/api/pages', pageId, 'blocks'],
    enabled: !!pageId && !!page && !page.isDatabase,
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (pageError && isUnauthorizedError(pageError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [pageError, toast]);

  if (userLoading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Page not found</h1>
          <p className="text-muted-foreground">
            The page you're looking for doesn't exist or you don't have access to it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {page.icon && (
                <div className="text-2xl" data-testid="page-icon">
                  {page.icon}
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-foreground" data-testid="page-title">
                  {page.title}
                </h1>
                {page.isDatabase && (
                  <p className="text-sm text-muted-foreground">Database</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <UserPresence pageId={page.id} />
              
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {page.coverImage && (
          <div className="relative h-64 rounded-lg overflow-hidden mb-8 group">
            <img 
              src={page.coverImage}
              alt="Page cover" 
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        {page.isDatabase ? (
          <KanbanBoard pageId={page.id} />
        ) : (
          <BlockEditor pageId={page.id} blocks={blocks} />
        )}
      </div>
    </div>
  );
}
