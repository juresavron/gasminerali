import type { MaterialSlug, SiteCopy } from './copy';

/** Regional information describes the enquiry, never an unverified local depot or stock. */
export function regionalSiteCopy(locale: string, base: SiteCopy): SiteCopy {
  if (locale !== 'de-de' && locale !== 'de-at') return base;
  const germany = locale === 'de-de';
  const country = germany ? 'Deutschland' : 'Österreich';
  const materialDescriptions: Record<MaterialSlug, string> = germany ? {
    'pet-flakes': 'PET-Flakes für Verarbeiter in Deutschland: Herkunft, Aufbereitung und Chargenqualität abstimmen. Bedarf oder Verkaufsangebot mit Menge und Standort senden.',
    'preform-regrind': 'PET-Preform-Mahlgut für Folien, Platten und Umreifungsbänder in Deutschland. Spezifikation, Bemusterung und Lieferort für die konkrete Charge anfragen.',
    'pet-preforms': 'PET-Preforms aus deutscher Abfüllung oder Vorformproduktion zum Ankauf anbieten. Ganze Preforms mit Fotos, Nettomenge und Abholort beschreiben.',
  } : {
    'pet-flakes': 'PET-Flakes in Österreich kaufen oder anbieten: Farbe, Aufbereitung, Menge und Standort angeben. Qualität und Transport je Charge mit GAS Minerali abstimmen.',
    'preform-regrind': 'Preform-Mahlgut für österreichische Verarbeiter anfragen oder als Lieferant anbieten. Ausgangsmaterial, Korngröße und verfügbare Unterlagen übermitteln.',
    'pet-preforms': 'Ganze PET-Preforms aus Österreich verkaufen. GAS Minerali prüft Angebote von Abfüllern und Herstellern anhand von Zustand, Menge, Verpackung und Standort.',
  };
  return {
    ...base,
    heroTitle: germany ? ['PET-Kunststoff.', 'Für Deutschland.'] : ['PET-Kunststoff.', 'Für Österreich.'],
    heroDescription: germany
      ? 'PET-Flakes und Preform-Mahlgut für Verarbeiter in Deutschland. GAS Minerali handelt von Koper in Slowenien aus mit PET-Rohstoffen und kauft auch ganze Preforms von Abfüllern und Herstellern an. Beschreiben Sie Ihren Bedarf oder Ihre verfügbare Charge.'
      : 'Sie bieten PET aus einer österreichischen Produktion an oder suchen Rohstoff für Ihre Verarbeitung? GAS Minerali in Koper kauft Flakes, Preform-Mahlgut und ganze Preforms an. Unser Verkaufsangebot umfasst Flakes und Mahlgut; die Bedingungen stimmen wir je Charge ab.',
    materials: base.materials.map(material => ({ ...material, description: materialDescriptions[material.slug] })),
    flow: {
      sell: {
        title: germany ? 'PET in Deutschland verkaufen' : 'PET aus Österreich zum Ankauf anbieten',
        description: germany
          ? 'Bieten Sie uns PET-Flakes, gemahlene oder ganze Preforms mit Standort in Deutschland an. Für die erste Prüfung brauchen wir eine nachvollziehbare Beschreibung des Materials und seiner Verfügbarkeit.'
          : 'GAS Minerali prüft PET-Flakes, Preform-Mahlgut und ganze PET-Preforms aus österreichischen Betrieben für den Ankauf. Senden Sie uns für jede Partie die Nettomenge und den Lagerort. Unser Team in Koper stimmt nach der Prüfung mit Ihnen ab, welche Unterlagen für ein Angebot fehlen und wie eine mögliche Abholung organisiert wird.',
        details: germany ? [
          'Nennen Sie die Postleitzahl und den Abholort sowie einmalige Menge oder laufenden Anfall.',
          'Ordnen Sie Fotos und vorhandene Analysen einer Charge zu; trennen Sie ganze Preforms von Mahlgut.',
          'Geben Sie Verpackung, Verladungsmöglichkeit und frühesten Abholtermin an.',
        ] : [
          'Trennen Sie sofort verfügbare Tonnen von geplantem Produktionsanfall. Geben Sie je Partie die Postleitzahl des tatsächlichen Lagerorts an.',
          'Listen Sie Flakes, Mahlgut und ganze Preforms getrennt auf. Ordnen Sie Fotos von Material und Gebinden sowie vorhandene Prüfberichte der jeweiligen Partie zu.',
          'Nennen Sie Gebindeanzahl, Bruttogewicht und Verladegerät. Geben Sie bei Abholung in Österreich auch Ladezeiten und Besonderheiten der Lkw-Zufahrt an.',
        ],
      },
      buy: {
        title: germany ? 'PET-Kunststoff für Deutschland kaufen' : 'PET-Kunststoff für Österreich kaufen',
        description: germany
          ? 'Planen Sie PET-Flakes oder Preform-Mahlgut für Folien, Platten oder Umreifungsbänder ein? Senden Sie uns Ihre Materialanforderungen und den deutschen Lieferort, damit sich eine konkrete Charge mit Ihrem Bedarf vergleichen lässt.'
          : 'Fragen Sie Flakes oder gemahlene PET-Preforms mit Ihrem Lieferort in Österreich an. Trennen Sie Anforderungen an das Material von Termin und Transport, damit Muster, Charge und Angebot zusammenpassen.',
        details: germany ? [
          'Geben Sie Anwendung, Tonnenbedarf und gewünschten Lieferrhythmus an.',
          'Benennen Sie geforderte Farbe, IV-Prüfverfahren, Feuchte und zulässige Fremdstoffe.',
          'Ergänzen Sie Lieferadresse, Warenannahme und gewünschten Termin; Konditionen werden je Geschäft bestätigt.',
        ] : [
          'Beschreiben Sie Ihre Anwendung und die benötigte Menge pro Abruf oder Monat.',
          'Legen Sie fest, welche Prüfwerte, Muster und Unterlagen Sie vor einer Entscheidung benötigen.',
          'Nennen Sie Postleitzahl, Entladebedingungen und Lieferfenster; Transport und Verfügbarkeit bleiben abzustimmen.',
        ],
      },
    },
    seo: {
      ...base.seo,
      homeTitle: `PET-Kunststoff ${country}: Ankauf und Verkauf | Gas Minerali`,
      homeDescription: germany
        ? 'PET-Flakes und Preform-Mahlgut für Deutschland kaufen oder anbieten. GAS Minerali kauft auch ganze Preforms an. Menge, Spezifikation und Lieferort anfragen.'
        : 'PET in Österreich: Flakes und Preform-Mahlgut kaufen oder verkaufen. Ganze Preforms zum Ankauf anbieten. Chargendaten und Transport mit GAS Minerali abstimmen.',
      sellTitle: `PET verkaufen in ${country}: Flakes und Preforms | Gas Minerali`,
      sellDescription: germany
        ? 'PET aus Deutschland zum Ankauf anbieten: Flakes, Preform-Mahlgut und ganze Preforms. Senden Sie Chargendaten, Fotos, Nettomenge und Abholort.'
        : 'PET aus Österreich verkaufen: Flakes, Mahlgut oder ganze Preforms mit Herkunft, Zustand und Lagerort anbieten. GAS Minerali prüft die konkrete Partie.',
      buyTitle: `PET-Flakes und Mahlgut kaufen: ${country} | Gas Minerali`,
      buyDescription: germany
        ? 'PET-Rohstoff für deutsche Verarbeiter: Flakes und Preform-Mahlgut mit Spezifikation, Menge und Lieferort anfragen. Preis und Bemusterung je Charge abstimmen.'
        : 'PET-Flakes und Preform-Mahlgut für Österreich anfragen. Anwendung, Prüfwerte, Menge und Lieferfenster nennen; Qualität und Bedingungen je Charge vereinbaren.',
      materialTitles: germany ? {
        'pet-flakes': 'PET-Flakes für Verarbeiter in Deutschland',
        'preform-regrind': 'PET-Preform-Mahlgut für Deutschland',
        'pet-preforms': 'Ankauf ganzer PET-Preforms in Deutschland',
      } : {
        'pet-flakes': 'PET-Flakes in Österreich kaufen oder anbieten',
        'preform-regrind': 'PET-Preform-Mahlgut für Österreich',
        'pet-preforms': 'Ankauf ganzer PET-Preforms in Österreich',
      },
      materialDescriptions,
    },
  };
}
