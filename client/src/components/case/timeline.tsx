import { formatDateTime } from "@/lib/utils";

interface TimelineEvent {
  title: string;
  date: string;
  description: string;
}

interface TimelineProps {
  events: TimelineEvent[];
}

export default function Timeline({ events }: TimelineProps) {
  // Sort events by date (newest first)
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (events.length === 0) {
    return <p className="text-gray-500 text-center py-4">Keine Ereignisse vorhanden.</p>
  }

  return (
    <div className="space-y-4">
      {sortedEvents.map((event, index) => (
        <div key={index} className="relative pl-6 pb-4">
          {/* Timeline line */}
          {index !== sortedEvents.length - 1 && (
            <div className="absolute left-2 top-3 bottom-0 w-0.5 bg-gray-200"></div>
          )}
          
          {/* Timeline dot */}
          <div className="absolute left-0 top-2 h-4 w-4 rounded-full bg-primary"></div>
          
          {/* Event content */}
          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <h4 className="font-medium">{event.title}</h4>
              <span className="text-sm text-gray-500">
                {formatDateTime(new Date(event.date))}
              </span>
            </div>
            <p className="text-gray-700">
              {event.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}