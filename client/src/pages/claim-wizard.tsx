import { useState } from "react";
import { useLocation } from "wouter";
import WizardStepper from "@/components/wizard/wizard-stepper";
import WizardForm from "@/components/wizard/wizard-form";
import { evaluateClaim } from "@/lib/evaluation";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";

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

export default function ClaimWizard() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const result = await apiRequest("POST", "/api/claims", data);
      return result.json();
    },
    onSuccess: (data) => {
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

  return (
    <section className="py-12 bg-slate-50">
      <div className="container mx-auto px-4">
        <WizardStepper 
          steps={steps} 
          currentStep={currentStep} 
        />
        <Card className="max-w-3xl mx-auto mt-8">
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
      </div>
    </section>
  );
}
