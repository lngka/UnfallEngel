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
    <div className="relative mt-10 mb-8">
      <h3 className="text-lg font-semibold mb-6">Fallverlauf</h3>
      
      {/* Timeline track */}
      <div className="absolute top-[3.25rem] bottom-10 left-5 md:left-7 w-[2px] bg-gradient-to-b from-primary via-secondary to-slate-200"></div>
      
      <div className="space-y-8">
        {sortedEvents.map((event, index) => {
          const eventDate = new Date(event.date);
          const isFirst = index === 0;
          
          return (
            <div key={index} className="relative pl-14 md:pl-20 group">
              {/* Timeline node */}
              <div className={`absolute left-0 top-1 w-10 h-10 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-md ${
                isFirst 
                  ? "bg-gradient-to-br from-primary to-secondary animate-pulse" 
                  : "bg-white border-2 border-slate-200"
              }`}>
                <CheckIcon className={`w-5 h-5 md:w-6 md:h-6 ${
                  isFirst ? "text-white" : "text-primary"
                }`} />
              </div>
              
              {/* Content */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm group-hover:border-primary/20 transition-colors">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                  <h4 className="font-semibold text-slate-900">{event.title}</h4>
                  <span className="text-xs text-slate-500 mt-1 md:mt-0 md:ml-4 flex-shrink-0">
                    {formatDateTime(eventDate)}
                  </span>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {event.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
