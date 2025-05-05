import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import WizardStepper from "@/components/wizard/wizard-stepper";
import WizardForm from "@/components/wizard/wizard-form";
import ChatInterface from "@/components/chat/chat-interface";
import { evaluateClaim } from "@/lib/evaluation";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useChat } from "@/hooks/use-chat";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, ClipboardList, Sparkles, LogIn } from "lucide-react";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

// Start system prompt for assistant - use the chat prompts from our config
// Focus on being concise and collecting essential data
const systemPrompt = 
  "Du bist der UnfallEngel Assistant, ein präziser und effizienter Helfer für Unfallmeldungen. " +
  "ANWEISUNGEN: " +
  "1. Sei kurz, klar und freundlich in deinen Antworten. " +
  "2. Priorität hat das Sammeln der wichtigsten Unfalldaten: DATUM und ORT sind essentiell. " +
  "3. Stelle pro Nachricht nur EINE Frage. " +
  "4. Keine langen Erklärungen - konzentriere dich auf Datensammlung. " +
  "5. Biete kurze Bestätigung/Mitgefühl, dann direkt zur nächsten Frage. " +
  "6. WICHTIG: Nach 3 Nutzerantworten oder wenn du Datum und Ort des Unfalls hast plus mindestens 2 weitere wichtige Informationen, " +
  "   schlage vor, zur Ergebnisseite zu wechseln, z.B.: 'Vielen Dank für Ihre Informationen. Ich habe genug Details, um Ihren Fall zu bewerten. " +
  "   Möchten Sie jetzt zur Ergebnisseite wechseln, um Ihre Ansprüche zu prüfen?' " +
  "7. Sammle Informationen aus diesen Fragebereichen, priorisiert nach Wichtigkeit: " +
  "\n- HÖCHSTE PRIORITÄT: " +
  "\n  * " + chatPrompts.accidentDate +
  "\n  * " + chatPrompts.accidentLocation +
  "\n- HOHE PRIORITÄT: " +
  "\n  * " + chatPrompts.accidentDescription +
  "\n  * " + chatPrompts.userRole +
  "\n  * " + chatPrompts.opponentVehicle +
  "\n  * " + chatPrompts.injuries +
  "\n- MITTLERE PRIORITÄT: " +
  "\n  * " + chatPrompts.damageTypes +
  "\n  * " + chatPrompts.policeReport +
  "\n  * " + chatPrompts.ownInsurance;

export default function ClaimWizard() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [activeTab, setActiveTab] = useState<string>("form");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingExtractedData, setPendingExtractedData] = useState<Record<string, any> | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  // Check if user is authenticated
  const { user } = useAuth();
  
  // Load saved claim data after login
  useEffect(() => {
    // If user just logged in and there's pending claim data
    if (user && localStorage.getItem("pendingClaimData")) {
      try {
        // Get saved data
        const savedData = JSON.parse(localStorage.getItem("pendingClaimData") || "{}");
        
        // Show toast notification
        toast({
          title: "Gespeicherte Daten gefunden",
          description: "Wir haben Ihre zuvor eingegebenen Daten gefunden.",
        });
        
        // Submit the data
        if (activeTab === "form") {
          setFormData(savedData);
          submitMutation.mutate(savedData);
        } else {
          chatMutation.mutate(savedData);
        }
        
        // Clear saved data
        localStorage.removeItem("pendingClaimData");
      } catch (error) {
        console.error("Failed to load saved claim data:", error);
        localStorage.removeItem("pendingClaimData");
      }
    }
  }, [user]);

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
        content: 'Hallo! Ich bin der UnfallEngel Assistant. Wann ist der Unfall passiert? (Bitte Datum angeben)'
      }
    ],
    onFinish: (message) => {
      // Count user messages to check if we've reached the threshold
      const userMessages = chat.messages.filter(m => m.role === 'user');
      const hasEnoughUserResponses = userMessages.length >= 3;
      
      // Check for redirection triggers in the assistant's latest message
      const shouldRedirect = 
        message.content.includes('zur Ergebnisseite wechseln') || 
        message.content.includes('Ich habe genug Details') ||
        message.content.includes('Möchten Sie jetzt zur Ergebnisseite') ||
        message.content.includes('Ansprüche zu prüfen');
      
      // Check if the message indicates completion of information gathering
      const hasCompletedGathering = 
        message.content.includes('basierend auf Ihrer Beschreibung') || 
        message.content.includes('meine Einschätzung') ||
        message.content.includes('rechtliche Bewertung') ||
        message.content.includes('Erfolgsaussichten') ||
        message.content.includes('vorläufige Bewertung');
      
      if (shouldRedirect || hasCompletedGathering || hasEnoughUserResponses) {
        // When enough information has been gathered, extract data and show confirmation dialog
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
              // Add data consent
              extractedData.dataConsent = true;
              
              chat.setExtractedData(extractedData);
              
              // Store the extracted data for the confirmation dialog
              setPendingExtractedData(extractedData);
              
              // Show confirmation dialog
              setTimeout(() => {
                toast({
                  title: "Analyse abgeschlossen",
                  description: "Wir haben genügend Informationen gesammelt.",
                });
                setShowConfirmDialog(true);
              }, 1000);
            }
          })
          .catch((error) => {
            console.error('Failed to extract data:', error);
            
            // Fallback: Create a basic structure with info we know is in the conversation
            const basicExtractedData = {
              accidentDescription: userMessages.map(m => m.content).join(' ') || '',
              accidentDate: new Date().toISOString().split('T')[0],
              dataConsent: true,
            };
            
            chat.setExtractedData(basicExtractedData);
            setPendingExtractedData(basicExtractedData);
            
            // Show confirmation dialog even with basic data
            setTimeout(() => {
              toast({
                title: "Analyse durchgeführt",
                description: "Wir haben grundlegende Informationen gesammelt.",
              });
              setShowConfirmDialog(true);
            }, 1000);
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

  // Check authentication before submitting
  const handleSubmit = async (data: FormData) => {
    setFormData(data);
    
    // If user is not logged in, show login prompt when trying to submit
    if (!user) {
      setShowLoginPrompt(true);
      
      // Store form data in localStorage for later retrieval
      localStorage.setItem("pendingClaimData", JSON.stringify(data));
    } else {
      submitMutation.mutate(data);
    }
  };

  // Check authentication before creating claim from chat
  const handleCreateClaim = (extractedData: Record<string, any>) => {
    // If user is not logged in, show login prompt when trying to submit
    if (!user) {
      setShowLoginPrompt(true);
      
      // Store extracted data in localStorage for later retrieval
      localStorage.setItem("pendingClaimData", JSON.stringify(extractedData));
    } else {
      chatMutation.mutate(extractedData);
    }
  };
  
  // Redirect to login
  const handleLoginRedirect = () => {
    setLocation("/auth");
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
        
        {/* Confirmation Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Zur Bewertung weitergehen?</AlertDialogTitle>
              <AlertDialogDescription>
                Basierend auf Ihren Angaben haben wir genügend Informationen gesammelt, um Ihren Fall zu bewerten.
                Möchten Sie zur Ergebnisseite weitergeleitet werden?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowConfirmDialog(false)}>
                Weitere Infos hinzufügen
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => {
                  if (pendingExtractedData) {
                    handleCreateClaim(pendingExtractedData);
                  }
                }}
              >
                Zur Bewertung
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        {/* Login Prompt Dialog */}
        <AlertDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Anmeldung erforderlich</AlertDialogTitle>
              <AlertDialogDescription>
                Um Ihren Fall zu speichern und eine vollständige Bewertung zu erhalten, ist eine Anmeldung erforderlich.
                Ihre Daten werden sicher gespeichert und bleiben vertraulich.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex flex-col sm:flex-row gap-2">
              <AlertDialogCancel onClick={() => setShowLoginPrompt(false)}>
                Abbrechen
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleLoginRedirect}
                className="flex items-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                Jetzt anmelden
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  );
}
