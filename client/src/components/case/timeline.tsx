import { CheckIcon } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface TimelineProps {
  events: {
    title: string;
    date: string;
    description: string;
  }[];
}

export default function Timeline({ events }: TimelineProps) {
  // Sort events by date (newest first)
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  return (
    <div className="border-l-2 border-slate-200 pl-6 ml-3 space-y-6 mt-8">
      {sortedEvents.map((event, index) => {
        const eventDate = new Date(event.date);
        
        return (
          <div key={index} className="relative">
            <div className="absolute -left-[34px] bg-primary w-6 h-6 rounded-full flex items-center justify-center">
              <CheckIcon className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-medium">{event.title}</p>
              <p className="text-sm text-slate-500 mt-1">{formatDateTime(eventDate)}</p>
              <p className="text-sm text-slate-600 mt-2">
                {event.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
