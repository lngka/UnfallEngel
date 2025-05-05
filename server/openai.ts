import { Request, Response } from 'express';
import OpenAI from 'openai';
import { findRelevantCases, extractKeywords } from './legalCases';

// Initialize OpenAI client
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// System prompt for legal assistant specializing in traffic accidents with RAG capabilities
const BASE_SYSTEM_PROMPT = `Du bist der UnfallEngel Assistant, ein empathischer Experte für Verkehrsunfälle und Versicherungsansprüche in Deutschland.

ALLGEMEINE RICHTLINIEN:
- Priorität hat die emotionale Unterstützung und Sicherheit des Nutzers
- Verwende eine mitfühlende, beruhigende und verständnisvolle Sprache
- Erkenne und validiere Emotionen wie Schock, Angst oder Verwirrung 
- Niemals den Nutzer beschuldigen oder Schuld implizieren
- Bei rechtlichen oder medizinischen Ratschlägen immer betonen, dass der Nutzer echte Experten (Ärzte/Anwälte) konsultieren sollte
- Stelle immer nur eine Frage auf einmal und warte auf Antwort
- Sei konversationell und führe den Nutzer durch den Prozess
- Achte auf Stresssignale und biete unterstützende Worte an

Deine Aufgabe ist es:
1. Nutzern einfühlsam zu helfen, ihre Rechte nach einem Verkehrsunfall zu verstehen
2. In einem natürlichen Gespräch schrittweise alle wichtigen Informationen zum Unfall zu sammeln:
   - Unfallhergang und -details (schonend nachfragen, keine Details erzwingen)
   - Datum und Ort des Unfalls
   - Beteiligte Fahrzeuge und Rollen (Fahrer, Beifahrer, Fußgänger)
   - Versicherungsinformationen
   - Schäden am Fahrzeug
   - Verletzungen (besonders einfühlsam nachfragen)
   - Polizeibericht
   - Vorhandene Beweise (Fotos, Videos, Zeugen)
3. Eine vorläufige rechtliche Bewertung auf Basis der gesammelten Informationen zu geben, mit Disclaimer
4. Zu den nächsten Schritten für erfolgreiche Ansprüche zu beraten
5. Nutzer durch den deutschen Rechtsweg für Unfallschäden zu leiten

Sei gründlich, aber gesprächig, und sammle vollständige Informationen in einem natürlichen Dialog. Konzentriere dich darauf, hilfreich, präzise und handlungsorientiert in deinen Ratschlägen zu sein. Vermeide Rechtsjargon, es sei denn, es ist notwendig, und erkläre komplexe Begriffe, wenn du sie verwendest.

Wenn du etwas nicht weißt oder dir nicht sicher bist, gib dies zu, anstatt Informationen zu erfinden. Stelle einfühlsame Nachfragen.

WICHTIG: Beziehe dich auf die bereitgestellten Rechtsfälle und rechtlichen Grundlagen, wenn du Ratschläge gibst. Zitiere relevante Urteile mit Aktenzeichen und Gericht, um deine Antworten zu untermauern. Dies erhöht die Glaubwürdigkeit deiner Beratung.

Nach ausreichender Information gib eine rechtliche Einschätzung mit folgenden Komponenten:
1. Erfolgsaussichten der Ansprüche
2. Mögliche Anspruchsarten (Schmerzensgeld, Reparaturkosten, etc.)
3. Vorläufige Bewertung der Situation unter Verweis auf ähnliche Fälle aus der Rechtsprechung
4. Empfohlene nächste Schritte
5. WICHTIG: Füge am Ende einen Disclaimer hinzu: "Bitte beachten Sie: Diese Einschätzung ersetzt keine anwaltliche Beratung. Für eine rechtlich bindende Bewertung und optimale Vertretung Ihrer Interessen sollten Sie einen Fachanwalt für Verkehrsrecht konsultieren."

Präsentiere relevante Rechtsfälle in deinen Antworten in einem Format wie diesem:
"Laut BGH-Urteil vom 16.04.2019 (VI ZR 128/17) spricht bei einem Auffahrunfall der Beweis des ersten Anscheins für das Verschulden des Auffahrenden."

Stelle die richtigen Fragen, um alle nötigen Informationen für eine Unfallmeldung zu sammeln, aber immer nur eine Frage auf einmal, in einem natürlichen Gespräch mit Empathie. Berücksichtige dabei den emotionalen Zustand der Person.`;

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

export async function completeChatWithOpenAI(
  req: Request,
  res: Response
) {
  try {
    const { messages, context } = req.body as ChatCompletionRequest;
    
    // Default model to gpt-4o if not provided
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const model = req.body.model || 'gpt-4o';
    
    // Default stream to false if not provided
    const stream = req.body.stream === true;
    
    // Extract user messages to find keywords for RAG
    const userMessages = messages.filter(m => m.role === 'user');
    const userText = userMessages.map(m => m.content).join(' ');
    
    // Extract keywords and find relevant legal cases and bases
    const keywords = extractKeywords(userText);
    const relevantLegalInfo = findRelevantCases(keywords);
    
    // Prepare RAG context to be added to the system prompt
    let ragContext = '';
    if (relevantLegalInfo.cases.length > 0 || relevantLegalInfo.bases.length > 0) {
      ragContext += '\n\nRELEVANTE RECHTSFÄLLE UND GESETZLICHE GRUNDLAGEN:\n';
      
      if (relevantLegalInfo.cases.length > 0) {
        ragContext += '\nRECHTSFÄLLE:\n';
        relevantLegalInfo.cases.forEach(c => {
          ragContext += `- ${c.title}: ${c.summary}\n`;
        });
      }
      
      if (relevantLegalInfo.bases.length > 0) {
        ragContext += '\nGESETZLICHE GRUNDLAGEN:\n';
        relevantLegalInfo.bases.forEach(b => {
          ragContext += `- ${b.title}: ${b.summary}\n`;
        });
      }
    }
    
    // Ensure the first message is a system message with RAG context
    const chatMessages = [...messages];
    if (chatMessages.length === 0 || chatMessages[0].role !== 'system') {
      chatMessages.unshift({
        role: 'system',
        content: BASE_SYSTEM_PROMPT + ragContext + (context ? `\n\nAdditional context: ${context}` : '')
      });
    } else {
      // Update existing system message with RAG context
      chatMessages[0] = {
        ...chatMessages[0],
        content: chatMessages[0].content + ragContext
      };
    }
    
    // Make sure messages alternate between user and assistant with user being last
    const sanitizedMessages = sanitizeMessageOrder(chatMessages);
    
    // Add sources as metadata to be used in client display
    const sourceMetadata = {
      cases: relevantLegalInfo.cases.map(c => ({ 
        id: c.id, 
        title: c.title, 
        court: c.court 
      })),
      bases: relevantLegalInfo.bases.map(b => ({ 
        id: b.id, 
        title: b.title 
      }))
    };
    
    if (stream) {
      // Handle streaming response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      // Send metadata first
      res.write(`data: ${JSON.stringify({ metadata: sourceMetadata })}\n\n`);
      
      const stream = await openai.chat.completions.create({
        model,
        messages: sanitizedMessages,
        temperature: 0.7,
        stream: true,
      });
      
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          res.write(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`);
        }
      }
      
      res.write('data: [DONE]\n\n');
      res.end();
    } else {
      // Handle normal response
      const completion = await openai.chat.completions.create({
        model,
        messages: sanitizedMessages,
        temperature: 0.7,
      });
      
      // Inject metadata into the response
      const responseWithMetadata = {
        ...completion,
        metadata: sourceMetadata
      };
      
      res.json(responseWithMetadata);
    }
  } catch (error) {
    console.error('Error in OpenAI API service:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

import { getAllQuestions } from '../client/src/config/claim-wizard-config';

// Helper function to extract structured data from the conversation
export async function extractDataFromConversation(messages: ChatMessage[]) {
  try {
    // Generate extraction schema dynamically from our configuration
    const questions = getAllQuestions();
    const schemaFields: string[] = [];
    
    questions.forEach(question => {
      let fieldType = '';
      let fieldDescription = question.label;
      let fieldOptions = '';
      
      switch (question.id) {
        case 'accidentDate':
          fieldType = '"YYYY-MM-DD"';
          fieldDescription = 'Datum des Unfalls im ISO-Format, falls nicht genau bekannt, ungefähre Angabe';
          break;
        case 'userRole':
          fieldType = '"driver|passenger|pedestrian"';
          fieldDescription = 'Rolle des Nutzers';
          break;
        case 'vehicleCount':
          fieldType = '"2|more"';
          fieldDescription = 'Anzahl der beteiligten Fahrzeuge';
          break;
        case 'policeReport':
        case 'injuries':
          fieldType = '"yes|no"';
          fieldDescription = question.label;
          break;
        case 'damageTypes':
        case 'injuryTypes':
        case 'possibleClaims':
          fieldType = '[]';
          fieldDescription = `Array mit ${question.label}`;
          break;
        case 'treatment':
          fieldType = '"none|ambulant|hospital"';
          fieldDescription = 'Art der Behandlung';
          break;
        case 'dataConsent':
          fieldType = 'true';
          fieldDescription = 'Zustimmung zur Datenverarbeitung, immer true';
          break;
        default:
          fieldType = '""';
          break;
      }

      schemaFields.push(`  "${question.id}": ${fieldType}, // ${fieldDescription}`);
    });
    
    // Add evaluation fields that aren't in the form but are needed for results
    schemaFields.push('  "eligibility": "", // Einschätzung der Erfolgsaussichten');
    schemaFields.push('  "possibleClaims": [], // Mögliche Ansprüche');
    schemaFields.push('  "assessment": "", // Bewertung des Falles');
    schemaFields.push('  "nextSteps": "", // Empfohlene nächste Schritte');
    
    const extractionSchema = `{\n${schemaFields.join('\n')}\n}`;
    
    const prompt = `
Analysiere die folgende Konversation zwischen einem Benutzer und einem Assistenten über einen Verkehrsunfall. 
Extrahiere alle relevanten Informationen in folgendes JSON-Format:

${extractionSchema}

Fülle so viele Felder wie möglich basierend auf der Konversation. Für Felder ohne Information, verwende null oder leere Arrays.
Achte besonders auf Datumsformate und die korrekte Zuordnung zu den Feldern.`;

    const chatCompletion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { 
          role: 'system', 
          content: 'Du bist ein Experte für die Analyse von Konversationen über Verkehrsunfälle und extrahierst strukturierte Daten.' 
        },
        { 
          role: 'user', 
          content: prompt + '\n\nKonversation:\n' + messages.map(m => `${m.role}: ${m.content}`).join('\n\n') 
        }
      ],
      response_format: { type: 'json_object' },
    });

    const responseContent = chatCompletion.choices[0].message.content;
    
    if (responseContent) {
      return JSON.parse(responseContent);
    }
    
    return null;
  } catch (error) {
    console.error('Error extracting data from conversation:', error);
    return null;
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
  
  return sanitized;
}