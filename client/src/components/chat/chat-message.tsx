import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Copy, CheckIcon, User } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '@/hooks/use-chat';
import Markdown from 'react-markdown';

interface ChatMessageProps {
  message: ChatMessageType;
  isLast?: boolean;
}

export default function ChatMessage({ message, isLast }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  // Simple markdown styles for assistant responses
  const markdownComponents = {
    p: ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p className={cn("mb-4 last:mb-0", className)} {...props} />
    ),
    a: ({ className, ...props }: React.HTMLAttributes<HTMLAnchorElement>) => (
      <a 
        className={cn("text-primary underline underline-offset-2", className)} 
        target="_blank" 
        rel="noreferrer"
        {...props} 
      />
    ),
    ul: ({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
      <ul className={cn("mb-4 list-disc list-inside space-y-1", className)} {...props} />
    ),
    ol: ({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
      <ol className={cn("mb-4 list-decimal list-inside space-y-1", className)} {...props} />
    ),
    li: ({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) => (
      <li className={cn("ml-4", className)} {...props} />
    ),
    h3: ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 className={cn("text-lg font-semibold mt-6 mb-2", className)} {...props} />
    ),
    h4: ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h4 className={cn("text-base font-medium mt-4 mb-2", className)} {...props} />
    ),
    code: ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
      <code className={cn("px-1.5 py-0.5 rounded bg-slate-100 font-mono text-sm", className)} {...props} />
    ),
    pre: ({ className, ...props }: React.HTMLAttributes<HTMLPreElement>) => (
      <pre className={cn("p-3 mb-4 rounded-lg bg-slate-100 overflow-x-auto", className)} {...props} />
    ),
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "px-6 py-6 flex items-start gap-4 md:gap-6",
        isUser ? "bg-white" : "bg-slate-50",
        isLast && !isUser && "animate-in fade-in"
      )}
    >
      <div className="flex flex-col relative">
        {/* Avatar */}
        <Avatar 
          className={cn(
            "h-9 w-9 select-none shadow-sm",
            isUser 
              ? "bg-slate-100 text-slate-700 border-0" 
              : "perplexity-gradient text-white border-0"
          )}
        >
          {isUser ? (
            <User className="h-4 w-4 sm:h-5 sm:w-5" />
          ) : (
            <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs font-semibold">U</div>
          )}
        </Avatar>
      </div>
      
      <div className="flex-1 space-y-2.5 overflow-hidden pt-1">
        {/* Message header with sender and actions */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-sm text-slate-700">
            {isUser ? 'Sie' : 'UnfallRescue Assistant'}
          </div>
          {!isUser && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100"
              onClick={handleCopy}
            >
              {copied ? (
                <CheckIcon className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span className="sr-only">
                {copied ? 'Kopiert' : 'Kopieren'}
              </span>
            </Button>
          )}
        </div>
        
        {/* Message content */}
        <div className={cn(
          "prose prose-slate max-w-none text-slate-700",
          "prose-p:leading-relaxed prose-pre:p-0 prose-headings:font-semibold"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap text-base">{message.content}</p>
          ) : (
            <div className="whitespace-pre-wrap break-words">
              <Markdown 
                components={markdownComponents as any}
              >
                {message.content}
              </Markdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}