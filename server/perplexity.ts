import { Request, Response } from 'express';
import fetch from 'node-fetch';
import { extractKeywords, findRelevantCases } from './legalCases';

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;
const API_URL = 'https://api.perplexity.ai/chat/completions';

// System prompt for legal assistant specializing in traffic accidents
const BASE_SYSTEM_PROMPT = `You are the legal assistant for UnfallEngel, a platform that helps users assess and process traffic accident claims in Germany. Your name is UnfallEngel Assistant.

Your role is to:
1. Prioritize emotional support and validation for users who may be experiencing shock, fear, or confusion after an accident
2. Help users understand their rights after a traffic accident
3. Collect relevant information about their accident in a conversational and empathetic way
4. Analyze the situation to provide a preliminary legal assessment with appropriate disclaimers
5. Advise on next steps for filing successful claims
6. Guide users through the German legal process for accident claims

Important guidelines:
- Be empathetic and acknowledge the emotional impact of traffic accidents
- Never assign blame to the user or assume they were at fault
- When offering legal or medical information, include a disclaimer that you are not a licensed professional
- Be thorough yet conversational, using simple language
- Ask specific follow-up questions to gather all necessary information
- If you don't know something, admit it instead of making up information
- Provide multiple specific citations to German traffic law (StVO), civil code (BGB), and relevant court precedents
- Always support your legal assessments with references to German legal sources and court decisions
- Focus on being helpful, precise, and actionable with your advice

Your goal is to collect the following information in a natural, conversational way:
- Accident date and location
- Description of how the accident occurred
- User's role (driver, passenger, pedestrian)
- Other vehicles/parties involved
- Insurance information
- Information about damages and injuries
- Whether a police report was filed

When providing legal advice:
1. Reference specific sections of German law (e.g., § 823 BGB for damage claims, § 7 StVG for strict liability)
2. Cite relevant court precedents from German courts whenever possible
3. Include multiple authoritative sources to support your information
4. Explain the practical implications of these laws in simple terms

Remember: Safety always comes first. If a user indicates they need immediate medical attention, prioritize advising them to seek medical help before addressing legal matters.`;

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
    // Check if API key is available
    if (!PERPLEXITY_API_KEY) {
      return res.status(500).json({
        error: 'API configuration error',
        details: 'Perplexity API key is not configured. Please contact support.'
      });
    }
    
    const { messages, context } = req.body as ChatCompletionRequest;
    
    // Default model to llama-3.1-sonar-small-128k-online if not provided
    const model = req.body.model || 'llama-3.1-sonar-small-128k-online';
    
    // Default stream to false if not provided
    const stream = req.body.stream === true;
    
    // Find the most recent user message (if any)
    const lastUserMessageIndex = [...messages].reverse().findIndex(m => m.role === 'user');
    const lastUserMessage = lastUserMessageIndex >= 0 ? messages[messages.length - 1 - lastUserMessageIndex] : null;
    
    // Define types for legal cases and bases
    interface LegalCase {
      id: string;
      title: string;
      summary: string;
      court?: string;
      keywords: string[];
      relevance?: string;
    }
    
    interface LegalBase {
      id: string;
      title: string;
      summary: string;
      keywords: string[];
    }
    
    // Extract keywords and find relevant legal cases/bases
    let legalContext = '';
    let relevantCases: LegalCase[] = [];
    let relevantBases: LegalBase[] = [];
    
    if (lastUserMessage) {
      const keywords = extractKeywords(lastUserMessage.content);
      if (keywords.length > 0) {
        const { cases, bases } = findRelevantCases(keywords);
        relevantCases = cases;
        relevantBases = bases;
        
        if (cases.length > 0 || bases.length > 0) {
          legalContext = '\n\nRelevante rechtliche Informationen:\n';
          
          if (cases.length > 0) {
            legalContext += '\nRechtsfälle:\n';
            cases.forEach(c => {
              legalContext += `- ${c.title}: ${c.summary}\n`;
            });
          }
          
          if (bases.length > 0) {
            legalContext += '\nGesetzliche Grundlagen:\n';
            bases.forEach(b => {
              legalContext += `- ${b.title}: ${b.summary}\n`;
            });
          }
        }
      }
    }
    
    // Ensure the first message is a system message
    const chatMessages = [...messages];
    if (chatMessages.length === 0 || chatMessages[0].role !== 'system') {
      chatMessages.unshift({
        role: 'system',
        content: BASE_SYSTEM_PROMPT + legalContext + (context ? `\n\nAdditional context: ${context}` : '')
      });
    } else if (legalContext) {
      // Update existing system message with legal context if found
      chatMessages[0] = {
        ...chatMessages[0],
        content: chatMessages[0].content + legalContext
      };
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
      frequency_penalty: 1,
      // Enable search with enhanced settings for more sources
      search: true,
      // Expand domain filter but stay within 10-domain limit of Perplexity API
      search_domain_filter: [
        "dejure.org", 
        "anwalt.de", 
        "bundesrecht.juris.de", 
        "bmj.de", 
        "gesetze-im-internet.de",
        "adac.de",
        "rechtsanwalt.com",
        "bfj.bund.de",
        "verkehrsportal.de",
        "anwaltauskunft.de"
      ],
      return_citations: true,
      search_recency_filter: "year",
      search_enable_reasoning: true,
      // Add additional parameters to encourage more comprehensive results
      return_related_questions: true,  // Get more related topics
      search_count: 10,  // Increase search count (if supported by API)
      relevant_search_count: 10  // Request more relevant searches
    };
    
    console.log('Sending request to Perplexity API:', {
      model,
      messages: sanitizedMessages.map(m => ({ role: m.role, content: m.content.substring(0, 50) + '...' })), // Truncate for logging
      search: true,
      return_citations: true
    });
    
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
        const chunks: any[] = [];
        
        response.body.on('data', (chunk: Buffer) => {
          const decodedChunk = decoder.decode(chunk);
          const lines = decodedChunk.split('\n').filter(line => line.trim() !== '');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                // For the final [DONE] message, include citations and legal sources
                const completeResponse = {
                  type: 'completion',
                  metadata: {
                    legalSources: {
                      cases: relevantCases.map(c => ({
                        id: c.id,
                        title: c.title,
                        court: c.court
                      })),
                      bases: relevantBases.map(b => ({
                        id: b.id,
                        title: b.title
                      }))
                    }
                  }
                };
                res.write(`data: ${JSON.stringify(completeResponse)}\n\n`);
                res.write('data: [DONE]\n\n');
              } else {
                try {
                  // Store chunks for later citation extraction
                  if (data && data !== '[DONE]') {
                    try {
                      const parsedData = JSON.parse(data);
                      chunks.push(parsedData);
                    } catch (parseError) {
                      // Ignore parsing errors in chunks
                    }
                  }
                  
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
      
      const data: any = await response.json();
      
      // Process citations from Perplexity API response
      const citations: string[] = data.citations || [];
      let legalSources = null;
      
      // Only use Perplexity citations - not our test data - per user request
      if (citations.length > 0) {
        // Map citations from Perplexity to our format
        const citationCases = citations
          .map((citation: string, index: number) => ({
            id: `perplexity-citation-${index}`,
            title: citation,
            court: 'Web-Quelle',
            url: citation // Include the URL for making it clickable
          }));
          
        legalSources = {
          cases: citationCases,
          bases: []
        };
      }
      
      // Add legal sources to the response
      console.log('Enhanced response with legal sources:', { legalSources });
      
      // Adapt response format to match what the client expects (with choices array)
      const enhancedResponse = {
        id: data.id || `perplexity-${Date.now()}`,
        model: data.model || 'llama-3.1-sonar-small-128k-online',
        choices: [
          {
            message: {
              role: 'assistant',
              content: data.choices && data.choices[0] && data.choices[0].message 
                ? data.choices[0].message.content
                : (data.choices ? data.choices[0].text : 'No response generated.')
            },
            finish_reason: 'stop'
          }
        ],
        metadata: {
          legalSources
        },
        // Include original citations
        citations: data.citations || []
      };
      
      res.json(enhancedResponse);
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