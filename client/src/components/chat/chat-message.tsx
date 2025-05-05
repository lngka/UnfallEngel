import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Copy, CheckIcon, User, BookOpenText, GavelIcon, FileText, Info } from 'lucide-react';
import { ChatMessage as ChatMessageType, ChatMetadata, LegalSource } from '@/hooks/use-chat';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ChatMessageProps {
  message: ChatMessageType;
  isLast?: boolean;
  legalSources?: ChatMetadata | null;
}

export default function ChatMessage({ message, isLast, legalSources }: ChatMessageProps) {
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

  // Add typing indicator effect for the last message from the assistant
  const [visibleContent, setVisibleContent] = useState('');
  const contentRef = useRef(message.content);
  const [timestamp] = useState(new Date());
  const [isTypingComplete, setIsTypingComplete] = useState(!isLast || isUser);
  
  // Typing effect for the last assistant message
  useEffect(() => {
    if (isLast && !isUser && message.content !== contentRef.current) {
      setVisibleContent('');
      contentRef.current = message.content;
      setIsTypingComplete(false);
    }
    
    if (isLast && !isUser && !isTypingComplete) {
      let i = 0;
      const typingSpeed = 10; // milliseconds per character
      const content = message.content;
      
      const typingInterval = setInterval(() => {
        if (i < content.length) {
          setVisibleContent(content.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
          setIsTypingComplete(true);
        }
      }, typingSpeed);
      
      return () => clearInterval(typingInterval);
    }
  }, [isLast, isUser, message.content, isTypingComplete]);
  
  // Debug: Log legal sources
  useEffect(() => {
    if (!isUser && isLast) {
      console.log('ChatMessage - Legal sources for message:', legalSources);
      if (legalSources && legalSources.cases) {
        console.log('ChatMessage - Has cases:', legalSources.cases.length);
      }
      if (legalSources && legalSources.bases) {
        console.log('ChatMessage - Has bases:', legalSources.bases.length);
      }
    }
  }, [legalSources, isUser, isLast]);
  
  // Animation variants for the message container
  const messageVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.3,
        ease: "easeOut" 
      }
    }
  };
  
  // Animation variants for the avatar
  const avatarVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { 
        duration: 0.3,
        ease: "easeOut",
        delay: 0.1
      }
    }
  };
  
  // Format timestamp as "just now", "5 minutes ago", etc.
  const timeAgo = formatDistanceToNow(timestamp, { 
    addSuffix: true,
    locale: de 
  });

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={messageVariants}
      className={cn(
        "py-6 px-6 flex items-start gap-4 md:gap-6 relative",
        isUser ? "bg-white" : "bg-slate-50",
        isUser ? "border-b border-slate-100" : "border-b border-slate-200/70"
      )}
    >
      <motion.div 
        className="flex flex-col relative"
        variants={avatarVariants}
      >
        {/* Avatar */}
        <Avatar 
          className={cn(
            "h-8 w-8 sm:h-10 sm:w-10 select-none border shadow-sm",
            isUser 
              ? "bg-white text-slate-700 border-slate-200" 
              : "bg-primary text-white border-primary"
          )}
        >
          {isUser ? (
            <User className="h-4 w-4 sm:h-5 sm:w-5" />
          ) : (
            <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs font-semibold">E</div>
          )}
        </Avatar>
        
        {/* Activity indicator dot for the assistant */}
        {!isUser && !isTypingComplete && isLast && (
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
        )}
      </motion.div>
      
      <div className="flex-1 space-y-3 overflow-hidden">
        {/* Message header with sender and actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {isUser ? 'Sie' : 'UnfallEngel Assistant'}
            </span>
            <span className="text-xs text-slate-500">{timeAgo}</span>
          </div>
          {!isUser && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-200"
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
        
        {/* Message content with animations */}
        <motion.div 
          className="prose prose-slate prose-p:leading-relaxed prose-pre:p-0 max-w-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-slate-700">{message.content}</p>
          ) : (
            <div className="whitespace-pre-line break-words text-slate-700">
              <ReactMarkdown components={markdownComponents}>
                {isLast && !isTypingComplete ? visibleContent : message.content}
              </ReactMarkdown>
              
              {/* Typing indicator */}
              {isLast && !isTypingComplete && (
                <div className="inline-flex gap-1 mt-1">
                  <motion.span
                    className="w-1.5 h-1.5 bg-primary rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.span
                    className="w-1.5 h-1.5 bg-primary rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                  />
                  <motion.span
                    className="w-1.5 h-1.5 bg-primary rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                  />
                </div>
              )}
            </div>
          )}
        </motion.div>
        
        {/* Read status indicator for user messages */}
        {isUser && isTypingComplete && (
          <div className="flex justify-end">
            <div className="text-xs text-slate-400">
              Gelesen
            </div>
          </div>
        )}
        
        {/* Legal Sources Display (only show for assistant messages when typing is complete) */}
        {!isUser && isTypingComplete && legalSources && (
          (() => {
            // Helper function to check if we have legal sources to display
            const hasCases = legalSources?.cases && legalSources.cases.length > 0;
            const hasBases = legalSources?.bases && legalSources.bases.length > 0;
            
            if (!hasCases && !hasBases) return null;
            
            // Calculate additional sources for badge
            const casesCount = hasCases && legalSources?.cases ? legalSources.cases.length : 0;
            const basesCount = hasBases && legalSources?.bases ? legalSources.bases.length : 0;
            const additionalSources = Math.max(0, (casesCount - 3) + Math.max(0, basesCount - 2));
            
            return (
              <motion.div 
                className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <div className="flex flex-wrap gap-2 mt-1">
                  <div className="w-full flex items-center gap-1 text-xs text-slate-500 mb-2">
                    <BookOpenText className="h-3.5 w-3.5" />
                    <span>Relevante rechtliche Quellen:</span>
                  </div>
                  
                  <TooltipProvider>
                    {/* Legal Cases */}
                    {hasCases && (legalSources?.cases ?? []).slice(0, 5).map((source, idx) => {
                      // Create clickable badge if URL is available
                      const isUrl = source.url && (
                        source.url.startsWith('http://') || 
                        source.url.startsWith('https://') ||
                        source.url.startsWith('www.')
                      );
                      
                      // Get a shortened display title
                      const displayTitle = source.title.includes('http') 
                        ? new URL(source.title).hostname.replace('www.', '')
                        : source.title.split(' - ')[0];
                        
                      return (
                        <Tooltip key={`case-${idx}`}>
                          <TooltipTrigger asChild>
                            {isUrl ? (
                              <a 
                                href={source.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                              >
                                <Badge 
                                  variant="outline"
                                  className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 text-xs py-1 px-2 flex items-center transition-colors"
                                >
                                  <FileText className="h-3 w-3 mr-1.5 flex-shrink-0" />
                                  <span className="truncate">{displayTitle}</span>
                                </Badge>
                              </a>
                            ) : (
                              <Badge 
                                variant="outline"
                                className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 text-xs py-1 px-2 flex items-center transition-colors"
                              >
                                <FileText className="h-3 w-3 mr-1.5 flex-shrink-0" />
                                <span className="truncate">{displayTitle}</span>
                              </Badge>
                            )}
                          </TooltipTrigger>
                          <TooltipContent className="max-w-sm">
                            <p className="font-semibold text-sm">{source.title}</p>
                            {source.court && <p className="text-xs text-slate-500 mt-1">{source.court}</p>}
                            {source.url && <p className="text-xs text-blue-500 mt-1 underline">{source.url}</p>}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                    
                    {/* Legal Bases */}
                    {hasBases && (legalSources?.bases ?? []).slice(0, 2).map((source, idx) => (
                      <Tooltip key={`base-${idx}`}>
                        <TooltipTrigger asChild>
                          <Badge 
                            variant="outline"
                            className="cursor-pointer bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 text-xs py-1 px-2 flex items-center transition-colors"
                          >
                            <BookOpenText className="h-3 w-3 mr-1.5 flex-shrink-0" />
                            <span className="truncate">{source.title.split(' (')[0]}</span>
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-sm">
                          <p className="font-semibold text-sm">{source.title}</p>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                    
                    {/* Show more badge if needed */}
                    {additionalSources > 0 && (
                      <Badge 
                        variant="outline" 
                        className="bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs py-1 px-2 flex items-center transition-colors"
                      >
                        <Info className="h-3 w-3 mr-1.5 flex-shrink-0" />
                        <span>+{additionalSources} weitere</span>
                      </Badge>
                    )}
                  </TooltipProvider>
                </div>
              </motion.div>
            );
          })()
        )}
      </div>
    </motion.div>
  );
}