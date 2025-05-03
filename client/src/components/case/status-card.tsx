import { Card, CardContent } from "@/components/ui/card";
import Timeline from "./timeline";
import { MessageSquare, FileText, Clock, BarChart3 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface StatusCardProps {
  caseData: {
    id: string;
    caseNumber: string;
    status: string;
    lastUpdated: string;
    events: {
      title: string;
      date: string;
      description: string;
    }[];
  };
}

export default function StatusCard({ caseData }: StatusCardProps) {
  const lastUpdated = new Date(caseData.lastUpdated);
  
  // Calculate approximate progress based on status
  let progressPercentage = 0;
  switch(caseData.status) {
    case "Neu":
      progressPercentage = 10;
      break;
    case "Anwalt zugewiesen":
      progressPercentage = 30;
      break;
    case "In Bearbeitung":
      progressPercentage = 60;
      break;
    case "Verhandlungen laufen":
      progressPercentage = 80;
      break;
    case "Abgeschlossen":
      progressPercentage = 100;
      break;
    default:
      progressPercentage = 25;
  }
  
  return (
    <Card className="overflow-hidden mb-8 border-none shadow-xl modern-shadow">
      {/* Status header with gradient */}
      <div className="relative bg-gradient-to-r from-primary to-secondary p-6 text-white">
        {/* Status pill */}
        <div className="absolute top-6 right-6 inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-accent mr-2"></span>
          {caseData.status}
        </div>
        
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 pt-4">
          {/* Status info */}
          <div>
            <h3 className="text-xl md:text-2xl font-bold mb-4 tracking-tight">Falldetails</h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-white/80">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Letzte Aktualisierung: {formatDate(lastUpdated)}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm">Fortschritt: {progressPercentage}%</span>
              </div>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-full md:w-1/2">
            <div className="flex justify-between text-xs mb-2">
              <span>Beginn</span>
              <span>Abschluss</span>
            </div>
            <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent rounded-full" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
      
      <CardContent className="p-6">
        <Timeline events={caseData.events} />
        
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h4 className="font-semibold text-lg mb-6">Nächste Schritte:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 hover:border-primary/20 transition-colors">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <h5 className="font-medium mb-2">Anwaltstermin</h5>
              <p className="text-slate-600 text-sm">Warten Sie auf den Anruf des Anwalts, der innerhalb von 24 Stunden erfolgen wird.</p>
            </div>
            
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 hover:border-primary/20 transition-colors">
              <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-5 h-5 text-secondary" />
              </div>
              <h5 className="font-medium mb-2">Dokumente sammeln</h5>
              <p className="text-slate-600 text-sm">Sammeln Sie, falls vorhanden, weitere Unterlagen zum Unfall (Fotos, Unfallbericht, etc.).</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
