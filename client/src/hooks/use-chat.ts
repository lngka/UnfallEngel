import { useState, useRef, useCallback, useEffect } from 'react';
import { apiRequest } from '@/lib/queryClient';

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: ChatRole;
  content: string;
  id?: string;
}

export interface LegalSource {
  id: string;
  title: string;
  court?: string;
  url?: string;  // URL for clickable sources
}

export interface ChatMetadata {
  cases?: LegalSource[];
  bases?: LegalSource[];
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  append: (message: ChatMessage | ChatMessage[]) => void;
  reload: () => void;
  stop: () => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isGenerating: boolean;
  extractedData: Record<string, any> | null;
  setExtractedData: React.Dispatch<React.SetStateAction<Record<string, any> | null>>;
  legalSources: ChatMetadata | null;
  setLegalSources: React.Dispatch<React.SetStateAction<ChatMetadata | null>>;
}

export function useChat({
  initialMessages = [],
  initialInput = '',
  onResponse,
  onFinish,
  onError,
}: {
  initialMessages?: ChatMessage[];
  initialInput?: string;
  onResponse?: (message: ChatMessage) => void;
  onFinish?: (message: ChatMessage) => void;
  onError?: (error: Error) => void;
} = {}): ChatState {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState(initialInput);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [extractedData, setExtractedData] = useState<Record<string, any> | null>(null);
  const [legalSources, setLegalSources] = useState<ChatMetadata | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // Clean up abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);
  
  const append = useCallback((message: ChatMessage | ChatMessage[]) => {
    setMessages(prev => [
      ...prev,
      ...(Array.isArray(message) ? message : [message])
    ]);
  }, []);
  
  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
    setIsLoading(false);
  }, []);
  
  const reload = useCallback(async () => {
    if (messages.length === 0) return;
    
    // Find the last user message
    const lastUserMessageIndex = [...messages].reverse().findIndex(m => m.role === 'user');
    if (lastUserMessageIndex === -1) return;
    
    const userMessage = messages[messages.length - 1 - lastUserMessageIndex];
    
    // Get the messages up to the last user message
    const historyMessages = messages.slice(0, messages.length - lastUserMessageIndex);
    
    // Remove the last assistant message if it exists
    const truncatedMessages = historyMessages.filter((_, i) => 
      i !== historyMessages.length - 1 || historyMessages[historyMessages.length - 1].role !== 'assistant'
    );
    
    setMessages(truncatedMessages);
    await submitMessage(userMessage.content, truncatedMessages);
  }, [messages]);
  
  const submitMessage = useCallback(async (
    userInput: string,
    currentMessages: ChatMessage[] = messages
  ) => {
    if (!userInput.trim()) return;
    
    // Create a new abort controller for this request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    
    setIsLoading(true);
    setIsGenerating(true);
    setError(null);
    
    try {
      // Prepare messages for the API
      const apiMessages = [...currentMessages];
      
      // Ensure the first message is a system message
      if (apiMessages.length === 0 || apiMessages[0].role !== 'system') {
        apiMessages.unshift({
          role: 'system',
          content: 'You are a helpful assistant for UnfallRescue, specializing in traffic accident claims in Germany.',
        });
      }
      
      // Add the user message
      apiMessages.push({
        role: 'user',
        content: userInput,
      });
      
      // Make the API call
      const response = await apiRequest('POST', '/api/chat', {
        messages: apiMessages,
        // Will automatically use gpt-4o if OpenAI API is available 
        // or fallback to Perplexity's llama model
        stream: false,
      });
      
      // Log entire response for debugging
      console.log('Response from chat API:', response);
        
      // Handle the response
      if (response && response.choices && response.choices.length > 0) {
        const assistantMessage = response.choices[0].message;
        
        // Check for legal sources in metadata (for RAG functionality)
        if (response.metadata && response.metadata.legalSources) {
          console.log('Found legalSources in response metadata:', response.metadata.legalSources);
          setLegalSources(response.metadata.legalSources);
        } else if (response.metadata) {
          console.log('Found metadata in response:', response.metadata);
          setLegalSources(response.metadata);
        } else if (response.citations && response.citations.length > 0) {
          console.log('Found citations in response:', response.citations);
          // Create legal sources from citations
          const sources = {
            cases: response.citations.map((citation: string, index: number) => ({
              id: `citation-${index}`,
              title: citation,
              court: 'Web-Quelle',
              url: citation // Include the URL for making it clickable
            })),
            bases: []
          };
          console.log('Created legal sources from citations:', sources);
          setLegalSources(sources);
        } else {
          console.log('No legal sources found in response');
        }
        
        if (assistantMessage && assistantMessage.content) {
          const newMessage: ChatMessage = {
            role: 'assistant',
            content: assistantMessage.content,
            id: response.id,
          };
          
          append(newMessage);
          onResponse?.(newMessage);
          onFinish?.(newMessage);
        }
      } else {
        console.error('Invalid response format:', response);
        setError('Unexpected response from the server');
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Error sending message:', err);
        setError(err?.message || 'Failed to send message');
        onError?.(err instanceof Error ? err : new Error(String(err)));
      }
    } finally {
      setIsLoading(false);
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  }, [messages, append, onResponse, onFinish, onError]);
  
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  }, []);
  
  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
    };
    
    append(userMessage);
    setInput('');
    
    submitMessage(userMessage.content);
  }, [input, isLoading, append, submitMessage]);
  
  return {
    messages,
    isLoading,
    error,
    append,
    reload,
    stop,
    setMessages,
    input,
    setInput,
    handleInputChange,
    handleSubmit,
    isGenerating,
    extractedData,
    setExtractedData,
    legalSources,
    setLegalSources,
  };
}