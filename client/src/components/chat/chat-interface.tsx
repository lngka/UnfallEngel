import React, { useRef, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChatState } from '@/hooks/use-chat';
import ChatMessage from './chat-message';
import ChatInput from './chat-input';
import { Bot, RefreshCw, Plus, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInterfaceProps {
  chat: ChatState;
  className?: string;
  showHeaderActions?: boolean;
  onStartNewChat?: () => void;
  onCreateClaim?: () => void;
  isCreatingClaim?: boolean;
  showPremiumBadge?: boolean;
}

export default function ChatInterface({
  chat,
  className,
  showHeaderActions = true,
  onStartNewChat,
  onCreateClaim,
  isCreatingClaim = false,
  showPremiumBadge = false,
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasMessages = chat.messages.length > 0;
  
  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages]);
  
  return (
    <Card className={cn("flex flex-col border-none shadow-xl modern-shadow", className)}>
      {/* Chat header */}
      <CardHeader className="flex flex-row items-center justify-between py-4 px-6 bg-gradient-to-r from-primary to-secondary text-white">
        <div className="flex items-center">
          <Bot className="h-5 w-5 mr-2" />
          <h3 className="font-semibold text-lg">UnfallRescue Assistant</h3>
          {showPremiumBadge && (
            <div className="ml-2 px-2 py-0.5 text-xs font-semibold bg-white text-primary rounded-full">
              Premium
            </div>
          )}
        </div>
        
        {showHeaderActions && (
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={!hasMessages || chat.isLoading}
              onClick={chat.reload}
              className="h-8 rounded-lg text-white/90 hover:text-white hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Neu generieren
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              disabled={chat.isLoading}
              onClick={onStartNewChat}
              className="h-8 rounded-lg text-white/90 hover:text-white hover:bg-white/10"
            >
              <Plus className="h-4 w-4 mr-2" />
              Neuer Chat
            </Button>
          </div>
        )}
      </CardHeader>

      {/* Chat messages */}
      <CardContent className="flex-1 overflow-y-auto p-0">
        {chat.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <Bot className="h-12 w-12 text-primary/40 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Willkommen bei UnfallRescue</h3>
            <p className="text-slate-500 max-w-md mb-6">
              Beschreiben Sie Ihren Verkehrsunfall, und ich helfe Ihnen, Ihre rechtlichen Ansprüche zu verstehen und die nächsten Schritte zu planen.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
              <Button 
                variant="outline" 
                className="justify-start font-normal text-left h-auto py-3 px-4"
                onClick={() => {
                  chat.setInput("Ich hatte einen Auffahrunfall. Das Auto hinter mir ist aufgefahren, als ich an einer roten Ampel gehalten habe.");
                  const textareaEl = document.querySelector('textarea');
                  if (textareaEl) textareaEl.focus();
                }}
              >
                "Ich hatte einen Auffahrunfall..."
              </Button>
              <Button 
                variant="outline" 
                className="justify-start font-normal text-left h-auto py-3 px-4"
                onClick={() => {
                  chat.setInput("Ein anderer Fahrer hat die Vorfahrt missachtet und ist in mein Auto gefahren. Was kann ich jetzt tun?");
                  const textareaEl = document.querySelector('textarea');
                  if (textareaEl) textareaEl.focus();
                }}
              >
                "Vorfahrt missachtet..."
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {chat.messages
              .filter(m => m.role !== 'system')
              .map((message, index, filteredMessages) => (
                <ChatMessage
                  key={index}
                  message={message}
                  isLast={index === filteredMessages.length - 1}
                />
              ))}
            {chat.isLoading && (
              <div className="py-6 flex items-start gap-6 animate-pulse">
                <div className="h-9 w-9 rounded-full bg-primary/20"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-24 bg-slate-200 rounded"></div>
                  <div className="h-4 w-full max-w-md bg-slate-100 rounded"></div>
                  <div className="h-4 w-full max-w-sm bg-slate-100 rounded"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </CardContent>

      {/* Chat input and actions */}
      <CardFooter className="flex flex-col px-4 py-3 bg-white border-t border-slate-100">
        {/* Evaluation and claim creation */}
        {chat.extractedData && onCreateClaim && (
          <div className="w-full mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-sm text-primary">Unfallbewertung abgeschlossen</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Unser Assistant hat Ihren Fall analysiert. Sie können jetzt den nächsten Schritt gehen.
                </p>
              </div>
              <Button
                className="text-xs gap-1.5"
                size="sm"
                onClick={onCreateClaim}
                disabled={isCreatingClaim}
              >
                {isCreatingClaim ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <ArrowRight className="h-3 w-3" />
                )}
                Fall erstellen
              </Button>
            </div>
          </div>
        )}

        {/* Chat input */}
        <ChatInput
          input={chat.input}
          handleInputChange={chat.handleInputChange}
          handleSubmit={chat.handleSubmit}
          isLoading={chat.isLoading}
        />
      </CardFooter>
    </Card>
  );
}