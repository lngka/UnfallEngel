import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClaimSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { generateCaseId } from "../client/src/lib/utils";

export async function registerRoutes(app: Express): Promise<Server> {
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

  const httpServer = createServer(app);

  return httpServer;
}
