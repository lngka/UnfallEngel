import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import ResultCard from "@/components/results/result-card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";

type EvaluationResult = {
  claimId: string;
  evaluationResult: {
    success: boolean;
    eligibility: string;
    possibleClaims: string[];
    assessment: string;
    nextSteps: string;
  };
};

export default function Results() {
  const [, setLocation] = useLocation();
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    // Retrieve evaluation result from localStorage
    const storedResult = localStorage.getItem("evaluationResult");
    if (storedResult) {
      setEvaluationResult(JSON.parse(storedResult));
    } else {
      // If no result is found, redirect to home
      setLocation("/");
    }
  }, [setLocation]);

  const contactLawyerMutation = useMutation({
    mutationFn: async (claimId: string) => {
      return apiRequest("POST", "/api/claims/lawyer-contact", { claimId });
    },
    onSuccess: () => {
      setLocation(`/case-status/${evaluationResult?.claimId}`);
    },
    onError: (error) => {
      toast({
        title: "Fehler beim Kontaktieren eines Anwalts",
        description: String(error),
        variant: "destructive",
      });
    },
  });

  const saveCaseMutation = useMutation({
    mutationFn: async (claimId: string) => {
      return apiRequest("POST", "/api/claims/save", { claimId });
    },
    onSuccess: () => {
      setLocation(`/case-status/${evaluationResult?.claimId}`);
    },
    onError: (error) => {
      toast({
        title: "Fehler beim Speichern des Falls",
        description: String(error),
        variant: "destructive",
      });
    },
  });

  const handleContactLawyer = () => {
    if (evaluationResult?.claimId) {
      contactLawyerMutation.mutate(evaluationResult.claimId);
    }
  };

  const handleSaveCase = () => {
    if (evaluationResult?.claimId) {
      saveCaseMutation.mutate(evaluationResult.claimId);
    }
  };

  const handleBackToHome = () => {
    localStorage.removeItem("evaluationResult");
    setLocation("/");
  };

  if (!evaluationResult) {
    return <div className="py-12 text-center">Lade Ergebnis...</div>;
  }

  return (
    <section className="py-12 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <ResultCard 
            evaluationResult={evaluationResult.evaluationResult} 
            onContactLawyer={handleContactLawyer} 
            onSaveCase={handleSaveCase} 
            isContacting={contactLawyerMutation.isPending}
            isSaving={saveCaseMutation.isPending}
          />
          
          <div className="text-center mt-6">
            <Button 
              variant="link" 
              onClick={handleBackToHome}
              className="text-primary hover:text-primary/80 font-medium"
            >
              Zurück zur Startseite
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
