import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Share, MoreHorizontal, ChevronRight } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { CommandPalette } from '@/components/CommandPalette';
import { KanbanBoard } from '@/components/KanbanBoard';
import { BlockEditor } from '@/components/BlockEditor';
import { UserPresence } from '@/components/UserPresence';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';

export default function Workspace() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const { user, isLoading: userLoading } = useAuth();
  const { currentOrganization, currentPage, setCurrentPage } = useWorkspace();
  const { toast } = useToast();

  const { data: blocks = [] } = useQuery({
    queryKey: ['/api/pages', currentPage?.id, 'blocks'],
    enabled: !!currentPage?.id,
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (!userLoading && !user) {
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
  }, [user, userLoading, toast]);

  if (userLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar onSearchClick={() => setCommandPaletteOpen(true)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-background">
          <div className="flex items-center space-x-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink className="text-muted-foreground">
                    {currentOrganization?.name || 'Workspace'}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {currentPage && (
                  <>
                    <BreadcrumbSeparator>
                      <ChevronRight className="w-4 h-4" />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                      <span className="text-foreground font-medium" data-testid="page-title">
                        {currentPage.title}
                      </span>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          
          <div className="flex items-center space-x-3">
            {currentPage && <UserPresence pageId={currentPage.id} />}
            
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Share className="w-4 h-4 mr-2" />
              Share
            </Button>
            
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-8">
            {currentPage ? (
              <div className="space-y-8">
                {/* Page Header */}
                {(currentPage.coverImage || currentPage.icon || currentPage.title) && (
                  <div className="space-y-6">
                    {/* Cover Image */}
                    {currentPage.coverImage && (
                      <div className="relative h-64 rounded-lg overflow-hidden group">
                        <img 
                          src={currentPage.coverImage}
                          alt="Page cover" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute bottom-4 right-4">
                            <Button variant="secondary" size="sm">
                              Change cover
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Page Title and Icon */}
                    <div className="flex items-start space-x-4">
                      {currentPage.icon && (
                        <div className="text-5xl" data-testid="page-icon">
                          {currentPage.icon}
                        </div>
                      )}
                      <div className="flex-1">
                        <h1 
                          className="text-3xl font-bold text-foreground mb-2" 
                          contentEditable
                          suppressContentEditableWarning
                          data-testid="page-title-editable"
                        >
                          {currentPage.title}
                        </h1>
                        {currentPage.isDatabase && (
                          <p className="text-muted-foreground">
                            Track and manage tasks across sprint cycles
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Page Content */}
                {currentPage.isDatabase ? (
                  <KanbanBoard pageId={currentPage.id} />
                ) : (
                  <BlockEditor 
                    pageId={currentPage.id} 
                    blocks={blocks}
                  />
                )}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">
                    Welcome to your workspace
                  </h2>
                  <p className="text-muted-foreground">
                    Select a page from the sidebar or create a new one to get started.
                  </p>
                  <Button onClick={() => setCommandPaletteOpen(true)} data-testid="create-page-button">
                    Create your first page
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Command Palette */}
      <CommandPalette 
        open={commandPaletteOpen} 
        onOpenChange={setCommandPaletteOpen} 
      />
    </div>
  );
}
