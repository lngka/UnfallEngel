import { FormData } from "@/pages/claim-wizard";

export function evaluateClaim(formData: FormData) {
  // Basic rule-based evaluation logic
  let success = true;
  let eligibility = "Gute Aussichten auf Erfolg";
  let possibleClaims = [];
  let assessment = "";
  let nextSteps = "";

  // Add basic vehicle damage claims
  possibleClaims.push("Reparaturkosten für Ihr Fahrzeug");
  
  // Check if damage seems significant
  if (formData.damageEstimate === "medium" || formData.damageEstimate === "major") {
    possibleClaims.push("Wertminderung des Fahrzeugs");
  }
  
  // Add nutzungsausfall for all cases
  possibleClaims.push("Nutzungsausfall oder Mietwagen");
  
  // If there are injuries, add medical claims
  if (formData.injuries === "yes") {
    possibleClaims.push("Schmerzensgeld für Ihre Verletzungen");
    
    // More serious medical treatment deserves higher compensation mention
    if (formData.treatment === "hospital") {
      assessment += "Die Krankenhausbehandlung deutet auf eine ernsthafte Verletzung hin, die zu einem höheren Schmerzensgeldanspruch führen könnte. ";
    }
  }
  
  // Basic assessment based on common accident scenarios
  if (formData.opponentVehicle === "truck" && formData.userRole === "driver") {
    assessment += "Bei Unfällen mit LKWs ist die Haftungsfrage oft komplex, aber in vielen Fällen trifft den LKW-Fahrer aufgrund strengerer Anforderungen eine höhere Sorgfaltspflicht. ";
  } else {
    assessment += "Bei einem Auffahrunfall liegt die Schuld in der Regel beim auffahrenden Fahrzeug. Die gegnerische Versicherung sollte daher für die entstandenen Schäden aufkommen. ";
  }
  
  // Add injury assessment if applicable
  if (formData.injuries === "yes") {
    assessment += "Die von Ihnen beschriebenen Verletzungen können Anspruch auf Schmerzensgeld begründen.";
  }
  
  // Next steps advice
  nextSteps = "Für eine vollständige Bearbeitung Ihres Falls empfehlen wir die Kontaktaufnahme mit einem Fachanwalt für Verkehrsrecht. Dieser kann Sie kostenfrei beraten und die weitere Kommunikation mit der Versicherung übernehmen.";

  return {
    success,
    eligibility,
    possibleClaims,
    assessment,
    nextSteps
  };
}
