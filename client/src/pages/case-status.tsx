import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import StatusCard from "@/components/case/status-card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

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

  const { data: caseData, isLoading } = useQuery({
    queryKey: [`/api/claims/${caseId}`],
    enabled: !!caseId,
  });

  const handleBackToHome = () => {
    localStorage.removeItem("evaluationResult");
    setLocation("/");
  };

  if (isLoading || !caseData) {
    return <div className="py-12 text-center">Lade Fallstatus...</div>;
  }

  return (
    <section className="py-12 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">Ihr Fallstatus</h2>
          
          <StatusCard caseData={caseData} />
          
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
