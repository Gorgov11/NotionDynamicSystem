import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Search, Plus, FileText, Database, Calendar, Users } from 'lucide-react';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const { currentOrganization } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPageMutation = useMutation({
    mutationFn: async (data: { title: string; isDatabase?: boolean }) => {
      if (!currentOrganization) throw new Error('No organization selected');
      
      return await apiRequest('POST', '/api/pages', {
        title: data.title,
        organizationId: currentOrganization.id,
        isDatabase: data.isDatabase || false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations'] });
      toast({ title: 'Success', description: 'Page created successfully' });
      onOpenChange(false);
      setSearch('');
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const commands = [
    {
      id: 'new-page',
      title: 'Create new page',
      icon: <Plus className="w-4 h-4" />,
      shortcut: '⌘N',
      action: () => createPageMutation.mutate({ title: 'Untitled' }),
    },
    {
      id: 'new-database',
      title: 'Create database',
      icon: <Database className="w-4 h-4" />,
      action: () => createPageMutation.mutate({ title: 'Untitled Database', isDatabase: true }),
    },
    {
      id: 'new-calendar',
      title: 'Create calendar',
      icon: <Calendar className="w-4 h-4" />,
      action: () => createPageMutation.mutate({ title: 'Calendar', isDatabase: true }),
    },
  ];

  const filteredCommands = commands.filter(command =>
    command.title.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0" data-testid="command-palette">
        <DialogTitle className="sr-only">Command Palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search for commands and create new pages or databases
        </DialogDescription>
        <div className="flex items-center px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground mr-3" />
          <Input
            placeholder="Search or ask me anything..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
            data-testid="command-palette-input"
          />
          <span className="text-xs text-muted-foreground ml-2">ESC</span>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          <div className="p-2">
            <div className="text-xs text-muted-foreground px-2 py-1 font-medium uppercase">
              Suggestions
            </div>
            <div className="space-y-1">
              {filteredCommands.map((command) => (
                <button
                  key={command.id}
                  onClick={command.action}
                  className="w-full flex items-center px-3 py-2 rounded-md hover:bg-accent cursor-pointer text-left"
                  data-testid={`command-${command.id}`}
                  disabled={createPageMutation.isPending}
                >
                  {command.icon}
                  <span className="ml-3">{command.title}</span>
                  {command.shortcut && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {command.shortcut}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          
          {search && (
            <div className="p-2">
              <div className="text-xs text-muted-foreground px-2 py-1 font-medium uppercase">
                Recent Pages
              </div>
              <div className="space-y-1">
                <div className="flex items-center px-3 py-2 rounded-md hover:bg-accent cursor-pointer">
                  <FileText className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span>Product Strategy</span>
                  <span className="ml-auto text-xs text-muted-foreground">General</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
