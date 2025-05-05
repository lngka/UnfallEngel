import React, { useRef, useEffect } from 'react';
import ChatMessage from './chat-message';
import ChatInput from './chat-input';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, MessageCircle, RotateCw, CheckCircle, Info, AlignJustify, AlertCircle } from 'lucide-react';
import { ChatState } from '@/hooks/use-chat';
import { motion, AnimatePresence } from 'framer-motion';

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
    setExtractedData,
    legalSources,
    error
  } = chat;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Debug: Log legal sources when they change
  useEffect(() => {
    console.log('ChatInterface - Current legal sources:', legalSources);
  }, [legalSources]);

  const handleCreateClaim = () => {
    if (onCreateClaim && extractedData) {
      onCreateClaim(extractedData);
    }
  };

  const hasConversation = messages.filter(m => m.role !== 'system').length > 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring",
        stiffness: 300,
        damping: 24
      }
    }
  };
  
  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };
  
  const evaluationVariants = {
    hidden: { opacity: 0, height: 0, overflow: 'hidden' },
    visible: { 
      opacity: 1, 
      height: 'auto',
      transition: {
        duration: 0.5,
        ease: [0.04, 0.62, 0.23, 0.98]
      }
    },
    exit: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: [0.04, 0.62, 0.23, 0.98]
      }
    }
  };

  return (
    <motion.div 
      className={`flex flex-col h-full ${className}`}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between px-6 py-3 border-b bg-white shadow-sm"
        variants={headerVariants}
      >
        <div className="flex items-center space-x-2">
          <div className="relative">
            <MessageCircle className="w-5 h-5 text-primary" />
            <motion.div
              className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [1, 0.8, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            />
          </div>
          <h2 className="text-lg font-semibold">UnfallEngel Assistant</h2>
        </div>
        <div className="flex items-center gap-2">
          {hasConversation && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={reload}
                disabled={isLoading || messages.length < 2}
                className="h-8 px-2 rounded-full"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-1" />
                )}
                <span className="hidden sm:inline">Neu generieren</span>
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Error Display */}
      {error && (
        <motion.div
          className="mx-6 mt-4 mb-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-800">Es ist ein Fehler aufgetreten</p>
              <p className="mt-1 text-red-700">{error}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={reload}
                className="mt-2 text-red-600 hover:text-red-800 hover:bg-red-100 px-2 h-8"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Erneut versuchen
              </Button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Messages Container */}
      <motion.div 
        className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
        variants={itemVariants}
      >
        <AnimatePresence mode="wait">
          {messages.length <= 2 ? (
            <motion.div 
              key="welcome"
              className="flex flex-col items-center justify-center h-full text-center p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="bg-primary/10 p-4 rounded-full mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ 
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                  delay: 0.2
                }}
              >
                <MessageCircle className="w-10 h-10 text-primary" />
              </motion.div>
              <motion.h3 
                className="text-xl font-semibold mb-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                UnfallEngel Assistant
              </motion.h3>
              <motion.p 
                className="text-slate-600 max-w-md mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                Beschreiben Sie uns Ihren Unfall, und wir helfen Ihnen, Ihre Ansprüche zu verstehen und die nächsten Schritte einzuleiten.
              </motion.p>
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="outline"
                    className="justify-start text-left w-full"
                    onClick={() => chat.setInput("Ich hatte gestern einen Auffahrunfall. Was sollte ich jetzt tun?")}
                  >
                    Auffahrunfall
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="outline"
                    className="justify-start text-left w-full"
                    onClick={() => chat.setInput("Ich wurde als Fahrradfahrer von einem Auto angefahren. Wer zahlt den Schaden?")}
                  >
                    Fahrradunfall
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="outline"
                    className="justify-start text-left w-full"
                    onClick={() => chat.setInput("Ein Fußgänger ist mir ins Auto gelaufen. Wer trägt die Schuld?")}
                  >
                    Fußgängerunfall
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="outline"
                    className="justify-start text-left w-full"
                    onClick={() => chat.setInput("Mein Auto wurde auf dem Parkplatz beschädigt, der Verursacher ist geflüchtet.")}
                  >
                    Parkplatzunfall
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div 
              key="conversation"
              className="divide-y"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {messages.filter(m => m.role !== 'system').map((message, index) => (
                <ChatMessage
                  key={index}
                  message={message}
                  isLast={index === messages.filter(m => m.role !== 'system').length - 1}
                  legalSources={legalSources}
                />
              ))}
              
              {/* Loading indicator for when waiting for a response */}
              {isLoading && (
                <motion.div
                  className="py-6 px-6 flex items-start gap-4 md:gap-6 relative"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                    <motion.div 
                      className="h-8 w-8 sm:h-10 sm:w-10 bg-primary text-white rounded-full border border-primary flex items-center justify-center"
                      animate={{ 
                        scale: [1, 1.05, 1],
                        boxShadow: [
                          "0 0 0 0 rgba(59, 130, 246, 0.5)",
                          "0 0 0 8px rgba(59, 130, 246, 0)",
                          "0 0 0 0 rgba(59, 130, 246, 0)"
                        ]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut" 
                      }}
                    >
                      <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs font-semibold">E</div>
                    </motion.div>
                  </div>
                  
                  <div className="flex-1 space-y-2 overflow-hidden">
                    <div className="flex items-center">
                      <span className="font-medium">UnfallEngel Assistant</span>
                      <span className="text-xs text-slate-500 ml-2">schreibt...</span>
                    </div>
                    
                    <div className="flex items-center h-6">
                      <motion.div 
                        className="h-2 w-2 bg-primary/70 rounded-full mr-1"
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 1, 0.5] 
                        }}
                        transition={{ 
                          duration: 1.5, 
                          repeat: Infinity,
                          repeatType: "loop",
                          ease: "easeInOut",
                          delay: 0
                        }}
                      />
                      <motion.div 
                        className="h-2 w-2 bg-primary/70 rounded-full mr-1"
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 1, 0.5] 
                        }}
                        transition={{ 
                          duration: 1.5, 
                          repeat: Infinity,
                          repeatType: "loop",
                          ease: "easeInOut",
                          delay: 0.3
                        }}
                      />
                      <motion.div 
                        className="h-2 w-2 bg-primary/70 rounded-full"
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 1, 0.5] 
                        }}
                        transition={{ 
                          duration: 1.5, 
                          repeat: Infinity,
                          repeatType: "loop",
                          ease: "easeInOut",
                          delay: 0.6
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} className="h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Generated evaluation - shown if data is extracted */}
      <AnimatePresence>
        {extractedData && Object.keys(extractedData).length > 0 && (
          <motion.div 
            className="bg-primary/5 border-t border-primary/10"
            variants={evaluationVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <h3 className="font-medium">Bewertung Ihres Falls</h3>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setExtractedData(null)}
                  className="h-7 px-2 text-xs hover:bg-slate-100"
                >
                  <RotateCw className="h-3 w-3 mr-1" />
                  Zurücksetzen
                </Button>
              </div>
              <p className="text-sm text-slate-600 mb-4 flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-primary/70" />
                Basierend auf Ihrer Beschreibung haben wir folgende Einschätzung:
              </p>
              
              <motion.div 
                className="mb-4 bg-white p-4 rounded-md border text-sm shadow-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-1">Unfalldatum</div>
                    <div className="bg-slate-50 p-2 rounded">{extractedData.accidentDate || 'Nicht angegeben'}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-1">Unfallort</div>
                    <div className="bg-slate-50 p-2 rounded">{extractedData.accidentLocation || 'Nicht angegeben'}</div>
                  </div>
                </div>
                
                {extractedData.eligibility && (
                  <motion.div 
                    className="mt-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="text-xs font-medium text-slate-500 mb-1">Erfolgsaussichten</div>
                    <div className="font-medium text-primary bg-primary/5 p-2 rounded border border-primary/10">
                      {extractedData.eligibility}
                    </div>
                  </motion.div>
                )}
                
                {extractedData.possibleClaims && extractedData.possibleClaims.length > 0 && (
                  <motion.div 
                    className="mt-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="text-xs font-medium text-slate-500 mb-1">Mögliche Ansprüche</div>
                    <ul className="bg-slate-50 p-2 rounded space-y-1">
                      {extractedData.possibleClaims.map((claim: string, i: number) => (
                        <motion.li 
                          key={i} 
                          className="text-sm flex items-start gap-2"
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + (i * 0.1) }}
                        >
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{claim}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button
                  onClick={handleCreateClaim}
                  className="w-full bg-primary hover:bg-primary/90 text-white transition-all duration-300"
                  disabled={!extractedData}
                >
                  <AlignJustify className="w-4 h-4 mr-2" />
                  Fall erstellen und Anwalt kontaktieren
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <motion.div 
        className="p-4 bg-white border-t"
        variants={itemVariants}
      >
        <ChatInput chat={chat} />
        <motion.p 
          className="mt-2 text-xs text-center text-slate-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.6 }}
        >
          Der UnfallEngel Assistant bietet Ihnen einfühlsame Unterstützung nach einem Unfall und hilft bei der Orientierung. Für rechtliche oder medizinische Fachberatung wenden Sie sich bitte an Spezialisten.
        </motion.p>
      </motion.div>
    </motion.div>
  );
}