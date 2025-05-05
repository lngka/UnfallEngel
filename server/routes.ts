import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClaimSchema, updateClaimSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { generateCaseId } from "../client/src/lib/utils";
import { completeChatWithPerplexity } from "./perplexity";
import { setupAuth, requireAuth } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth middleware and routes
  setupAuth(app);
  
  // User claims endpoints (protected)
  app.get("/api/user/claims", requireAuth, async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const claims = await storage.getClaimsByUserId(userId);
      res.json(claims);
    } catch (error) {
      console.error("Error fetching user claims:", error);
      res.status(500).json({ error: "Failed to fetch claims" });
    }
  });
  
  // Update claim endpoint
  app.patch("/api/claims/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const claim = await storage.getClaim(id);
      
      if (!claim) {
        return res.status(404).json({ error: "Claim not found" });
      }
      
      // Check if user owns this claim
      if (claim.userId !== req.user?.id) {
        return res.status(403).json({ error: "Not authorized to update this claim" });
      }
      
      // Validate update data
      const validatedData = updateClaimSchema.partial().parse(req.body);
      
      // Update the claim
      const updatedClaim = await storage.updateClaim(id, validatedData);
      
      res.json(updatedClaim);
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        res.status(400).json({ error: validationError.message });
      } else {
        console.error("Error updating claim:", error);
        res.status(500).json({ error: "Failed to update claim" });
      }
    }
  });
  
  // Delete claim endpoint
  app.delete("/api/claims/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const claim = await storage.getClaim(id);
      
      if (!claim) {
        return res.status(404).json({ error: "Claim not found" });
      }
      
      // Check if user owns this claim
      if (claim.userId !== req.user?.id) {
        return res.status(403).json({ error: "Not authorized to delete this claim" });
      }
      
      // Delete the claim
      await storage.deleteClaim(id);
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting claim:", error);
      res.status(500).json({ error: "Failed to delete claim" });
    }
  });
  // API routes
  app.post("/api/claims", async (req, res) => {
    try {
      // Validate request body
      const validatedData = insertClaimSchema.parse(req.body);
      
      // Generate evaluation result
      const evaluationResult = {
        success: true,
        eligibility: "Gute Aussichten auf Erfolg",
        possibleClaims: [
          "Reparaturkosten für Ihr Fahrzeug",
          "Wertminderung des Fahrzeugs",
          "Nutzungsausfall oder Mietwagen",
          req.body.injuries === "yes" ? "Schmerzensgeld für Ihre Verletzungen" : "Unfallbedingter Sachschaden"
        ],
        assessment: "Bei einem Auffahrunfall liegt die Schuld in der Regel beim auffahrenden Fahrzeug. Die gegnerische Versicherung sollte daher für die entstandenen Schäden aufkommen." + 
          (req.body.injuries === "yes" ? " Die von Ihnen beschriebenen Verletzungen können Anspruch auf Schmerzensgeld begründen." : ""),
        nextSteps: "Für eine vollständige Bearbeitung Ihres Falls empfehlen wir die Kontaktaufnahme mit einem Fachanwalt für Verkehrsrecht. Dieser kann Sie kostenfrei beraten und die weitere Kommunikation mit der Versicherung übernehmen."
      };
      
      // Generate case number
      const caseNumber = generateCaseId();
      
      // Create initial events
      const events = [
        {
          title: "Fall erstellt",
          date: new Date().toISOString(),
          description: "Sie haben Ihre Unfalldaten eingegeben und die automatische Erstbewertung erhalten."
        }
      ];
      
      // Create the claim
      const claim = await storage.createClaim({
        ...validatedData,
        caseNumber,
        evaluationResult,
        events
      });
      
      res.status(201).json(claim);
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        res.status(400).json({ error: validationError.message });
      } else {
        res.status(500).json({ error: "Interner Serverfehler" });
      }
    }
  });

  app.get("/api/claims/:id", async (req, res) => {
    try {
      const claim = await storage.getClaim(parseInt(req.params.id));
      if (!claim) {
        return res.status(404).json({ error: "Fall nicht gefunden" });
      }
      res.json(claim);
    } catch (error) {
      res.status(500).json({ error: "Interner Serverfehler" });
    }
  });

  app.post("/api/claims/lawyer-contact", async (req, res) => {
    try {
      const { claimId } = req.body;
      
      if (!claimId) {
        return res.status(400).json({ error: "Fall-ID erforderlich" });
      }
      
      const claim = await storage.getClaim(parseInt(claimId));
      
      if (!claim) {
        return res.status(404).json({ error: "Fall nicht gefunden" });
      }
      
      // Update claim status and add event
      const updatedClaim = await storage.updateClaimStatus(
        parseInt(claimId),
        "Anwalt zugewiesen",
        {
          title: "Anwalt zugewiesen",
          date: new Date().toISOString(),
          description: "RA Dr. Müller wurde Ihrem Fall zugewiesen und wird sich innerhalb der nächsten 24 Stunden bei Ihnen melden."
        }
      );
      
      res.json(updatedClaim);
    } catch (error) {
      res.status(500).json({ error: "Interner Serverfehler" });
    }
  });

  app.post("/api/claims/save", async (req, res) => {
    try {
      const { claimId } = req.body;
      
      if (!claimId) {
        return res.status(400).json({ error: "Fall-ID erforderlich" });
      }
      
      const claim = await storage.getClaim(parseInt(claimId));
      
      if (!claim) {
        return res.status(404).json({ error: "Fall nicht gefunden" });
      }
      
      // Add event without changing status
      const updatedClaim = await storage.addClaimEvent(
        parseInt(claimId),
        {
          title: "Fall gespeichert",
          date: new Date().toISOString(),
          description: "Sie haben Ihren Fall gespeichert. Sie können jederzeit den aktuellen Status überprüfen."
        }
      );
      
      res.json(updatedClaim);
    } catch (error) {
      res.status(500).json({ error: "Interner Serverfehler" });
    }
  });

  // AI Assistant API endpoint
  app.post("/api/chat", async (req, res) => {
    // Prioritize Perplexity API over OpenAI
    if (process.env.PERPLEXITY_API_KEY) {
      return completeChatWithPerplexity(req, res);
    } else if (process.env.OPENAI_API_KEY) {
      // Fallback to OpenAI if Perplexity is not available
      import('./openai.js').then(({ completeChatWithOpenAI }) => {
        return completeChatWithOpenAI(req, res);
      }).catch(error => {
        console.error('Error importing OpenAI module:', error);
        res.status(500).json({ error: 'Internal server error with AI provider' });
      });
    } else {
      res.status(500).json({ error: 'No AI provider API key available' });
    }
  });
  
  // Extract data from chat conversation
  app.post("/api/chat/extract-data", async (req, res) => {
    try {
      const { conversation } = req.body;
      
      if (!conversation || !Array.isArray(conversation)) {
        return res.status(400).json({ error: "Keine gültige Konversation gefunden" });
      }
      
      // Use Perplexity to extract data if available
      if (process.env.PERPLEXITY_API_KEY) {
        try {
          // Prepare the extraction prompt
          const userMessages = conversation.filter(message => message.role === 'user').map(message => message.content).join("\n\n");
          const assistantMessages = conversation.filter(message => message.role === 'assistant').map(message => message.content).join("\n\n");
          
          const extractionPrompt = `
          Based on the following conversation between a user and the UnfallEngel Assistant about a traffic accident, extract the key information in JSON format:
          
          USER MESSAGES:
          ${userMessages}
          
          ASSISTANT MESSAGES:
          ${assistantMessages}
          
          Extract the following fields in German (if the information is available in the conversation):
          - accidentDate: Date of the accident (format: YYYY-MM-DD)
          - accidentLocation: Location of the accident
          - accidentDescription: Brief description of what happened
          - userRole: Role of the user ("driver", "passenger", or "pedestrian")
          - opponentVehicle: Type of the other vehicle involved
          - vehicleCount: Number of vehicles involved ("2" or "more")
          - ownInsurance: User's insurance company
          - ownPolicyNumber: User's insurance policy number
          - opponentInsurance: Opponent's insurance company
          - policeReport: Whether a police report was filed ("yes" or "no")
          - damageTypes: Array of types of damage
          - damageEstimate: Estimated cost of damage
          - injuries: Whether there were injuries ("yes" or "no")
          - injuryTypes: Array of types of injuries
          - treatment: Type of medical treatment received ("none", "ambulant", "hospital")
          
          Return ONLY a valid JSON object with available fields. Don't make up information that isn't in the conversation.
          `;
          
          const response = await fetch('https://api.perplexity.ai/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`
            },
            body: JSON.stringify({
              model: 'llama-3.1-sonar-small-128k-online',
              messages: [
                { role: 'system', content: 'You are a data extraction assistant that extracts structured data from conversations about traffic accidents.' },
                { role: 'user', content: extractionPrompt }
              ],
              temperature: 0.1,
              max_tokens: 1024,
              response_format: { type: "json_object" }
            })
          });
          
          if (!response.ok) {
            throw new Error(`Perplexity API returned ${response.status}`);
          }
          
          const data = await response.json();
          
          if (data.choices && data.choices[0] && data.choices[0].message) {
            try {
              // Parse the extracted JSON data
              const content = data.choices[0].message.content;
              const extractedData = JSON.parse(content);
              
              // Add dataConsent field
              extractedData.dataConsent = true;
              
              return res.json(extractedData);
            } catch (parseError) {
              console.error('Error parsing JSON from Perplexity response:', parseError);
            }
          }
        } catch (apiError) {
          console.error('Error calling Perplexity API for data extraction:', apiError);
        }
      }
      
      // Use OpenAI as a fallback if Perplexity failed
      if (process.env.OPENAI_API_KEY) {
        try {
          const { extractDataFromConversation } = await import('./openai.js');
          const extractedData = await extractDataFromConversation(conversation);
          
          if (extractedData) {
            return res.json(extractedData);
          }
        } catch (importError) {
          console.error('Error importing OpenAI module:', importError);
        }
      }
      
      // Final fallback: Simple extraction based on conversation
      const userMessages = conversation.filter(message => message.role === 'user');
      const firstUserMessage = userMessages[0]?.content || '';
      
      // Basic fallback extraction
      const fallbackData = {
        accidentDescription: firstUserMessage,
        accidentDate: new Date().toISOString().split('T')[0],
        dataConsent: true,
      };
      
      res.json(fallbackData);
    } catch (error) {
      console.error('Error extracting data from conversation:', error);
      res.status(500).json({ error: "Fehler bei der Datenextraktion" });
    }
  });
  
  // Create claim from chat conversation
  app.post("/api/chat/create-claim", async (req, res) => {
    try {
      const { conversation, extractedData: clientExtractedData } = req.body;
      
      let extractedData = clientExtractedData;
      
      // If no data was provided and we have Perplexity API key, extract it using Perplexity
      if (!extractedData && process.env.PERPLEXITY_API_KEY) {
        try {
          // Call our extract-data endpoint
          const extractionResponse = await fetch('http://localhost:5000/api/chat/extract-data', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation })
          });
          
          if (extractionResponse.ok) {
            extractedData = await extractionResponse.json();
          }
        } catch (perplexityError) {
          console.error('Error extracting data with Perplexity:', perplexityError);
        }
      }
      
      // Fall back to OpenAI if Perplexity failed and we have OpenAI API key
      if (!extractedData && process.env.OPENAI_API_KEY) {
        try {
          const { extractDataFromConversation } = await import('./openai.js');
          extractedData = await extractDataFromConversation(conversation);
        } catch (importError) {
          console.error('Error importing OpenAI module:', importError);
        }
      }
      
      if (!extractedData) {
        return res.status(400).json({ error: "Keine extrahierten Daten vorhanden" });
      }
      
      // Generate evaluation result based on conversation and extracted data
      const evaluationResult = {
        success: true,
        eligibility: extractedData.eligibility || "Gute Aussichten auf Erfolg",
        possibleClaims: extractedData.possibleClaims || [
          "Reparaturkosten für Ihr Fahrzeug",
          "Wertminderung des Fahrzeugs",
          "Nutzungsausfall oder Mietwagen",
          extractedData.injuries === "yes" ? "Schmerzensgeld für Ihre Verletzungen" : "Unfallbedingter Sachschaden"
        ],
        assessment: extractedData.assessment || "Basierend auf Ihrer Beschreibung der Unfallumstände haben Sie gute Chancen auf eine erfolgreiche Schadensregulierung.",
        nextSteps: extractedData.nextSteps || "Für eine vollständige Bearbeitung Ihres Falls empfehlen wir die Kontaktaufnahme mit einem Fachanwalt für Verkehrsrecht."
      };
      
      // Generate case number
      const caseNumber = generateCaseId();
      
      // Create initial events
      const events = [
        {
          title: "Fall erstellt",
          date: new Date().toISOString(),
          description: "Sie haben Ihren Unfall mit dem UnfallRescue Assistenten besprochen und eine Erstbewertung erhalten."
        }
      ];
      
      // Create the claim with data extracted from conversation
      const claim = await storage.createClaim({
        ...extractedData,
        caseNumber,
        evaluationResult,
        events,
        chatHistory: conversation
      });
      
      res.status(201).json(claim);
    } catch (error) {
      console.error("Error creating claim from chat:", error);
      res.status(500).json({ error: "Interner Serverfehler beim Erstellen des Falls" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
