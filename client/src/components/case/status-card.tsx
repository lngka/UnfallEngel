import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, CheckCircle, AlertTriangle, HelpCircle } from "lucide-react";

interface StatusCardProps {
  status: string;
  lastUpdated: Date;
  nextSteps: string;
}

export default function StatusCard({ status, lastUpdated, nextSteps }: StatusCardProps) {
  // Get status icon and color based on claim status
  const getStatusInfo = (status: string) => {
    const lowercaseStatus = status.toLowerCase();
    
    if (lowercaseStatus.includes("neu") || lowercaseStatus.includes("offen")) {
      return {
        icon: <HelpCircle className="h-10 w-10 text-blue-500" />,
        color: "text-blue-700",
        bgColor: "bg-blue-50",
        description: "Ihr Fall wurde eingereicht und wartet auf eine erste Prüfung."
      };
    } 
    else if (lowercaseStatus.includes("bearbeitung") || lowercaseStatus.includes("anwalt")) {
      return {
        icon: <Clock className="h-10 w-10 text-yellow-500" />,
        color: "text-yellow-700",
        bgColor: "bg-yellow-50",
        description: "Ihr Fall wird derzeit bearbeitet."
      };
    }
    else if (lowercaseStatus.includes("abgeschlossen")) {
      return {
        icon: <CheckCircle className="h-10 w-10 text-green-500" />,
        color: "text-green-700",
        bgColor: "bg-green-50",
        description: "Ihr Fall wurde erfolgreich abgeschlossen."
      };
    }
    else if (lowercaseStatus.includes("abgelehnt")) {
      return {
        icon: <AlertTriangle className="h-10 w-10 text-red-500" />,
        color: "text-red-700",
        bgColor: "bg-red-50",
        description: "Ihr Fall wurde leider abgelehnt."
      };
    }
    else {
      return {
        icon: <HelpCircle className="h-10 w-10 text-gray-500" />,
        color: "text-gray-700",
        bgColor: "bg-gray-50",
        description: "Status nicht verfügbar."
      };
    }
  };

  const statusInfo = getStatusInfo(status);

  return (
    <Card className={`${statusInfo.bgColor} border-l-4 border-l-${statusInfo.color.replace('text-', 'border-')}`}>
      <CardHeader>
        <div className="flex items-center gap-4">
          {statusInfo.icon}
          <div>
            <CardTitle className={statusInfo.color}>{status}</CardTitle>
            <CardDescription>
              Stand: {formatDate(lastUpdated)}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-1">Status</h3>
            <p>{statusInfo.description}</p>
          </div>
          
          <div>
            <h3 className="font-medium mb-1">Nächste Schritte</h3>
            <p>{nextSteps}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}