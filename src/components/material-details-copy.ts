import type { MaterialSlug } from '../i18n/copy';

type MaterialDetailsCopy = {
  heading: string;
  intro: string;
  technical: string;
  evidence: string;
  logistics: string;
  materials: Record<MaterialSlug, string>;
  documents: string;
  delivery: string;
  collection: string;
  purchaseOnly: string;
};

const copies: Record<string, MaterialDetailsCopy> = {
  sl: {
    heading: 'Od materiala do uporabne ponudbe',
    intro: 'Oblika PET-a je izhodišče. Tehnične lastnosti, pakiranje in pogoje preverimo za konkretno serijo.',
    technical: 'Tehnična ustreznost', evidence: 'Fotografije in dokumentacija', logistics: 'Pakiranje in prevoz',
    materials: {
      'pet-flakes': 'Pri kosmičih navedite izvor, barvo in znano obdelavo, vključno s pranjem. Za izbrani proces določite sprejemljive meje vlage, IV in nečistoč ter metode merjenja. Splošno poimenovanje materiala ne potrjuje njegove ustreznosti za vašo proizvodnjo.',
      'preform-regrind': 'Pri mletih predoblikah opišite vhodni material, ločevanje barv in velikost delcev. Za folije, plošče ali trakove navedite zahteve vašega procesa. IV, vlago in morebitne primesi preverimo na ravni serije; videz sam ne potrjuje kakovosti.',
      'pet-preforms': 'Cele PET predoblike predstavite ločeno od mlevca. Navedite znane tipe, barve, mase in izvedbe vratu ter morebitno mešanje ali onesnaženje. Razlikujte med trenutno pripravljeno serijo in pričakovanim prihodnjim nastankom.',
    },
    documents: 'Fotografije naj pokažejo material od blizu in njegovo pakiranje. Razpoložljiv tehnični list ali analiza naj bo povezana z isto serijo in datumom merjenja. Podatke, ki niso izmerjeni, pustite odprte za preverjanje.',
    delivery: 'Za nakup navedite neto količino, želeno pakiranje, poštno številko dostave in možnosti razkladanja. Pri prodaji dodajte lokacijo prevzema in način nakladanja. Ceno, točen kraj, termin in razpoložljivost uskladimo v ponudbi.',
    collection: 'V ponudbi navedite neto količino, vrsto in število pakiranj, lokacijo prevzema ter možnosti nakladanja. Dodajte želeni termin. Odkup, ceno in podrobnosti prevzema potrdimo po pregledu serije.',
    purchaseOnly: 'Cele predoblike odkupujemo od dobaviteljev. Za nakup materiala za predelavo povprašajte po kosmičih ali mletih predoblikah.',
  },
  en: {
    heading: 'From material details to a usable quotation',
    intro: 'The PET form is a starting point. Technical properties, packaging and terms are checked for the individual lot.',
    technical: 'Technical fit', evidence: 'Photos and documentation', logistics: 'Packaging and transport',
    materials: {
      'pet-flakes': 'For flakes, describe the source, colour and known processing, including washing. Specify the moisture, IV and contamination limits your process needs, together with the test methods. A material name alone does not establish suitability for your production.',
      'preform-regrind': 'For preform regrind, describe the input material, colour separation and particle size. State your process requirements for film, sheet or strapping. IV, moisture and other constituents are checked for the individual lot; appearance alone does not establish quality.',
      'pet-preforms': 'Describe whole PET preforms separately from regrind. Give known types, colours, weights and neck finishes, and disclose mixing or contamination. Distinguish a lot ready for collection from material expected to arise later.',
    },
    documents: 'Photos should show close-ups of the material and its packaging. Any available technical sheet or analysis should identify the same lot and the test date. Leave unmeasured properties open for verification.',
    delivery: 'For a purchase, state the net quantity, required packaging, delivery postcode and unloading arrangements. For a sale, add the collection address and loading arrangements. Price, named place, timing and availability are agreed in the quotation.',
    collection: 'In your offer, state the net quantity, packaging type and count, collection address and loading arrangements. Add your preferred date. The purchase, price and collection details are confirmed after review of the lot.',
    purchaseOnly: 'We buy whole preforms from suppliers. For material to process, enquire about flakes or preform regrind.',
  },
  it: {
    heading: 'Dai dati del materiale a un preventivo concreto',
    intro: 'La forma del PET è il punto di partenza. Proprietà tecniche, imballaggio e condizioni si verificano per il singolo lotto.',
    technical: 'Idoneità tecnica', evidence: 'Foto e documentazione', logistics: 'Imballaggio e trasporto',
    materials: {
      'pet-flakes': 'Per le scaglie indicate origine, colore e lavorazioni note, compreso il lavaggio. Precisate i limiti di umidità, IV e contaminazione richiesti dal vostro processo e i metodi di prova. Il solo nome del materiale non ne conferma l’idoneità alla produzione.',
      'preform-regrind': 'Per il macinato di preforme descrivete il materiale in ingresso, la separazione dei colori e la granulometria. Indicate i requisiti del processo per film, lastre o reggette. IV, umidità e altri componenti si verificano sul singolo lotto; l’aspetto non basta a confermare la qualità.',
      'pet-preforms': 'Presentate le preforme PET intere separatamente dal macinato. Indicate tipi, colori, pesi e finiture del collo noti, segnalando miscele o contaminazioni. Distinguete il lotto pronto per il ritiro dai quantitativi previsti in futuro.',
    },
    documents: 'Le foto dovrebbero mostrare il materiale da vicino e il suo imballaggio. Un’eventuale scheda tecnica o analisi deve riferirsi allo stesso lotto e riportare la data della prova. Le proprietà non misurate restano da verificare.',
    delivery: 'Per l’acquisto indicate quantità netta, imballaggio richiesto, CAP di consegna e modalità di scarico. Per la vendita aggiungete indirizzo di ritiro e modalità di carico. Prezzo, luogo convenuto, tempi e disponibilità si concordano nel preventivo.',
    collection: 'Nell’offerta indicate quantità netta, tipo e numero degli imballaggi, indirizzo di ritiro e modalità di carico. Aggiungete la data desiderata. Acquisto, prezzo e dettagli del ritiro vengono confermati dopo l’esame del lotto.',
    purchaseOnly: 'Acquistiamo preforme intere dai fornitori. Per materiale da lavorare potete richiedere scaglie o macinato di preforme.',
  },
  hu: {
    heading: 'Az anyagadatoktól a konkrét árajánlatig',
    intro: 'A PET megjelenési formája csak a kiindulópont. A műszaki tulajdonságokat, csomagolást és feltételeket tételenként egyeztetjük.',
    technical: 'Műszaki megfelelőség', evidence: 'Fotók és dokumentumok', logistics: 'Csomagolás és szállítás',
    materials: {
      'pet-flakes': 'PET-pehelynél adja meg az eredetet, a színt és az ismert feldolgozási lépéseket, beleértve a mosást. Határozza meg a gyártáshoz szükséges nedvesség-, IV- és szennyeződési határértékeket, valamint a vizsgálati módszereket. Az anyag neve önmagában nem igazolja a gyártási alkalmasságot.',
      'preform-regrind': 'Előforma-daráléknál ismertesse a kiinduló anyagot, a színek szétválasztását és a szemcseméretet. Adja meg a fólia-, lemez- vagy pántgyártás követelményeit. Az IV-t, a nedvességet és az idegen összetevőket tételenként ellenőrizzük; a megjelenés önmagában nem igazolja a minőséget.',
      'pet-preforms': 'Az egész PET-előformákat a daráléktól elkülönítve mutassa be. Adja meg az ismert típusokat, színeket, tömegeket és nyakkialakításokat, valamint a keveredést vagy szennyeződést. Különítse el az átvehető tételt a később várható mennyiségtől.',
    },
    documents: 'A fotók közelről mutassák az anyagot és a csomagolását. A rendelkezésre álló műszaki adatlap vagy vizsgálati eredmény ugyanahhoz a tételhez tartozzon, a mérés dátumával együtt. A nem mért tulajdonságokat később kell ellenőrizni.',
    delivery: 'Vásárlásnál adja meg a nettó mennyiséget, az igényelt csomagolást, a szállítási irányítószámot és a lerakodás feltételeit. Eladásnál az átvételi címet és a felrakodás módját is kérjük. Az árat, a megnevezett helyet, az időpontot és az elérhetőséget az ajánlatban egyeztetjük.',
    collection: 'Ajánlatában adja meg a nettó mennyiséget, a csomagolás típusát és darabszámát, az átvételi címet és a felrakodás feltételeit. Jelezze a kívánt időpontot. A vásárlást, az árat és az átvétel részleteit a tétel áttekintése után erősítjük meg.',
    purchaseOnly: 'Az egész előformákat beszállítóktól vásároljuk. Feldolgozásra szánt anyagként PET-pelyhet vagy előforma-darálékot kérhet.',
  },
  hr: {
    heading: 'Od podataka o materijalu do konkretne ponude',
    intro: 'Oblik PET-a polazišna je točka. Tehnička svojstva, pakiranje i uvjete provjeravamo za svaku pojedinu šaržu.',
    technical: 'Tehnička prikladnost', evidence: 'Fotografije i dokumentacija', logistics: 'Pakiranje i prijevoz',
    materials: {
      'pet-flakes': 'Za pahuljice navedite podrijetlo, boju i poznatu obradu, uključujući pranje. Odredite prihvatljive granice vlage, IV-a i nečistoća za svoj proces te metode ispitivanja. Sam naziv materijala ne potvrđuje prikladnost za vašu proizvodnju.',
      'preform-regrind': 'Za mljevene predoblike opišite ulazni materijal, odvajanje boja i veličinu čestica. Navedite zahtjeve procesa za folije, ploče ili trake. IV, vlagu i druge sastojke provjeravamo za pojedinu šaržu; izgled sam po sebi ne potvrđuje kvalitetu.',
      'pet-preforms': 'Cijele PET predoblike predstavite odvojeno od mljevenog materijala. Navedite poznate tipove, boje, mase i izvedbe grla te moguće miješanje ili onečišćenje. Razlikujte šaržu spremnu za preuzimanje od količina koje se očekuju kasnije.',
    },
    documents: 'Fotografije trebaju prikazivati materijal izbliza i njegovo pakiranje. Dostupan tehnički list ili analiza trebaju se odnositi na istu šaržu i sadržavati datum ispitivanja. Neizmjerena svojstva ostaju predmet provjere.',
    delivery: 'Za kupnju navedite neto količinu, traženo pakiranje, poštanski broj dostave i mogućnosti istovara. Za prodaju dodajte adresu preuzimanja i način utovara. Cijenu, točno mjesto, termin i raspoloživost usklađujemo u ponudi.',
    collection: 'U ponudi navedite neto količinu, vrstu i broj pakiranja, adresu preuzimanja i mogućnosti utovara. Dodajte željeni termin. Otkup, cijenu i pojedinosti preuzimanja potvrđujemo nakon pregleda šarže.',
    purchaseOnly: 'Cijele predoblike otkupljujemo od dobavljača. Za materijal za preradu pošaljite upit za pahuljice ili mljevene predoblike.',
  },
  cs: {
    heading: 'Od údajů o materiálu ke konkrétní nabídce',
    intro: 'Forma PET je výchozím bodem. Technické vlastnosti, balení a podmínky ověřujeme pro konkrétní šarži.',
    technical: 'Technická vhodnost', evidence: 'Fotografie a dokumentace', logistics: 'Balení a doprava',
    materials: {
      'pet-flakes': 'U vloček uveďte původ, barvu a známé zpracování včetně praní. Stanovte přijatelné limity vlhkosti, IV a nečistot pro svůj proces a metody měření. Samotný název materiálu nepotvrzuje vhodnost pro vaši výrobu.',
      'preform-regrind': 'U drti z preforem popište vstupní materiál, oddělení barev a velikost částic. Uveďte požadavky procesu výroby fólií, desek nebo pásek. IV, vlhkost a další složky se ověřují pro konkrétní šarži; samotný vzhled nepotvrzuje kvalitu.',
      'pet-preforms': 'Celé PET preformy představte odděleně od drti. Uveďte známé typy, barvy, hmotnosti a provedení hrdla i případné smísení nebo znečištění. Odlište šarži připravenou k odběru od množství očekávaného později.',
    },
    documents: 'Fotografie by měly ukazovat materiál zblízka i jeho balení. Dostupný technický list nebo rozbor musí odkazovat na stejnou šarži a datum měření. Nezměřené vlastnosti zůstávají k ověření.',
    delivery: 'Při nákupu uveďte čisté množství, požadované balení, PSČ dodání a možnosti vykládky. Při prodeji doplňte adresu odběru a způsob nakládky. Cenu, přesné místo, termín a dostupnost dohodneme v nabídce.',
    collection: 'V nabídce uveďte čisté množství, druh a počet balení, adresu odběru a možnosti nakládky. Připojte požadovaný termín. Výkup, cenu a podrobnosti odběru potvrdíme po posouzení šarže.',
    purchaseOnly: 'Celé preformy vykupujeme od dodavatelů. Pro další zpracování můžete poptat vločky nebo drť z preforem.',
  },
  sk: {
    heading: 'Od údajov o materiáli ku konkrétnej ponuke',
    intro: 'Forma PET je východiskovým bodom. Technické vlastnosti, balenie a podmienky overujeme pre konkrétnu šaržu.',
    technical: 'Technická vhodnosť', evidence: 'Fotografie a dokumentácia', logistics: 'Balenie a doprava',
    materials: {
      'pet-flakes': 'Pri vločkách uveďte pôvod, farbu a známe spracovanie vrátane prania. Určite prijateľné limity vlhkosti, IV a nečistôt pre svoj proces a metódy merania. Samotný názov materiálu nepotvrdzuje vhodnosť pre vašu výrobu.',
      'preform-regrind': 'Pri drti z predliskov opíšte vstupný materiál, oddelenie farieb a veľkosť častíc. Uveďte požiadavky procesu výroby fólií, dosiek alebo pások. IV, vlhkosť a ďalšie zložky sa overujú pre konkrétnu šaržu; samotný vzhľad nepotvrdzuje kvalitu.',
      'pet-preforms': 'Celé PET predlisky predstavte oddelene od drte. Uveďte známe typy, farby, hmotnosti a vyhotovenia hrdla aj prípadné zmiešanie alebo znečistenie. Odlíšte šaržu pripravenú na odber od množstva očakávaného neskôr.',
    },
    documents: 'Fotografie by mali ukazovať materiál zblízka aj jeho balenie. Dostupný technický list alebo rozbor musí odkazovať na rovnakú šaržu a dátum merania. Nezmerané vlastnosti zostávajú na overenie.',
    delivery: 'Pri nákupe uveďte čisté množstvo, požadované balenie, PSČ dodania a možnosti vykládky. Pri predaji doplňte adresu odberu a spôsob nakládky. Cenu, presné miesto, termín a dostupnosť dohodneme v ponuke.',
    collection: 'V ponuke uveďte čisté množstvo, druh a počet balení, adresu odberu a možnosti nakládky. Pripojte požadovaný termín. Výkup, cenu a podrobnosti odberu potvrdíme po posúdení šarže.',
    purchaseOnly: 'Celé predlisky vykupujeme od dodávateľov. Na ďalšie spracovanie môžete dopytovať vločky alebo drť z predliskov.',
  },
  sr: {
    heading: 'Od podataka o materijalu do konkretne ponude',
    intro: 'Oblik PET-a je polazna tačka. Tehnička svojstva, pakovanje i uslove proveravamo za svaku pojedinačnu šaržu.',
    technical: 'Tehnička podobnost', evidence: 'Fotografije i dokumentacija', logistics: 'Pakovanje i prevoz',
    materials: {
      'pet-flakes': 'Za pahuljice navedite poreklo, boju i poznatu obradu, uključujući pranje. Odredite prihvatljive granice vlage, IV-a i nečistoća za svoj proces, kao i metode ispitivanja. Sam naziv materijala ne potvrđuje podobnost za vašu proizvodnju.',
      'preform-regrind': 'Za mlevene predforme opišite ulazni materijal, odvajanje boja i veličinu čestica. Navedite zahteve procesa za folije, ploče ili trake. IV, vlagu i druge sastojke proveravamo za pojedinačnu šaržu; izgled sam po sebi ne potvrđuje kvalitet.',
      'pet-preforms': 'Cele PET predforme predstavite odvojeno od mlevenog materijala. Navedite poznate tipove, boje, mase i oblike grla, kao i moguće mešanje ili zagađenje. Razlikujte šaržu spremnu za preuzimanje od količina koje se očekuju kasnije.',
    },
    documents: 'Fotografije treba da prikažu materijal izbliza i njegovo pakovanje. Dostupan tehnički list ili analiza treba da se odnose na istu šaržu i sadrže datum ispitivanja. Neizmerena svojstva ostaju predmet provere.',
    delivery: 'Za kupovinu navedite neto količinu, traženo pakovanje, poštanski broj isporuke i mogućnosti istovara. Za prodaju dodajte adresu preuzimanja i način utovara. Cenu, tačno mesto, termin i raspoloživost usklađujemo u ponudi.',
    collection: 'U ponudi navedite neto količinu, vrstu i broj pakovanja, adresu preuzimanja i mogućnosti utovara. Dodajte željeni termin. Otkup, cenu i pojedinosti preuzimanja potvrđujemo nakon pregleda šarže.',
    purchaseOnly: 'Cele predforme otkupljujemo od dobavljača. Za materijal za preradu pošaljite upit za pahuljice ili mlevene predforme.',
  },
  de: {
    heading: 'Von Materialdaten zu einem konkreten Angebot',
    intro: 'Die PET-Form ist der Ausgangspunkt. Technische Eigenschaften, Verpackung und Bedingungen werden für die einzelne Partie geprüft.',
    technical: 'Technische Eignung', evidence: 'Fotos und Unterlagen', logistics: 'Verpackung und Transport',
    materials: {
      'pet-flakes': 'Nennen Sie bei Flakes Herkunft, Farbe und bekannte Aufbereitung einschließlich Wäsche. Geben Sie die für Ihren Prozess zulässigen Grenzen für Feuchte, IV und Verunreinigungen sowie die Prüfverfahren an. Die Materialbezeichnung allein bestätigt keine Eignung für Ihre Produktion.',
      'preform-regrind': 'Beschreiben Sie bei Preform-Mahlgut Ausgangsmaterial, Farbtrennung und Korngröße. Nennen Sie die Prozessanforderungen für Folien, Platten oder Umreifungsbänder. IV, Feuchte und weitere Bestandteile werden für die einzelne Partie geprüft; das Aussehen allein bestätigt keine Qualität.',
      'pet-preforms': 'Stellen Sie ganze PET-Preforms getrennt von Mahlgut vor. Nennen Sie bekannte Typen, Farben, Gewichte und Mündungsausführungen sowie mögliche Vermischungen oder Verunreinigungen. Trennen Sie abholbereite Partien von künftig erwartetem Anfall.',
    },
    documents: 'Fotos sollten Nahaufnahmen des Materials und seiner Verpackung zeigen. Ein vorhandenes Datenblatt oder eine Analyse sollte derselben Partie zugeordnet sein und das Prüfdatum nennen. Nicht gemessene Eigenschaften bleiben zu prüfen.',
    delivery: 'Nennen Sie bei einer Kaufanfrage Nettomenge, gewünschte Verpackung, Lieferpostleitzahl und Entlademöglichkeiten. Ergänzen Sie bei einem Verkaufsangebot Abholadresse und Verladung. Preis, benannter Ort, Termin und Verfügbarkeit werden im Angebot abgestimmt.',
    collection: 'Nennen Sie in Ihrem Angebot Nettomenge, Verpackungsart und Anzahl der Gebinde, Abholadresse und Verladungsmöglichkeiten. Ergänzen Sie den Wunschtermin. Ankauf, Preis und Abholdetails werden nach Prüfung der Partie bestätigt.',
    purchaseOnly: 'Ganze Preforms kaufen wir von Lieferanten an. Für die Weiterverarbeitung können Sie Flakes oder Preform-Mahlgut anfragen.',
  },
};

export function getMaterialDetailsCopy(locale: string): MaterialDetailsCopy {
  const language = locale.toLowerCase().replace('_', '-').split('-')[0];
  return copies[language] ?? copies.en;
}
