import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Timeline from "./timeline";
import { MessageSquare, FileText } from "lucide-react";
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
  
  return (
    <Card className="overflow-hidden mb-8">
      <CardHeader className="bg-primary py-4 px-6">
        <h3 className="text-xl font-bold text-white">Fall #{caseData.caseNumber}</h3>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-sm text-slate-500">Aktueller Status:</span>
            <div className="flex items-center mt-1">
              <span className="inline-block w-3 h-3 rounded-full bg-accent mr-2"></span>
              <span className="font-medium">{caseData.status}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-sm text-slate-500">Letzte Aktualisierung:</span>
            <div className="text-slate-700 font-medium mt-1">{formatDate(lastUpdated)}</div>
          </div>
        </div>
        
        <Timeline events={caseData.events} />
        
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h4 className="font-medium mb-4">Nächste Schritte:</h4>
          <ul className="space-y-3">
            <li className="flex items-start">
              <MessageSquare className="w-5 h-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
              <span>Warten Sie auf den Anruf des Anwalts, der innerhalb von 24 Stunden erfolgen wird.</span>
            </li>
            <li className="flex items-start">
              <FileText className="w-5 h-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
              <span>Sammeln Sie, falls vorhanden, weitere Unterlagen zum Unfall (Fotos, Unfallbericht, etc.).</span>
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
