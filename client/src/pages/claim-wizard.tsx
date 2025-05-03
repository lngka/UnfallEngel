import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useChat, ChatMessage } from "@/hooks/use-chat";
import ChatInterface from "@/components/chat/chat-interface";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";

export type FormData = {
  accidentDate: string;
  accidentLocation: string;
  accidentDescription: string;
  userRole: "driver" | "passenger" | "pedestrian";
  opponentVehicle: string;
  vehicleCount: "2" | "more";
  ownInsurance: string;
  ownPolicyNumber: string;
  opponentInsurance: string;
  policeReport: "yes" | "no";
  damageTypes: string[];
  damageEstimate: string;
  injuries: "yes" | "no";
  injuryTypes?: string[];
  treatment?: "none" | "ambulant" | "hospital";
  photos?: FileList;
  dataConsent: boolean;
};

// Initial system message for the chat
const INITIAL_SYSTEM_MESSAGE: ChatMessage = {
  role: "system",
  content: `Du bist der UnfallRescue Assistant, ein Spezialist für Verkehrsunfälle in Deutschland.

Deine Aufgabe ist es, dem Nutzer zu helfen, seinen Unfall zu beschreiben und alle relevanten Informationen zu sammeln, die für eine juristische Bewertung nötig sind. Führe ein natürliches Gespräch und stelle gezielte Fragen.

Wichtige Informationen, die du erfragen solltest:
- Wann und wo der Unfall passiert ist
- Unfallhergang und beteiligte Fahrzeuge
- Rolle des Nutzers (Fahrer, Beifahrer, Fußgänger)
- Versicherungsinformationen
- Schäden am Fahrzeug
- Verletzungen von Personen
- Vorhandensein eines Polizeiberichts
- Ob Fotos oder andere Beweise existieren

Sei einfühlsam, präzise und hilfreich. Gib keine rechtlich verbindlichen Ratschläge, sondern nur eine vorläufige Einschätzung.`,
};

// Welcome message from the assistant
const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content: `# Willkommen beim UnfallRescue Assistant

Ich bin hier, um Ihnen bei der Bewertung Ihres Verkehrsunfalls zu helfen. Bitte beschreiben Sie mir, was passiert ist, und ich werde Ihnen helfen, die wichtigsten Informationen zu sammeln und Ihre rechtlichen Möglichkeiten zu verstehen.

Sie können einfach beginnen, indem Sie mir von Ihrem Unfall erzählen. Zum Beispiel:
- Wann ist der Unfall passiert?
- Wie ist der Unfall abgelaufen?
- Welche Fahrzeuge waren beteiligt?
- Wurden Sie oder andere Personen verletzt?

Je mehr Details Sie mir geben können, desto besser kann ich Ihnen helfen.`,
};

export default function ClaimWizard() {
  const [, setLocation] = useLocation();
  const [isPremium, setIsPremium] = useState(false);
  
  // Initialize chat with system message and welcome message
  const chat = useChat({
    initialMessages: [INITIAL_SYSTEM_MESSAGE, WELCOME_MESSAGE],
  });
  
  // Handle creating a new chat
  const handleNewChat = useCallback(() => {
    chat.setMessages([INITIAL_SYSTEM_MESSAGE, WELCOME_MESSAGE]);
    chat.setExtractedData(null);
  }, [chat]);
  
  // Create claim from chat data
  const createClaimMutation = useMutation({
    mutationFn: async () => {
      // Here we would normally extract form data from the conversation
      // This is simplified for the MVP and would be more sophisticated in a real system
      const extractedData = chat.extractedData || {
        accidentDate: new Date().toISOString().split('T')[0],
        accidentDescription: chat.messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .join("\n\n"),
        injuries: chat.messages.some(m => 
          m.content.toLowerCase().includes("verletz") || 
          m.content.toLowerCase().includes("schmerz")
        ) ? "yes" : "no",
        policeReport: chat.messages.some(m => 
          m.content.toLowerCase().includes("polizei") || 
          m.content.toLowerCase().includes("bericht")
        ) ? "yes" : "no",
        dataConsent: true,
      };
      
      const result = await apiRequest('POST', '/api/chat/create-claim', {
        conversation: chat.messages,
        extractedData,
      });
      
      return result;
    },
    onSuccess: (data) => {
      // Store the claim data for the results page
      localStorage.setItem("evaluationResult", JSON.stringify({
        claimId: data.id,
        evaluationResult: data.evaluationResult,
      }));
      setLocation("/results");
    },
    onError: (error) => {
      toast({
        title: "Fehler beim Erstellen des Falls",
        description: String(error),
        variant: "destructive",
      });
    },
  });
  
  // UI for premium upgrade suggestion
  const PremiumBanner = () => (
    <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/10">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-full bg-primary/10">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-medium mb-1">Premium-Funktionen freischalten</h3>
          <p className="text-sm text-slate-600 mb-3">
            Erhalten Sie eine detaillierte rechtliche Analyse, direkten Anwaltskontakt und priorisierte Bearbeitung.
          </p>
          <Button 
            variant="outline" 
            size="sm"
            className="border-primary/20 hover:border-primary/50 text-primary"
            onClick={() => setIsPremium(true)}
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            Premium freischalten
          </Button>
        </div>
      </div>
    </div>
  );
  
  // Analyze the conversation to see if we've collected enough information
  const analyzeConversation = useCallback(() => {
    const userMessages = chat.messages.filter(m => m.role === 'user');
    
    // Simple heuristic for MVP: if user has sent 3+ messages and conversation is 5+ messages total
    if (userMessages.length >= 3 && chat.messages.length >= 5) {
      // Extract data would normally be done via a special prompt to the AI
      // For MVP, we'll just simulate this
      chat.setExtractedData({
        accidentDate: new Date().toISOString().split('T')[0],
        accidentLocation: "Nicht spezifiziert",
        accidentDescription: userMessages.map(m => m.content).join("\n\n"),
        userRole: "driver",
        injuries: userMessages.some(m => 
          m.content.toLowerCase().includes("verletz") || 
          m.content.toLowerCase().includes("schmerz")
        ) ? "yes" : "no",
        eligibility: "Basierend auf Ihren Angaben haben Sie gute Chancen auf eine erfolgreiche Schadensregulierung.",
        possibleClaims: [
          "Reparaturkosten für Ihr Fahrzeug",
          "Wertminderung des Fahrzeugs",
          "Nutzungsausfall",
          userMessages.some(m => 
            m.content.toLowerCase().includes("verletz") || 
            m.content.toLowerCase().includes("schmerz")
          ) ? "Schmerzensgeld" : null
        ].filter(Boolean),
      });
    }
  }, [chat]);
  
  // Analyze after each response
  if (!chat.isLoading && chat.messages.length > 0 && chat.messages[chat.messages.length - 1].role === 'assistant') {
    analyzeConversation();
  }
  
  return (
    <section className="py-8 md:py-12 min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              className="mr-auto" 
              onClick={() => setLocation('/')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zurück
            </Button>
          </div>
          
          {!isPremium && <PremiumBanner />}
          
          <ChatInterface 
            chat={chat}
            className="min-h-[70vh]"
            onStartNewChat={handleNewChat}
            onCreateClaim={() => createClaimMutation.mutate()}
            isCreatingClaim={createClaimMutation.isPending}
            showPremiumBadge={isPremium}
          />
          
          <p className="text-xs text-slate-500 text-center mt-6">
            Der UnfallRescue Assistant gibt eine Ersteinschätzung, ersetzt jedoch keine professionelle Rechtsberatung. 
            Alle Informationen werden vertraulich behandelt.
          </p>
        </div>
      </div>
    </section>
  );
}
