import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import * as z from "zod";
import { FormData } from "@/pages/claim-wizard";

// Import the individual step components
import AccidentInfo from "./steps/accident-info";
import PartiesInvolved from "./steps/parties-involved";
import InsuranceInfo from "./steps/insurance-info";
import VehicleDamage from "./steps/vehicle-damage";
import Injuries from "./steps/injuries";
import Photos from "./steps/photos";

// Schema for form validation
const formSchema = z.object({
  accidentDate: z.string().min(1, { message: "Bitte geben Sie das Datum des Unfalls an" }),
  accidentLocation: z.string().min(1, { message: "Bitte geben Sie den Unfallort an" }),
  accidentDescription: z.string().optional(),
  userRole: z.enum(["driver", "passenger", "pedestrian"]),
  opponentVehicle: z.string().min(1, { message: "Bitte wählen Sie das Fahrzeug des Unfallgegners" }),
  vehicleCount: z.enum(["2", "more"]),
  ownInsurance: z.string().optional(),
  ownPolicyNumber: z.string().optional(),
  opponentInsurance: z.string().optional(),
  policeReport: z.enum(["yes", "no"]),
  damageTypes: z.array(z.string()).min(1, { message: "Bitte wählen Sie mindestens einen Schadenstyp" }),
  damageEstimate: z.string().min(1, { message: "Bitte wählen Sie den geschätzten Schadensumfang" }),
  injuries: z.enum(["yes", "no"]),
  injuryTypes: z.array(z.string()).optional(),
  treatment: z.enum(["none", "ambulant", "hospital"]).optional(),
  dataConsent: z.literal(true, {
    errorMap: () => ({ message: "Sie müssen der Datenverarbeitung zustimmen, um fortzufahren" }),
  }),
});

interface WizardFormProps {
  formData: FormData;
  setFormData: (data: FormData) => void;
  currentStep: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

export default function WizardForm({
  formData,
  setFormData,
  currentStep,
  onPrevStep,
  onNextStep,
  onSubmit,
  isSubmitting,
}: WizardFormProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Initialize the form with existing data
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(getValidationSchemaForStep(currentStep)),
    defaultValues: formData,
  });

  // Function to handle partial form submission between steps
  const handleStepSubmit = async (data: Partial<z.infer<typeof formSchema>>) => {
    const updatedData = { ...formData, ...data };
    setFormData(updatedData);
    
    if (currentStep === 6) {
      // On the final step, submit the complete form
      onSubmit(updatedData);
    } else {
      onNextStep();
    }
  };

  // Get the appropriate validation schema based on current step
  function getValidationSchemaForStep(step: number) {
    switch (step) {
      case 1:
        return formSchema.pick({ 
          accidentDate: true, 
          accidentLocation: true, 
          accidentDescription: true 
        });
      case 2:
        return formSchema.pick({ 
          userRole: true, 
          opponentVehicle: true, 
          vehicleCount: true 
        });
      case 3:
        return formSchema.pick({ 
          ownInsurance: true, 
          ownPolicyNumber: true, 
          opponentInsurance: true, 
          policeReport: true 
        });
      case 4:
        return formSchema.pick({ 
          damageTypes: true, 
          damageEstimate: true 
        });
      case 5:
        return formSchema.pick({ 
          injuries: true, 
          injuryTypes: true, 
          treatment: true 
        });
      case 6:
        return formSchema.pick({ 
          dataConsent: true 
        });
      default:
        return formSchema;
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleStepSubmit)} className="space-y-6">
        {currentStep === 1 && (
          <AccidentInfo form={form} />
        )}
        
        {currentStep === 2 && (
          <PartiesInvolved form={form} />
        )}
        
        {currentStep === 3 && (
          <InsuranceInfo form={form} />
        )}
        
        {currentStep === 4 && (
          <VehicleDamage form={form} />
        )}
        
        {currentStep === 5 && (
          <Injuries form={form} />
        )}
        
        {currentStep === 6 && (
          <Photos 
            form={form} 
            uploadedFiles={uploadedFiles} 
            setUploadedFiles={setUploadedFiles} 
          />
        )}
        
        <div className="flex justify-between mt-8">
          {currentStep > 1 && (
            <Button 
              type="button" 
              onClick={onPrevStep}
              variant="outline"
              className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 bg-white hover:bg-slate-50"
            >
              Zurück
            </Button>
          )}
          
          {currentStep < 6 ? (
            <Button 
              type="submit" 
              className="px-4 py-2 bg-primary rounded-md text-white hover:bg-primary/90 ml-auto"
            >
              Weiter
            </Button>
          ) : (
            <Button 
              type="submit" 
              className="px-4 py-2 bg-accent rounded-md text-white hover:bg-accent/90 ml-auto"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Wird verarbeitet..." : "Anspruch prüfen"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
