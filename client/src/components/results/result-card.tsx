import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ResultCardProps {
  evaluationResult: {
    success: boolean;
    eligibility: string;
    possibleClaims: string[];
    assessment: string;
    nextSteps: string;
  };
  onContactLawyer: () => void;
  onSaveCase: () => void;
  isContacting: boolean;
  isSaving: boolean;
}

export default function ResultCard({
  evaluationResult,
  onContactLawyer,
  onSaveCase,
  isContacting,
  isSaving,
}: ResultCardProps) {
  return (
    <Card className="overflow-hidden mb-8">
      <CardHeader className="bg-primary py-4 px-6">
        <h2 className="text-xl font-bold text-white">Ihre Anspruchsbewertung</h2>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex items-center mb-6">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mr-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{evaluationResult.eligibility}</h3>
            <p className="text-slate-600">Basierend auf Ihren Angaben haben Sie gute Chancen auf Schadensersatz.</p>
          </div>
        </div>
        
        <div className="border-t border-slate-200 pt-6 mb-6">
          <h4 className="font-medium mb-4">Ihre möglichen Ansprüche:</h4>
          <ul className="space-y-2">
            {evaluationResult.possibleClaims.map((claim, index) => (
              <li key={index} className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
                <span>{claim}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="border-t border-slate-200 pt-6 mb-6">
          <h4 className="font-medium mb-2">Unsere Einschätzung:</h4>
          <p className="text-slate-600">{evaluationResult.assessment}</p>
        </div>
        
        <div className="border-t border-slate-200 pt-6">
          <h4 className="font-medium mb-4">Nächste Schritte:</h4>
          <div className="bg-slate-50 rounded-md p-4 mb-6 flex items-start">
            <div className="text-primary mr-3 flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
            </div>
            <p className="text-sm">{evaluationResult.nextSteps}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={onContactLawyer}
              disabled={isContacting}
              className={cn(
                "bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-md font-medium shadow-md transition-colors",
                isContacting && "opacity-70 cursor-not-allowed"
              )}
            >
              {isContacting ? "Wird verarbeitet..." : "Mit Anwalt verbinden"}
            </Button>
            <Button
              variant="outline"
              onClick={onSaveCase}
              disabled={isSaving}
              className={cn(
                "bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-md font-medium shadow-sm transition-colors",
                isSaving && "opacity-70 cursor-not-allowed"
              )}
            >
              {isSaving ? "Wird gespeichert..." : "Fall speichern"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
