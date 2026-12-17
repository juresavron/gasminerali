import type { BlogCopy } from './types';
import { regionalBlogCopy } from './regional-copy';
import { getTradeGuideCopy } from './trade-guide-copy';
import { TRADE_GUIDE_IDS, TRADE_GUIDE_PUBLICATION_DATE } from './routes';

const copy: Record<string, BlogCopy> = {
  sl: {
    nav: 'Blog', eyebrow: 'Znanje o materialih', title: 'Vodnik po PET kosmičih, mlevcu in predoblikah',
    description: 'Praktični vodniki za nabavo, prodajo in pripravo specifikacij PET kosmičev, mletih predoblik in predoblik.',
    all: 'Vsi članki', read: 'Preberi članek', back: 'Nazaj na blog', contents: 'V tem članku', related: 'Povezani članki',
    takeaway: 'Za lažji dogovor', minute: 'min branja', published: 'Objavljeno', updated: 'Posodobljeno', sources: 'Strokovni viri',
    sourceNote: 'EPBP: smernice za načrtovanje PET embalaže za recikliranje.',
    ctaTitle: 'Pogovorimo se o vašem materialu.', ctaText: 'Pošljite razpoložljivo količino, izvor in specifikacijo. Nadaljnje pogoje uskladimo za posamezno serijo.', materialLink: 'Več o materialu',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET kosmiči', title: 'Kako preveriti kakovost recikliranih PET kosmičev',
        updatedAt: '2026-12-17', inquiryRole: 'buy',
        description: 'Kako pri nakupu recikliranih PET kosmičev preveriti izvor, meritve, vzorec in dokumentacijo ter opraviti prevzem posamezne serije.',
        intro: 'Opis »PET kosmiči« pove obliko materiala, ne pa celotne kakovosti posamezne serije. Za uporaben pogovor o nakupu ali prodaji potrebujete podatke, s katerimi lahko obe strani preverita, ali material ustreza predvideni uporabi.',
        takeaway: 'Pošljite podatke za konkretno serijo. Kar ni izmerjeno ali potrjeno, označite kot neznano.',
        relatedLinks: [
          { path: '/materials/pet-flakes', label: 'Reciklirani PET kosmiči in povpraševanje po seriji' },
          { path: '/buy-pet', label: 'Podatki za nakup PET materiala' },
        ],
        sections: [
          { title: 'Začnite z izvorom in barvo', text: 'Navedite, iz česa kosmiči izvirajo, ter ločite brezbarvni, svetlo moder, obarvan in mešan material. Barva in drugi sestavni deli embalaže vplivajo na recikliranje; fotografija sama ne potrjuje sestave. Če se izvor ali barvna sestava med serijami spreminjata, to napišite že v povpraševanju.' },
          { title: 'Opišite obdelavo in priložite meritve', text: 'Navedite, ali je material pran, kako je bil obdelan in kateri izvidi so na voljo. Če imate podatke o vlagi, velikosti kosmičev, finih delcih ali nečistočah, dodajte enote, metodo in datum meritve. Rezultatov ene serije ne predstavljajte kot zagotovilo za vse prihodnje dobave. Sprejemljive meje uskladite s kupcem glede na njegovo uporabo.' },
          { title: 'Preverite serijo ob dostavi', text: 'Pred odpremo se dogovorite, iz katere serije bo odvzet vzorec, katere meritve potrebujete in kako boste preverili dobavo. Pri uporabi, ki zahteva posebna dokazila, jih zahtevajte za konkretno serijo. Naslednji primer prikazuje, kaj preveriti, ko vozilo prispe v skladišče.',
            points: ['Pred razkladom primerjajte oznako na vreči z dobavnico in izvidom analize. Če so oznake različne, prosite dobavitelja, da potrdi povezavo z vzorcem.', 'Preverite število enot, stanje embalaže in neto maso. Odstopanje zabeležite in fotografirajte pred uporabo materiala.', 'Če je dogovorjeno vzorčenje ob prevzemu, označite kontrolni vzorec s serijo in datumom ter ga primerjajte z dogovorjeno specifikacijo.'] },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Mlete predoblike', title: 'Mlete predoblike ali PET kosmiči: zakaj je izvor pomemben',
        description: 'Kako v ponudbi jasno ločiti mlete predoblike, PET kosmiče in cele predoblike ter opisati posamezno serijo.',
        intro: 'Podobna velikost delcev še ne pomeni enakega materiala. Pri poslovnem dogovoru je koristno ločiti izvor, obliko in dejansko stanje serije, namesto da vse združimo pod splošno oznako »reciklirani PET«.',
        takeaway: 'Najprej povejte, iz česa je material nastal. Nato opišite obdelavo, barvo in razpoložljiva dokazila.',
        sections: [
          { title: 'Ločite obliko in izvor', text: 'Pri mletih predoblikah navedite, da gre za zmlete PET predoblike, ter opišite njihov izvor. Pri kosmičih navedite vhodni tok, na primer plastenke, če je to potrjeno. Cele predoblike ponudite ločeno od mletega materiala. Tako lahko druga stran razume, kaj ponujate, še preden prejme vzorec ali dodatno specifikacijo.' },
          { title: 'Ne predpostavljajte enake kakovosti', text: 'Oznaka »proizvodni ostanek« sama ne potrjuje čistosti, enotne barve ali določene specifikacije. Opišite, kako so bili materiali ločeni, ali so serije pomešane in ali so prisotni drugi deli. Če podatka ne poznate, to jasno povejte. Dodajte tehnični list, kadar je na voljo, in ločite podatke iz dokumentacije od meritev konkretne serije.' },
          { title: 'Uskladite zahteve pred primerjavo cen', text: 'Primerjajte ponudbe za enako opisan material, embalažo, količino in kraj prevzema. Kupcu sporočite velikost delcev in razpoložljivost vzorca. GAS odkupuje cele PET predoblike; ponudbe za dobavo kupcem se nanašajo na PET kosmiče in mlete predoblike. Razpoložljivost, kakovost in komercialne pogoje je treba potrditi za posamezen posel.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Nakup in prodaja', title: 'Prodaja PET predoblik: kaj pripraviti za odkup',
        description: 'Želite prodati cele PET predoblike? Pripravite podatke o seriji, količini, barvi, pakiranju in lokaciji za pogovor o odkupu.',
        intro: 'Dobro pripravljeno povpraševanje skrajša dopisovanje in omogoča smiselno primerjavo možnosti. Ni treba poznati vsakega tehničnega podatka, pomembno pa je jasno ločiti potrjena dejstva od ocen in odprtih vprašanj.',
        takeaway: 'Začnite z materialom, količino in lokacijo. Nato dodajte dokumente, fotografije in odprta vprašanja.',
        sections: [
          { title: 'Povejte, kaj prodajate ali iščete', text: 'Izberite ustrezno smer: material prodajate GAS-u ali želite kupiti material od GAS-a. Ločeno navedite PET kosmiče, mlete predoblike ali cele predoblike. Pri celih predoblikah gre za odkup s strani GAS-a. Dodajte barvo, izvor in podatke o seriji, ki jih dejansko imate.' },
          { title: 'Pripravite osnovne podatke', text: 'Za prvo obravnavo so koristni naslednji podatki. Če je količina ocenjena, to označite in pozneje potrdite neto težo.', points: ['Količina v tonah ter enkratna ali redna dobava.', 'Kraj in država prevzema oziroma dostave.', 'Čas razpoložljivosti in želeni termin.', 'Pakiranje, fotografije in tehnični list ali analiza.', 'Kontakt podjetja in morebitne posebne zahteve.'] },
          { title: 'Pred odpremo potrdite podrobnosti', text: 'Pred zaključkom dogovora pisno uskladite specifikacijo, preverjanje vzorca, ceno, prevoz, plačilne pogoje in obravnavo morebitnega odstopanja kakovosti. Pri celih predoblikah dodajte fotografije celotne serije in embalaže ter podatke o teži ali tipu, če so znani. Spletno povpraševanje odpre pogovor; samo po sebi ne potrjuje odkupa, zaloge ali končne ponudbe.' },
        ] },
    ],
  },
  en: {
    nav: 'Blog', eyebrow: 'Material knowledge', title: 'Understand PET. Make clearer decisions.',
    description: 'Practical guides to sourcing, selling and specifying PET flakes, preform regrind and preforms.',
    all: 'All articles', read: 'Read article', back: 'Back to the blog', contents: 'In this article', related: 'Related articles',
    takeaway: 'Before you agree', minute: 'min read', published: 'Published', sources: 'Technical sources', sourceNote: 'EPBP: design guidelines for PET packaging recyclability.',
    ctaTitle: 'Let’s discuss your material.', ctaText: 'Share the available quantity, origin and specification. We agree further requirements for each individual lot.', materialLink: 'Explore the material',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET flakes', title: 'PET flakes: what to check before agreeing a purchase', description: 'Origin, colour, washing, contamination and packaging: the information you need to compare PET flake offers.',
        intro: '“PET flakes” describes a material’s form, rather than the full quality of a particular lot. A useful buying or selling conversation starts with information both parties can use to assess the material against its intended application.', takeaway: 'Provide information for the specific lot. Mark anything unmeasured or unconfirmed as unknown.',
        sections: [
          { title: 'Start with origin and colour', text: 'State what the flakes come from and distinguish clear, light blue, coloured and mixed material. Colour and other packaging components affect recycling; a photograph alone cannot confirm composition. If origin or colour mix varies between lots, mention that in your first enquiry.' },
          { title: 'Describe processing and attach measurements', text: 'State whether the material is washed, how it has been processed and which test results are available. For moisture, flake size, fines or contamination measurements, include units, test method and date. Do not present a result from one lot as a guarantee for every future delivery. Agree acceptable limits with the buyer for their intended application.' },
          { title: 'Connect the sample to the delivery', text: 'Record the lot identifier, net quantity, location and packaging. Include close-up photographs and views of closed bags or big bags. Agree a representative sample, collection arrangements and quality checks before dispatch. Appearance alone does not establish food-contact suitability; obtain appropriate evidence for the intended use.' },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Preform regrind', title: 'Preform regrind and PET flakes: why origin matters', description: 'How to distinguish preform regrind, PET flakes and intact preforms in an offer and describe an individual lot.',
        intro: 'Similar particle sizes do not establish that two materials are equivalent. For a commercial agreement, distinguish origin, physical form and the actual condition of the lot instead of grouping everything under “recycled PET”.', takeaway: 'Explain what the material came from, then describe processing, colour and the evidence available.',
        sections: [
          { title: 'Separate form from origin', text: 'For preform regrind, state that the input consists of ground PET preforms and describe its origin. For flakes, identify the input stream, such as bottles, when confirmed. List intact preforms separately from ground material. This helps the other party understand the offer before receiving a sample or a detailed specification.' },
          { title: 'Do not assume equivalent quality', text: '“Production scrap” alone does not establish purity, a consistent colour or a particular specification. Explain how materials were separated, whether lots have been mixed and whether other components are present. Be clear when information is unknown. Attach a technical sheet if available and distinguish documented product information from tests on the actual lot.' },
          { title: 'Align requirements before comparing prices', text: 'Compare offers with the same material description, packaging, quantity and collection point. Tell the buyer the particle size and whether a sample is available. GAS purchases intact PET preforms; material offered to buyers comprises PET flakes and preform regrind. Availability, quality and commercial terms require confirmation for each transaction.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Buying and selling', title: 'Selling PET preforms: what to prepare for a buyer', description: 'Looking to sell intact PET preforms? Prepare lot details, quantity, colour, packaging and location for a purchasing enquiry.',
        intro: 'A well-prepared enquiry reduces back-and-forth and helps both parties compare realistic options. You do not need every technical detail at the outset, but you should distinguish confirmed facts from estimates and open questions.', takeaway: 'Start with material, quantity and location. Then add documents, photographs and outstanding questions.',
        sections: [
          { title: 'Explain what you are selling or seeking', text: 'Choose the right direction: selling material to GAS or buying material from GAS. Identify PET flakes, preform regrind or intact preforms separately. Intact preforms are purchased by GAS. Add the colour, origin and lot information you actually have.' },
          { title: 'Prepare the essentials', text: 'The following details help with an initial assessment. Label estimated quantities clearly and confirm the net weight later.', points: ['Quantity in tonnes, with one-off or recurring supply.', 'Collection or delivery town and country.', 'Availability and preferred timing.', 'Packaging, photographs and technical sheet or analysis.', 'Company contact and any special requirements.'] },
          { title: 'Confirm details before dispatch', text: 'Agree the specification, sample checks, price, transport, payment terms and handling of quality deviations in writing before completing a transaction. For intact preforms, include views of the full lot and packaging, plus weight or type information when known. A website enquiry starts a conversation; it does not itself confirm a purchase, stock availability or a final offer.' },
        ] },
    ],
  },
  it: {
    nav: 'Blog', eyebrow: 'Conoscere i materiali', title: 'Guide a scaglie, macinato e preforme in PET', description: 'Guide pratiche per acquistare, vendere e definire le specifiche di scaglie PET, macinato di preforme e preforme.',
    all: 'Tutti gli articoli', read: 'Leggi l’articolo', back: 'Torna al blog', contents: 'In questo articolo', related: 'Articoli correlati', takeaway: 'Prima dell’accordo', minute: 'min di lettura', published: 'Pubblicato', sources: 'Fonti tecniche', sourceNote: 'EPBP: linee guida per la riciclabilità degli imballaggi PET.',
    ctaTitle: 'Parliamo del vostro materiale.', ctaText: 'Indicate quantità disponibile, origine e specifiche. Concordiamo i requisiti per ogni singolo lotto.', materialLink: 'Scopri il materiale',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'Scaglie PET', title: 'Scaglie PET: cosa verificare prima di un acquisto', description: 'Origine, colore, lavaggio, impurità e imballaggio: i dati utili per confrontare le offerte di scaglie PET.', intro: 'La dicitura «scaglie PET» descrive la forma del materiale, senza definire completamente la qualità di un lotto. Per valutare un acquisto o una vendita servono informazioni che entrambe le parti possano confrontare con l’impiego previsto.', takeaway: 'Fornite dati riferiti al lotto specifico. Segnalate ciò che non è stato misurato o confermato.',
        sections: [
          { title: 'Partire da origine e colore', text: 'Indicate da cosa provengono le scaglie e distinguete materiale trasparente, azzurro chiaro, colorato e misto. Colore e altri componenti dell’imballaggio incidono sul riciclo; una fotografia non conferma la composizione. Se origine o miscela di colori variano fra lotti, precisatelo già nella richiesta.' },
          { title: 'Descrivere il trattamento e allegare le misure', text: 'Indicate se il materiale è lavato, come è stato trattato e quali analisi sono disponibili. Per umidità, dimensione delle scaglie, fini o impurità, specificate unità, metodo e data. Il risultato di un lotto non garantisce tutte le forniture successive. Concordate i limiti accettabili con l’acquirente in funzione dell’applicazione.' },
          { title: 'Collegare il campione alla consegna', text: 'Riportate identificativo del lotto, quantità netta, ubicazione e imballaggio. Aggiungete foto ravvicinate e dei sacchi o big bag chiusi. Prima della spedizione concordate campionamento rappresentativo, ritiro e controlli di qualità. L’aspetto non dimostra l’idoneità al contatto alimentare: occorrono evidenze adeguate all’uso previsto.' },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Macinato di preforme', title: 'Macinato di preforme e scaglie PET: perché conta l’origine', description: 'Come distinguere macinato di preforme, scaglie PET e preforme intere in un’offerta e descrivere il lotto.', intro: 'Particelle di dimensioni simili non rendono equivalenti due materiali. In un accordo commerciale è utile distinguere origine, forma e condizioni del lotto, evitando di riunire tutto sotto l’etichetta generica «PET riciclato».', takeaway: 'Descrivete prima l’origine del materiale, poi trattamento, colore e documenti disponibili.',
        sections: [
          { title: 'Distinguere forma e provenienza', text: 'Per il macinato precisate che il materiale deriva da preforme PET macinate e descrivetene l’origine. Per le scaglie identificate il flusso in ingresso, ad esempio bottiglie, se confermato. Presentate le preforme intere separatamente dal macinato. L’altra parte potrà così comprendere l’offerta prima di ricevere campioni e specifiche dettagliate.' },
          { title: 'Non presumere una qualità equivalente', text: 'La dicitura «scarto di produzione» non certifica da sola purezza, uniformità cromatica o specifiche. Spiegate come sono stati separati i materiali, se i lotti sono miscelati e se vi sono altri componenti. Dichiarate i dati sconosciuti. Allegate la scheda tecnica, se disponibile, distinguendola dalle analisi del lotto effettivo.' },
          { title: 'Allineare i requisiti prima dei prezzi', text: 'Confrontate offerte con la stessa descrizione, quantità, confezionamento e luogo di ritiro. Comunicate granulometria e disponibilità di un campione. GAS acquista preforme PET intere; ai clienti propone scaglie PET e macinato di preforme. Disponibilità, qualità e condizioni commerciali vanno confermate per ogni operazione.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Vendita di preforme', inquiryRole: 'sell', updatedAt: '2026-12-17', title: 'Come vendere preforme PET intere', description: 'Checklist per proporre un lotto di preforme PET a Gas Minerali: origine, peso netto, foto, imballaggio e CAP di ritiro.', intro: 'Gas Minerali valuta lotti di preforme PET intere proposti da produttori e imbottigliatori. Per ricevere una valutazione, descrivete il materiale disponibile e il punto di carico in Italia.', takeaway: 'Inviate quantità netta, tipo e numero di colli, foto, CAP e data di disponibilità. Aggiungete il peso della singola preforma quando è noto.',
        relatedLinks: [
          { path: '/materials/pet-preforms', label: 'Acquisto di preforme PET intere' },
          { path: '/sell-pet', label: 'Proponete il vostro lotto per il ritiro' },
        ],
        sections: [
          { title: 'Identificare il materiale', text: 'Indicate stabilimento di provenienza, colore, stato e codice del lotto, se disponibile. Per tipi o colori differenti, riportate quantità e imballaggio per ciascun lotto. Le foto devono mostrare sia il materiale sia l’etichetta e lo stato dei colli.' },
          { title: 'Preparare una proposta per il ritiro', text: 'Separate la quantità già pronta dalle possibili forniture future. Segnalate se il peso netto è stimato. Per organizzare il ritiro, indicate come sono disposti e movimentati i colli.', points: ['Quantità netta in tonnellate, tipo e numero di colli.', 'CAP, luogo di ritiro, data di disponibilità e orari di carico.', 'Foto del lotto e degli imballi, con peso o tipo di preforma se noti.', 'Frequenza e quantità per ritiro se il materiale è disponibile con regolarità.', 'Recapito del referente aziendale e del magazzino.'] },
          { title: 'Concordare il campione e la verifica', text: 'Prima del ritiro, concordate se occorre un campione, chi lo preleva e come viene identificato. Confermate per iscritto il peso, le modalità di carico, il prezzo e come gestire eventuali differenze tra il materiale descritto e quello consegnato.' },
        ] },
    ],
  },
  de: {
    nav: 'Blog', eyebrow: 'Materialwissen', title: 'PET verstehen. Klarer entscheiden.', description: 'Praxiswissen zu Beschaffung, Verkauf und Spezifikation von PET-Flakes, Preform-Mahlgut und Preforms.',
    all: 'Alle Artikel', read: 'Artikel lesen', back: 'Zurück zum Blog', contents: 'In diesem Artikel', related: 'Weitere Artikel', takeaway: 'Vor der Vereinbarung', minute: 'Min. Lesezeit', published: 'Veröffentlicht', sources: 'Fachquellen', sourceNote: 'EPBP: Gestaltungsrichtlinien für recyclinggerechte PET-Verpackungen.',
    ctaTitle: 'Sprechen wir über Ihr Material.', ctaText: 'Nennen Sie verfügbare Menge, Herkunft und Spezifikation. Weitere Anforderungen stimmen wir je Charge ab.', materialLink: 'Mehr zum Material',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET-Flakes', title: 'PET-Flakes: Was Sie vor einer Vereinbarung prüfen sollten', description: 'Herkunft, Farbe, Wäsche, Verunreinigungen und Verpackung: wichtige Angaben zum Vergleich von PET-Flakes-Angeboten.', intro: 'Die Bezeichnung „PET-Flakes“ beschreibt die Materialform, jedoch nicht die vollständige Qualität einer Charge. Für ein sinnvolles Ankaufs- oder Verkaufsgespräch braucht es Angaben, anhand derer beide Seiten das Material für den vorgesehenen Einsatz beurteilen können.', takeaway: 'Machen Sie chargenbezogene Angaben. Kennzeichnen Sie ungemessene oder unbestätigte Werte als unbekannt.',
        sections: [
          { title: 'Mit Herkunft und Farbe beginnen', text: 'Beschreiben Sie das Ausgangsmaterial und unterscheiden Sie klare, hellblaue, farbige und gemischte Ware. Farbe und weitere Verpackungsbestandteile beeinflussen das Recycling; ein Foto belegt keine Zusammensetzung. Schwanken Herkunft oder Farbmischung zwischen Chargen, gehört dieser Hinweis bereits in die erste Anfrage.' },
          { title: 'Aufbereitung und Messwerte beschreiben', text: 'Geben Sie an, ob das Material gewaschen wurde, welche Aufbereitung erfolgte und welche Analysen vorliegen. Ergänzen Sie bei Feuchte, Flakegröße, Feinanteil oder Verunreinigungen die Einheit, Prüfmethode und das Datum. Ein einzelnes Chargenergebnis ist keine Garantie für Folgelieferungen. Akzeptanzgrenzen müssen Käufer und Verkäufer für die jeweilige Anwendung abstimmen.' },
          { title: 'Muster und Lieferung zuordnen', text: 'Erfassen Sie Chargenkennzeichnung, Nettomenge, Standort und Verpackung. Fügen Sie Nahaufnahmen sowie Bilder geschlossener Säcke oder Big Bags bei. Vereinbaren Sie vor Versand repräsentative Bemusterung, Abholung und Qualitätskontrollen. Das Aussehen allein belegt keine Eignung für Lebensmittelkontakt; dafür sind geeignete Nachweise für den vorgesehenen Einsatz erforderlich.' },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Preform-Mahlgut', title: 'Preform-Mahlgut und PET-Flakes: Warum die Herkunft zählt', description: 'Preform-Mahlgut, PET-Flakes und ganze Preforms im Angebot unterscheiden und die konkrete Charge beschreiben.', intro: 'Eine ähnliche Korngröße bedeutet nicht, dass zwei Materialien gleichwertig sind. Trennen Sie bei einer Handelsvereinbarung Herkunft, Materialform und tatsächlichen Chargenzustand, statt alles unter „recyceltes PET“ zusammenzufassen.', takeaway: 'Beschreiben Sie zuerst das Ausgangsmaterial, danach Aufbereitung, Farbe und verfügbare Nachweise.',
        sections: [
          { title: 'Form und Herkunft unterscheiden', text: 'Bei Preform-Mahlgut geben Sie an, dass gemahlene PET-Preforms das Ausgangsmaterial sind, und erläutern deren Herkunft. Bei Flakes nennen Sie den bestätigten Eingangsstrom, beispielsweise Flaschen. Ganze Preforms werden separat vom Mahlgut angeboten. So versteht die Gegenseite das Angebot bereits vor Bemusterung und detaillierter Spezifikation.' },
          { title: 'Qualität nicht voraussetzen', text: '„Produktionsrest“ allein belegt weder Reinheit noch einheitliche Farbe oder eine bestimmte Spezifikation. Beschreiben Sie die Materialtrennung, mögliche Chargenmischungen und weitere Bestandteile. Benennen Sie unbekannte Angaben offen. Legen Sie vorhandene technische Datenblätter bei und unterscheiden Sie allgemeine Produktdaten von Messungen an der konkreten Charge.' },
          { title: 'Anforderungen vor Preisen abstimmen', text: 'Vergleichen Sie Angebote mit gleicher Materialbeschreibung, Verpackung, Menge und Abholstelle. Teilen Sie Korngröße und Musterverfügbarkeit mit. GAS kauft ganze PET-Preforms an; das Lieferangebot an Käufer umfasst PET-Flakes und Preform-Mahlgut. Verfügbarkeit, Qualität und Konditionen sind für jedes Geschäft gesondert zu bestätigen.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Ankauf und Verkauf', title: 'PET-Preforms verkaufen: Angaben für den Ankauf', description: 'Sie möchten ganze PET-Preforms verkaufen? Stellen Sie Chargendaten, Menge, Farbe, Verpackung und Standort für eine Anfrage zum Ankauf zusammen.', intro: 'Eine gut vorbereitete Anfrage reduziert Rückfragen und ermöglicht den Vergleich konkreter Optionen. Nicht jeder technische Wert muss sofort vorliegen. Entscheidend ist, bestätigte Fakten, Schätzungen und offene Fragen zu unterscheiden.', takeaway: 'Beginnen Sie mit Material, Menge und Standort. Ergänzen Sie Dokumente, Fotos und offene Fragen.',
        sections: [
          { title: 'Verkaufsangebot oder Kaufbedarf benennen', text: 'Geben Sie an, ob Sie Material an GAS verkaufen oder von GAS kaufen möchten. Unterscheiden Sie PET-Flakes, Preform-Mahlgut und ganze Preforms. Ganze Preforms werden von GAS angekauft. Ergänzen Sie Farbe, Herkunft und tatsächlich verfügbare Chargendaten.' },
          { title: 'Die Eckdaten zusammenstellen', text: 'Folgende Angaben helfen bei der ersten Beurteilung. Kennzeichnen Sie geschätzte Mengen und bestätigen Sie das Nettogewicht später.', points: ['Menge in Tonnen und einmalige oder regelmäßige Lieferung.', 'Ort und Land der Abholung oder Lieferung.', 'Verfügbarkeit und gewünschter Termin.', 'Verpackung, Fotos und Datenblatt oder Analyse.', 'Firmenkontakt und besondere Anforderungen.'] },
          { title: 'Details vor dem Versand bestätigen', text: 'Stimmen Sie Spezifikation, Musterprüfung, Preis, Transport, Zahlungsbedingungen und den Umgang mit Qualitätsabweichungen schriftlich ab. Bei ganzen Preforms helfen Fotos der vollständigen Charge und Verpackung sowie bekannte Gewichts- oder Typangaben. Eine Onlineanfrage eröffnet das Gespräch; sie bestätigt keinen Ankauf, keinen Lagerbestand und kein verbindliches Angebot.' },
        ] },
    ],
  },
  hr: {
    nav: 'Blog', eyebrow: 'Poznavanje materijala', title: 'Vodiči za PET pahuljice, mljevene i cijele predforme', description: 'Praktični vodiči za nabavu, prodaju i specifikaciju PET pahuljica, mljevenih predformi i predformi.',
    all: 'Svi članci', read: 'Pročitajte članak', back: 'Povratak na blog', contents: 'U ovom članku', related: 'Povezani članci', takeaway: 'Prije dogovora', minute: 'min čitanja', published: 'Objavljeno', updated: 'Ažurirano', sources: 'Stručni izvori', sourceNote: 'EPBP: smjernice za oblikovanje PET ambalaže za recikliranje.',
    ctaTitle: 'Razgovarajmo o vašem materijalu.', ctaText: 'Pošaljite raspoloživu količinu, podrijetlo i specifikaciju. Ostale uvjete usklađujemo za svaku seriju.', materialLink: 'Više o materijalu',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET pahuljice', title: 'Kako provjeriti reciklirane PET pahuljice prije narudžbe', updatedAt: '2026-12-17', inquiryRole: 'buy', description: 'Vodič za kupnju PET pahuljica u Hrvatskoj s provjerama podrijetla, analize serije, pakiranja i dokumentacije na isporuci.', intro: 'Naziv „PET pahuljice” opisuje oblik materijala, ali ne i cjelokupnu kvalitetu pojedine serije. Za koristan razgovor o kupnji ili prodaji trebaju podaci kojima obje strane mogu procijeniti odgovara li materijal planiranoj primjeni.', takeaway: 'Dostavite podatke za konkretnu seriju. Neizmjerene ili nepotvrđene podatke označite kao nepoznate.',
        relatedLinks: [
          { path: '/materials/pet-flakes', label: 'Reciklirane PET pahuljice i upit za konkretnu seriju' },
          { path: '/buy-pet', label: 'Podaci za kupnju PET materijala' },
        ],
        sections: [
          { title: 'Krenite od podrijetla i boje', text: 'Navedite od čega pahuljice potječu i razlikujte prozirni, svijetloplavi, obojeni i miješani materijal. Boja i drugi dijelovi ambalaže utječu na recikliranje; fotografija ne potvrđuje sastav. Ako se podrijetlo ili mješavina boja razlikuju među serijama, napomenite to već u prvom upitu.' },
          { title: 'Opišite obradu i priložite mjerenja', text: 'Navedite je li materijal pran, kako je obrađen i koje su analize dostupne. Za vlagu, veličinu pahuljica, sitne čestice ili nečistoće dodajte jedinice, metodu i datum mjerenja. Rezultat jedne serije nije jamstvo za buduće isporuke. Prihvatljive granice uskladite s kupcem za predviđenu primjenu.' },
          { title: 'Provjerite seriju pri zaprimanju', text: 'Prije narudžbe dogovorite kako se uzima uzorak i koji dokument potvrđuje svojstva dogovorena za tu seriju. Pri preuzimanju provjerite pakiranje i vezu između isporuke i odobrenog uzorka. Ako je za primjenu potrebna posebna dokumentacija, zatražite je za konkretnu seriju.',
            points: ['Usporedite oznaku šarže na pakiranju s oznakom na otpremnici i analizi. Ako se oznake razlikuju, zatražite potvrdu prije prerade.', 'Prebrojite pakiranja i provjerite neto masu prema isporučenim dokumentima. Oštećene ili otvorene vreće izdvojite i zabilježite prije istovara.', 'Kad je dogovoreno kontrolno uzorkovanje, označite uzorak šaržom i datumom te dokumentirajte odstupanja od prihvaćene specifikacije.'] },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Mljevene predforme', title: 'Mljevene predforme i PET pahuljice: zašto je podrijetlo važno', description: 'Kako u ponudi razlikovati mljevene predforme, PET pahuljice i cijele predforme te opisati pojedinu seriju.', intro: 'Slična veličina čestica ne znači jednak materijal. Za poslovni dogovor korisno je razlikovati podrijetlo, oblik i stvarno stanje serije umjesto da sve obuhvatimo općim nazivom „reciklirani PET”.', takeaway: 'Najprije opišite od čega je materijal nastao, zatim obradu, boju i dostupne dokumente.',
        sections: [
          { title: 'Razlikujte oblik i podrijetlo', text: 'Za mljevene predforme navedite da su ulazni materijal PET predforme i opišite njihovo podrijetlo. Za pahuljice navedite potvrđeni ulazni tok, primjerice boce. Cijele predforme ponudite odvojeno od mljevenog materijala. Tako druga strana razumije ponudu prije dostave uzorka i detaljne specifikacije.' },
          { title: 'Ne pretpostavljajte jednaku kvalitetu', text: 'Naziv „proizvodni ostatak” sam ne potvrđuje čistoću, jednoliku boju ili specifikaciju. Opišite odvajanje materijala, eventualno miješanje serija i prisutnost drugih dijelova. Jasno navedite nepoznate podatke. Priložite tehnički list ako postoji i razlikujte opće podatke od mjerenja konkretne serije.' },
          { title: 'Uskladite zahtjeve prije usporedbe cijena', text: 'Uspoređujte ponude s istim opisom materijala, pakiranjem, količinom i mjestom preuzimanja. Navedite veličinu čestica i raspoloživost uzorka. GAS otkupljuje cijele PET predforme; kupcima nudi PET pahuljice i mljevene predforme. Raspoloživost, kvaliteta i komercijalni uvjeti potvrđuju se za svaki posao.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Otkup PET predformi', title: 'Kako ponuditi cijele PET predforme za otkup u Hrvatskoj', updatedAt: '2026-12-17', inquiryRole: 'sell', description: 'Pripremite podatke o šarži, težini komada, pakiranju i utovaru prije nego što ponudite cijele PET predforme za otkup u Hrvatskoj.', intro: 'Za otkup cijelih PET predformi Gas Minerali treba podatke o materijalu i mjestu preuzimanja. Navedite podrijetlo i stanje predformi. Ako su količina ili težina komada procijenjene, označite ih kao procjenu kako bi se podaci mogli provjeriti prije ponude.', takeaway: 'Navedite oblik materijala, neto količinu, broj pakiranja i poštanski broj mjesta preuzimanja. Dodajte fotografije i specifikaciju ako je imate.',
        relatedLinks: [
          { path: '/materials/pet-preforms', label: 'Otkup cijelih PET predformi' },
          { path: '/sell-pet', label: 'Pošaljite ponudu materijala za otkup' },
        ],
        sections: [
          { title: 'Opišite cijele predforme koje nudite', text: 'Navedite dolaze li predforme iz proizvodnje, punionice ili drugog izvora. Dodajte boju, stanje, oznaku serije te masu komada i izvedbu grla ako su poznate. Ako nudite više vrsta predformi, označite ih odvojeno kako bi se svaka količina mogla procijeniti.' },
          { title: 'Pripremite podatke za preuzimanje', text: 'Prije dogovora o utovaru uskladite mjesto, pakiranje i količinu. Procijenjene količine označite i naknadno potvrdite neto masu materijala.', points: ['Neto količina u tonama te podatak o jednokratnoj ili redovitoj ponudi.', 'Adresa i poštanski broj mjesta preuzimanja u Hrvatskoj.', 'Broj i dimenzije pakiranja te mogućnosti utovara.', 'Fotografije predformi i pakiranja, tehnički list ako je dostupan.', 'Termin preuzimanja i kontakt osobe na mjestu utovara.'] },
          { title: 'Dogovorite uvjete otkupa', text: 'Prije pripreme otpreme potvrdite koja je serija predmet ponude, treba li uzorak te tko organizira utovar i prijevoz. Ako se nakon vaganja promijeni količina ili se razlikuju uvjeti utovara, pošaljite nove podatke kako bi se ponuda mogla uskladiti.' },
        ] },
    ],
  },
  sr: {
    nav: 'Blog', eyebrow: 'Poznavanje materijala', title: 'Vodiči za PET pahuljice, mlevene i cele predforme', description: 'Vodiči za nabavku PET pahuljica i mlevenih predformi, uzorkovanje serije i prodaju celih PET predformi.',
    all: 'Svi članci', read: 'Pročitajte članak', back: 'Nazad na blog', contents: 'U ovom članku', related: 'Povezani članci', takeaway: 'Pre dogovora', minute: 'min čitanja', published: 'Objavljeno', updated: 'Ažurirano', sources: 'Stručni izvori', sourceNote: 'EPBP: smernice za oblikovanje PET ambalaže za reciklažu.',
    ctaTitle: 'Razgovarajmo o vašem materijalu.', ctaText: 'Pošaljite raspoloživu količinu, poreklo i specifikaciju. Ostale uslove usklađujemo za svaku seriju.', materialLink: 'Više o materijalu',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET pahuljice', title: 'PET pahuljice: šta proveriti pre dogovora', updatedAt: '2026-12-17', description: 'Kontrolna lista za nabavku PET pahuljica u Srbiji: poreklo, specifikacija, uzorak, pakovanje i isporuka.', intro: 'Naziv „PET pahuljice” opisuje oblik materijala, ali ne i celokupan kvalitet pojedinačne serije. Za koristan razgovor o kupovini ili prodaji potrebni su podaci pomoću kojih obe strane mogu proceniti da li materijal odgovara planiranoj primeni.', takeaway: 'Dostavite podatke za konkretnu seriju. Neizmerene ili nepotvrđene podatke označite kao nepoznate.',
        sections: [
          { title: 'Počnite od porekla i boje', text: 'Navedite od čega pahuljice potiču i razlikujte prozirni, svetloplavi, obojeni i mešani materijal. Boja i drugi delovi ambalaže utiču na reciklažu; fotografija ne potvrđuje sastav. Ako se poreklo ili mešavina boja menjaju između serija, navedite to već u prvom upitu.' },
          { title: 'Opišite obradu i priložite merenja', text: 'Navedite da li je materijal pran, kako je obrađen i koje analize postoje. Za vlagu, veličinu pahuljica, sitne čestice ili nečistoće dodajte jedinice, metodu i datum merenja. Rezultat jedne serije nije garancija za buduće isporuke. Prihvatljive granice uskladite sa kupcem za predviđenu primenu.' },
          { title: 'Povežite uzorak sa isporukom', text: 'Zabeležite oznaku serije, neto količinu, lokaciju i pakovanje. Dodajte fotografije izbliza i zatvorenih vreća ili big bagova. Pre otpreme dogovorite reprezentativan uzorak, preuzimanje i proveru kvaliteta. Izgled ne dokazuje pogodnost za kontakt sa hranom; potrebni su odgovarajući dokazi za planiranu upotrebu.', points: ['Pre zahteva za ponudu: navedite primenu, tražene granice i neto tone po isporuci.', 'Pre narudžbine: uskladite oznaku serije na uzorku, tehničkom listu i ponudi.', 'Za isporuku u Srbiju: potvrdite adresu, pakovanje, uslove istovara i dokumenta koja ćete primiti.'] },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Mlevene predforme', title: 'Mlevene predforme i PET pahuljice: zašto je poreklo važno', description: 'Kako u ponudi razlikovati mlevene predforme, PET pahuljice i cele predforme i opisati pojedinačnu seriju.', intro: 'Slična veličina čestica ne znači jednak materijal. U poslovnom dogovoru korisno je razlikovati poreklo, oblik i stvarno stanje serije umesto da se sve obuhvati opštim nazivom „reciklirani PET”.', takeaway: 'Prvo opišite od čega je materijal nastao, zatim obradu, boju i dostupnu dokumentaciju.',
        sections: [
          { title: 'Razlikujte oblik i poreklo', text: 'Za mlevene predforme navedite da su ulazni materijal PET predforme i opišite njihovo poreklo. Za pahuljice navedite potvrđeni ulazni tok, na primer boce. Cele predforme ponudite odvojeno od mlevenog materijala. Tako druga strana razume ponudu pre dostave uzorka i detaljne specifikacije.' },
          { title: 'Ne pretpostavljajte jednak kvalitet', text: 'Naziv „proizvodni ostatak” sam ne potvrđuje čistoću, jednoliku boju ili specifikaciju. Opišite odvajanje materijala, eventualno mešanje serija i prisustvo drugih delova. Jasno navedite nepoznate podatke. Priložite tehnički list ako postoji i razlikujte opšte podatke od merenja konkretne serije.' },
          { title: 'Uskladite zahteve pre poređenja cena', text: 'Poredite ponude sa istim opisom materijala, pakovanjem, količinom i mestom preuzimanja. Navedite veličinu čestica i dostupnost uzorka. GAS otkupljuje cele PET predforme; kupcima nudi PET pahuljice i mlevene predforme. Dostupnost, kvalitet i komercijalni uslovi potvrđuju se za svaki posao.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Kupovina i prodaja', title: 'Prodaja PET predformi: šta pripremiti za otkup', description: 'Želite da prodate cele PET predforme? Pripremite podatke o seriji, količini, boji, pakovanju i lokaciji za razgovor o otkupu.', intro: 'Dobro pripremljen upit smanjuje dopisivanje i omogućava poređenje konkretnih mogućnosti. Nije neophodno odmah znati svaki tehnički podatak, ali treba razlikovati potvrđene činjenice, procene i otvorena pitanja.', takeaway: 'Počnite od materijala, količine i lokacije. Dodajte dokumenta, fotografije i otvorena pitanja.',
        sections: [
          { title: 'Navedite šta prodajete ili tražite', text: 'Izaberite smer: prodajete materijal GAS-u ili kupujete od GAS-a. Razlikujte PET pahuljice, mlevene predforme i cele predforme. Cele predforme su predmet otkupa GAS-a. Dodajte boju, poreklo i podatke o seriji koje imate.' },
          { title: 'Pripremite osnovne podatke', text: 'Za početnu procenu korisni su sledeći podaci. Procenjene količine označite i naknadno potvrdite neto težinu.', points: ['Količina u tonama i jednokratna ili redovna isporuka.', 'Grad i država preuzimanja ili isporuke.', 'Dostupnost i željeni termin.', 'Pakovanje, fotografije i tehnički list ili analiza.', 'Kontakt firme i posebni zahtevi.'] },
          { title: 'Potvrdite detalje pre otpreme', text: 'Pismeno uskladite specifikaciju, proveru uzorka, cenu, prevoz, plaćanje i postupanje sa odstupanjima kvaliteta. Za cele predforme dodajte fotografije cele serije i pakovanja i poznate podatke o težini ili tipu. Onlajn upit otvara razgovor; sam ne potvrđuje otkup, stanje zaliha niti konačnu ponudu.' },
        ] },
    ],
  },
  cs: {
    nav: 'Blog', eyebrow: 'Znalost materiálů', title: 'Průvodce PET vločkami, drtí a předlisky', description: 'Praktické průvodce nákupem, prodejem a specifikací PET vloček, drti z předlisků a předlisků.',
    all: 'Všechny články', read: 'Přečíst článek', back: 'Zpět na blog', contents: 'V tomto článku', related: 'Související články', takeaway: 'Před dohodou', minute: 'min čtení', published: 'Zveřejněno', sources: 'Odborné zdroje', sourceNote: 'EPBP: pokyny pro návrh recyklovatelných PET obalů.',
    ctaTitle: 'Proberme váš materiál.', ctaText: 'Uveďte dostupné množství, původ a specifikaci. Další požadavky dohodneme pro každou šarži.', materialLink: 'Více o materiálu',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET vločky', inquiryRole: 'buy', updatedAt: '2026-12-17', title: 'Co ověřit před nákupem recyklovaných PET vloček', description: 'Jak porovnat šarže recyklovaných PET vloček podle původu, měření, vzorku, balení a podmínek dodání.', intro: 'Při nákupu PET vloček pro výrobu si nejdříve stanovte požadavky své linky. Každou nabídku pak posuzujte podle údajů a vzorku skutečné šarže.', takeaway: 'Pošlete dodavateli použití, limity kvality, potřebnou hmotnost a PSČ dodání. Domluvte také vzorkování a kontrolu při příjmu.',
        relatedLinks: [
          { path: '/materials/pet-flakes', label: 'Recyklované PET vločky pro průmysl' },
          { path: '/blog/pet-lot-sampling', label: 'Jak odebrat a ověřit vzorek šarže' },
          { path: '/buy-pet', label: 'Poptat PET vločky s dodáním' },
        ],
        sections: [
          { title: 'Stanovte požadavky výroby', text: 'Popište zamýšlené použití a požadovanou barvu, původ a zpracování vloček. Pro vlastnosti jako vlhkost, velikost vloček, podíl nečistot nebo IV stanovte limit, jednotku a metodu. U hodnot, které dodavatel neměřil, domluvte další ověření.' },
          { title: 'Ověřte vzorek proti nabízené šarži', text: 'Vyžádejte si číslo šarže, dostupné zkušební výsledky a údaje o tom, odkud byl vzorek odebrán. Pro více obalů určete, kolik jednotek se zahrne do odběru. Při příjmu porovnejte označení obalů s dokumenty a potvrzenou objednávkou.' },
          { title: 'Upřesněte balení a dodání', text: 'Uveďte čistou hmotnost, očekávaný počet dodávek, vhodné balení a PSČ. Je-li součástí dohody dodání do provozu, doplňte podmínky vykládky. Před objednáním si potvrďte, které hodnoty se kontrolují při příjmu a jak se řeší odchylka.' },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Drť z předlisků', title: 'Drť z předlisků a PET vločky: proč záleží na původu', description: 'Jak v nabídce odlišit drť z předlisků, PET vločky a celé předlisky a popsat konkrétní šarži.', intro: 'Podobná velikost částic neznamená rovnocenný materiál. Při obchodní dohodě rozlišujte původ, fyzickou formu a skutečný stav šarže místo společného označení „recyklovaný PET“.', takeaway: 'Nejdříve popište vstupní materiál, potom zpracování, barvu a dostupné doklady.',
        sections: [
          { title: 'Odlište formu a původ', text: 'U drti z předlisků uveďte, že vstupem jsou rozdrcené PET předlisky, a popište jejich původ. U vloček určete potvrzený vstupní tok, například lahve. Celé předlisky nabízejte odděleně od drceného materiálu. Druhá strana tak porozumí nabídce ještě před obdržením vzorku a podrobné specifikace.' },
          { title: 'Nepředpokládejte stejnou kvalitu', text: 'Označení „výrobní zbytek“ samo nepotvrzuje čistotu, barevnou jednotnost ani specifikaci. Vysvětlete oddělování materiálů, případné míchání šarží a přítomnost dalších součástí. Neznámé údaje přiznejte. Přiložte dostupný technický list a rozlišujte obecné produktové údaje od měření konkrétní šarže.' },
          { title: 'Sjednoťte požadavky před porovnáním cen', text: 'Porovnávejte nabídky se stejným popisem, balením, množstvím a místem odběru. Uveďte velikost částic a možnost vzorku. GAS vykupuje celé PET předlisky; odběratelům nabízí PET vločky a drť z předlisků. Dostupnost, kvalitu a obchodní podmínky je třeba potvrdit pro každý obchod.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Výkup předlisků', inquiryRole: 'sell', updatedAt: '2026-12-17', title: 'Prodej PET předlisků a podklady pro výkup', description: 'Co poslat při prodeji celých PET předlisků: čistou hmotnost, původ, fotografie šarže, typ balení a PSČ nakládky.', intro: 'Chcete prodat celé PET předlisky nebo preformy z výroby či plnírny? Pro posouzení nabídky potřebujeme vědět, jaký materiál máte, kolik je připraveno a odkud se bude odvážet.', takeaway: 'Připravte čistou hmotnost, původ, barvu, fotografie obalů a PSČ nakládky. Je-li hmotnost odhadnutá, uveďte to v nabídce.',
        relatedLinks: [
          { path: '/materials/pet-preforms', label: 'Výkup celých PET předlisků' },
          { path: '/sell-pet', label: 'Nabídněte šarži k výkupu' },
        ],
        sections: [
          { title: 'Popište celou šarži', text: 'Uveďte původ materiálu, barvu, stav a dostupný údaj o hmotnosti jednotlivého kusu. Jestliže máte více typů nebo barev, popište je jako samostatné položky. Připojte snímky předlisků, obalu a dostupného označení šarže.' },
          { title: 'Doplňte údaje pro odvoz', text: 'Odběr lze posoudit až podle skutečného množství, obalů a možností nakládky. Při opakovaných nabídkách uveďte, které množství je připraveno nyní a jaký objem očekáváte příště.', points: ['Čistá hmotnost v tunách, počet a typ obalů.', 'PSČ a adresa skladu, dostupný termín a způsob nakládky.', 'Kontaktní osoba pro předání materiálu.', 'Fotografie šarže a balení.', 'Dostupné technické údaje a označení šarže.'] },
          { title: 'Dohodněte posouzení před nakládkou', text: 'Ujasněte si, zda má být zaslán vzorek a kdo ho odebere. Předem potvrďte cenu, hmotnost, způsob předání i postup při odlišné barvě, stavu nebo složení materiálu.' },
        ] },
    ],
  },
  sk: {
    nav: 'Blog', eyebrow: 'Poznanie materiálov', title: 'Sprievodca PET vločkami, drťou a predliskami', description: 'Návody na nákup PET vločiek a drte, odber vzorky konkrétnej šarže a predaj celých PET predliskov.',
    all: 'Všetky články', read: 'Prečítať článok', back: 'Späť na blog', contents: 'V tomto článku', related: 'Súvisiace články', takeaway: 'Pred dohodou', minute: 'min čítania', published: 'Zverejnené', updated: 'Aktualizované', sources: 'Odborné zdroje', sourceNote: 'EPBP: pokyny na navrhovanie recyklovateľných PET obalov.',
    ctaTitle: 'Porozprávajme sa o vašom materiáli.', ctaText: 'Uveďte dostupné množstvo, pôvod a špecifikáciu. Ďalšie požiadavky dohodneme pre každú šaržu.', materialLink: 'Viac o materiáli',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET vločky', title: 'PET vločky: čo overiť pred uzavretím dohody', updatedAt: '2026-12-17', description: 'Kontrolný zoznam pre nákup recyklovaných PET vločiek: údaje o šarži, vzorkovanie a kontrola dodávky.', intro: 'Označenie „PET vločky“ opisuje formu materiálu, nie úplnú kvalitu konkrétnej šarže. Na vecný rozhovor o nákupe alebo predaji treba údaje, podľa ktorých obe strany posúdia vhodnosť pre zamýšľané použitie.', takeaway: 'Poskytnite údaje pre konkrétnu šaržu. Nemerané alebo nepotvrdené informácie označte ako neznáme.',
        sections: [
          { title: 'Začnite pôvodom a farbou', text: 'Uveďte, z čoho vločky pochádzajú, a rozlišujte číry, svetlomodrý, farebný a zmiešaný materiál. Farba a ďalšie súčasti obalu ovplyvňujú recykláciu; fotografia sama nepotvrdzuje zloženie. Ak sa pôvod alebo farebná zmes medzi šaržami menia, upozornite na to už v prvom dopyte.' },
          { title: 'Opíšte spracovanie a priložte merania', text: 'Uveďte, či je materiál praný, ako bol spracovaný a ktoré analýzy sú dostupné. Pri vlhkosti, veľkosti vločiek, jemných časticiach alebo nečistotách pridajte jednotky, metódu a dátum merania. Výsledok jednej šarže nie je zárukou budúcich dodávok. Prijateľné limity dohodnite s kupujúcim pre konkrétne použitie.' },
          { title: 'Prepojte vzorku s dodávkou', text: 'Zaznamenajte označenie šarže, čisté množstvo, miesto a balenie. Priložte detailné fotografie aj snímky uzavretých vriec alebo big bagov. Pred expedíciou dohodnite reprezentatívnu vzorku, odber a kontrolu kvality. Vzhľad nepreukazuje vhodnosť na styk s potravinami; pre zamýšľané použitie potrebujete zodpovedajúce doklady.', points: ['Pri príjme porovnajte označenie šarže na obale s objednávkou a protokolom o skúške.', 'Overte stav obalov a čistú hmotnosť. Rozdiely zdokumentujte pred spracovaním.', 'Ak sa výsledok odchyľuje od dohodnutej hranice, oddeľte šaržu a použite dohodnutý postup opakovanej skúšky.'] },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Drť z predliskov', title: 'Drť z predliskov a PET vločky: prečo záleží na pôvode', description: 'Ako v ponuke odlíšiť drť z predliskov, PET vločky a celé predlisky a opísať konkrétnu šaržu.', intro: 'Podobná veľkosť častíc neznamená rovnocenný materiál. Pri obchodnej dohode rozlišujte pôvod, fyzickú formu a skutočný stav šarže namiesto spoločného označenia „recyklovaný PET“.', takeaway: 'Najskôr opíšte vstupný materiál, potom spracovanie, farbu a dostupné doklady.',
        sections: [
          { title: 'Odlíšte formu a pôvod', text: 'Pri drti z predliskov uveďte, že vstupom sú rozdrvené PET predlisky, a opíšte ich pôvod. Pri vločkách určte potvrdený vstupný tok, napríklad fľaše. Celé predlisky ponúkajte oddelene od drveného materiálu. Druhá strana tak porozumie ponuke ešte pred prijatím vzorky a podrobnej špecifikácie.' },
          { title: 'Nepredpokladajte rovnakú kvalitu', text: 'Označenie „výrobný zvyšok“ samo nepotvrdzuje čistotu, farebnú jednotnosť ani špecifikáciu. Vysvetlite oddeľovanie materiálov, prípadné miešanie šarží a prítomnosť ďalších súčastí. Neznáme údaje priznajte. Priložte dostupný technický list a rozlišujte všeobecné údaje od meraní konkrétnej šarže.' },
          { title: 'Zjednoťte požiadavky pred porovnaním cien', text: 'Porovnávajte ponuky s rovnakým opisom, balením, množstvom a miestom odberu. Uveďte veľkosť častíc a dostupnosť vzorky. GAS vykupuje celé PET predlisky; odberateľom ponúka PET vločky a drť z predliskov. Dostupnosť, kvalitu a obchodné podmienky treba potvrdiť pre každý obchod.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Nákup a predaj', title: 'Predaj PET predliskov: podklady na výkup', description: 'Chcete predať celé PET predlisky? Pripravte údaje o šarži, množstve, farbe, balení a mieste na rokovanie o výkupe.', intro: 'Dobre pripravený dopyt obmedzuje doplňujúce otázky a pomáha porovnať konkrétne možnosti. Nemusíte hneď poznať každý technický parameter, ale je dôležité oddeliť overené fakty, odhady a otvorené otázky.', takeaway: 'Začnite materiálom, množstvom a miestom. Pridajte dokumenty, fotografie a otvorené otázky.',
        sections: [
          { title: 'Uveďte, čo predávate alebo hľadáte', text: 'Zvoľte smer: predávate materiál spoločnosti GAS alebo ho od GAS nakupujete. Rozlišujte PET vločky, drť z predliskov a celé predlisky. Celé predlisky GAS vykupuje. Pridajte farbu, pôvod a údaje o šarži, ktoré skutočne máte.' },
          { title: 'Pripravte základné údaje', text: 'Na prvé posúdenie pomôžu nasledujúce informácie. Odhadované množstvo označte a čistú hmotnosť potvrďte neskôr.', points: ['Množstvo v tonách a jednorazová či pravidelná dodávka.', 'Mesto a krajina odberu alebo dodania.', 'Dostupnosť a požadovaný termín.', 'Balenie, fotografie a technický list či analýza.', 'Firemný kontakt a osobitné požiadavky.'] },
          { title: 'Pred expedíciou potvrďte podrobnosti', text: 'Písomne dohodnite špecifikáciu, overenie vzorky, cenu, dopravu, platbu a riešenie odchýlok kvality. Pri celých predformách pridajte snímky celej šarže a balenia aj známe údaje o hmotnosti alebo type. Online dopyt začína rokovanie; sám nepotvrdzuje výkup, skladovú dostupnosť ani konečnú ponuku.' },
        ] },
    ],
  },
  hu: {
    nav: 'Blog', eyebrow: 'Anyagismeret', title: 'Útmutató a PET-pehelyhez, darálékhoz és előformákhoz', description: 'Gyakorlati útmutatók PET-pehely, előforma-darálék és előformák beszerzéséhez, értékesítéséhez és specifikálásához.',
    all: 'Összes cikk', read: 'Cikk elolvasása', back: 'Vissza a bloghoz', contents: 'A cikk tartalma', related: 'Kapcsolódó cikkek', takeaway: 'Megállapodás előtt', minute: 'perc olvasás', published: 'Közzétéve', sources: 'Szakmai források', sourceNote: 'EPBP: a PET-csomagolások újrahasznosíthatósági tervezési útmutatója.',
    ctaTitle: 'Beszéljünk az Ön anyagáról.', ctaText: 'Adja meg az elérhető mennyiséget, az eredetet és a specifikációt. A további feltételeket tételenként egyeztetjük.', materialLink: 'Bővebben az anyagról',
    articles: [
      { id: 'pet-flakes-quality', material: 'pet-flakes', category: 'PET-pehely', inquiryRole: 'buy', updatedAt: '2026-12-17', title: 'Mit kérjen a beszállítótól újrahasznosított PET-pehely vásárlása előtt?', description: 'Beszerzési ellenőrzőlista PET-pehelyhez: tételazonosító, műszaki határértékek, mintavétel, csomagolás és szállítás.', intro: 'Kérje meg a beszállítót, hogy az ajánlatot a felhasználáshoz és a ténylegesen szállítható tételhez adja meg. A tételazonosító, a mérési adatok és a minta alapján dönthető el, szükség van-e további vizsgálatra.', takeaway: 'Az ajánlatkérésben legyen benne a felhasználás, a minőségi határérték, a nettó mennyiség, a csomagolás és a szállítási irányítószám.',
        relatedLinks: [
          { path: '/materials/pet-flakes', label: 'Újrahasznosított PET-pehely ipari felhasználásra' },
          { path: '/blog/pet-lot-sampling', label: 'Útmutató a PET-pehely mintavételéhez' },
          { path: '/buy-pet', label: 'Ajánlatkérés PET-pehely vásárlására' },
        ],
        sections: [
          { title: 'Kérje el az adott tétel adatait', text: 'Egyeztesse az anyag eredetét, a színt és az alkalmazott feldolgozást. Kérjen tételazonosítót és a tételhez kapcsolódó vizsgálati adatokat. A nedvességtartalom, szemcseméret, szennyeződések és IV esetén rögzítse a határértéket, mértékegységet és módszert.' },
          { title: 'Egyeztesse a mintát és az átvételi ellenőrzést', text: 'Határozza meg, mely csomagokból és milyen mennyiségben szükséges mintát venni. A minta azonosítója egyezzen a nyilvántartott tételével. Ha később másik tétel érkezik, kérjen új adatokat, és egyeztesse, szükséges-e újabb mintavizsgálat.' },
          { title: 'Pontosítsa a szállítási ajánlatot', text: 'Adja meg a nettó tonnamennyiséget, a fogadható csomagolást, a telephely irányítószámát és a lerakodás módját. Rendszeres ellátásnál tüntesse fel a mennyiséget szállításonként és az ütemezést. A rendelés előtt erősítse meg, hogy ki jelzi az átvételkor észlelt eltérést, és milyen határidővel.' },
        ] },
      { id: 'preform-regrind', material: 'preform-regrind', category: 'Előforma-darálék', inquiryRole: 'buy', updatedAt: '2026-12-17', title: 'Előforma-darálék és PET-pehely: miért fontos az eredet?', description: 'Az előforma-darálék, a PET-pehely és az ép előformák megkülönböztetése az ajánlatban, tételszintű leírással.', intro: 'A hasonló szemcseméret nem tesz két anyagot egyenértékűvé. Kereskedelmi megállapodásnál érdemes külön kezelni az eredetet, a fizikai formát és a tétel tényleges állapotát az általános „újrahasznosított PET” megnevezés helyett.', takeaway: 'Először az alapanyag eredetét, majd a feldolgozást, a színt és az elérhető igazolásokat írja le.',
        relatedLinks: [
          { path: '/materials/preform-regrind', label: 'PET-előforma-darálék' },
          { path: '/materials/pet-flakes', label: 'Újrahasznosított PET-pehely' },
          { path: '/buy-pet', label: 'Ajánlatkérés vásárláshoz' },
          { path: '/sell-pet', label: 'Anyag felajánlása eladásra' },
        ],
        sections: [
          { title: 'Válassza külön a formát és az eredetet', text: 'Előforma-daráléknál jelezze, hogy darált PET-előformákból származik az anyag, és írja le ezek eredetét. Pehelynél nevezze meg az igazolt bemeneti anyagáramot, például a palackokat. Az ép előformákat a daráléktól külön ajánlja fel. Így a másik fél már a minta és a részletes specifikáció előtt megérti az ajánlatot.' },
          { title: 'Ne feltételezzen azonos minőséget', text: 'A „gyártási maradék” megjelölés önmagában nem igazol tisztaságot, egységes színt vagy adott specifikációt. Ismertesse az elkülönítést, az esetleges tételkeverést és más összetevők jelenlétét. Az ismeretlen adatokat jelezze. Csatoljon műszaki adatlapot, ha van, és különböztesse meg az általános termékadatokat a konkrét tétel méréseitől.' },
          { title: 'Ár-összehasonlítás előtt egyeztesse az igényeket', text: 'Azonos leírású, csomagolású, mennyiségű és átvételi helyű ajánlatokat hasonlítson össze. Közölje a szemcseméretet és a minta elérhetőségét. A GAS ép PET-előformákat vásárol fel; vevőknek PET-pelyhet és előforma-darálékot kínál. Az elérhetőséget, a minőséget és a feltételeket ügyletenként kell megerősíteni.' },
        ] },
      { id: 'selling-pet-preforms', material: 'pet-preforms', category: 'Vétel és eladás', title: 'PET-előformák eladása: adatok a felvásárláshoz', description: 'Ép PET-előformákat szeretne eladni? Készítse elő a tétel adatait, mennyiségét, színét, csomagolását és helyszínét a felvásárlási egyeztetéshez.', intro: 'A jól előkészített megkeresés csökkenti a további egyeztetést, és segít a reális lehetőségek összevetésében. Nem kell rögtön minden műszaki adatot ismernie, de különítse el az igazolt tényeket, a becsléseket és a nyitott kérdéseket.', takeaway: 'Kezdje az anyaggal, a mennyiséggel és a helyszínnel. Ezután csatoljon dokumentumokat, fotókat és kérdéseket.',
        sections: [
          { title: 'Jelezze, mit ad el vagy keres', text: 'Válassza ki az irányt: anyagot ad el a GAS-nak, vagy a GAS-tól vásárol. Különböztesse meg a PET-pelyhet, az előforma-darálékot és az ép előformákat. Az ép előformákat a GAS felvásárolja. Adja meg a ténylegesen ismert színt, eredetet és tételadatokat.' },
          { title: 'Készítse elő az alapadatokat', text: 'Az első értékeléshez az alábbiak hasznosak. A becsült mennyiségeket jelölje meg, a nettó tömeget később erősítse meg.', points: ['Mennyiség tonnában; egyszeri vagy rendszeres szállítás.', 'Az átvétel vagy szállítás városa és országa.', 'Elérhetőség és kívánt időpont.', 'Csomagolás, fényképek és műszaki adatlap vagy elemzés.', 'Céges kapcsolattartó és különleges igények.'] },
          { title: 'Feladás előtt erősítse meg a részleteket', text: 'Írásban egyeztessék a specifikációt, a mintavizsgálatot, az árat, a szállítást, a fizetést és a minőségi eltérések kezelését. Ép előformáknál csatolja a teljes tétel és a csomagolás fotóit, valamint az ismert tömeg- vagy típusadatokat. Az online megkeresés egyeztetést indít; önmagában nem igazol felvásárlást, készletet vagy végleges ajánlatot.' },
        ] },
    ],
  },
};

const guideSettings = {
  'recycled-pet-price': { material: 'preform-regrind', inquiryRole: 'buy' },
  'pet-lot-sampling': { material: 'pet-flakes', inquiryRole: 'buy', updatedAt: '2026-12-17' },
  'pet-shipment-checklist': { material: 'pet-preforms', inquiryRole: 'sell' },
} as const;

const localizedCopy = new Map<string, BlogCopy>();

export function getBlogCopy(language: string): BlogCopy {
  const locale = language.toLowerCase().replace('_', '-');
  const base = locale.split('-')[0];
  const key = locale === 'de-at' || locale === 'de-de' ? locale : Object.hasOwn(copy, base) ? base : 'en';
  const cached = localizedCopy.get(key);
  if (cached) return cached;

  const blog = regionalBlogCopy(key, copy[Object.hasOwn(copy, base) ? base : 'en']);
  const guideCopy = getTradeGuideCopy(key);
  const guides = TRADE_GUIDE_IDS.map(id => {
    const guide = { ...guideSettings[id], ...guideCopy[id] };
    return {
      ...guide,
      id,
      category: blog.articles.find(article => article.material === guide.material)!.category,
      publishedAt: TRADE_GUIDE_PUBLICATION_DATE,
    };
  });
  const result = { ...blog, articles: [...blog.articles, ...guides] };
  localizedCopy.set(key, result);
  return result;
}
