import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import StatusCard from "@/components/case/status-card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function CaseStatus() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [caseId, setCaseId] = useState<string | null>(null);

  // If no ID is provided via URL, try to get it from localStorage
  useEffect(() => {
    if (!id) {
      const storedResult = localStorage.getItem("evaluationResult");
      if (storedResult) {
        const { claimId } = JSON.parse(storedResult);
        setCaseId(claimId);
      } else {
        // If no result is found, redirect to home
        setLocation("/");
      }
    } else {
      setCaseId(id);
    }
  }, [id, setLocation]);

  const { data: caseData, isLoading } = useQuery<{
    id: string;
    caseNumber: string;
    status: string;
    lastUpdated: string;
    events: { title: string; date: string; description: string; }[];
  }>({
    queryKey: [`/api/claims/${caseId}`],
    enabled: !!caseId,
  });

  const handleBackToHome = () => {
    localStorage.removeItem("evaluationResult");
    setLocation("/");
  };

  if (isLoading || !caseData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-slate-600 font-medium">Lade Fallstatus...</p>
      </div>
    );
  }

  return (
    <section className="relative py-16 md:py-24">
      {/* Background gradient */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-slate-50 to-white -z-10"></div>
      
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col items-center mb-10">
            <div className="inline-flex items-center justify-center p-1.5 px-3 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              Fall #{caseData.caseNumber}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-center mb-4">
              Ihr Fallstatus
            </h1>
            <p className="text-slate-600 text-center max-w-xl">
              Verfolgen Sie den aktuellen Stand Ihres Falls und sehen Sie die nächsten Schritte ein.
            </p>
          </div>
          
          <StatusCard caseData={caseData} />
          
          <div className="flex justify-center mt-10">
            <Button 
              variant="outline" 
              onClick={handleBackToHome}
              className="text-slate-700 hover:text-primary transition-colors flex items-center gap-2 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:transform group-hover:-translate-x-1 transition-transform" />
              Zurück zur Startseite
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
