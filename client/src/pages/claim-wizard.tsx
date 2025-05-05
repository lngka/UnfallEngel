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

  // Regular form submission (modified for demo)
  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // For demo, create a simulated response instead of making real API call
      toast({
        title: "Demo Mode",
        description: "Simulation mode - no actual data stored",
      });
      
      // Return mock data for demo
      return {
        id: Math.floor(Math.random() * 1000),
        status: "new",
        ...data
      };
      
      // Real implementation (commented out for demo)
      // return apiRequest("POST", "/api/claims", data);
    },
    onSuccess: (data: any) => {
      // Store the evaluation result in localStorage to access it on the results page
      localStorage.setItem("evaluationResult", JSON.stringify({
        claimId: data.id,
        evaluationResult: evaluateClaim(formData),
      }));
      // This redirection is kept the same - lead to results page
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

  // Chat-based submission (modified for demo)
  const chatMutation = useMutation({
    mutationFn: async (chatData: Record<string, any>) => {
      // For demo, create a simulated response without making API call
      toast({
        title: "Demo Mode",
        description: "Simulation mode - no actual data stored",
      });
      
      // Generate evaluation result based on the chat data
      const mockEvaluation = {
        success: true,
        eligibility: Math.random() > 0.2 ? "eligible" : "partial",
        possibleClaims: ["Sachschaden", "Schmerzensgeld"],
        assessment: "Ihr Fall hat gute Erfolgsaussichten.",
        nextSteps: "Kontaktieren Sie einen Anwalt zur weiteren Beratung."
      };
      
      // Return mock data
      return {
        id: Math.floor(Math.random() * 1000),
        status: "new",
        evaluationResult: mockEvaluation,
        ...chatData
      };
      
      // Real implementation (commented out for demo)
      /*
      return apiRequest("POST", "/api/chat/create-claim", {
        conversation: chat.messages,
        extractedData: chatData
      });
      */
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
      // Still redirect to results page as before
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
        
        // Get conversation data 
        const conversation = chat.messages;
        
        // For demo, simulate extraction without API call
        toast({
          title: "Demo Mode",
          description: "Simulation mode - running local analysis",
        });
        
        // Mock a brief delay for analysis
        setTimeout(() => {
          // Create simulated extracted data from conversation
          const userMessages = chat.messages.filter(m => m.role === 'user');
          const messageContent = userMessages.map(m => m.content).join(' ');
          
          // Create mock extracted data
          const mockExtractedData = {
            accidentDescription: messageContent || 'Autounfall mit Fremdbeteiligung',
            accidentDate: new Date().toISOString().split('T')[0],
            accidentLocation: messageContent.includes('Berlin') ? 'Berlin' : 'Hamburg',
            userRole: 'driver',
            vehicleCount: '2',
            policeReport: 'yes',
            injuries: messageContent.includes('verletzt') ? 'yes' : 'no',
            damageTypes: ['Frontschaden', 'Scheibe'],
            damageEstimate: '2000',
            dataConsent: true
          };
          
          chat.setExtractedData(mockExtractedData);
          setPendingExtractedData(mockExtractedData);
          
          toast({
            title: "Analyse abgeschlossen",
            description: "Wir haben genügend Informationen gesammelt.",
          });
          setShowConfirmDialog(true);
        }, 1500);
        
        /* Real implementation (commented out for demo)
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
        */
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
                    // For demo, skip claim creation and directly go to results
                    const mockEvaluation = {
                      success: true,
                      eligibility: Math.random() > 0.2 ? "eligible" : "partial",
                      possibleClaims: ["Sachschaden", "Schmerzensgeld"],
                      assessment: "Ihr Fall hat gute Erfolgsaussichten.",
                      nextSteps: "Kontaktieren Sie einen Anwalt zur weiteren Beratung."
                    };
                    
                    // Store the evaluation result in localStorage to access it on the results page
                    localStorage.setItem("evaluationResult", JSON.stringify({
                      claimId: Math.floor(Math.random() * 1000),
                      evaluationResult: mockEvaluation,
                    }));
                    
                    toast({
                      title: "Demo Mode",
                      description: "Weiterleitung zur Ergebnisseite ohne Fallerstellung",
                    });
                    
                    // Directly redirect to results page
                    setLocation("/results");
                  }
                }}
              >
                Zur Bewertung
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  );
}
