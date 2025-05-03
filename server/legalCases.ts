// Datenbank mit relevanten Rechtsfällen und Urteilen zu Verkehrsunfällen in Deutschland und der EU
export const legalCases = [
  {
    id: "bgh-2019-vi-zr-128-17",
    title: "BGH Urteil vom 16.04.2019 - VI ZR 128/17",
    summary: "Bei einem Auffahrunfall spricht der Beweis des ersten Anscheins für das Verschulden des Auffahrenden. Es besteht eine tatsächliche Vermutung, dass der Auffahrende entweder zu dicht aufgefahren ist, unaufmerksam war oder zu schnell fuhr.",
    court: "Bundesgerichtshof",
    keywords: ["Auffahrunfall", "Beweis des ersten Anscheins", "Verschulden", "Haftung"],
    relevance: "Hohe Relevanz bei Auffahrunfällen, da hier klare Haftungsverteilung meist zugunsten des Vorausfahrenden."
  },
  {
    id: "bgh-2016-vi-zr-654-15",
    title: "BGH Urteil vom 08.03.2016 - VI ZR 654/15",
    summary: "Bei Unfällen auf Parkplätzen und parkplatzähnlichen Flächen findet die StVO nur eingeschränkt Anwendung. Es greift das allgemeine Rücksichtnahmegebot. Bei unklarem Hergang erfolgt meist eine hälftige Schadensteilung.",
    court: "Bundesgerichtshof", 
    keywords: ["Parkplatzunfall", "Rücksichtnahmegebot", "Schadensteilung", "StVO"],
    relevance: "Wichtig für Parkplatzunfälle, wo oft kein eindeutiger Schuldiger festzustellen ist."
  },
  {
    id: "olg-mnc-2018-10-u-2801-18",
    title: "OLG München Urteil vom 22.06.2018 - 10 U 2801/18",
    summary: "Bei einem Fahrradunfall mit Beteiligung eines Kraftfahrzeugs greift die Gefährdungshaftung gem. § 7 StVG für den Autofahrer. Selbst ein leichtes Mitverschulden des Radfahrers kann die Haftung nur reduzieren, nicht aufheben.",
    court: "Oberlandesgericht München",
    keywords: ["Fahrradunfall", "Gefährdungshaftung", "Mitverschulden", "Kraftfahrzeug"],
    relevance: "Besonders relevant für Radfahrer, die von einem Auto angefahren wurden."
  },
  {
    id: "olg-ham-2017-7-u-56-17",
    title: "OLG Hamm Urteil vom 24.11.2017 - 7 U 56/17",
    summary: "Bei einem Zusammenstoß zwischen einem Fußgänger und einem PKW auf einem Supermarktparkplatz haftete der Autofahrer zu 2/3 und der Fußgänger zu 1/3. Maßgeblich war die Betriebsgefahr des Fahrzeugs nach § 7 StVG.",
    court: "Oberlandesgericht Hamm",
    keywords: ["Fußgänger", "Betriebsgefahr", "Parkplatz", "Haftungsverteilung"],
    relevance: "Zeigt die Haftungsverteilung bei Unfällen zwischen Fußgängern und Fahrzeugen."
  },
  {
    id: "ag-muc-2019-343-c-12441-19",
    title: "AG München Urteil vom 17.09.2019 - 343 C 12441/19",
    summary: "Bei einem Unfall durch plötzliches Ausscheren eines anderen Fahrzeugs haftet der Ausscherende vollständig, wenn er ohne ausreichende Beobachtung des rückwärtigen Verkehrs die Spur wechselt.",
    court: "Amtsgericht München",
    keywords: ["Spurwechsel", "Ausscheren", "Vorfahrt", "Haftung"],
    relevance: "Wichtig für Unfälle durch Spurwechsel und Fahrspurwechsel."
  },
  {
    id: "bgh-2018-vi-zr-143-17",
    title: "BGH Urteil vom 27.02.2018 - VI ZR 143/17",
    summary: "Zum Ersatz fiktiver Reparaturkosten bei Kraftfahrzeugschäden. Der BGH hat entschieden, dass bei fiktiver Abrechnung die Umsatzsteuer nur ersetzt wird, wenn sie tatsächlich angefallen ist.",
    court: "Bundesgerichtshof",
    keywords: ["Reparaturkosten", "Fiktive Abrechnung", "Umsatzsteuer", "Schadensersatz"],
    relevance: "Grundlegend für die Abrechnung von Fahrzeugschäden."
  },
  {
    id: "olg-kln-2020-12-u-85-19",
    title: "OLG Köln Urteil vom 14.01.2020 - 12 U 85/19",
    summary: "Zur Haftung bei einem Kettenauffahrunfall mit mehreren beteiligten Fahrzeugen. Das OLG entschied, dass jeder Auffahrende grundsätzlich für seinen Schaden verantwortlich ist, wenn nicht ein vorrangiges Verschulden eines anderen Beteiligten nachgewiesen werden kann.",
    court: "Oberlandesgericht Köln",
    keywords: ["Kettenauffahrunfall", "Mehrere Beteiligte", "Kausalität", "Beweislast"],
    relevance: "Maßgeblich für komplexe Unfälle mit mehreren Beteiligten."
  },
  {
    id: "bgh-2019-vi-zr-133-18",
    title: "BGH Urteil vom 09.07.2019 - VI ZR 133/18",
    summary: "Zu Ansprüchen auf Mietwagen und Nutzungsausfall nach Verkehrsunfall. Der BGH bestätigte, dass ein Geschädigter Anspruch auf Ersatz von Mietwagenkosten hat, auch wenn diese höher als üblich sind, sofern sie nicht völlig unangemessen erscheinen.",
    court: "Bundesgerichtshof",
    keywords: ["Mietwagen", "Nutzungsausfall", "Angemessenheit", "Ersatz"],
    relevance: "Wichtig für die Durchsetzung von Ansprüchen auf Ersatzfahrzeug."
  },
  {
    id: "eugh-2017-c-507-16",
    title: "EuGH Urteil vom 20.12.2017 - C-507/16",
    summary: "Der Europäische Gerichtshof stellte klar, dass die obligatorische Kraftfahrzeughaftpflichtversicherung auch Schäden durch nicht verkehrsbezogene Nutzung eines Fahrzeugs abdecken muss, solange das Fahrzeug seiner typischen Funktion entsprechend eingesetzt wird.",
    court: "Europäischer Gerichtshof",
    keywords: ["EU-Recht", "Kraftfahrzeughaftpflichtversicherung", "Nicht verkehrsbezogene Nutzung", "Versicherungsschutz"],
    relevance: "Erweitert den Schutz der Haftpflichtversicherung auf EU-Ebene."
  },
  {
    id: "bgh-2020-vi-zr-266-18",
    title: "BGH Urteil vom 12.02.2020 - VI ZR 266/18",
    summary: "Der BGH entschied über die Voraussetzungen für den Ersatz der merkantilen Wertminderung bei einem Fahrzeug nach einem Unfall. Sie kann auch bei älteren Fahrzeugen in Betracht kommen, wenn diese gut erhalten sind und einen entsprechenden Wert darstellen.",
    court: "Bundesgerichtshof",
    keywords: ["Merkantile Wertminderung", "Ältere Fahrzeuge", "Schadensersatz", "Fahrzeugwert"],
    relevance: "Wichtig für die Durchsetzung von Ansprüchen auf Wertminderung."
  },
  {
    id: "olg-fft-2021-12-u-151-20",
    title: "OLG Frankfurt Urteil vom 15.03.2021 - 12 U 151/20",
    summary: "Bei der Kollision zwischen einem abbiegenden Fahrzeug und einem auf der eigenen Spur weiterfahrenden Fahrzeug trifft den Abbiegenden regelmäßig eine höhere Haftung. Im konkreten Fall wurde eine Haftungsverteilung von 70% zu 30% zulasten des Abbiegenden festgelegt.",
    court: "Oberlandesgericht Frankfurt",
    keywords: ["Abbiegen", "Vorfahrt", "Haftungsverteilung", "Sorgfaltspflicht"],
    relevance: "Relevant für Unfälle an Kreuzungen und Einmündungen."
  },
  {
    id: "ag-ber-2022-119-c-80-22",
    title: "AG Berlin Urteil vom 05.07.2022 - 119 C 80/22",
    summary: "Bei einem Zusammenstoß an einer Engstelle, bei der beide Fahrer hätten warten oder ausweichen können, erfolgt regelmäßig eine hälftige Schadensteilung mangels eindeutiger Beweislage.",
    court: "Amtsgericht Berlin",
    keywords: ["Engstelle", "Gegenverkehr", "Ausweichen", "Schadensteilung"],
    relevance: "Wichtig für Unfälle an Engstellen und bei entgegenkommenden Fahrzeugen."
  },
  {
    id: "lg-ber-2021-42-o-188-21",
    title: "LG Berlin Urteil vom 24.11.2021 - 42 O 188/21",
    summary: "Zum Schadensersatz bei Personenschäden nach Verkehrsunfall. Das Gericht sprach dem Geschädigten Schmerzensgeld sowie Verdienstausfall zu und betonte die Pflicht zur umfassenden Dokumentation der Verletzungen und Behandlungen.",
    court: "Landgericht Berlin",
    keywords: ["Personenschaden", "Schmerzensgeld", "Verdienstausfall", "Dokumentation"],
    relevance: "Bedeutsam für Unfallopfer mit Personenschäden."
  },
  {
    id: "bgh-2022-vi-zr-48-21",
    title: "BGH Urteil vom 22.03.2022 - VI ZR 48/21",
    summary: "Zur Kausalität zwischen Verkehrsunfall und behaupteten Verletzungen (HWS-Syndrom). Der BGH hat die Anforderungen an den Nachweis der Kausalität präzisiert und betont die Wichtigkeit medizinischer Dokumentation zeitnah nach dem Unfall.",
    court: "Bundesgerichtshof",
    keywords: ["HWS-Syndrom", "Kausalität", "Beweisführung", "Medizinische Dokumentation"],
    relevance: "Grundlegend für den Nachweis unfallbedingter Verletzungen, insbesondere bei Auffahrunfällen."
  }
];

// Zusätzliche Informationen zu gesetzlichen Grundlagen im deutschen Verkehrsrecht
export const legalBases = [
  {
    id: "strassenverkehrsgesetz",
    title: "Straßenverkehrsgesetz (StVG)",
    summary: "Deutsches Gesetz, das die rechtlichen Grundlagen für den Straßenverkehr regelt. Besonders relevant ist § 7 StVG (Gefährdungshaftung des Fahrzeughalters) und § 18 StVG (Verschuldenshaftung des Fahrers).",
    keywords: ["Gefährdungshaftung", "Halter", "Fahrer", "Verschulden"]
  },
  {
    id: "strassenverkehrsordnung",
    title: "Straßenverkehrsordnung (StVO)",
    summary: "Rechtsverordnung, die das Verhalten im Straßenverkehr regelt. Enthält Vorfahrtsregeln, Geschwindigkeitsbegrenzungen und allgemeine Verhaltensregeln für Verkehrsteilnehmer.",
    keywords: ["Verkehrsregeln", "Vorfahrt", "Geschwindigkeit", "Rücksichtnahme"]
  },
  {
    id: "buergerliches-gesetzbuch",
    title: "Bürgerliches Gesetzbuch (BGB)",
    summary: "Enthält allgemeine Regelungen zum Schadensersatz, insbesondere §§ 249 ff. BGB zur Art und zum Umfang des Schadensersatzes sowie § 823 BGB zur deliktischen Haftung.",
    keywords: ["Schadensersatz", "Naturalrestitution", "Deliktische Haftung", "Umfang"]
  },
  {
    id: "pflichtversicherungsgesetz",
    title: "Pflichtversicherungsgesetz (PflVG)",
    summary: "Regelt die Pflicht zur Haftpflichtversicherung für Kraftfahrzeughalter und die Mindestversicherungssummen.",
    keywords: ["Versicherungspflicht", "Kfz-Haftpflicht", "Mindestdeckung", "Direktanspruch"]
  },
  {
    id: "eu-richtlinie-2009-103-eg",
    title: "EU-Richtlinie 2009/103/EG",
    summary: "Europäische Richtlinie über die Kraftfahrzeug-Haftpflichtversicherung. Harmonisiert die Mindestversicherungssummen und garantiert EU-weiten Versicherungsschutz.",
    keywords: ["EU-Recht", "Mindestversicherungssummen", "Grenzüberschreitender Schutz", "Harmonisierung"]
  }
];

// Funktion zum Suchen relevanter Rechtsfälle basierend auf Stichworten
export function findRelevantCases(keywords: string[]): { cases: typeof legalCases, bases: typeof legalBases } {
  const normalizedKeywords = keywords.map(k => k.toLowerCase());
  
  // Filtern der relevanten Fälle
  const relevantCases = legalCases.filter(c => {
    // Prüfen, ob Keywords im Titel, der Zusammenfassung oder den Keywords des Falls vorkommen
    const caseText = `${c.title} ${c.summary} ${c.keywords.join(' ')}`.toLowerCase();
    return normalizedKeywords.some(keyword => caseText.includes(keyword));
  });
  
  // Filtern der relevanten gesetzlichen Grundlagen
  const relevantBases = legalBases.filter(b => {
    const baseText = `${b.title} ${b.summary} ${b.keywords.join(' ')}`.toLowerCase();
    return normalizedKeywords.some(keyword => baseText.includes(keyword));
  });
  
  return { 
    cases: relevantCases.length > 0 ? relevantCases : [], 
    bases: relevantBases.length > 0 ? relevantBases : []
  };
}

// Funktion zur Extraktion relevanter Keywords aus einem Text
export function extractKeywords(text: string): string[] {
  const keywordMap: { [key: string]: number } = {
    'auffahrunfall': 0,
    'aufgefahren': 0,
    'fahrradunfall': 0,
    'fahrrad': 0,
    'radfahrer': 0,
    'fußgänger': 0,
    'parkplatz': 0,
    'parken': 0,
    'spurwechsel': 0,
    'überholen': 0,
    'abbiegen': 0,
    'kreuzung': 0,
    'ampel': 0,
    'vorfahrt': 0,
    'alkohol': 0,
    'trunkenheit': 0,
    'geschwindigkeit': 0,
    'zu schnell': 0,
    'regen': 0,
    'schnee': 0,
    'glatteis': 0,
    'nebel': 0,
    'sicht': 0,
    'dunkelheit': 0,
    'nacht': 0,
    'schaden': 0,
    'reparatur': 0,
    'totalschaden': 0,
    'wertminderung': 0,
    'gutachter': 0,
    'gutachten': 0,
    'ersatzwagen': 0,
    'mietwagen': 0,
    'nutzungsausfall': 0,
    'verletzung': 0,
    'schmerzensgeld': 0,
    'hws': 0,
    'schleudertrauma': 0,
    'krankenhaus': 0,
    'behandlung': 0,
    'polizei': 0,
    'unfallflucht': 0,
    'zeugen': 0,
    'versicherung': 0,
    'haftpflicht': 0,
    'vollkasko': 0,
    'teilkasko': 0,
    'selbstbeteiligung': 0,
    'schuld': 0,
    'haftung': 0,
    'mitverschulden': 0
  };
  
  const lowerText = text.toLowerCase();
  
  // Zähle das Vorkommen jedes Keywords im Text
  Object.keys(keywordMap).forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g');
    const matches = lowerText.match(regex);
    if (matches) {
      keywordMap[keyword] = matches.length;
    }
  });
  
  // Sortiere Keywords nach Häufigkeit und filtere nicht vorkommende heraus
  const sortedKeywords = Object.entries(keywordMap)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([keyword]) => keyword);
  
  return sortedKeywords.slice(0, 5); // Beschränke auf die 5 häufigsten Keywords
}