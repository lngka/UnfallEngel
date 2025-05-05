import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";
import { Loader2, ArrowLeft, MessageCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Timeline from "@/components/case/timeline";
import StatusCard from "@/components/case/status-card";

export default function CaseStatus() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState("overview");
  
  // Get case ID from URL
  const pathname = window.location.pathname;
  const caseId = pathname.split("/").pop();
  
  // Redirect if not logged in
  useEffect(() => {
    if (!user && !isLoadingUser) {
      setLocation("/auth");
    }
  }, [user, setLocation]);
  
  // Query for user to check authentication
  const { isLoading: isLoadingUser } = useQuery({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
  
  // Query for case details
  const { 
    data: claim, 
    isLoading: isLoadingClaim,
    error
  } = useQuery<any>({
    queryKey: ["/api/claims", caseId],
    queryFn: () => getQueryFn({ on401: "returnNull" })(`/api/claims/${caseId}`),
    enabled: !!caseId && !!user,
  });
  
  // Mutation to request lawyer contact
  const contactLawyerMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/claims/lawyer-contact", { claimId: caseId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/claims", caseId] });
    },
  });
  
  // Handle back button
  const handleBack = () => {
    setLocation("/dashboard");
  };
  
  // Handle lawyer contact request
  const handleContactLawyer = () => {
    contactLawyerMutation.mutate();
  };
  
  // Handle chat with assistant
  const handleChatWithAssistant = () => {
    // You would typically store the claim ID in state or context
    // and then navigate to the chat page
    setLocation(`/chat?claimId=${caseId}`);
  };
  
  // Loading state
  if (isLoadingUser || isLoadingClaim) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // Error state
  if (error || !claim) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück zum Dashboard
          </Button>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-500 mb-4">
              {error ? `Fehler beim Laden des Falls: ${(error as Error).message}` : "Fall nicht gefunden."}
            </p>
            <Button onClick={handleBack}>Zurück zum Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Get status color based on claim status
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "neu":
      case "offen":
        return "bg-blue-100 text-blue-800";
      case "in bearbeitung":
      case "anwalt zugewiesen":
        return "bg-yellow-100 text-yellow-800";
      case "abgeschlossen":
        return "bg-green-100 text-green-800";
      case "abgelehnt":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="outline" onClick={handleBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Zurück zum Dashboard
        </Button>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              Fall #{claim.caseNumber}
              <Badge className={`ml-4 ${getStatusColor(claim.status)}`}>
                {claim.status}
              </Badge>
            </h1>
            <p className="text-gray-500 mt-1">
              Erstellt am {formatDate(new Date(claim.lastUpdated))}
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={handleChatWithAssistant}
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Mit Assistent sprechen
            </Button>
            
            {claim.status !== "Anwalt zugewiesen" && (
              <Button 
                onClick={handleContactLawyer}
                disabled={contactLawyerMutation.isPending}
              >
                {contactLawyerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Kontaktiere Anwalt...
                  </>
                ) : (
                  <>
                    <User className="mr-2 h-4 w-4" />
                    Anwalt kontaktieren
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="details">Unfalldetails</TabsTrigger>
          <TabsTrigger value="evaluation">Bewertung</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatusCard 
              status={claim.status} 
              lastUpdated={new Date(claim.lastUpdated)}
              nextSteps={claim.evaluationResult?.nextSteps || "Bitte warten Sie auf weitere Anweisungen."}
            />
            
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Fall-Timeline</CardTitle>
                <CardDescription>
                  Chronologischer Verlauf Ihres Falls
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Timeline events={claim.events || []} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Unfalldaten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <div>
                  <h3 className="font-medium">Unfalldatum</h3>
                  <p>{formatDate(new Date(claim.accidentDate))}</p>
                </div>
                <div>
                  <h3 className="font-medium">Unfallort</h3>
                  <p>{claim.accidentLocation || "Nicht angegeben"}</p>
                </div>
                <div>
                  <h3 className="font-medium">Ihre Rolle</h3>
                  <p>{claim.userRole || "Nicht angegeben"}</p>
                </div>
                <div>
                  <h3 className="font-medium">Anzahl beteiligter Fahrzeuge</h3>
                  <p>{claim.vehicleCount || "Nicht angegeben"}</p>
                </div>
                <div>
                  <h3 className="font-medium">Polizeibericht</h3>
                  <p>{claim.policeReport === "yes" ? "Ja" : "Nein"}</p>
                </div>
                <div>
                  <h3 className="font-medium">Gegnerisches Fahrzeug</h3>
                  <p>{claim.opponentVehicle || "Nicht angegeben"}</p>
                </div>
                
                <Separator className="col-span-2 my-2" />
                
                <div className="col-span-2">
                  <h3 className="font-medium">Unfallbeschreibung</h3>
                  <p className="mt-1">
                    {claim.accidentDescription || "Keine Beschreibung vorhanden."}
                  </p>
                </div>
                
                <Separator className="col-span-2 my-2" />
                
                <div className="col-span-2">
                  <h3 className="font-medium">Art der Schäden</h3>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {claim.damageTypes && claim.damageTypes.length > 0 ? 
                      claim.damageTypes.map((damage: string, i: number) => (
                        <Badge key={i} variant="outline">{damage}</Badge>
                      )) : 
                      <p>Keine Angabe</p>
                    }
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium">Geschätzter Schaden</h3>
                  <p>{claim.damageEstimate || "Nicht angegeben"}</p>
                </div>
                
                <div>
                  <h3 className="font-medium">Verletzungen</h3>
                  <p>{claim.injuries === "yes" ? "Ja" : "Nein"}</p>
                </div>
                
                {claim.injuries === "yes" && (
                  <>
                    <div className="col-span-2">
                      <h3 className="font-medium">Art der Verletzungen</h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {claim.injuryTypes && claim.injuryTypes.length > 0 ? 
                          claim.injuryTypes.map((injury: string, i: number) => (
                            <Badge key={i} variant="outline">{injury}</Badge>
                          )) : 
                          <p>Keine Angabe</p>
                        }
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium">Behandlung</h3>
                      <p>{claim.treatment || "Nicht angegeben"}</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="evaluation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rechtliche Bewertung</CardTitle>
              <CardDescription>
                Vorläufige Einschätzung Ihres Falls
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium">Erfolgsaussichten</h3>
                  <p className="mt-1">{claim.evaluationResult?.eligibility || "Keine Bewertung verfügbar."}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium">Mögliche Ansprüche</h3>
                  {claim.evaluationResult?.possibleClaims && claim.evaluationResult.possibleClaims.length > 0 ? (
                    <ul className="mt-1 list-disc list-inside">
                      {claim.evaluationResult.possibleClaims.map((claim: string, i: number) => (
                        <li key={i}>{claim}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>Keine möglichen Ansprüche identifiziert.</p>
                  )}
                </div>
                
                <div>
                  <h3 className="text-lg font-medium">Bewertung</h3>
                  <p className="mt-1">{claim.evaluationResult?.assessment || "Keine detaillierte Bewertung verfügbar."}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium">Nächste Schritte</h3>
                  <p className="mt-1">{claim.evaluationResult?.nextSteps || "Keine Handlungsempfehlungen verfügbar."}</p>
                </div>
                
                <div className="pt-4">
                  <Button 
                    onClick={handleContactLawyer}
                    disabled={contactLawyerMutation.isPending || claim.status === "Anwalt zugewiesen"}
                  >
                    {contactLawyerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Kontaktiere Anwalt...
                      </>
                    ) : claim.status === "Anwalt zugewiesen" ? (
                      "Anwalt bereits kontaktiert"
                    ) : (
                      "Kostenlose Erstberatung anfordern"
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}