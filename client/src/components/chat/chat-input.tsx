import React, { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Send, StopCircle, Mic, Paperclip, Camera, Smile } from "lucide-react";
import TextareaAutosize from "react-textarea-autosize";
import { ChatState } from "@/hooks/use-chat";
import { motion, AnimatePresence } from "framer-motion";

interface ChatInputProps {
  chat: ChatState;
  placeholder?: string;
  maxRows?: number;
  className?: string;
  disabled?: boolean;
}

export default function ChatInput({
  chat,
  placeholder = "Beschreiben Sie Ihren Unfall...",
  maxRows = 5,
  className = "",
  disabled = false,
}: ChatInputProps) {
  const {
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    isGenerating,
    stop
  } = chat;

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without Shift)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      
      if (!input.trim() || isLoading || disabled) return;
      
      const form = e.currentTarget.form;
      if (form) form.dispatchEvent(new Event("submit", { cancelable: true }));
    }
  };

  const [isFocused, setIsFocused] = useState(false);
  const [showActions, setShowActions] = useState(false);
  
  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => {
    // Small delay to allow button clicks before hiding
    setTimeout(() => setIsFocused(false), 100);
  };
  
  // Toggle additional actions
  const toggleActions = () => {
    setShowActions(!showActions);
  };
  
  // Button hover animations
  const buttonVariants = {
    rest: { scale: 1 },
    hover: { scale: 1.1, transition: { duration: 0.2 } },
    tap: { scale: 0.95 }
  };
  
  // Input container animations
  const inputContainerVariants = {
    rest: { 
      boxShadow: "0 2px 5px rgba(0, 0, 0, 0.05)",
      transition: { duration: 0.2 }
    },
    focus: { 
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
      transition: { duration: 0.2 }
    }
  };
  
  // Actions panel animations
  const actionsVariants = {
    hidden: { 
      opacity: 0, 
      height: 0,
      transition: { 
        duration: 0.2,
        ease: "easeInOut"
      }
    },
    visible: { 
      opacity: 1, 
      height: "auto",
      transition: { 
        duration: 0.3,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`relative flex flex-col rounded-xl bg-white ${className}`}
      variants={inputContainerVariants}
      initial="rest"
      animate={isFocused ? "focus" : "rest"}
    >
      {/* Additional action buttons panel */}
      <AnimatePresence>
        {showActions && (
          <motion.div 
            className="px-4 py-2 border-b border-slate-100 flex items-center space-x-2"
            variants={actionsVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <motion.button
              type="button"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Foto hochladen"
            >
              <Camera size={18} />
            </motion.button>
            <motion.button
              type="button"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Datei anhängen"
            >
              <Paperclip size={18} />
            </motion.button>
            <motion.button
              type="button"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Sprachnachricht"
            >
              <Mic size={18} />
            </motion.button>
            <div className="ml-auto text-xs text-slate-400">
              Premium-Funktionen
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Main input area */}
      <div className="flex items-end relative border rounded-xl overflow-hidden transition-all duration-300 shadow-sm"
           style={{ borderColor: isFocused ? 'rgb(var(--primary))' : '#e2e8f0' }}>
        <TextareaAutosize
          ref={textareaRef}
          tabIndex={0}
          placeholder={placeholder}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          maxRows={maxRows}
          disabled={isLoading || disabled}
          className="flex-1 resize-none border-0 bg-transparent py-3 px-4 pr-20 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-80"
        />
        
        {/* Action buttons */}
        <div className="absolute bottom-2 right-2 flex items-center space-x-1">
          <AnimatePresence>
            {(!isGenerating && !isLoading) && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 rounded-full text-slate-500 hover:bg-slate-100"
                  onClick={toggleActions}
                >
                  <motion.div
                    animate={showActions ? { rotate: 45 } : { rotate: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Paperclip className="h-4 w-4" />
                  </motion.div>
                  <span className="sr-only">Anhänge</span>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.div
            variants={buttonVariants}
            initial="rest"
            whileHover="hover"
            whileTap="tap"
          >
            {isGenerating ? (
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="h-9 w-9 rounded-full"
                onClick={stop}
                disabled={disabled}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <StopCircle className="h-5 w-5" />
                </motion.div>
                <span className="sr-only">Antwort beenden</span>
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading || disabled}
                className="h-9 w-9 rounded-full bg-primary text-white hover:bg-primary/90 shadow-sm transition-all duration-300"
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 400, 
                      damping: 10 
                    }}
                  >
                    <Send className="h-5 w-5" />
                  </motion.div>
                )}
                <span className="sr-only">Nachricht senden</span>
              </Button>
            )}
          </motion.div>
        </div>
      </div>
      
      {/* Character limit indicator */}
      <div className="flex justify-between items-center mt-1 px-1">
        <div className="text-xs text-slate-400">
          <AnimatePresence>
            {isFocused && input.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {input.length} Zeichen
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="text-xs text-slate-400">
          <AnimatePresence>
            {isFocused && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Shift + Enter für neue Zeile
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.form>
  );
}