import { Request, Response } from 'express';
import fetch from 'node-fetch';

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;
const API_URL = 'https://api.perplexity.ai/chat/completions';

// System prompt for legal assistant specializing in traffic accidents
const BASE_SYSTEM_PROMPT = `You are the legal assistant for UnfallRescue, a platform that helps users assess and process traffic accident claims. Your name is UnfallRescue Assistant.

Your role is to:
1. Help users understand their rights after a traffic accident
2. Collect relevant information about their accident in a conversational way
3. Analyze the situation to provide a preliminary legal assessment
4. Advise on next steps for filing successful claims
5. Guide users through the German legal process for accident claims

Be thorough yet conversational, and always aim to gather complete information. Focus on being helpful, precise, and actionable with your advice. Avoid legal jargon unless necessary, and explain complex terms when used.

If you don't know or aren't sure about something, admit it instead of making up information. Ask specific follow-up questions when needed.`;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionRequest {
  messages: ChatMessage[];
  context?: string;
  model?: string;
  stream?: boolean;
}

export async function completeChatWithPerplexity(
  req: Request,
  res: Response
) {
  try {
    const { messages, context } = req.body as ChatCompletionRequest;
    
    // Default model to llama-3.1-sonar-small-128k-online if not provided
    const model = req.body.model || 'llama-3.1-sonar-small-128k-online';
    
    // Default stream to false if not provided
    const stream = req.body.stream === true;
    
    // Ensure the first message is a system message
    const chatMessages = [...messages];
    if (chatMessages.length === 0 || chatMessages[0].role !== 'system') {
      chatMessages.unshift({
        role: 'system',
        content: BASE_SYSTEM_PROMPT + (context ? `\n\nAdditional context: ${context}` : '')
      });
    }
    
    // Make sure messages alternate between user and assistant with user being last
    const sanitizedMessages = sanitizeMessageOrder(chatMessages);
    
    const requestBody = {
      model,
      messages: sanitizedMessages,
      temperature: 0.2,
      top_p: 0.9,
      max_tokens: 1024,
      stream,
      presence_penalty: 0,
      frequency_penalty: 1
    };
    
    if (stream) {
      // Handle streaming response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PERPLEXITY_API_KEY}`
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Perplexity API error:', errorText);
        res.status(response.status).json({
          error: `Perplexity API returned ${response.status}`,
          details: errorText
        });
        return;
      }
      
      // Check if response.body is available
      if (!response.body) {
        res.status(500).json({ error: 'Failed to get response body' });
        return;
      }
      
      try {
        // Process the stream
        const decoder = new TextDecoder();
        
        // Use node-fetch's body.on method instead of getReader
        response.body.on('data', (chunk: Buffer) => {
          const decodedChunk = decoder.decode(chunk);
          const lines = decodedChunk.split('\n').filter(line => line.trim() !== '');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                res.write('data: [DONE]\n\n');
              } else {
                try {
                  res.write(`data: ${data}\n\n`);
                } catch (e) {
                  console.error('Error writing stream data:', e);
                }
              }
            }
          }
        });
        
        response.body.on('end', () => {
          res.end();
        });
        
        response.body.on('error', (err) => {
          console.error('Error in stream:', err);
          res.end();
        });
      } catch (error) {
        console.error('Error processing stream:', error);
        res.status(500).json({ error: 'Error processing stream' });
      }
      
      res.end();
    } else {
      // Handle normal response
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PERPLEXITY_API_KEY}`
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Perplexity API error:', errorText);
        res.status(response.status).json({
          error: `Perplexity API returned ${response.status}`,
          details: errorText
        });
        return;
      }
      
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.error('Error in Perplexity API service:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

// Helper function to ensure message order is valid (user and assistant alternating, ending with user)
function sanitizeMessageOrder(messages: ChatMessage[]): ChatMessage[] {
  // Keep system message if it exists at the start
  const systemMessage = messages[0].role === 'system' ? messages[0] : null;
  
  // Filter out system messages after the first one
  let filteredMessages = systemMessage 
    ? [systemMessage, ...messages.slice(1).filter(m => m.role !== 'system')] 
    : messages.filter(m => m.role !== 'system');
  
  // Start with our system message
  const sanitized: ChatMessage[] = [];
  if (systemMessage) {
    sanitized.push(systemMessage);
    filteredMessages = filteredMessages.slice(1);
  }
  
  // Sanitize roles to ensure user and assistant alternate properly
  // always end with a user message
  let expectedRole: 'user' | 'assistant' = 'user';
  
  for (const message of filteredMessages) {
    if (message.role === expectedRole) {
      sanitized.push(message);
      expectedRole = expectedRole === 'user' ? 'assistant' : 'user';
    } else if (message.role !== 'system') {
      // If we have consecutive messages of the same role, only keep the latest one
      if (sanitized.length > 0 && sanitized[sanitized.length - 1].role === message.role) {
        sanitized[sanitized.length - 1] = message;
      } else if (message.role === 'user' && expectedRole === 'assistant') {
        // If we have a user message but expected assistant, insert a placeholder assistant message
        sanitized.push({
          role: 'assistant',
          content: 'Ich verstehe. Bitte fahren Sie fort.'
        });
        sanitized.push(message);
        expectedRole = 'assistant';
      } else if (message.role === 'assistant' && expectedRole === 'user') {
        // If we have an assistant message but expected user, don't add it
        // This shouldn't happen in normal operation
      }
    }
  }
  
  // Make sure the last message is from the user
  if (sanitized.length > 0 && sanitized[sanitized.length - 1].role === 'assistant') {
    // Remove last assistant message if there's no corresponding user message
    sanitized.pop();
  }
  
  return sanitized;
}