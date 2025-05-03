import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";

interface WizardStepperProps {
  steps: string[];
  currentStep: number;
}

export default function WizardStepper({ steps, currentStep }: WizardStepperProps) {
  return (
    <div className="max-w-4xl mx-auto mb-12">
      <div className="flex justify-between relative">
        {/* Progress bar background */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-slate-200"></div>
        
        {/* Active progress bar */}
        <div 
          className="absolute top-5 left-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-300" 
          style={{ 
            width: `${Math.max(((currentStep - 1) / (steps.length - 1)) * 100, 0)}%`,
          }}
        ></div>
        
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;
          
          return (
            <div 
              key={step} 
              className={cn(
                "stepper-item flex flex-col items-center z-10", 
                isCompleted && "completed"
              )}
            >
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium shadow-md transition-all duration-300",
                  isActive && "bg-primary text-white ring-4 ring-primary/20 scale-110",
                  isCompleted && "bg-gradient-to-br from-secondary to-primary text-white",
                  !isActive && !isCompleted && "bg-white border border-slate-200 text-slate-400"
                )}
              >
                {isCompleted ? <CheckIcon className="w-5 h-5" /> : stepNumber}
              </div>
              <span className={cn(
                "mt-3 text-sm font-medium hidden md:block transition-colors",
                isActive && "text-primary",
                isCompleted && "text-secondary",
                !isActive && !isCompleted && "text-slate-500"
              )}>
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
