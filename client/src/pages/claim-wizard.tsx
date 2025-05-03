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
    <div className="mb-6 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="p-2.5 rounded-lg perplexity-gradient shadow-sm">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold mb-1.5 text-slate-800">Premium-Funktionen freischalten</h3>
          <p className="text-sm text-slate-600 mb-3.5 leading-relaxed">
            Erhalten Sie eine detaillierte rechtliche Analyse, direkten Anwaltskontakt und priorisierte Bearbeitung für nur 9,99€ pro Monat.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button 
              size="sm"
              className="rounded-lg h-9 px-3.5 gap-1.5 shadow-sm"
              onClick={() => setIsPremium(true)}
            >
              <Sparkles className="h-4 w-4" />
              Premium aktivieren
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="rounded-lg h-9 px-3.5 border-slate-200"
            >
              Mehr erfahren
            </Button>
          </div>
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
    <section className="py-6 md:py-12 min-h-screen perplexity-bg">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                className="mr-4 rounded-lg h-10 hover:bg-white/80" 
                onClick={() => setLocation('/')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Zurück zur Startseite
              </Button>
              
              <h1 className="text-xl font-bold hidden md:block text-slate-800">UnfallRescue Assistant</h1>
            </div>
            
            {isPremium && (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100">
                <div className="h-5 w-5 rounded-full perplexity-gradient flex items-center justify-center">
                  <Sparkles className="h-3 w-3 text-white" />
                </div>
                <span className="text-xs font-medium">Premium aktiv</span>
              </div>
            )}
          </header>
          
          {!isPremium && <PremiumBanner />}
          
          <ChatInterface 
            chat={chat}
            className="min-h-[70vh]"
            onStartNewChat={handleNewChat}
            onCreateClaim={() => createClaimMutation.mutate()}
            isCreatingClaim={createClaimMutation.isPending}
            showPremiumBadge={isPremium}
          />
          
          <footer className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <p className="text-xs text-slate-500 max-w-xl">
              Der UnfallRescue Assistant gibt eine Ersteinschätzung, ersetzt jedoch keine professionelle Rechtsberatung. 
              Alle Informationen werden vertraulich behandelt.
            </p>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="text-xs text-slate-500">Datenschutz</Button>
              <Button variant="ghost" size="sm" className="text-xs text-slate-500">Nutzungsbedingungen</Button>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
