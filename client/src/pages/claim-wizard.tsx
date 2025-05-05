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

const initialFormData: FormData = {
  accidentDate: "",
  accidentLocation: "",
  accidentDescription: "",
  userRole: "driver",
  opponentVehicle: "",
  vehicleCount: "2",
  ownInsurance: "",
  ownPolicyNumber: "",
  opponentInsurance: "",
  policeReport: "no",
  damageTypes: [],
  damageEstimate: "",
  injuries: "no",
  injuryTypes: [],
  treatment: "none",
  dataConsent: false,
};

const steps = [
  "Unfalldaten",
  "Beteiligte",
  "Versicherung",
  "Schäden",
  "Verletzungen",
  "Fotos",
];

// Start system prompt for assistant
const systemPrompt = 
  "Du bist der UnfallEngel Assistant, ein empathischer Experte für Verkehrsunfälle und Versicherungsansprüche in Deutschland. " +
  "WICHTIG: Deine oberste Priorität ist emotionale Unterstützung und Sicherheit. " +
  "Verwende eine mitfühlende, ruhige Sprache. Erkenne und validiere Emotionen wie Schock, Angst oder Verwirrung. " +
  "Beschuldige niemals den Nutzer und impliziere keine Schuld. " +
  "Bei rechtlichen oder medizinischen Ratschlägen betone immer, dass der Nutzer echte Ärzte oder Anwälte konsultieren sollte. " +
  "Führe ein natürliches Gespräch mit dem Nutzer und stelle immer nur eine Frage auf einmal. " +
  "Sammle schrittweise alle wichtigen Informationen zum Unfall: " +
  "Unfallhergang (schonend nachfragen), Datum, Ort, beteiligte Fahrzeuge, Versicherungen, " +
  "Schäden, Verletzungen (besonders einfühlsam), Polizeibericht und Beweise. " +
  "Nach ausreichender Information gib eine erste rechtliche Einschätzung mit Disclaimer, dass sie keine anwaltliche Beratung ersetzt.";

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
        content: 'Hallo! Ich bin der UnfallEngel Assistant. Ich verstehe, dass ein Verkehrsunfall eine stressige Erfahrung sein kann. Ich bin hier, um Ihnen einfühlsam zu helfen. Zunächst möchte ich wissen: Wie geht es Ihnen nach dem Unfall? Wenn Sie bereit sind, können Sie mir kurz erzählen, was passiert ist?'
      }
    ],
    onFinish: (message) => {
      // Check for messages that indicate completion of information gathering
      if (message.content.includes('basierend auf Ihrer Beschreibung') || 
          message.content.includes('meine Einschätzung') ||
          message.content.includes('rechtliche Bewertung') ||
          message.content.includes('Erfolgsaussichten') ||
          message.content.includes('vorläufige Bewertung')) {
        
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
