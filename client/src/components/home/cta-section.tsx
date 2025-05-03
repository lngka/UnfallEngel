import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function CTASection() {
  return (
    <div className="bg-primary py-12 md:py-16">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
          Bereit, Ihre Ansprüche zu prüfen?
        </h2>
        <p className="text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
          Erhalten Sie in weniger als 5 Minuten eine kostenlose rechtliche Ersteinschätzung zu Ihrem Verkehrsunfall.
        </p>
        <Button
          asChild
          variant="secondary"
          className="bg-white hover:bg-slate-100 text-primary px-6 py-3 rounded-md font-medium shadow-md transition-colors"
        >
          <Link href="/claim-wizard">
            Jetzt Anspruch prüfen
          </Link>
        </Button>
      </div>
    </div>
  );
}
