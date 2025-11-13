import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Icons } from './icons';

interface ChatMessageProps {
  role: 'user' | 'bot';
  children: ReactNode;
}

export function ChatMessage({ role, children }: ChatMessageProps) {
  const isBot = role === 'bot';
  return (
    <div
      className={cn(
        'flex items-start gap-3 my-4 animate-in fade-in',
        !isBot && 'flex-row-reverse'
      )}
    >
      <Avatar className="w-8 h-8 shadow-sm">
        <AvatarFallback className={cn(isBot ? 'bg-muted' : 'bg-primary/80')}>
          {isBot ? <Icons.bot className="w-5 h-5 text-muted-foreground" /> : <Icons.user className="w-5 h-5 text-primary-foreground" />}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          'p-3 rounded-xl max-w-sm md:max-w-md lg:max-w-lg shadow-md',
          isBot ? 'bg-card border' : 'bg-primary text-primary-foreground',
        )}
      >
        {children}
      </div>
    </div>
  );
}
