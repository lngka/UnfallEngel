import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Wie funktioniert UnfallEngel?",
    answer: "UnfallEngel führt Sie durch einen einfachen Prozess, bei dem Sie die Details Ihres Unfalls eingeben. Basierend auf den von Ihnen bereitgestellten Informationen bewerten wir Ihre Ansprüche und geben Ihnen eine erste rechtliche Einschätzung. Bei Bedarf können wir Sie mit einem spezialisierten Anwalt verbinden."
  },
  {
    question: "Entstehen mir Kosten?",
    answer: "Die Erstprüfung durch UnfallEngel ist vollständig kostenlos. Nur wenn Sie sich entscheiden, einen Anwalt zu beauftragen, fallen die üblichen gesetzlichen Gebühren an. In den meisten Fällen werden diese von der gegnerischen Versicherung übernommen, wenn Ihr Anspruch berechtigt ist."
  },
  {
    question: "Wie lange dauert die Bearbeitung?",
    answer: "Die Eingabe Ihrer Unfalldaten und die automatische Bewertung dauern weniger als 5 Minuten. Wenn Sie sich für eine Weiterleitung an einen Anwalt entscheiden, wird dieser in der Regel innerhalb von 1-2 Werktagen Kontakt mit Ihnen aufnehmen."
  },
  {
    question: "Welche Unterlagen benötige ich?",
    answer: "Für die erste Prüfung benötigen Sie keine Unterlagen. Hilfreich sind jedoch Informationen wie Unfallort, Datum, beteiligte Fahrzeuge und Versicherungen sowie Angaben zu Schäden und Verletzungen. Fotos vom Unfallort oder den Schäden können Sie optional hochladen."
  }
];

export default function FAQ() {
  return (
    <div className="container mx-auto px-4 py-16 bg-slate-50" id="faq">
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">Häufig gestellte Fragen</h2>
      <div className="max-w-3xl mx-auto space-y-4">
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg shadow-sm overflow-hidden border border-slate-200">
              <AccordionTrigger className="p-5 font-medium text-left hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-5 text-slate-600">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
