import type { BlogCopy, Article } from './types';

const revised = '2026-12-07';
const articles: Record<string, Article[]> = {
  'de-de': [
    { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET-Flakes', updatedAt: revised,
      title: 'PET-Flakes für Deutschland: Eine belastbare Einkaufsspezifikation',
      description: 'Welche Angaben ein deutsches Verarbeitungswerk vor dem Einkauf von PET-Flakes braucht: Charge, Prüfwerte, Muster und Lieferort.',
      intro: 'Wer PET-Flakes für einen Produktionsstandort in Deutschland beschafft, sollte Materialanforderungen und Lieferbedingungen gemeinsam beschreiben. Eine Preisangabe ist erst vergleichbar, wenn klar ist, welche Charge in welcher Verpackung an welchen Ort angeboten wird. Die folgenden Schritte helfen bei einer Anfrage an GAS Minerali.',
      takeaway: 'Senden Sie Spezifikation, gewünschte Nettomenge und deutschen Lieferort zusammen. Offene Prüfwerte werden vor einer Kaufentscheidung geklärt.',
      sections: [
        { title: 'Mit den Anforderungen der Verarbeitung beginnen', text: 'Nennen Sie den vorgesehenen Einsatz, etwa Folien, Platten oder Umreifungsbänder. Halten Sie fest, welche Farbe, Aufbereitung und Materialherkunft Ihr Werk benötigt. Trennen Sie gewünschte Zielwerte von verbindlichen Akzeptanzgrenzen. Für IV, Feuchte oder Fremdstoffe gehören Einheit und Prüfverfahren zur Anforderung; ein Zahlenwert ohne Messgrundlage ist für die Freigabe wenig hilfreich.' },
        { title: 'Ein Muster einer bestimmten Charge zuordnen', text: 'Fordern Sie die verfügbaren technischen Unterlagen zur angebotenen Partie an. Ein allgemeines Datenblatt ersetzt keine chargenbezogene Prüfung. Stimmen Sie ab, wie ein repräsentatives Muster gekennzeichnet und geprüft wird und welche Ergebnisse vor einer Bestellung vorliegen müssen. Eigenschaften einer vergangenen Lieferung belegen nicht automatisch die nächste. Eine Freigabe für Lebensmittelkontakt setzt passende Nachweise voraus.' },
        { title: 'Warenannahme und Lieferort ergänzen', text: 'Geben Sie die deutsche Lieferadresse mit Postleitzahl, Menge pro Abruf und Terminwunsch an. Beschreiben Sie Verpackung, Annahmezeiten und Entlademöglichkeiten. Wenn Sie Angebote vergleichen, verwenden Sie dieselbe Materialbeschreibung und denselben benannten Ort. GAS Minerali sitzt in Koper, Slowenien; Ladeort, Transport, Verfügbarkeit und endgültige Konditionen werden für das einzelne Geschäft bestätigt.' },
      ] },
    { id: 'preform-regrind', material: 'preform-regrind', category: 'Preform-Mahlgut', updatedAt: '2026-12-17',
      title: 'PET-Mahlgut aus Preforms oder PET-Flakes? Angebote richtig vergleichen',
      description: 'PET-Mahlgut aus Preforms von Flakes unterscheiden und Bedarf, Prüfanforderungen und Lieferabrufe für Deutschland beschreiben.',
      intro: 'Bei Anfragen aus Deutschland ist „PET-Mahlgut“ häufig noch keine ausreichend genaue Materialbeschreibung. Zuerst muss feststehen, ob die Partie aus gemahlenen Preforms besteht oder ob PET-Flakes aus einem anderen Eingangsstrom gemeint sind. Danach lassen sich die Anforderungen Ihres Werks und die verfügbaren Chargendaten sinnvoll abgleichen.',
      takeaway: 'Herkunft, Korngröße und Prüfanforderungen gehören vor dem Preisvergleich in die Anfrage. Lieferabrufe werden mit konkreten Chargen abgestimmt.',
      sections: [
        { title: 'Ausgangsmaterial und Aufbereitung benennen', text: 'Beschreiben Sie, ob Sie Mahlgut aus PET-Preforms suchen oder eine vorhandene Partie anbieten. Nennen Sie Farbe, Sortierung und bekannte Aufbereitung. Ganze Preforms bleiben eine eigene Materialform und werden von GAS angekauft. Ein Produktionsrest ist nicht allein durch seinen Ursprung frei von Fremdstoffen; vorhandene Angaben zur Reinheit und Trennung gehören deshalb in die Beschreibung.' },
        { title: 'Technische Prüfung vor dem Einsatz planen', text: 'Nennen Sie die geplante Verarbeitung und die Eigenschaften, die für Ihren Prozess entscheidend sind. Fragen Sie nach vorhandenen Werten zu IV samt Prüfmethode, Feuchte, Korngröße und Feinanteil. Stimmen Sie Musterumfang und Bewertung mit Ihrer Produktion ab. Unbekannte Werte sollten ausdrücklich offenbleiben. Angaben eines Datenblatts müssen von Messungen an der angebotenen Charge unterscheidbar sein.', points: ['Materialbasis: gemahlene Preforms oder Flakes, jeweils mit bestätigtem Eingangsmaterial und Aufbereitung.', 'Vergleichswerte: gleiche Prüfmethoden und Einheiten für Feinanteil, Feuchte und relevante Fremdstoffe.', 'Angebotsumfang: gleiche Nettomenge, Gebinde, deutscher Lieferort und Abruffrequenz.'] },
        { title: 'Einzelpartie und laufenden Bedarf unterscheiden', text: 'Für einen deutschen Lieferort nennen Sie die Tonnenmenge pro Abruf, den erwarteten Rhythmus und die gewünschte Verpackung. Bei einem einmaligen Bedarf ist der Zeitraum der benötigten Lieferung wichtig. Verfügbarkeit einer veröffentlichten Partie bedeutet keine zugesicherte Folgeversorgung. Vor einer Bestellung werden Material, Menge, Transport und kommerzielle Bedingungen für den jeweiligen Auftrag bestätigt.' },
      ] },
    { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Ankauf', updatedAt: revised,
      title: 'PET-Preforms aus Deutschland verkaufen: Checkliste für Anbieter',
      description: 'Ganze PET-Preforms aus Abfüllung oder Produktion anbieten: Chargen, Fotos, Nettomenge und Abholung in Deutschland vorbereiten.',
      intro: 'Abfüller und Preform-Hersteller in Deutschland können GAS Minerali ganze PET-Preforms zum Ankauf anbieten. Eine brauchbare Anfrage beschreibt die tatsächlich vorhandene Partie. Sie muss keine vollständige Laborakte sein, sollte jedoch Menge, Zustand und Standort so klar darstellen, dass die nächsten Prüfschritte vereinbart werden können.',
      takeaway: 'Beginnen Sie mit Fotos, Nettomenge und Abholadresse. Der Ankauf und seine Bedingungen werden erst nach Prüfung der konkreten Partie vereinbart.',
      sections: [
        { title: 'Ganze Preforms getrennt erfassen', text: 'Geben Sie an, dass es um ganze PET-Preforms geht, und beschreiben Sie Farbe, bekannte Gewichte oder Ausführungen und Herkunft. Unterschiedliche Typen oder vermischte Partien werden getrennt aufgeführt. Ergänzen Sie Nahaufnahmen und Bilder der gesamten Verpackung. Gemahlene Preforms und Flakes gehören in eine eigene Materialbeschreibung. GAS kauft ganze Preforms an und bietet sie nicht als Verkaufsware an.' },
        { title: 'Menge und verfügbare Unterlagen zusammenstellen', text: 'Nennen Sie die Nettomenge in Tonnen und kennzeichnen Sie Schätzungen. Beschreiben Sie Verpackung, Lagerzustand und mögliche Verunreinigungen. Fügen Sie vorhandene technische Unterlagen bei, ohne fehlende Eigenschaften zu ergänzen. Teilen Sie mit, ob eine einzelne Partie oder regelmäßig anfallendes Material angeboten wird. Die vorhandene Menge und der mögliche künftige Anfall sollten getrennt bleiben.' },
        { title: 'Abholung in Deutschland vorbereiten', text: 'Übermitteln Sie Postleitzahl, Abholadresse, mögliche Verladung und den Zeitraum, in dem das Material bereitsteht. Vor einer Abholung werden Materialbeschreibung, Musterprüfung, Nettomenge, Preis und Transport abgestimmt. Eine Onlineanfrage bestätigt noch keinen Ankauf. Halten Sie offene Punkte für die konkrete Partie fest, damit Angebot und spätere Übergabe dieselben Bedingungen betreffen.' },
      ] },
  ],
  'de-at': [
    { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET-Flakes', updatedAt: revised,
      title: 'PET-Flakes in Österreich: Von der Partie zum vergleichbaren Angebot',
      description: 'PET-Flakes aus Österreich anbieten oder für einen österreichischen Betrieb anfragen: Herkunft, Zustand und Qualitätsnachweise einordnen.',
      intro: 'Für PET-Flakes aus oder für Österreich ist die Beschreibung der konkreten Partie der Ausgangspunkt. Die Handelsrichtung entscheidet, welche Angaben zuerst gebraucht werden: Verkäufer beschreiben verfügbares Material, Käufer ihre Anforderungen. So lässt sich erkennen, was bereits belegt ist und was vor einer Vereinbarung noch geprüft werden muss.',
      takeaway: 'Ordnen Sie Fotos und Prüfberichte derselben Partie zu. Ergänzen Sie den Standort in Österreich und klären Sie die offenen Qualitätsfragen vor dem Geschäft.',
      sections: [
        { title: 'Ein Verkaufsangebot nachvollziehbar beschreiben', text: 'Wenn Sie Flakes aus Österreich anbieten, nennen Sie den bestätigten Eingangsstrom, Farbe und bekannte Aufbereitung. Beschreiben Sie, ob die Partie sortiert ist und ob verschiedene Farben oder Chargen vermischt wurden. Bilder zeigen Aussehen und Verpackung, ersetzen aber keine Materialanalyse. Unbekannte Angaben bleiben als solche kenntlich; eine allgemeine Bezeichnung wie rPET genügt für die Qualitätsbewertung nicht.' },
        { title: 'Bei Kaufbedarf die Anwendung erklären', text: 'Ein österreichischer Verarbeiter ergänzt die vorgesehene Nutzung und die Anforderungen seines Prozesses. Benennen Sie nötige Werte und Prüfmethoden für IV, Feuchte und Verunreinigungen. Stimmen Sie ab, welche Unterlagen zur angebotenen Partie vorhanden sind und welche Bemusterung erforderlich ist. Weder Farbe noch Herkunft allein bestätigen eine bestimmte Eignung oder eine Zulassung für Lebensmittelkontakt.' },
        { title: 'Partie und Transport zusammenführen', text: 'Nennen Sie Standort, Nettomenge und Verpackung. Bei einer Abholung in Österreich sind Verladung und Verfügbarkeit wichtig; bei einer Lieferung benötigen wir Annahmezeiten und Entlademöglichkeiten. Vergleichen Sie Offerten nur bei gleicher Materialbeschreibung und gleichem benannten Ort. GAS Minerali in Koper stimmt Qualität, Menge und Transport für jedes Geschäft gesondert ab.' },
      ] },
    { id: 'preform-regrind', material: 'preform-regrind', category: 'Preform-Mahlgut', updatedAt: revised,
      title: 'Preform-Mahlgut in Österreich: Ausgangsmaterial und Partie prüfen',
      description: 'Wie österreichische Anbieter und Käufer gemahlene PET-Preforms beschreiben und Muster, technische Daten und Transport abstimmen.',
      intro: 'Eine Partie gemahlener PET-Preforms sollte über ihren Ursprung und ihren Zustand beschrieben werden. Für Anfragen aus Österreich hilft es, vorhandene Materialdaten, gewünschte Verarbeitung und logistische Eckdaten getrennt zu erfassen. Das verhindert, dass ein allgemeiner Begriff wie PET-Rezyklat unterschiedliche Materialien im Angebot verdeckt.',
      takeaway: 'Unterscheiden Sie Materialherkunft und gemessene Eigenschaften. Stimmen Sie anschließend Muster und Transport für die konkrete Partie ab.',
      sections: [
        { title: 'Die vorhandene Partie eingrenzen', text: 'Verkäufer nennen Ausgangsmaterial, Farbe, Art der Trennung und bekannte Aufbereitung. Geben Sie an, ob ausschließlich Preforms gemahlen wurden und ob verschiedene Partien zusammengeführt sind. Korngröße, Feinanteil und weitere Bestandteile werden beschrieben, soweit bekannt. Eine saubere optische Erscheinung ersetzt keinen belegten Prüfwert. Ganze Preforms werden unabhängig vom Mahlgut angeboten und von GAS angekauft.' },
        { title: 'Muster und Unterlagen aufeinander beziehen', text: 'Kennzeichnen Sie Muster so, dass die Zuordnung zur angebotenen Partie erhalten bleibt. Vorhandene Datenblätter und Analysen helfen, müssen aber hinsichtlich Datum, Methode und Bezug zur Partie eingeordnet werden. Käufer aus Österreich nennen zusätzlich ihre Anwendung und erforderlichen Akzeptanzgrenzen. Bestätigen Sie vor einer Bestellung, welche Nachweise vorliegen und welche Prüfungen noch ausstehen.' },
        { title: 'Standort und Verfügbarkeit konkretisieren', text: 'Beim Verkauf übermitteln Sie Lagerort in Österreich, Nettomenge, Verpackung und mögliche Verladung. Bei Kaufbedarf nennen Sie Lieferadresse, Bedarf pro Abruf und Terminwunsch. Für den Vergleich von FCA- oder DAP-Offerten gehört der benannte Ort dazu. Aus einer Materialanfrage entstehen noch keine verbindliche Reservierung oder Transportzusage; die Bedingungen werden für die Partie festgelegt.' },
      ] },
    { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Ankauf', updatedAt: revised,
      title: 'Ganze PET-Preforms aus Österreich zum Ankauf anbieten',
      description: 'Ein Verkaufsangebot aus Österreich für ganze PET-Preforms vorbereiten: Sortierung, Verpackung, verfügbare Menge und Lagerort.',
      intro: 'Eine österreichische Abfüllung oder Preform-Produktion kann eine verfügbare Partie ganzer PET-Preforms bei GAS Minerali vorstellen. Für die erste Einschätzung zählen eine klare Zuordnung des Materials und die praktischen Angaben zur Bereitstellung. Beginnen Sie mit dem, was tatsächlich vorliegt, und markieren Sie geschätzte oder unbekannte Daten.',
      takeaway: 'Stellen Sie Material, Menge und Bereitstellung getrennt dar. Ankauf, Prüfung und Abholung werden für die angebotene Partie abgestimmt.',
      sections: [
        { title: 'Sorten und Zustand sichtbar machen', text: 'Unterscheiden Sie ganze Preforms von gemahlenem Material. Erfassen Sie bekannte Typen, Farben und Gewichte je Partie und zeigen Sie unterschiedliche Ausführungen auf getrennten Fotos. Beschreiben Sie Lagerzustand, Vermischungen und erkennbare weitere Bestandteile. GAS kauft ganze PET-Preforms an; für Käufer führt das Lieferangebot ausschließlich Flakes und Preform-Mahlgut.' },
        { title: 'Verpackung und Mengenangabe vorbereiten', text: 'Nennen Sie Nettogewicht oder ausdrücklich eine vorläufige Schätzung. Fügen Sie Aufnahmen der vollständigen Verpackung und des Materials bei. Vorhandene Datenblätter oder Produktionsangaben können die Beschreibung ergänzen. Trennen Sie eine sofort verfügbare Partie von erwarteten künftigen Mengen. Dadurch lässt sich ein einzelner Ankauf von einem Gespräch über wiederkehrenden Anfall unterscheiden.' },
        { title: 'Bereitstellung am österreichischen Lagerort klären', text: 'Übermitteln Sie Abholadresse, Postleitzahl, gewünschtes Zeitfenster und Verladungsmöglichkeiten. Erklären Sie, ob das Material bereits abholbereit verpackt ist. Nach der Prüfung werden Preis, Muster, Mengenbasis und Transport schriftlich abgestimmt. Das Absenden des Formulars ist eine Anfrage und bestätigt weder den Ankauf noch einen Abholtermin.' },
      ] },
  ],
};

export function regionalBlogCopy(locale: string, base: BlogCopy): BlogCopy {
  if (!Object.hasOwn(articles, locale)) return base;
  return {
    ...base,
    title: locale === 'de-de' ? 'PET-Praxis für Unternehmen in Deutschland.' : 'Materialwissen für den PET-Handel in Österreich.',
    description: locale === 'de-de'
      ? 'Einkaufsspezifikation, Chargenprüfung und Verkaufsangebote: PET-Leitfäden für deutsche Verarbeiter, Abfüller und Preform-Hersteller.'
      : 'Praktische Leitfäden für Anfragen aus Österreich: PET-Partien beschreiben, Qualitätsnachweise einordnen und den Ankauf vorbereiten.',
    updated: 'Aktualisiert',
    articles: articles[locale],
  };
}
