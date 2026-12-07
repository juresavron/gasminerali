import type { PetGuideCopy } from './pet-guide';

export const REGIONAL_GUIDES: Readonly<Record<string, PetGuideCopy>> = {
  'de-de': {
    title: 'PET-Handel für Unternehmen in Deutschland',
    definition: 'PET steht für Polyethylenterephthalat; recyceltes PET wird als rPET bezeichnet. GAS Minerali ist in Koper, Slowenien, ansässig. Diese Seite richtet sich an deutsche Verarbeiter, Abfüller und Preform-Hersteller. Für eine Anfrage wählen Sie zuerst die Handelsrichtung: Sie verkaufen eine vorhandene Charge an uns oder suchen Flakes beziehungsweise Mahlgut für Ihre Produktion. Ganze Preforms kaufen wir an; sie gehören nicht zu unserem Lieferangebot.',
    forms: 'Für eine Lieferung nach Deutschland sind die geforderte Materialspezifikation und der konkrete Empfangsort wichtig. Bei einem Verkaufsangebot benötigen wir den Abholort und Angaben zu Verpackung und Verladung. Eine veröffentlichte Materialform bestätigt noch keine bestimmte Qualität oder Verfügbarkeit. Diese Punkte werden für die jeweilige Charge vereinbart.',
    buyLink: 'Flakes oder Mahlgut für einen deutschen Lieferort anfragen',
    sellLink: 'Eine Charge aus Deutschland zum Ankauf anbieten',
    buyingTitle: 'Eine PET-Lieferung nach Deutschland vorbereiten',
    questions: [
      { q: 'Welche Angaben braucht eine vergleichbare Anfrage?', a: 'Nennen Sie Flakes oder Preform-Mahlgut, Anwendung, Tonnenmenge und Lieferort mit Postleitzahl. Fügen Sie Ihre Anforderungen an Farbe, IV samt Prüfverfahren, Feuchte und Fremdstoffe hinzu. Bei laufendem Bedarf helfen Abrufgröße und Lieferrhythmus. So beziehen sich Material- und Transportangebot auf denselben Bedarf.' },
      { q: 'Wie passen Bemusterung und Produktionsfreigabe zusammen?', a: 'Beschreiben Sie vor der Bemusterung, welche Prüfungen Ihr Werk benötigt. Ein Muster muss der angebotenen Charge zugeordnet werden können. Allgemeine Datenblätter und chargenbezogene Messungen sind getrennt zu betrachten; fehlende Werte bleiben offen. Die Eignung für Ihre Anwendung wird vor dem Kauf abgestimmt.' },
      { q: 'Wie lässt sich der Preis mit Lieferung vergleichen?', a: 'Vergleichen Sie Materialbeschreibung, Nettomenge, Verpackung und benannten Ort. Bei einer veröffentlichten FCA- oder DAP-Offerte sind Ladeort beziehungsweise Lieferadresse zu klären. Geben Sie Warenannahme, Entladebedingungen und Terminwunsch an. Eine Anfrage ist noch keine Auftrags- oder Transportbestätigung.' },
    ],
  },
  'de-at': {
    title: 'PET anbieten oder beziehen: Anfragen aus Österreich',
    definition: 'Recyceltes PET, auch rPET genannt, ist ein Rohstoff für weitere Verarbeitung; PET bedeutet Polyethylenterephthalat. Für österreichische Betriebe führt der Einstieg über die konkrete Partie oder den tatsächlichen Rohstoffbedarf. Abfüller und Hersteller können PET-Flakes, gemahlene Preforms oder ganze Preforms anbieten. Verarbeiter fragen Flakes und Mahlgut an. GAS Minerali ist ein Handelspartner mit Sitz in Koper, Slowenien; diese Website stellt kein österreichisches Lager dar.',
    forms: 'Halten Sie in Ihrer Anfrage Standort und Materialdaten auseinander: Welche Menge ist an welchem Ort verfügbar, wie ist sie verpackt und welche Eigenschaften sind belegt? Käufer ergänzen den Lieferort in Österreich und die vorgesehene Verarbeitung. Daraus lassen sich offene Qualitätsfragen, Bemusterung und Transportbedingungen für eine konkrete Partie abstimmen.',
    buyLink: 'PET-Bedarf mit Lieferort in Österreich übermitteln',
    sellLink: 'Material aus Österreich zum Ankauf vorstellen',
    buyingTitle: 'Von der Materialanfrage zur abgestimmten Partie',
    questions: [
      { q: 'Wie beschreibe ich meinen Bedarf für Österreich?', a: 'Beginnen Sie mit dem Einsatz, etwa Folien, Platten oder Umreifungsbändern, und der benötigten Materialform. Ergänzen Sie Menge pro Abruf, Bedarfshäufigkeit und Lieferadresse. Benennen Sie entscheidende Prüfwerte und vorhandene Vorgaben Ihrer Produktion, statt nur nach einem allgemeinen PET-Preis zu fragen.' },
      { q: 'Was ist bei einem veröffentlichten Angebot zu prüfen?', a: 'Vergleichen Sie die angebotene Partie mit Ihrem Bedarf: Ausgangsmaterial, Farbe, verfügbare Menge, Verpackung und vorhandene Dokumentation. Klären Sie Muster und Qualitätsprüfung vor der Entscheidung. Veröffentlichte Angaben gelten für die beschriebene Partie; Eigenschaften weiterer Lieferungen müssen jeweils bestätigt werden.' },
      { q: 'Welche Standortdaten beeinflussen die Abstimmung?', a: 'Teilen Sie Postleitzahl, Annahmezeiten und Entlademöglichkeiten in Österreich mit. Für eine Abholung bei Ihnen sind zusätzlich Verpackung und Verladung relevant. Der benannte Ort gehört zu den besprochenen FCA- oder DAP-Bedingungen. Liefertermin, Transport und Preis werden erst im konkreten Angebot festgelegt.' },
    ],
  },
};
