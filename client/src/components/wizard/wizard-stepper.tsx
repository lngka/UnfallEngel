import { cn } from "@/lib/utils";

interface WizardStepperProps {
  steps: string[];
  currentStep: number;
}

export default function WizardStepper({ steps, currentStep }: WizardStepperProps) {
  return (
    <div className="max-w-4xl mx-auto mb-8">
      <div className="flex justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;
          
          return (
            <div 
              key={step} 
              className={cn(
                "stepper-item flex flex-col items-center", 
                isCompleted && "completed"
              )}
            >
              <div 
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                  (isActive || isCompleted) ? "bg-primary text-white" : "bg-slate-300 text-white"
                )}
              >
                {stepNumber}
              </div>
              <span className="text-xs mt-2 hidden md:block">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
