import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Home, 
  Inbox, 
  Plus,
  ChevronRight,
  ChevronDown,
  FileText,
  Database,
  Calendar,
  StickyNote,
  User,
  Settings
} from 'lucide-react';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { type Page } from '@shared/schema';

interface SidebarProps {
  onSearchClick: () => void;
}

export function Sidebar({ onSearchClick }: SidebarProps) {
  const { user } = useAuth();
  const { currentOrganization, setCurrentPage } = useWorkspace();
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const { data: pages = [] } = useQuery<Page[]>({
    queryKey: ['/api/organizations', currentOrganization?.id, 'pages'],
    enabled: !!currentOrganization,
    retry: false,
  });

  const togglePageExpanded = (pageId: string) => {
    const newExpanded = new Set(expandedPages);
    if (newExpanded.has(pageId)) {
      newExpanded.delete(pageId);
    } else {
      newExpanded.add(pageId);
    }
    setExpandedPages(newExpanded);
  };

  const getPageIcon = (page: Page) => {
    if (page.icon) return page.icon;
    if (page.isDatabase) return <Database className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const workspacePages = Array.isArray(pages) ? pages.filter((page: Page) => !page.parentId) : [];
  const privatePages = Array.isArray(pages) ? pages.filter((page: Page) => page.createdBy === user?.id) : [];

  return (
    <div className="w-60 bg-secondary border-r border-border flex flex-col h-full">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded" />
            <span className="font-semibold" data-testid="workspace-name">
              {currentOrganization?.name || 'Select Workspace'}
            </span>
          </div>
          <Button variant="ghost" size="sm">
            <ChevronDown className="w-3 h-3" />
          </Button>
        </div>
        
        {user && (
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Avatar className="w-6 h-6">
              <AvatarImage src={user.profileImageUrl || ''} />
              <AvatarFallback>
                {user.firstName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <span data-testid="user-name">
              {user.firstName && user.lastName 
                ? `${user.firstName} ${user.lastName}`
                : user.email
              }
            </span>
          </div>
        )}
      </div>

      {/* Sidebar Navigation */}
      <div className="px-4 py-2">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start px-2 py-1.5 text-sm h-auto"
            onClick={onSearchClick}
            data-testid="sidebar-search"
          >
            <Search className="w-4 h-4 mr-3" />
            <span>Search</span>
            <span className="ml-auto text-xs text-muted-foreground">⌘K</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start px-2 py-1.5 text-sm h-auto"
            data-testid="sidebar-home"
          >
            <Home className="w-4 h-4 mr-3" />
            <span>Home</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start px-2 py-1.5 text-sm h-auto"
            data-testid="sidebar-inbox"
          >
            <Inbox className="w-4 h-4 mr-3" />
            <span>Inbox</span>
            <span className="ml-auto text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
              3
            </span>
          </Button>
        </div>
      </div>

      {/* Workspace Tree */}
      <div className="flex-1 overflow-y-auto px-4">
        <div className="py-2">
          <div className="text-xs text-muted-foreground px-2 py-1 font-medium uppercase">
            Workspace
          </div>
          
          <div className="mt-1 space-y-1">
            {workspacePages.map((page: Page) => (
              <div key={page.id} className="group">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start px-2 py-1 text-sm h-auto hover:bg-accent"
                  onClick={() => setCurrentPage(page)}
                  data-testid={`page-${page.id}`}
                >
                  <button
                    className="w-4 h-4 mr-1 flex items-center justify-center opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePageExpanded(page.id);
                    }}
                  >
                    {expandedPages.has(page.id) ? (
                      <ChevronDown className="w-3 h-3" />
                    ) : (
                      <ChevronRight className="w-3 h-3" />
                    )}
                  </button>
                  
                  <div className="w-4 h-4 mr-2 flex items-center justify-center">
                    {typeof page.icon === 'string' ? (
                      <span className="text-sm">{page.icon}</span>
                    ) : (
                      getPageIcon(page)
                    )}
                  </div>
                  
                  <span>{page.title}</span>
                </Button>
              </div>
            ))}
          </div>
        </div>
        
        <div className="py-2 border-t border-border mt-4">
          <div className="text-xs text-muted-foreground px-2 py-1 font-medium uppercase">
            Private
          </div>
          
          <div className="mt-1 space-y-1">
            {privatePages.map((page: Page) => (
              <div key={page.id} className="group">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start px-2 py-1 text-sm h-auto hover:bg-accent"
                  onClick={() => setCurrentPage(page)}
                  data-testid={`private-page-${page.id}`}
                >
                  <button className="w-4 h-4 mr-1 opacity-0 group-hover:opacity-100">
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  
                  <User className="w-4 h-4 mr-2" />
                  <span>{page.title}</span>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex -space-x-2">
            <Avatar className="w-6 h-6 border-2 border-background">
              <AvatarImage src={user?.profileImageUrl || ''} />
              <AvatarFallback className="text-xs">
                {user?.firstName?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <Avatar className="w-6 h-6 border-2 border-background">
              <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 rounded-full" />
            </Avatar>
            <Avatar className="w-6 h-6 border-2 border-background">
              <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full" />
            </Avatar>
          </div>
          
          <Button variant="ghost" size="sm" data-testid="sidebar-settings">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
