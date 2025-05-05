import { useState } from "react";
import { useLocation } from "wouter";
import WizardStepper from "@/components/wizard/wizard-stepper";
import WizardForm from "@/components/wizard/wizard-form";
import ChatInterface from "@/components/chat/chat-interface";
import { evaluateClaim } from "@/lib/evaluation";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useChat } from "@/hooks/use-chat";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, ClipboardList, Sparkles } from "lucide-react";

import { getInitialFormValues, wizardSteps, chatPrompts } from "@/config/claim-wizard-config";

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

// Get initial form values from our configuration
const initialFormData: FormData = getInitialFormValues() as FormData;

// Extract step titles from our configuration
const steps = wizardSteps.map(step => step.title);

import { chatPromptGroups } from "@/config/claim-wizard-config";

// Start system prompt for assistant - use the grouped chat prompts from our config
const systemPrompt = 
  "Du bist der UnfallEngel Assistant, ein empathischer Experte für Verkehrsunfälle und Versicherungsansprüche in Deutschland. " +
  "WICHTIG: Du sollst die Informationssammlung effizient in maximal 3 Nachrichten durchführen. " +
  "In jeder Nachricht stellst du mehrere zusammenhängende Fragen und wartest dann auf die Antwort des Nutzers. " +
  "Verwende eine mitfühlende, ruhige Sprache, aber sei präzise und fokussiert. " +
  "Beschuldige niemals den Nutzer und impliziere keine Schuld. " +
  
  "\n\nDu sammelst Informationen in diesen 3 Gruppen und stellst pro Nachricht alle Fragen einer Gruppe: " +
  chatPromptGroups.map(group => 
    `\n\nGRUPPE: ${group.groupName}\n` + 
    group.questions.map(questionId => `- ${chatPrompts[questionId]}`).join("\n")
  ).join("") +
  
  "\n\nWICHTIGE ANWEISUNGEN:" +
  "\n1. Nach der dritten Nachrichtengruppe, biete an, die Ergebnisse auf der Ergebnisseite (/results) zu sehen" +
  "\n2. Frage direkt nach der Zustimmung zur Datenverarbeitung" +
  "\n3. Überspringe Fragen nach Fotos, da du keine Bilder empfangen kannst" +
  "\n4. Lies aufmerksam die Antworten des Nutzers, um bereits beantwortete Fragen nicht erneut zu stellen" +
  "\n5. Nach der Sammlung aller wesentlichen Informationen, biete an, die rechtliche Einschätzung zu sehen" +
  "\n6. Erwähne, dass die Ergebnisse einen Disclaimer enthalten, dass dies keine anwaltliche Beratung ersetzt";

export default function ClaimWizard() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [activeTab, setActiveTab] = useState<string>("form");

  // Regular form submission
  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/claims", data);
    },
    onSuccess: (data: any) => {
      // Store the evaluation result in localStorage to access it on the results page
      localStorage.setItem("evaluationResult", JSON.stringify({
        claimId: data.id,
        evaluationResult: evaluateClaim(formData),
      }));
      setLocation("/results");
    },
    onError: (error) => {
      toast({
        title: "Fehler beim Übermitteln der Daten",
        description: String(error),
        variant: "destructive",
      });
    },
  });

  // Chat-based submission
  const chatMutation = useMutation({
    mutationFn: async (chatData: Record<string, any>) => {
      return apiRequest("POST", "/api/chat/create-claim", {
        conversation: chat.messages,
        extractedData: chatData
      });
    },
    onSuccess: (data: any) => {
      // Store the evaluation result in localStorage to access it on the results page
      localStorage.setItem("evaluationResult", JSON.stringify({
        claimId: data.id,
        evaluationResult: data.evaluationResult,
      }));
      toast({
        title: "Fall erfolgreich erstellt",
        description: "Ihr Fall wurde erstellt. Sie werden zur Ergebnisseite weitergeleitet.",
      });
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

  // Set up the chat functionality
  const chat = useChat({
    initialMessages: [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'assistant',
        content: `Hallo! Ich bin der UnfallEngel Assistant und helfe Ihnen, Ihren Verkehrsunfall zu erfassen. Um Ihre Ansprüche zu prüfen, benötige ich einige wichtige Informationen. Bitte beantworten Sie diese ersten Fragen zu Ihrem Unfall:

1. Können Sie mir kurz beschreiben, wie der Unfall passiert ist?
2. Wann ist der Unfall passiert (Datum)?
3. Wo hat sich der Unfall ereignet (Straße, Ort)?
4. Waren Sie Fahrer, Beifahrer oder Fußgänger/Radfahrer?
5. Welche Art Fahrzeug war auf der Gegenseite beteiligt (PKW, LKW, etc.)?
6. Waren nur zwei Fahrzeuge beteiligt oder mehr?`
      }
    ],
    onFinish: (message) => {
      // Check for messages that indicate completion of information gathering or readiness to see results
      if (message.content.includes('basierend auf Ihrer Beschreibung') || 
          message.content.includes('meine Einschätzung') ||
          message.content.includes('rechtliche Bewertung') ||
          message.content.includes('Erfolgsaussichten') ||
          message.content.includes('vorläufige Bewertung') ||
          message.content.includes('Ergebnisseite') ||
          message.content.includes('/results') ||
          message.content.includes('Datenverarbeitung') ||
          message.content.includes('alle Informationen') ||
          (chat.messages.filter(m => m.role === 'user').length >= 3 && message.content.includes('Vielen Dank'))) {
        
        // When using OpenAI, we'll extract data on the server side
        // Here we just trigger the UI to show extraction in progress
        toast({
          title: "Analyse läuft...",
          description: "Die KI analysiert Ihre Unfalldaten.",
        });
        
        // Get conversation data and send to server for extraction
        const conversation = chat.messages;
        
        // Make API request to extract data
        apiRequest('POST', '/api/chat/extract-data', { conversation })
          .then((extractedData) => {
            if (extractedData) {
              chat.setExtractedData(extractedData);
              toast({
                title: "Analyse abgeschlossen",
                description: "Ihre Unfalldaten wurden erfolgreich analysiert.",
              });
            }
          })
          .catch((error) => {
            console.error('Failed to extract data:', error);
            
            // Fallback: Create a basic structure with info we know is in the conversation
            const basicExtractedData = {
              accidentDescription: chat.messages.find(m => m.role === 'user')?.content || '',
              accidentDate: new Date().toISOString().split('T')[0],
              dataConsent: true,
            };
            
            chat.setExtractedData(basicExtractedData);
            
            toast({
              title: "Einfache Analyse durchgeführt",
              description: "Die vollständige Analyse konnte nicht durchgeführt werden.",
              variant: "destructive",
            });
          });
      }
    }
  });

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async (data: FormData) => {
    setFormData(data);
    submitMutation.mutate(data);
  };

  const handleCreateClaim = (extractedData: Record<string, any>) => {
    chatMutation.mutate(extractedData);
  };

  return (
    <section className="py-12 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Unfallmeldung</h1>
        
        <Tabs defaultValue="form" value={activeTab} onValueChange={setActiveTab} className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center mb-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="form" className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                Formular
              </TabsTrigger>
              <TabsTrigger value="assistant" className="flex items-center gap-2">
                <Bot className="h-4 w-4" />
                <span>UnfallEngel Assistant</span>
                <div className="bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full flex items-center">
                  <Sparkles className="h-2.5 w-2.5 mr-0.5" />
                  Neu
                </div>
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="form" className="mt-0">
            <WizardStepper 
              steps={steps} 
              currentStep={currentStep} 
            />
            <Card className="mt-8">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-2xl font-bold mb-6">{steps[currentStep - 1]}</h2>
                <WizardForm
                  formData={formData}
                  setFormData={setFormData}
                  currentStep={currentStep}
                  onPrevStep={handlePrevStep}
                  onNextStep={handleNextStep}
                  onSubmit={handleSubmit}
                  isSubmitting={submitMutation.isPending}
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="assistant" className="mt-0">
            <Card className="overflow-hidden">
              <div className="h-[700px] flex flex-col">
                <ChatInterface 
                  chat={chat} 
                  onCreateClaim={handleCreateClaim}
                  className="flex-1"
                />
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
