import React, { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Send, StopCircle } from "lucide-react";
import TextareaAutosize from "react-textarea-autosize";
import { ChatState } from "@/hooks/use-chat";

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

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex flex-col rounded-xl border bg-white shadow-md ${className}`}
    >
      <div className="flex items-end">
        <TextareaAutosize
          ref={textareaRef}
          tabIndex={0}
          placeholder={placeholder}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          maxRows={maxRows}
          disabled={isLoading || disabled}
          className="flex-1 resize-none border-0 bg-transparent py-3 px-4 pr-14 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-80"
        />
        
        <div className="absolute bottom-3 right-4">
          {isGenerating ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="h-9 w-9 rounded-full bg-background"
              onClick={stop}
              disabled={disabled}
            >
              <StopCircle className="h-5 w-5 text-destructive" />
              <span className="sr-only">Stop generating</span>
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading || disabled}
              className="h-9 w-9 rounded-full bg-primary text-white hover:bg-primary/90 shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
              <span className="sr-only">Nachricht senden</span>
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}