import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { 
  Columns, 
  Table, 
  Calendar, 
  Grid3X3, 
  Filter, 
  ArrowUpDown, 
  Plus, 
  MoreHorizontal,
  GripVertical,
  MessageCircle
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { type DatabaseRow } from '@shared/schema';
import { useWebSocket } from '@/hooks/useWebSocket';

interface KanbanBoardProps {
  pageId: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  tasks: DatabaseRow[];
}

export function KanbanBoard({ pageId }: KanbanBoardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { sendMessage } = useWebSocket();
  const [draggedTask, setDraggedTask] = useState<DatabaseRow | null>(null);

  const { data: rows = [] } = useQuery<DatabaseRow[]>({
    queryKey: ['/api/pages', pageId, 'database-rows'],
    enabled: !!pageId,
    retry: false,
  });

  const updateRowMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest('PATCH', `/api/database-rows/${id}`, { data, pageId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pages', pageId, 'database-rows'] });
      sendMessage({
        type: 'block_update',
        data: { pageId, type: 'database_row_update' },
      });
    },
  });

  const createRowMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/database-rows', {
        pageId,
        data,
        position: rows.length,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pages', pageId, 'database-rows'] });
      toast({ title: 'Success', description: 'Task created successfully' });
    },
  });

  // Group tasks by status
  const columns: KanbanColumn[] = [
    {
      id: 'todo',
      title: 'To Do',
      color: 'bg-gray-400',
      tasks: Array.isArray(rows) ? rows.filter((row: DatabaseRow) => (row.data as any)?.status === 'todo') : [],
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      color: 'bg-yellow-400',
      tasks: Array.isArray(rows) ? rows.filter((row: DatabaseRow) => (row.data as any)?.status === 'in_progress') : [],
    },
    {
      id: 'in_review',
      title: 'In Review',
      color: 'bg-blue-400',
      tasks: Array.isArray(rows) ? rows.filter((row: DatabaseRow) => (row.data as any)?.status === 'in_review') : [],
    },
    {
      id: 'done',
      title: 'Done',
      color: 'bg-green-400',
      tasks: Array.isArray(rows) ? rows.filter((row: DatabaseRow) => (row.data as any)?.status === 'done') : [],
    },
  ];

  const handleDragStart = (task: DatabaseRow) => {
    setDraggedTask(task);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleDrop = useCallback((columnId: string) => {
    if (!draggedTask) return;

    const newData = { ...draggedTask.data, status: columnId };
    updateRowMutation.mutate({ id: draggedTask.id, data: newData });
  }, [draggedTask, updateRowMutation]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'backend':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'frontend':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'database':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'security':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Database Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 bg-secondary rounded-lg p-1">
            <Button variant="ghost" size="sm" className="bg-background text-foreground shadow-sm">
              <Columns className="w-4 h-4 mr-2" />
              Board
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <Table className="w-4 h-4 mr-2" />
              Table
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              Calendar
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <Grid3X3 className="w-4 h-4 mr-2" />
              Gallery
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Sort
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            size="sm" 
            onClick={() => createRowMutation.mutate({ 
              title: 'New Task',
              status: 'todo',
              priority: 'medium'
            })}
            disabled={createRowMutation.isPending}
            data-testid="create-task-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            New
          </Button>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex space-x-6 overflow-x-auto pb-4">
        {columns.map((column) => (
          <div key={column.id} className="flex-shrink-0 w-80">
            <Card className="bg-card shadow-sm border border-border">
              <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 ${column.color} rounded-full`} />
                  <span className="font-medium text-sm">{column.title}</span>
                  <Badge variant="secondary" className="text-xs">
                    {column.tasks.length}
                  </Badge>
                </div>
                <Button variant="ghost" size="sm">
                  <Plus className="w-3 h-3" />
                </Button>
              </CardHeader>
              
              <CardContent 
                className="p-3 space-y-3 min-h-[400px]"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                }}
                onDragLeave={(e) => {
                  e.currentTarget.style.background = '';
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.background = '';
                  handleDrop(column.id);
                }}
              >
                {column.tasks.map((task) => (
                  <Card
                    key={task.id}
                    className="bg-background border border-border hover:shadow-sm cursor-pointer group"
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    onDragEnd={handleDragEnd}
                    data-testid={`task-card-${task.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-sm font-medium text-foreground">
                          {task.data?.title || 'Untitled Task'}
                        </h3>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="opacity-0 group-hover:opacity-100 p-1"
                        >
                          <GripVertical className="w-3 h-3" />
                        </Button>
                      </div>
                      
                      {task.data?.description && (
                        <p className="text-xs text-muted-foreground mb-3">
                          {task.data.description}
                        </p>
                      )}
                      
                      {task.data?.progress !== undefined && task.data?.status === 'in_progress' && (
                        <div className="mb-2">
                          <Progress value={task.data.progress || 0} className="h-1.5" />
                          <span className="text-xs text-muted-foreground mt-1 block">
                            {task.data.progress || 0}% complete
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {task.data?.category && (
                            <Badge className={`text-xs px-2 py-1 ${getCategoryColor(task.data.category)}`}>
                              {task.data.category}
                            </Badge>
                          )}
                          {task.data?.priority && (
                            <span className="text-xs text-muted-foreground capitalize">
                              {task.data.priority}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {task.data?.comments > 0 && (
                            <div className="flex items-center space-x-1">
                              <MessageCircle className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {task.data.comments}
                              </span>
                            </div>
                          )}
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="text-xs">
                              {task.data?.assignee?.[0]?.toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
