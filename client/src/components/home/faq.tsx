import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, PlusCircle } from "lucide-react";

const faqItems = [
  {
    question: "Wie funktioniert UnfallRescue?",
    answer: "UnfallRescue führt Sie durch einen intuitiven Prozess, bei dem Sie die Details Ihres Unfalls eingeben. Unsere KI-gestützte Plattform analysiert dann Ihre Angaben basierend auf Tausenden ähnlicher Fälle, bewertet Ihre Ansprüche und gibt Ihnen eine fundierte rechtliche Ersteinschätzung mit konkreten Erfolgsaussichten. Bei Bedarf verbinden wir Sie innerhalb von 24 Stunden mit einem spezialisierten Anwalt aus unserem Netzwerk."
  },
  {
    question: "Entstehen mir Kosten?",
    answer: "Die Nutzung von UnfallRescue und die rechtliche Ersteinschätzung sind vollständig kostenlos. Nur wenn Sie sich entscheiden, einen Anwalt zu beauftragen, können Gebühren anfallen. In den meisten Fällen übernimmt die gegnerische Versicherung diese Kosten vollständig, wenn Ihr Anspruch berechtigt ist. Unsere Anwälte arbeiten zudem auf Erfolgsbasis - Sie zahlen nur im Erfolgsfall."
  },
  {
    question: "Wie lange dauert die Bearbeitung meines Falls?",
    answer: "Die digitale Erfassung Ihrer Unfalldaten und die KI-gestützte Bewertung dauern weniger als 5 Minuten. Sie erhalten sofort eine präzise Einschätzung. Wenn Sie sich für eine Weiterleitung an einen Anwalt entscheiden, sichern wir eine Kontaktaufnahme innerhalb von 24 Stunden zu. Die Gesamtdauer bis zur Entschädigung hängt vom individuellen Fall ab, liegt jedoch in der Regel zwischen 4-12 Wochen."
  },
  {
    question: "Welche Unterlagen benötige ich?",
    answer: "Für die erste digitale Prüfung benötigen Sie keine Unterlagen, sondern nur Ihre Angaben über unsere intuitive Plattform. Hilfreich sind Basisinformationen wie Unfallort, Datum, beteiligte Fahrzeuge und Versicherungen sowie Angaben zu Schäden und Verletzungen. Fotos vom Unfallort oder Schäden können Sie direkt über unsere Plattform hochladen, um Ihre Erfolgsaussichten zu erhöhen."
  },
  {
    question: "Wie hoch sind meine Erfolgsaussichten?",
    answer: "Bei Verkehrsunfällen mit klaren Haftungsverhältnissen erreichen wir eine Erfolgsquote von über 95%. Unsere KI-gestützte Vorabprüfung gibt Ihnen bereits eine präzise Einschätzung Ihrer individuellen Erfolgsaussichten. Dank unseres Netzwerks spezialisierter Anwälte und automatisierter Prozesse können wir auch in komplexen Fällen überdurchschnittliche Ergebnisse erzielen und höhere Entschädigungssummen als der Branchendurchschnitt erreichen."
  },
  {
    question: "Kann ich den Status meines Falls verfolgen?",
    answer: "Ja, mit UnfallRescue haben Sie jederzeit vollen Überblick über den aktuellen Bearbeitungsstand. Über unser digitales Dashboard können Sie den Fortschritt in Echtzeit verfolgen, alle Kommunikation einsehen und stehen in direktem Kontakt mit Ihrem zugewiesenen Anwalt. Sie werden zudem automatisch per E-Mail und optional per SMS über wichtige Fortschritte informiert."
  }
];

export default function FAQ() {
  return (
    <div className="py-24 bg-gradient-to-b from-white to-slate-50" id="faq">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center justify-center mb-4">
            <HelpCircle className="w-6 h-6 text-secondary mr-2" />
            <span className="text-sm font-medium text-secondary uppercase tracking-wider">Antworten auf Ihre Fragen</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Häufig gestellte Fragen</h2>
          <p className="text-slate-600 text-lg">Alles, was Sie über UnfallRescue und unseren Prozess wissen müssen</p>
        </div>
        
        <div className="max-w-3xl mx-auto space-y-4">
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`} 
                className="bg-white rounded-xl modern-shadow mb-4 border border-slate-100 overflow-hidden transition-all duration-200 hover:border-primary/20"
              >
                <AccordionTrigger className="p-6 font-semibold text-left hover:no-underline text-slate-800 group">
                  <div className="flex items-center">
                    <PlusCircle className="w-5 h-5 text-primary mr-3 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
                    <span>{item.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0 text-slate-600 leading-relaxed">
                  <div className="border-l-2 border-primary/30 pl-4">
                    {item.answer}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
