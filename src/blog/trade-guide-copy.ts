import type { Article } from './types';
import type { TradeGuideId } from './routes';

type GuideCopy = Pick<Article, 'title' | 'description' | 'intro' | 'sections' | 'takeaway'> & Partial<Pick<Article, 'material' | 'updatedAt' | 'relatedLinks'>>;
type GuideSet = Record<TradeGuideId, GuideCopy>;

const guides: Record<string, GuideSet> = {
  sl: {
    'recycled-pet-price': {
      title: 'Cena recikliranega PET na tono: kako primerjati ponudbe',
      updatedAt: '2026-12-17',
      description: 'Primerjajte ceno PET kosmičev in mletih predoblik po kakovosti serije, neto masi in skupnem strošku dostave.',
      intro: 'Dve ponudbi z enako ceno na tono lahko pomenita različen strošek za proizvodnjo. Primerjajte ju za enako kakovost materiala in isti dobavni kraj ter zabeležite, kaj mora dobavitelj še potrditi.',
      sections: [
        { title: 'Primerjajte enako kakovost', text: 'PET kosmiče in mlete predoblike obravnavajte ločeno. Pri ponudbah za isto uporabo preverite barvo, izvor, način obdelave in dogovorjene meje za vlago, nečistoče ali velikost delcev. Zabeležite, katere lastnosti potrjuje analiza konkretne serije.' },
        { title: 'Izračunajte strošek na neto tono', text: 'Ceni materiala prištejte prevoz, pakiranje in ravnanje z blagom, če jih plačate posebej. Vsoto delite z neto tonami materiala brez embalaže. Ponudbi FCA in DAP primerjajte šele, ko določite isti končni kraj in veste, kdo nosi posamezne stroške.' },
        { title: 'Pred naročilom preverite odprte postavke', text: 'Potrdite količino, rok veljavnosti ponudbe in dobavni termin. Če cena velja za eno serijo, posebej vprašajte za pogoje rednih dobav. Ob nedogovorjenem parametru zabeležite, kdo ga preveri in kdaj.' },
      ],
      takeaway: 'Za primerljivo ponudbo pošljite predvideno uporabo, neto količino, zahteve za kakovost in poštno številko kraja dostave.',
      relatedLinks: [
        { path: '/materials/pet-flakes', label: 'Reciklirani PET kosmiči za industrijsko predelavo' },
        { path: '/buy-pet', label: 'Povprašajte za nakup PET z dostavo' },
      ],
    },
    'pet-lot-sampling': {
      title: 'Vzorec PET kosmičev: od odvzema do prevzema serije',
      description: 'Kako povezati vzorec PET kosmičev s serijo ter vnaprej dogovoriti preskuse in merila ob prevzemu.',
      intro: 'Lep vzorec pomaga oceniti material, za naročilo pa mora biti jasno, katero serijo predstavlja in po katerih merilih jo boste prevzeli.',
      sections: [
        { title: 'Vzorcu določite oznako serije', text: 'Pred odvzemom se dogovorite, kdo vzorči, iz katerih delov serije in koliko materiala potrebuje laboratorij. Na vzorec zapišite oznako serije, datum in mesto odvzema. Pri več vrečah ali barvah uskladite način, ki upošteva razlike znotraj serije.' },
        { title: 'Uskladite meje in preskusne metode', text: 'Določite, kateri parametri so pomembni za vašo linijo, na primer vlaga, velikost delcev, nečistoče ali intrinzična viskoznost. K vsakemu pragu dopišite enoto in metodo. Tako se izognete primerjanju rezultatov, izmerjenih po različnih postopkih.' },
        { title: 'Zabeležite pravila prevzema', text: 'Na dostavi preverite ujemanje oznak z dogovorjeno serijo, stanje embalaže in dokumentacijo. Vnaprej določite rok za pregled, postopek ponovne meritve in kontakt za odstopanja. Dogovorite se, ali boste hranili kontrolni vzorec.' },
      ],
      takeaway: 'V naročilo vpišite oznako serije, merila sprejema in postopek ob odstopanju.',
    },
    'pet-shipment-checklist': {
      title: 'Priprava PET za odpremo: kontrolni seznam za naklad',
      description: 'Pripravite označene enote, neto in bruto maso, podatke o nakladu ter dogovorjene dokumente za odpremo PET.',
      intro: 'Preden naročite vozilo, uskladite podatke o tovoru z dejanskim stanjem na skladišču. Razlika med ocenjeno in pripravljeno količino pogosto spremeni načrt naklada.',
      sections: [
        { title: 'Popišite enote za naklad', text: 'Ločite kosmiče, mlete in cele predoblike. Navedite število enot, dimenzije, neto maso PET in bruto maso z embalažo. Pri big bagih ali paletah potrdite, ali so enote primerne za zlaganje in s čim jih lahko varno naložite.' },
        { title: 'Uskladite kraj in čas', text: 'S prevoznikom preverite naslov, razpoložljiv termin, dostop vozila in opremo za naklad ter razklad. Določite kontakt na obeh lokacijah in zapišite, kdo potrdi spremembo količine ali časovnega okna.' },
        { title: 'Povežite dokumente s tovorom', text: 'Oznake na enotah naj se ujemajo z dobavnico in dogovorjenimi podatki o seriji. Pred odhodom potrdite, katere dokumente mora prejeti kupec in katere potrebuje prevoznik. Zahteve za konkretno mednarodno pošiljko preverite pri odgovorni osebi pred nakladom.' },
      ],
      takeaway: 'Pred potrditvijo vozila pošljite seznam enot, bruto maso, podatke o nakladu in kontakt skladišča.',
    },
  },
  en: {
    'recycled-pet-price': {
      title: 'Recycled PET price per tonne: how to compare quotes',
      description: 'Compare PET flakes and preform regrind on lot quality, net weight and the total cost at your receiving site.',
      intro: 'Two offers can quote the same price per tonne and cost different amounts at your production site. Start by putting the material specifications, weight basis and delivery scope on the same footing.',
      sections: [
        { title: 'Compare equivalent material', text: 'Keep PET flakes and preform regrind separate. For quotes intended for the same process, compare origin, colour, preparation and the limits that matter to your line. Check which values come from the offered lot and which describe only a typical grade.' },
        { title: 'Work out cost per net tonne', text: 'Add freight, packaging and handling only where they are charged separately. Divide the resulting cost by net tonnes of material. To compare FCA and DAP offers, write down the named place for each and account for transport to the same receiving location.' },
        { title: 'Confirm what the quote covers', text: 'Check the quantity, quote validity, dispatch window and any open quality checks. If you need recurring deliveries, ask for the next available lot and frequency separately. One confirmed lot provides a cost basis for that purchase.' },
      ],
      takeaway: 'Send your end use, required quality, net tonnage and delivery postcode to get a comparable quote.',
    },
    'pet-lot-sampling': {
      title: 'PET flake samples: from collection to lot acceptance',
      description: 'Tie a PET flake sample to the offered lot and agree methods, limits and receiving checks before you order.',
      intro: 'A sample is useful when the buyer and supplier can identify the lot it represents and agree how the delivered material will be checked against it.',
      sections: [
        { title: 'Agree where the sample comes from', text: 'Specify who collects the sample, which parts of the lot are covered and how much is needed for testing. Label the sample with lot reference, date and sampling point. Discuss how to account for differences across bags or sublots.' },
        { title: 'Record methods and limits', text: 'Select the properties that affect your process, such as moisture, particle size, contaminants or intrinsic viscosity. Record each limit with its unit and test method. Ask which report applies to the actual offered lot before comparing results.' },
        { title: 'Plan checks at receipt', text: 'Match labels to the order and inspect packaging and paperwork. Agree who records a deviation, when it must be reported and how a repeat test will be handled. If keeping a reference sample, agree how it will be labelled and stored.' },
      ],
      takeaway: 'Put the lot reference, acceptance criteria and process for deviations in the order.',
    },
    'pet-shipment-checklist': {
      title: 'Preparing PET for collection: a loading checklist',
      description: 'Prepare PET lots for dispatch with package labels, net and gross weights, loading information and agreed paperwork.',
      intro: 'Before booking the vehicle, check that the quantity and packaging in the offer match what the warehouse can load. Capture the information the supplier, carrier and receiver each need.',
      sections: [
        { title: 'List the units to be loaded', text: 'Separate flakes, preform regrind and intact preforms. Provide unit count, dimensions, PET net weight and packed gross weight. Confirm whether big bags or pallets can be stacked and what handling equipment is suitable for the load.' },
        { title: 'Agree the loading and delivery window', text: 'Confirm the site address, access restrictions, opening hours and loading or unloading equipment. Give the carrier a contact for pickup and receipt. Agree who updates the booking if the warehouse reports a change in package count or timing.' },
        { title: 'Match paperwork to the load', text: 'Use lot references that match the delivery note and any inspection records. Confirm the documents each party requires in advance. For a cross-border movement, ask the responsible parties to verify shipment-specific documentation before dispatch.' },
      ],
      takeaway: 'Share the unit list, gross weight, loading arrangements and warehouse contact before the vehicle is booked.',
    },
  },
  it: {
    'recycled-pet-price': {
      title: 'Prezzo del PET riciclato al chilo e alla tonnellata: confrontare le offerte',
      updatedAt: '2026-12-17',
      description: 'Confrontate i preventivi di scaglie PET e macinato di preforme per qualità, peso netto e costo a destinazione.',
      intro: 'Il prezzo unitario è il punto di partenza. Per capire quanto costa davvero il materiale in stabilimento, confrontate preventivi riferiti alla stessa qualità e allo stesso punto di consegna.',
      sections: [
        { title: 'Partire dalla specifica del lotto', text: 'Tenete distinti scaglie e macinato di preforme. Per lo stesso impiego confrontate provenienza, colore, trattamento e limiti rilevanti per la linea. Chiedete se umidità, impurità e granulometria sono valori tipici o misure del lotto offerto.' },
        { title: 'Calcolare il costo sul peso netto', text: 'Portate le offerte alla stessa unità di misura. Sommate al prezzo le spese di trasporto, imballaggio e movimentazione fatturate a parte, poi dividete per il peso netto. Per confrontare FCA e DAP, verificate il luogo convenuto e considerate il costo fino alla stessa destinazione. Esempio ipotetico con due offerte da 20 tonnellate. Per lo stesso materiale e con la stessa specifica, 800 €/t FCA più 1.200 € di trasporto per 20 t nette equivalgono a 860 €/t fino a destinazione (0,86 €/kg). Un preventivo DAP di 835 €/t allo stesso indirizzo sarebbe inferiore di 25 €/t, a parità di imballo e degli altri costi. Per confrontare davvero le due offerte, verificate che entrambe le partite possano rispettare gli stessi criteri di accettazione. Le cifre sono ipotetiche.' },
        { title: 'Confermare disponibilità e scadenza', text: 'Chiedete fino a quando vale il preventivo, quale quantità netta è disponibile e quando può partire. Per forniture ricorrenti, precisate la quantità per consegna e la frequenza e chiedete conferma separata.' },
      ],
      takeaway: 'Indicate impiego, specifica, quantità netta e CAP dello stabilimento per ottenere un preventivo confrontabile.',
      relatedLinks: [
        { path: '/materials/pet-flakes', label: 'Scaglie di PET riciclato per l’industria' },
        { path: '/materials/preform-regrind', label: 'Macinato di preforme PET' },
        { path: '/buy-pet', label: 'Richiedete un’offerta con consegna' },
      ],
    },
    'pet-lot-sampling': {
      title: 'Campioni di scaglie PET: dal prelievo all’accettazione del lotto',
      description: 'Come identificare il lotto di scaglie PET, concordare le prove e pianificare i controlli in accettazione.',
      intro: 'Per un test utile occorre poter risalire al lotto rappresentato dal campione e concordare in anticipo come sarà valutata la fornitura effettiva.',
      sections: [
        { title: 'Concordare il prelievo', text: 'Definite chi preleva, da quali unità e in quale quantità. Indicate sul campione il codice del lotto, la data e il punto di prelievo. Per più sacchi o sottolotti, concordate come tener conto delle possibili differenze.' },
        { title: 'Specificare metodi, unità e limiti', text: 'Scegliete i parametri rilevanti per il processo, ad esempio umidità, granulometria, impurità o viscosità intrinseca. Per ogni limite indicate unità di misura e metodo. Chiedete a quale lotto si riferiscono i risultati allegati.' },
        { title: 'Definire i controlli alla consegna', text: 'Verificate i codici, lo stato degli imballi e la documentazione. Prima dell’ordine definite chi segnala le difformità, entro quando e con quale procedura si ripete una prova. Se conservate un controcampione, concordate come identificarlo.' },
      ],
      takeaway: 'Inserite nell’ordine codice del lotto, criteri di accettazione e gestione delle difformità.',
    },
    'pet-shipment-checklist': {
      title: 'Spedire PET: come preparare il lotto per il ritiro',
      description: 'Lista di controllo per il carico di PET: colli, peso netto e lordo, ritiro e documenti concordati.',
      intro: 'Prima di prenotare il mezzo, verificate con il magazzino che quantità, imballi e condizioni di carico coincidano con quanto comunicato al trasportatore.',
      sections: [
        { title: 'Preparare la distinta dei colli', text: 'Separate scaglie, macinato e preforme intere. Indicate numero di colli, dimensioni, peso netto del PET e peso lordo. Per big bag e pallet confermate la possibilità di sovrapposizione e i mezzi di movimentazione adatti.' },
        { title: 'Verificare accessi e orari', text: 'Date al trasportatore indirizzo, orari, recapito in magazzino e indicazioni sull’accesso. Concordate chi effettua carico e scarico. Se cambia il numero di colli o la disponibilità, aggiornate la prenotazione prima dell’arrivo del mezzo.' },
        { title: 'Abbinare documenti e lotto', text: 'Usate sui colli gli stessi codici riportati nei documenti di consegna e nelle analisi concordate. Prima della partenza chiarite quali documenti servono al vettore e al destinatario. Per spedizioni internazionali fate verificare i documenti del singolo trasporto ai responsabili.' },
      ],
      takeaway: 'Prima di fissare il ritiro, inviate distinta, peso lordo, istruzioni di carico e contatto del magazzino.',
    },
  },
  'de-at': {
    'recycled-pet-price': {
      title: 'Recycling-PET in Österreich: Preise je Tonne richtig vergleichen',
      updatedAt: '2026-12-17',
      material: 'pet-flakes',
      description: 'So vergleichen österreichische Verarbeiter Angebote für PET-Flakes und Preform-Mahlgut bis zur Warenannahme.',
      intro: 'Der Tonnenpreis für eine Partie PET sagt wenig über die Gesamtkosten an Ihrem Werkstor aus. Für einen Vergleich brauchen Sie dieselbe Materialbasis, die Nettomenge und den konkreten Lieferort in Österreich.',
      sections: [
        { title: 'Die gleiche Qualität anfragen', text: 'Beschreiben Sie Anwendung, Farbe und Aufbereitung. Lassen Sie sich die Grenzwerte nennen, die für Ihren Prozess zählen. Fragen Sie bei Angaben zu Feuchte oder Fremdstoffen, ob ein Prüfbericht zur angebotenen Partie vorliegt.' },
        { title: 'Angebote bis zum selben Ort rechnen', text: 'Bei FCA und DAP geben Sie den benannten Ort jeweils vollständig an. Rechnen Sie separat verrechnete Fracht, Verpackung und allfällige Umschlagkosten hinzu. Teilen Sie den Gesamtbetrag durch die Nettotonnen PET und prüfen Sie, wer die Entladung am österreichischen Werk organisiert.', points: ['Rechenbeispiel mit fiktiven Preisen: 20 t zu 520 €/t plus 1.200 € Fracht und 200 € Verpackung ergeben 11.800 € oder 590 €/t geliefert.', 'Ein vergleichbares DAP-Angebot zu 585 €/t ohne weitere Kosten liegt im Beispiel 5 €/t niedriger. Prüfen Sie vor der Entscheidung, ob Materialqualität, Entladung und Lieferfenster übereinstimmen.'] },
        { title: 'Verlade- und Lieferfenster abgleichen', text: 'Fragen Sie, wann welche Menge bereitsteht und bis wann das Preisangebot gilt. Ein enger Annahmetermin oder Sondervorgaben für Big Bags gehören in die Anfrage. Wenn Sie laufenden Bedarf haben, nennen Sie Abrufmenge und Rhythmus getrennt.' },
      ],
      takeaway: 'Für eine Offerte an Ihren österreichischen Standort nennen Sie Postleitzahl, Anwendung, Nettobedarfsmenge und Lieferfenster.',
    },
    'pet-lot-sampling': {
      title: 'PET-Flakes bemustern: Prüfliste für die Warenübernahme in Österreich',
      description: 'Muster, Prüfberichte und Warenübernahme für eine konkrete PET-Flakes-Partie vor dem Einkauf abstimmen.',
      intro: 'Ein Muster hilft Ihrem Betrieb bei der Freigabe, wenn es der späteren Lieferung zugeordnet werden kann. Vereinbaren Sie vorab, welche Prüfungen für die Übernahme gelten.',
      sections: [
        { title: 'Die Partie mit dem Muster kennzeichnen', text: 'Notieren Sie Partienummer, Entnahmedatum und Herkunft des Musters. Klären Sie bei mehreren Big Bags, wie Unterschiede innerhalb der Gesamtpartie erfasst werden. Das Labor sollte vorab sagen, welche Menge und Verpackung es benötigt.' },
        { title: 'Prüfbericht auf die Anwendung beziehen', text: 'Wählen Sie Prozessgrenzen wie Feuchte, Fremdstoffanteil, Korngröße oder IV anhand der beabsichtigten Verarbeitung. Halten Sie Prüfverfahren und Einheiten fest. Prüfen Sie, ob der Bericht dieselbe Partie nennt wie das Angebot.' },
        { title: 'Die Warenübernahme vorbereiten', text: 'Legen Sie fest, wer am österreichischen Lieferort Etiketten, Gebinde und Unterlagen prüft. Vereinbaren Sie den Ansprechpartner, die Meldefrist und die Vorgehensweise bei abweichenden Werten. Bei Bedarf halten beide Seiten fest, wie ein Rückstellmuster aufbewahrt wird.' },
      ],
      takeaway: 'Verknüpfen Sie Muster, Angebotsposition und Übernahmeprotokoll über dieselbe Partienummer.',
    },
    'pet-shipment-checklist': {
      title: 'PET zur Abholung in Österreich bereitstellen',
      description: 'Checkliste für österreichische Lager mit Gebinden, Gewicht, Verladung und Unterlagen für PET-Partien.',
      intro: 'Wenn ein österreichischer Betrieb PET zur Abholung anbietet, braucht die Disposition verlässliche Angaben zur Bereitstellung. Das gilt besonders, wenn Ware auf mehrere Lagerplätze oder Gebinde verteilt ist.',
      sections: [
        { title: 'Verpackung und Gewicht bestätigen', text: 'Führen Sie Flakes, Mahlgut und ganze Preforms getrennt auf. Erfassen Sie Zahl, Abmessungen sowie Netto- und Bruttogewicht der Ladeeinheiten. Stimmen Sie mit dem Lager ab, ob und wie Big Bags oder Paletten gestapelt und verladen werden können.' },
        { title: 'Zufahrt und Zeitfenster melden', text: 'Geben Sie Abholadresse, Postleitzahl, zuständige Person und verfügbare Ladezeiten an. Weisen Sie auf Besonderheiten bei Zufahrt oder Verladegerät hin. Bestätigen Sie am Vortag, welche Gebinde tatsächlich abholbereit sind.' },
        { title: 'Partien und Belege abgleichen', text: 'Kennzeichnen Sie jede Ladeeinheit und prüfen Sie die Übereinstimmung mit Lieferschein und vereinbarten Prüfunterlagen. Klären Sie beim Versand über die Grenze vorab mit den Verantwortlichen, welche Nachweise für genau diese Sendung benötigt werden.' },
      ],
      takeaway: 'Senden Sie der Disposition Packliste, Bruttogewicht, Ladezeiten und eine erreichbare Kontaktperson im Lager.',
    },
  },
  'de-de': {
    'recycled-pet-price': {
      title: 'Preise für PET-Rezyklat: Angebote je Nettotonne vergleichen',
      description: 'Einkaufskalkulation für PET-Flakes und Preform-Mahlgut mit Spezifikation, Fracht und tatsächlicher Abrufmenge.',
      intro: 'Beim Einkauf für eine deutsche Produktionslinie lohnt eine Vergleichstabelle pro Angebot. Wie groß der Preisunterschied wirklich ist, zeigt sich erst mit derselben Qualitätsanforderung und denselben Lieferbedingungen.',
      sections: [
        { title: 'Qualität mit derselben Messbasis vergleichen', text: 'Erfassen Sie Materialform, Aufbereitung und Farbe je Angebot. Legen Sie die für Ihre Verarbeitung maßgeblichen Prüfwerte und Verfahren daneben. Ein allgemeines Datenblatt und eine Analyse der tatsächlichen Charge können verschiedene Fragen beantworten.' },
        { title: 'Eine Gesamtsumme am Lieferort bilden', text: 'Führen Sie Material, Fracht, Verpackung und separat berechnete Handhabung als eigene Positionen. Teilen Sie die Summe durch das Nettogewicht der bestätigten Lieferung. Bei unterschiedlichen FCA- oder DAP-Orten ergänzen Sie die noch erforderliche Strecke bis zur Warenannahme.' },
        { title: 'Beschaffung für Folgeabrufe planen', text: 'Halten Sie Angebotsgültigkeit und Liefertermin fest. Wenn die Produktion regelmäßig Material benötigt, fragen Sie nach Mengen je Abruf und möglichen neuen Chargen. Vereinbaren Sie für Folgepartien, welche Prüfungen erneut erforderlich sind.' },
      ],
      takeaway: 'Vergleichen Sie pro Nettotonne am selben Lieferort und führen Sie offene Spezifikationspunkte getrennt auf.',
    },
    'pet-lot-sampling': {
      title: 'PET-Flakes prüfen: Muster und Wareneingang aufeinander abstimmen',
      description: 'Ein Ablauf für die Chargenfreigabe von PET-Flakes, von der Probenahme bis zur dokumentierten Eingangskontrolle.',
      intro: 'Der Einkauf, das Labor und der Wareneingang brauchen eine gemeinsame Referenz. Legen Sie vor Bestellung fest, was an der angebotenen Charge geprüft und was bei Anlieferung kontrolliert wird.',
      sections: [
        { title: 'Probenahme mit dem Lieferanten besprechen', text: 'Klären Sie, wie die Probe aus der Charge entnommen wird und welche Teilmengen berücksichtigt werden. Vermerken Sie Chargenkennung, Datum und Entnahmestelle. Vereinbaren Sie, wie Änderungen zwischen Probenahme und Lieferung dokumentiert werden.' },
        { title: 'Freigabekriterien schriftlich festhalten', text: 'Nennen Sie die für Ihre Anlage entscheidenden Eigenschaften. Legen Sie zu Grenzwerten wie Feuchte, Feinanteil oder IV jeweils Maßeinheit und Messverfahren fest. So kann Ihr Labor die vorgelegten Chargendaten mit den eigenen Ergebnissen abgleichen.' },
        { title: 'Reklamationsweg vorab festlegen', text: 'Kontrollieren Sie bei Eingang Kennzeichnung, Gebinde und Begleitpapiere. Vereinbaren Sie eine Ansprechperson, Frist und ein Verfahren für Nachprüfungen. Bewahren Sie bei Bedarf ein klar gekennzeichnetes Rückstellmuster nach der vereinbarten Methode auf.' },
      ],
      takeaway: 'Verwenden Sie für Probe, Prüfbericht und Wareneingang dieselbe Chargenkennung.',
    },
    'pet-shipment-checklist': {
      title: 'PET für den Versand vorbereiten: Packliste und Verladecheck',
      description: 'Ladeeinheiten, Gewichte, Rampenzeit und Begleitpapiere für eine PET-Abholung oder Anlieferung abstimmen.',
      intro: 'Ob ein einzelner Posten abgeholt wird oder eine Anlieferung ans Werk ansteht, die Disposition braucht die bestätigten Ladeeinheiten. Stimmen Sie Packliste und Verladung mit dem zuständigen Lager ab.',
      sections: [
        { title: 'Gebinde und Material getrennt erfassen', text: 'Listen Sie für jede Materialform Gebindeanzahl, Maße, Nettogewicht und Bruttogewicht auf. Geben Sie die verfügbare Menge und geplante Teillieferungen getrennt an. Klären Sie Tragfähigkeit, Stapelbarkeit und geeignetes Verladegerät mit dem Lager.' },
        { title: 'Rampenzeit und Zuständigkeit festlegen', text: 'Nennen Sie der Spedition Ladestelle, Anmeldezeiten, Zufahrt und Ansprechpartner. Vereinbaren Sie, wer Be- und Entladung übernimmt und wie Änderungen an der gebuchten Menge oder am Zeitfenster gemeldet werden.' },
        { title: 'Ladeeinheiten und Unterlagen abgleichen', text: 'Vergleichen Sie die Etiketten mit Lieferschein sowie den Prüfunterlagen zur Charge. Teilen Sie Dokumente wie vereinbart mit Spedition und Warenannahme. Lassen Sie bei internationalen Lieferungen die für den konkreten Transport benötigten Unterlagen vor Abfahrt prüfen.' },
      ],
      takeaway: 'Bestätigen Sie vor der Fahrzeugbuchung Stückzahl, Bruttogewicht, Verladegerät und Zeitfenster.',
    },
  },
  hu: {
    'recycled-pet-price': {
      title: 'Az újrahasznosított PET tonnánkénti ára: ajánlatok összehasonlítása',
      updatedAt: '2026-12-17',
      description: 'Így hasonlítsa össze a PET-pehely és az előforma-darálék árát minőség, nettó tömeg és szállítás szerint.',
      intro: 'A tonnánkénti ár önmagában kevés a beszerzési döntéshez. A telephelyi összköltséghez azonos minőségre, nettó mennyiségre és szállítási pontra számolja át az ajánlatokat.',
      sections: [
        { title: 'Azonos minőséget hasonlítson össze', text: 'A PET-pelyhet és az előforma-darálékot kezelje külön. Rögzítse a származást, a színt, a feldolgozás módját és a gyártáshoz szükséges határértékeket. Kérdezze meg, mely adatok származnak az ajánlott tétel vizsgálatából.' },
        { title: 'Számoljon nettó tonnával', text: 'Adja hozzá a külön felszámított fuvart, csomagolást és rakodást. Az összeget ossza el a csomagolás nélküli nettó tonnával. FCA és DAP esetén ellenőrizze a megnevezett helyet és számoljon ugyanaddig az átvételi pontig.' },
        { title: 'Ellenőrizze az ajánlat érvényességét', text: 'Egyeztesse a rendelhető mennyiséget, az ajánlat érvényességét és a szállítási időszakot. Rendszeres igénynél adja meg a lehívásonkénti mennyiséget és ütemezést, hogy a következő tételekre is külön ajánlatot kaphasson.' },
      ],
      takeaway: 'A beszerzési kérésben adja meg a felhasználást, a minőségi feltételeket, a nettó mennyiséget és a célállomás irányítószámát.',
      relatedLinks: [
        { path: '/materials/pet-flakes', label: 'Újrahasznosított PET-pehely' },
        { path: '/materials/preform-regrind', label: 'PET-előforma-darálék' },
        { path: '/buy-pet', label: 'Szállítást is tartalmazó ajánlat kérése' },
      ],
    },
    'pet-lot-sampling': {
      title: 'PET-pehely mintavétele és a tétel átvétele',
      description: 'Kapcsolja a PET-pehely mintáját a tételhez, és egyeztesse előre a vizsgálatokat és az átvétel feltételeit.',
      intro: 'A minta csak akkor ad használható alapot a döntéshez, ha egyértelműen azonosítható, melyik tételből vették, és hogyan ellenőrzik majd a beszállított anyagot.',
      sections: [
        { title: 'Rögzítse a mintavétel adatait', text: 'Egyeztesse, ki és mely csomagolási egységekből vesz mintát, illetve mekkora mennyiség kell a vizsgálathoz. Jelölje a tételazonosítót, a dátumot és a mintavétel helyét. Több zsáknál térjen ki a tételen belüli eltérésekre.' },
        { title: 'Határérték és mérési módszer', text: 'Válassza ki a feldolgozáshoz meghatározó paramétereket, például a nedvességtartalmat, a szemcseméretet, az idegenanyag-tartalmat vagy az IV-értéket. A határérték mellé írja oda a mértékegységet és a vizsgálati módszert.' },
        { title: 'Tervezze meg az áruátvételt', text: 'Ellenőrizze a címkéket, a csomagolást és a kísérő dokumentumokat. Állapodjon meg a bejelentési határidőről, a kapcsolattartóról és az ismételt mérés módjáról. Szükség esetén rögzítse az ellenminta tárolását.' },
      ],
      takeaway: 'A rendelésben szerepeljen a tételazonosító, az elfogadási feltételek és az eltérések kezelése.',
    },
    'pet-shipment-checklist': {
      title: 'PET előkészítése elszállításra: rakodási ellenőrzőlista',
      description: 'Darabszám, nettó és bruttó tömeg, rakodás és dokumentumok PET-tételek fuvarozása előtt.',
      intro: 'A jármű megrendelése előtt egyeztesse a raktárral, hány egység áll ténylegesen készen, mennyi a tömegük és milyen eszközzel rakodhatók.',
      sections: [
        { title: 'Sorolja fel a rakodási egységeket', text: 'Külön adja meg a pelyhet, darálékot és egész előformákat. Rögzítse az egységek számát, méretét, nettó PET-tömegét és teljes bruttó tömegét. Ellenőrizze a big bag zsákok vagy raklapok rakásolhatóságát.' },
        { title: 'Egyeztesse a rakodás feltételeit', text: 'Adja meg a tényleges rakodási címet, a bejáratot, a rendelkezésre álló idősávot és a raktári kapcsolattartót. Tisztázza, ki biztosít rakodóeszközt és ki jelzi a fuvarozónak, ha módosul a mennyiség vagy az időpont.' },
        { title: 'Ellenőrizze a tételhez tartozó iratokat', text: 'Egyeztesse a címkéket a szállítólevéllel és a megállapodás szerinti vizsgálati iratokkal. Indulás előtt adja át a fuvarozónak és a vevőnek a rájuk vonatkozó dokumentumokat. Nemzetközi fuvarnál ellenőriztesse az adott küldemény iratigényét.' },
      ],
      takeaway: 'Foglalás előtt küldje el a csomaglistát, a bruttó tömeget, a rakodás feltételeit és a raktári kapcsolattartó adatait.',
    },
  },
  hr: {
    'recycled-pet-price': {
      title: 'Cijena recikliranog PET-a po toni: usporedba ponuda',
      updatedAt: '2026-12-17',
      description: 'Usporedite PET pahuljice i mljevene predforme prema kvaliteti serije, neto masi i ukupnoj cijeni dostave.',
      intro: 'Ista cijena po toni može dati drugačiji iznos na mjestu isporuke. Za pouzdan odabir usporedite jednaku kvalitetu materijala i ukupni trošak do istog skladišta.',
      sections: [
        { title: 'Usporedite materijal za istu namjenu', text: 'Odvojeno uspoređujte PET pahuljice i mljevene predforme. Provjerite boju, podrijetlo, obradu i svojstva važna za vašu proizvodnju. Razjasnite koji se rezultati odnose na ponuđenu seriju, a koji opisuju uobičajenu kvalitetu.' },
        { title: 'Izračunajte iznos po neto toni', text: 'U cijenu uključite posebno naplaćen prijevoz, ambalažu i rukovanje. Zbroj podijelite s neto tonama materijala. Ako uspoređujete FCA i DAP, provjerite ugovoreno mjesto i uračunajte preostali prijevoz do iste lokacije.' },
        { title: 'Dogovorite količinu i rokove', text: 'Provjerite koliko je materijala raspoloživo, do kada ponuda vrijedi i kada je moguća otprema. Za redovitu nabavu navedite količinu po isporuci i učestalost te tražite potvrdu za sljedeće serije.' },
      ],
      takeaway: 'U upitu navedite primjenu, zahtjeve kvalitete, neto tone i poštanski broj mjesta isporuke.',
      relatedLinks: [
        { path: '/materials/pet-flakes', label: 'Reciklirane PET pahuljice za industrijsku preradu' },
        { path: '/buy-pet', label: 'Zatražite ponudu za kupnju PET-a s isporukom' },
      ],
    },
    'pet-lot-sampling': {
      title: 'Uzorkovanje PET pahuljica i kontrola pri zaprimanju',
      description: 'Povežite uzorak PET pahuljica s konkretnom serijom i uskladite način ispitivanja te uvjete prihvata.',
      intro: 'Uzorak je pouzdana podloga za odluku kad znate iz koje je serije i po kojim će se kriterijima pregledati isporučeni materijal.',
      sections: [
        { title: 'Označite podrijetlo uzorka', text: 'Dogovorite tko uzima uzorak, s kojih mjesta i koliko materijala treba laboratoriju. Pripišite oznaku serije, datum i mjesto uzimanja. Ako se materijal nalazi u više vreća, dogovorite kako će uzorak obuhvatiti razlike među njima.' },
        { title: 'Usuglasite metode i granične vrijednosti', text: 'Odaberite svojstva važna za proizvodnju, poput vlage, veličine čestica, primjesa ili intrinzične viskoznosti. Svakoj granici dodajte jedinicu i metodu ispitivanja. Provjerite pripada li dostavljeni nalaz istoj seriji koja je ponuđena.' },
        { title: 'Pripremite korake pri zaprimanju', text: 'Pregledajte oznake, ambalažu i dokumentaciju. Unaprijed dogovorite rok za prijavu odstupanja, odgovornu osobu i postupak ponovnog ispitivanja. Ako čuvate kontrolni uzorak, dogovorite označavanje i način pohrane.' },
      ],
      takeaway: 'U narudžbu unesite oznaku serije, kriterije prihvata i postupak za odstupanja.',
    },
    'pet-shipment-checklist': {
      title: 'Priprema PET-a za otpremu: popis za utovar',
      description: 'Što dogovoriti prije preuzimanja PET-a: broj jedinica, neto i bruto masu, utovar i prateće dokumente.',
      intro: 'Prije rezervacije vozila provjerite stvarno stanje u skladištu. Broj jedinica, ukupna masa i način rukovanja utječu na pripremu utovara.',
      sections: [
        { title: 'Popišite spremnu robu', text: 'Odvojite pahuljice, mljevene i cijele predforme. Za svaku skupinu navedite broj i dimenzije jedinica, neto masu PET-a te bruto masu s ambalažom. Za palete i velike vreće provjerite mogu li se slagati i čime se mogu utovariti.' },
        { title: 'Dogovorite pristup i termin', text: 'Prijevozniku pošaljite adresu, vrijeme utovara i kontakt skladišta. Provjerite pristup vozila i opremu za utovar i istovar. Unaprijed dogovorite tko javlja ako se promijene količina ili termin.' },
        { title: 'Uskladite oznake i dokumente', text: 'Oznake na jedinicama povežite s otpremnicom i dogovorenim nalazima. Provjerite koje dokumente treba predati prijevozniku, a koje kupcu. Kod prekograničnog prijevoza neka odgovorne osobe prije utovara provjere dokumente za konkretnu pošiljku.' },
      ],
      takeaway: 'Prije rezervacije vozila pošaljite popis pakiranja, bruto masu, termin utovara i kontakt skladišta.',
    },
  },
  sr: {
    'recycled-pet-price': {
      title: 'Cena recikliranog PET-a po toni: kako uporediti ponude',
      description: 'Uporedite ponude za PET pahuljice i mlevene predforme po kvalitetu, neto masi i ukupnom trošku isporuke.',
      intro: 'Pri poređenju ponuda za preradu PET-a uporedite ukupne troškove do svog pogona. Dve iste cene po toni mogu da uključe različite uslove isporuke i različite osobine materijala.',
      sections: [
        { title: 'Uskladite opis materijala', text: 'Pahuljice i mlevene predforme posmatrajte kao odvojene materijale. Za istu primenu uporedite poreklo, boju, obradu i dogovorene granice kvaliteta. Pitajte da li su rezultati iz analize ponuđene serije ili iz opšte specifikacije.' },
        { title: 'Svedite trošak na neto tonu', text: 'Dodajte posebno obračunat prevoz, ambalažu i manipulaciju. Ukupni iznos podelite neto masom PET-a u tonama. Kod FCA i DAP ponuda proverite navedeno mesto i računajte do istog mesta prijema.' },
        { title: 'Proverite rok i raspoloživu količinu', text: 'Potvrdite koliko tona je spremno za otpremu, kada je utovar moguć i do kada cena važi. Ako vam treba stalno snabdevanje, navedite količinu po isporuci i učestalost, pa tražite posebnu potvrdu za naredne serije.' },
      ],
      takeaway: 'Za uporedivu ponudu pošaljite namenu, zahtevani kvalitet, neto količinu i poštanski broj mesta isporuke.',
    },
    'pet-lot-sampling': {
      title: 'Uzorak PET pahuljica: kako dogovoriti kontrolu serije',
      description: 'Povežite uzorak s konkretnom serijom PET pahuljica i utvrdite metode ispitivanja i uslove prijema.',
      intro: 'Da bi provera uzorka bila korisna, kupac mora da može da ga poveže sa serijom koju će zaista primiti, a dobavljač da zna koji su kriterijumi za prijem.',
      sections: [
        { title: 'Dogovorite uzimanje uzorka', text: 'Odredite ko uzima uzorak, koliko je materijala potrebno i iz kojih delova serije se uzima. Zabeležite oznaku serije, datum i mesto uzorkovanja. Ako ima više džakova ili podserija, dogovorite kako ćete obuhvatiti razlike.' },
        { title: 'Zapišite metode i granice', text: 'Izdvojite parametre bitne za preradu, kao što su vlažnost, veličina čestica, primese ili intrinzična viskoznost. Uz svaku granicu navedite jedinicu i metodu ispitivanja. Proverite da li se izveštaj odnosi na identičnu seriju.' },
        { title: 'Dogovorite postupak na prijemu', text: 'Uporedite oznake, ambalažu i dokumentaciju sa narudžbenicom. Odredite ko prijavljuje odstupanje, u kom roku i kako se organizuje ponovno testiranje. Ako se čuva kontrolni uzorak, unapred usaglasite oznaku i uslove čuvanja.' },
      ],
      takeaway: 'U porudžbinu unesite oznaku serije, merila prijema i postupak kada rezultat odstupa.',
    },
    'pet-shipment-checklist': {
      title: 'Priprema PET-a za otpremu: kontrolni spisak za utovar',
      description: 'Pripremite broj pakovanja, neto i bruto masu, podatke za utovar i dokumentaciju za otpremu PET-a.',
      intro: 'Pre nego što zakažete vozilo, proverite sa magacinom koja roba je stvarno spremna. Time dobijate pouzdane podatke o gabaritu i masi tereta.',
      sections: [
        { title: 'Popišite jedinice za utovar', text: 'Pahuljice, mlevene i cele predforme prikažite odvojeno. Navedite broj jedinica, dimenzije, neto masu materijala i bruto masu. Proverite da li džambo vreće ili palete mogu da se slažu i kojom opremom se utovaruju.' },
        { title: 'Potvrdite mesto i termin', text: 'Prevozniku dostavite adresu utovara, vreme, podatke za pristup vozila i kontakt magacina. Uskladite opremu za utovar i istovar. Dogovorite ko javlja promenu broja pakovanja ili vremena utovara.' },
        { title: 'Povežite dokumentaciju sa robom', text: 'Oznake tereta uporedite sa otpremnicom i dogovorenim izveštajima. Proverite šta se dostavlja kupcu, a šta vozaču. Kod međunarodne isporuke neka odgovorne strane pre polaska provere koja su dokumenta potrebna za konkretnu pošiljku.' },
      ],
      takeaway: 'Pre zakazivanja vozila prosledite spisak pakovanja, bruto masu, uslove utovara i kontakt magacina.',
    },
  },
  cs: {
    'recycled-pet-price': {
      title: 'Cena recyklovaného PET za tunu: jak porovnat nabídky',
      description: 'Srovnejte nabídky PET vloček a drti z předlisků podle kvality šarže, čisté hmotnosti a ceny s dopravou.',
      intro: 'Stejná cena za tunu nemusí znamenat stejný náklad na materiál v závodě. Pro férové srovnání použijte shodnou specifikaci a stejné místo dodání.',
      sections: [
        { title: 'Srovnávejte stejnou kvalitu', text: 'PET vločky a drť z předlisků posuzujte zvlášť. Pro zamýšlené použití ověřte barvu, původ, způsob úpravy a důležité mezní hodnoty. Rozlište výsledky zkoušky nabízené šarže od typických údajů v technickém listu.' },
        { title: 'Přepočítejte cenu na čistou tunu', text: 'Započtěte zvlášť účtovanou přepravu, obal a manipulaci. Celkovou částku vydělte čistou hmotností materiálu v tunách. U nabídek FCA a DAP ověřte sjednané místo a dopočtěte dopravu do stejného skladu.' },
        { title: 'Ověřte termín a platnost', text: 'Potvrďte dostupnou hmotnost, platnost nabídky a termín expedice. Při opakovaných dodávkách uveďte množství na jednotlivý odběr a četnost. Dostupnost další šarže si nechte potvrdit samostatně.' },
      ],
      takeaway: 'Do poptávky napište účel použití, požadovanou kvalitu, počet čistých tun a PSČ místa dodání.',
    },
    'pet-lot-sampling': {
      title: 'Vzorkování PET vloček a přejímka šarže',
      description: 'Přiřaďte vzorek PET vloček ke konkrétní šarži a dopředu dohodněte metody zkoušek i podmínky převzetí.',
      intro: 'Výsledek zkoušky má pro nákup cenu, pokud je vzorek dohledatelný ke konkrétní šarži a obě strany vědí, jak dodávku posoudí při převzetí.',
      sections: [
        { title: 'Dohodněte způsob odběru', text: 'Určete, kdo vzorek odebere, z jakých částí šarže a v jakém množství. Uveďte označení šarže, datum a místo odběru. U více vaků nebo dílčích šarží si předem ujasněte, jak zachytíte rozdíly v materiálu.' },
        { title: 'Stanovte zkoušky a mezní hodnoty', text: 'Vyberte parametry důležité pro provoz, například vlhkost, velikost částic, nečistoty nebo vnitřní viskozitu. Zapište mezní hodnoty s jednotkou a metodou měření. Ověřte, že protokol skutečně patří k nabízenému materiálu.' },
        { title: 'Připravte podmínky přejímky', text: 'Při příjmu zkontrolujte štítky, obaly a doklady. Předem určete osobu odpovědnou za hlášení odchylek, lhůtu a způsob případného přezkoušení. Pokud si ponecháte kontrolní vzorek, dohodněte označení a uložení.' },
      ],
      takeaway: 'Číslo šarže, kritéria pro přijetí a postup při odchylce uveďte v objednávce.',
    },
    'pet-shipment-checklist': {
      title: 'Jak připravit PET na expedici: kontrolní seznam pro nakládku',
      description: 'Co uvést pro nakládku PET: počet jednotek, čistou a hrubou hmotnost, čas a sjednané doklady.',
      intro: 'Před objednáním vozidla porovnejte údaje z nabídky se stavem ve skladu. Správný počet balení a potvrzená hmotnost pomohou dopravci připravit nakládku.',
      sections: [
        { title: 'Sepište nakládané jednotky', text: 'Vločky, drť a celé předlisky uveďte samostatně. Zapište počet a rozměry jednotek, čistou hmotnost PET a hrubou hmotnost. U palet nebo velkoobjemových vaků ověřte stohovatelnost a způsob manipulace.' },
        { title: 'Potvrďte adresu a čas', text: 'Přepravci sdělte adresu, přístup pro vozidlo, časové okno a kontakt na sklad. Domluvte, kdo zajistí vybavení pro nakládku a vykládku. Změnu počtu balení nebo termínu oznamte před příjezdem vozidla.' },
        { title: 'Zkontrolujte soulad dokladů', text: 'Porovnejte štítky na jednotkách s dodacím listem a sjednanými údaji o šarži. Ujasněte si, které doklady potřebuje dopravce a které odběratel. U mezinárodní přepravy ověřte s odpovědnými stranami doklady pro konkrétní zásilku.' },
      ],
      takeaway: 'Před potvrzením přepravy pošlete soupis balení, hrubou hmotnost, pokyny k nakládce a kontakt na sklad.',
    },
  },
  sk: {
    'recycled-pet-price': {
      title: 'Cena recyklovaného PET za tonu: porovnanie ponúk',
      description: 'Porovnajte ponuky PET vločiek a drviny z predliskov podľa kvality, čistej hmotnosti a nákladov na dodanie.',
      intro: 'Dve rovnaké ceny za tonu môžu po započítaní dopravy a balenia vyjsť rozdielne. Porovnajte rovnakú kvalitu a všetky náklady po rovnaké miesto dodania.',
      sections: [
        { title: 'Porovnajte rovnaký materiál', text: 'PET vločky a drvinu z predliskov posudzujte zvlášť. Pri rovnakej aplikácii porovnajte farbu, pôvod, spôsob úpravy a hodnoty dôležité pre spracovanie. Overte, či sú doložené meraním konkrétnej dávky.' },
        { title: 'Prepočítajte ponuku na čistú tonu', text: 'Pripočítajte samostatne účtovanú dopravu, balenie a manipuláciu. Sumu vydeľte čistou hmotnosťou materiálu v tonách. Pri podmienkach FCA alebo DAP si potvrďte dohodnuté miesto a započítajte náklady až po rovnaké miesto prevzatia.' },
        { title: 'Overte platnosť a dostupnosť', text: 'Nechajte si potvrdiť množstvo pripravené na odber, termín expedície a platnosť ceny. Pri pravidelnom odbere uveďte množstvo na jednu dodávku a frekvenciu. Dostupnosť ďalších dávok potvrďte samostatne.' },
      ],
      takeaway: 'V dopyte uveďte zamýšľané použitie, kvalitatívne požiadavky, čisté tony a PSČ miesta dodania.',
    },
    'pet-lot-sampling': {
      title: 'Vzorkovanie PET vločiek a kontrola pri prevzatí dávky',
      description: 'Prepojte vzorku PET vločiek s konkrétnou dávkou a vopred dohodnite skúšky a akceptačné kritériá.',
      intro: 'Vzorka slúži ako podklad pre objednávku vtedy, keď viete doložiť, z ktorej dávky pochádza a podľa čoho bude dodávka skontrolovaná.',
      sections: [
        { title: 'Určte spôsob odberu vzorky', text: 'Dohodnite, kto vzorku odoberie, z ktorých častí dávky a aké množstvo je potrebné na skúšky. K vzorke pripojte označenie dávky, dátum a miesto odberu. Pri viacerých vreciach zohľadnite možné rozdiely.' },
        { title: 'Zaznamenajte metódy a limity', text: 'Vyberte parametre rozhodujúce pre výrobu, napríklad vlhkosť, veľkosť častíc, prímesi alebo vnútornú viskozitu. Pri každej hranici uveďte jednotku a skúšobnú metódu. Výsledky si overte voči protokolu k ponúkanej dávke.' },
        { title: 'Ujasnite si príjem materiálu', text: 'Pri dodaní skontrolujte označenie, stav balenia a doklady. Vopred dohodnite termín hlásenia odchýlok, zodpovednú osobu a postup opakovaného merania. Ak si necháte kontrolnú vzorku, dohodnite jej označenie a uloženie.' },
      ],
      takeaway: 'Označenie dávky, podmienky prijatia a postup pri nezhode zapíšte priamo do objednávky.',
    },
    'pet-shipment-checklist': {
      title: 'Príprava PET na expedíciu: kontrolný zoznam k nakládke',
      description: 'Pripravte pre odber PET prehľad balení, čistú a hrubú hmotnosť, podmienky nakládky a dohodnuté doklady.',
      intro: 'Pred objednaním vozidla si so skladom potvrďte množstvo a stav materiálu. Dopravca tak dostane údaje o náklade, ktorý je skutočne pripravený.',
      sections: [
        { title: 'Zostavte prehľad jednotiek', text: 'Rozlíšte vločky, drvinu a celé predlisky. Uveďte počet a rozmery jednotiek, čistú hmotnosť PET a hrubú hmotnosť s obalom. Pri paletách a veľkoobjemových vreciach skontrolujte, či sú stohovateľné a akou technikou sa nakladajú.' },
        { title: 'Zlaďte miesto a čas nakládky', text: 'Dopravcovi oznámte miesto, prístup pre vozidlo, čas nakládky a kontakt na sklad. Potvrďte spôsob nakládky a vykládky. Dohodnite, kto oznámi zmenu množstva alebo termínu ešte pred príjazdom vozidla.' },
        { title: 'Spojte doklady so zásielkou', text: 'Porovnajte štítky na obaloch s dodacím listom a dohodnutými dokladmi k dávke. Vopred zistite, čo treba odovzdať dopravcovi a čo odberateľovi. Pri medzinárodnej preprave overte s príslušnými stranami doklady ku konkrétnej zásielke.' },
      ],
      takeaway: 'Pred potvrdením nakládky pošlite zoznam balení, hrubú hmotnosť, pokyny pre vodiča a kontakt na sklad.',
    },
  },
};

// The generic German copy is a complete fallback for development and language-only callers.
guides.de = guides['de-de'];

export function getTradeGuideCopy(locale: string): GuideSet {
  const language = locale.split('-')[0];
  if (Object.hasOwn(guides, locale)) return guides[locale];
  return Object.hasOwn(guides, language) ? guides[language] : guides.en;
}
