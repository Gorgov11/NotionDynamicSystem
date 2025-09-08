import React, { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useWebSocket } from '@/hooks/useWebSocket';

interface PresenceUser {
  id: string;
  name: string;
  avatar?: string;
  cursor?: { x: number; y: number };
  lastSeen: number;
}

interface UserPresenceProps {
  pageId: string;
}

export function UserPresence({ pageId }: UserPresenceProps) {
  const { user } = useAuth();
  const { isConnected, sendMessage, lastMessage } = useWebSocket();
  const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>([]);

  // Send presence updates
  useEffect(() => {
    if (!isConnected || !user) return;

    const sendPresence = () => {
      sendMessage({
        type: 'user_presence',
        data: {
          pageId,
          user: {
            id: user.id,
            name: user.firstName && user.lastName 
              ? `${user.firstName} ${user.lastName}`
              : user.email,
            avatar: user.profileImageUrl,
          },
        },
        userId: user.id,
      });
    };

    // Send initial presence
    sendPresence();

    // Send presence every 30 seconds
    const interval = setInterval(sendPresence, 30000);

    return () => clearInterval(interval);
  }, [isConnected, user, pageId, sendMessage]);

  // Handle incoming presence updates
  useEffect(() => {
    if (!lastMessage || lastMessage.type !== 'user_presence') return;

    const { data, userId } = lastMessage;
    if (data.pageId !== pageId || userId === user?.id) return;

    setPresenceUsers(prev => {
      const existingIndex = prev.findIndex(u => u.id === userId);
      const newUser: PresenceUser = {
        id: userId || '',
        name: data.user.name,
        avatar: data.user.avatar,
        lastSeen: Date.now(),
      };

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newUser;
        return updated;
      } else {
        return [...prev, newUser];
      }
    });
  }, [lastMessage, pageId, user?.id]);

  // Clean up old presence users
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      setPresenceUsers(prev => 
        prev.filter(u => now - u.lastSeen < 60000) // Remove users not seen in 1 minute
      );
    }, 10000);

    return () => clearInterval(cleanup);
  }, []);

  // Active users (seen within last 30 seconds)
  const activeUsers = presenceUsers.filter(u => Date.now() - u.lastSeen < 30000);

  return (
    <div className="flex items-center space-x-3">
      {/* Connection status */}
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-xs text-muted-foreground">
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      {/* Active users */}
      {activeUsers.length > 0 && (
        <div className="flex items-center space-x-2">
          <div className="flex -space-x-2">
            {activeUsers.slice(0, 3).map((presenceUser) => (
              <Avatar 
                key={presenceUser.id} 
                className="w-7 h-7 border-2 border-background relative"
                title={`${presenceUser.name} (active)`}
                data-testid={`presence-user-${presenceUser.id}`}
              >
                <AvatarImage src={presenceUser.avatar} />
                <AvatarFallback className="text-xs">
                  {presenceUser.name[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
                
                {/* Online indicator */}
                <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-background rounded-full" />
              </Avatar>
            ))}
            
            {activeUsers.length > 3 && (
              <div className="w-7 h-7 border-2 border-background rounded-full bg-muted flex items-center justify-center">
                <span className="text-xs font-medium">+{activeUsers.length - 3}</span>
              </div>
            )}
          </div>
          
          <Badge variant="secondary" className="text-xs">
            {activeUsers.length} active
          </Badge>
        </div>
      )}

      {/* Current user indicator */}
      {user && (
        <Avatar className="w-7 h-7 border-2 border-primary" title="You">
          <AvatarImage src={user.profileImageUrl || ''} />
          <AvatarFallback className="text-xs">
            {user.firstName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
