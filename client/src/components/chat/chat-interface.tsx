import React, { useRef, useEffect } from 'react';
import ChatMessage from './chat-message';
import ChatInput from './chat-input';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, MessageCircle, RotateCw } from 'lucide-react';
import { ChatState } from '@/hooks/use-chat';

interface ChatInterfaceProps {
  chat: ChatState;
  onCreateClaim?: (extractedData: Record<string, any>) => void;
  className?: string;
}

export default function ChatInterface({ chat, onCreateClaim, className = '' }: ChatInterfaceProps) {
  const {
    messages,
    isLoading,
    reload,
    extractedData,
    setExtractedData
  } = chat;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleCreateClaim = () => {
    if (onCreateClaim && extractedData) {
      onCreateClaim(extractedData);
    }
  };

  const hasConversation = messages.filter(m => m.role !== 'system').length > 0;

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-white">
        <div className="flex items-center space-x-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">UnfallRescue Assistant</h2>
        </div>
        {hasConversation && (
          <Button
            variant="outline"
            size="sm"
            onClick={reload}
            disabled={isLoading || messages.length < 2}
            className="h-8 px-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-1" />
            )}
            Neu generieren
          </Button>
        )}
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto">
        {messages.length <= 2 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="bg-primary/10 p-3 rounded-full mb-4">
              <MessageCircle className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">UnfallRescue Assistant</h3>
            <p className="text-slate-600 max-w-md mb-6">
              Beschreiben Sie uns Ihren Unfall, und wir helfen Ihnen, Ihre Ansprüche zu verstehen und die nächsten Schritte einzuleiten.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
              <Button
                variant="outline"
                className="justify-start text-left"
                onClick={() => chat.setInput("Ich hatte gestern einen Auffahrunfall. Was sollte ich jetzt tun?")}
              >
                Auffahrunfall
              </Button>
              <Button
                variant="outline"
                className="justify-start text-left"
                onClick={() => chat.setInput("Ich wurde als Fahrradfahrer von einem Auto angefahren. Wer zahlt den Schaden?")}
              >
                Fahrradunfall
              </Button>
              <Button
                variant="outline"
                className="justify-start text-left"
                onClick={() => chat.setInput("Ein Fußgänger ist mir ins Auto gelaufen. Wer trägt die Schuld?")}
              >
                Fußgängerunfall
              </Button>
              <Button
                variant="outline"
                className="justify-start text-left"
                onClick={() => chat.setInput("Mein Auto wurde auf dem Parkplatz beschädigt, der Verursacher ist geflüchtet.")}
              >
                Parkplatzunfall
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {messages.filter(m => m.role !== 'system').map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                isLast={index === messages.filter(m => m.role !== 'system').length - 1}
              />
            ))}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </div>

      {/* Generated evaluation - shown if data is extracted */}
      {extractedData && Object.keys(extractedData).length > 0 && (
        <div className="p-4 bg-primary/5 border-t border-primary/10">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-medium">Bewertung Ihres Falls</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setExtractedData(null)}
              className="h-7 px-2 text-xs"
            >
              <RotateCw className="h-3 w-3 mr-1" />
              Zurücksetzen
            </Button>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Basierend auf Ihrer Beschreibung haben wir folgende Einschätzung:
          </p>
          
          <div className="mb-4 bg-white p-3 rounded-md border text-sm">
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <div className="text-xs text-slate-500">Unfalldatum</div>
                <div>{extractedData.accidentDate || 'Nicht angegeben'}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Unfallort</div>
                <div>{extractedData.accidentLocation || 'Nicht angegeben'}</div>
              </div>
            </div>
            
            {extractedData.eligibility && (
              <div className="mt-2">
                <div className="text-xs text-slate-500">Erfolgsaussichten</div>
                <div className="font-medium text-primary">{extractedData.eligibility}</div>
              </div>
            )}
            
            {extractedData.possibleClaims && extractedData.possibleClaims.length > 0 && (
              <div className="mt-2">
                <div className="text-xs text-slate-500">Mögliche Ansprüche</div>
                <ul className="list-disc list-inside">
                  {extractedData.possibleClaims.map((claim: string, i: number) => (
                    <li key={i} className="text-sm">{claim}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          <Button
            onClick={handleCreateClaim}
            className="w-full"
            disabled={!extractedData}
          >
            Fall erstellen und Anwalt kontaktieren
          </Button>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white border-t">
        <ChatInput chat={chat} />
        <p className="mt-2 text-xs text-center text-slate-500">
          Der UnfallRescue Assistant nutzt moderne KI-Technologie. Das Speichern der Chatverläufe ist nur für Premium-Nutzer verfügbar.
        </p>
      </div>
    </div>
  );
}