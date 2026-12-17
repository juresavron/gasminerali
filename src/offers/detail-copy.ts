export type OfferDetailsCopy = {
  details: string; reference: string; price: string; onRequest: string; availability: string;
  technicalTitle: string; technicalBody: string; logisticsTitle: string; logisticsBody: string;
  quoteTitle: string; quoteBody: string; unavailable: string;
};

const copies: Record<string, OfferDetailsCopy> = {
  sl: {
    details: 'Podrobnosti ponudbe', reference: 'Referenca ponudbe', price: 'Cena', onRequest: 'Po povpraševanju',
    availability: 'Objavljena količina: 22 t. Preostalo količino in termin odpreme potrdimo ob ponudbi.',
    technicalTitle: 'Tehnični podatki in vzorec',
    technicalBody: 'Za predelavo v folije ali plošče uskladimo zahtevane lastnosti in morebitno vzorčenje. Zaprosite za fotografije konkretne šarže ter razpoložljiv TDS ali analizo. IV, vlaga, velikost delcev in nečistoče se potrdijo za posamezno šaržo.',
    logisticsTitle: 'Balenje in prevoz',
    logisticsBody: 'Na voljo sta pariteti FCA ali DAP. Za FCA uskladimo imenovani kraj nakladanja, za DAP pa potrebujemo točen naslov dostave. Balenje, neto maso, možnosti nakladanja in razkladanja ter strošek prevoza potrdimo v ponudbi.',
    quoteTitle: 'Pridobite ponudbo za to šaržo',
    quoteBody: 'Navedite želeno količino, kraj s poštno številko, predvideni termin in zahteve vaše proizvodnje. V povpraševanje smo že dodali referenco, material in objavljeno količino.',
    unavailable: 'Ta ponudba ni več aktivna.',
  },
  en: {
    details: 'Offer details', reference: 'Offer reference', price: 'Price', onRequest: 'On enquiry',
    availability: 'Published quantity: 22 t. We confirm the remaining quantity and shipping date with the quotation.',
    technicalTitle: 'Technical data and sampling',
    technicalBody: 'For film or sheet processing, agree the required properties and any sampling first. Request photos of the actual batch and its available TDS or analysis. IV, moisture, particle size and contamination must be confirmed for the individual batch.',
    logisticsTitle: 'Packaging and transport',
    logisticsBody: 'FCA or DAP terms are offered. Agree the named loading place for FCA; provide the full delivery address for DAP. Packaging, net weight, loading and unloading arrangements and transport cost are confirmed in the quotation.',
    quoteTitle: 'Request a quotation for this batch',
    quoteBody: 'Provide your required quantity, destination and postcode, timing and production requirements. The enquiry already includes the offer reference, material and published quantity.',
    unavailable: 'This offer is no longer active.',
  },
  it: {
    details: 'Dettagli dell’offerta', reference: 'Riferimento dell’offerta', price: 'Prezzo', onRequest: 'Su richiesta',
    availability: 'Quantità pubblicata: 22 t. Quantità residua e data di spedizione vengono confermate nel preventivo.',
    technicalTitle: 'Dati tecnici e campionatura',
    technicalBody: 'Per la produzione di film o lastre concordiamo i requisiti e l’eventuale campionatura. Richiedete foto del lotto effettivo e la scheda tecnica o analisi disponibile. IV, umidità, granulometria e contaminazioni devono essere confermate per il singolo lotto.',
    logisticsTitle: 'Imballaggio e trasporto',
    logisticsBody: 'Sono previste rese FCA o DAP. Per FCA concordiamo il luogo di carico; per DAP serve l’indirizzo completo di consegna. Imballaggio, peso netto, modalità di carico e scarico e costo del trasporto vengono confermati nel preventivo.',
    quoteTitle: 'Richiedete un preventivo per questo lotto',
    quoteBody: 'Indicate quantità richiesta, destinazione e CAP, tempistiche e requisiti produttivi. La richiesta include già riferimento dell’offerta, materiale e quantità pubblicata.',
    unavailable: 'Questa offerta non è più attiva.',
  },
  hu: {
    details: 'Az ajánlat részletei', reference: 'Ajánlat azonosítója', price: 'Ár', onRequest: 'Ajánlatkérésre',
    availability: 'Közzétett mennyiség: 22 t. A fennmaradó mennyiséget és a feladás időpontját az árajánlatban erősítjük meg.',
    technicalTitle: 'Műszaki adatok és mintavétel',
    technicalBody: 'Fólia- vagy lemezgyártáshoz először egyeztetjük a követelményeket és a mintavételt. Kérjen fényképeket a konkrét tételről, valamint rendelkezésre álló műszaki adatlapot vagy vizsgálati eredményt. Az IV, nedvesség, szemcseméret és szennyeződések értékeit tételenként kell megerősíteni.',
    logisticsTitle: 'Csomagolás és szállítás',
    logisticsBody: 'FCA vagy DAP feltételek kérhetők. FCA esetén egyeztetjük a megnevezett rakodási helyet; DAP esetén a teljes szállítási cím szükséges. A csomagolást, nettó tömeget, rakodási feltételeket és fuvardíjat az árajánlatban erősítjük meg.',
    quoteTitle: 'Kérjen árajánlatot erre a tételre',
    quoteBody: 'Adja meg a kívánt mennyiséget, a célállomást irányítószámmal, az időzítést és a gyártási követelményeket. Az ajánlat azonosítóját, az anyagot és a közzétett mennyiséget már kitöltöttük.',
    unavailable: 'Ez az ajánlat már nem aktív.',
  },
  hr: {
    details: 'Detalji ponude', reference: 'Referenca ponude', price: 'Cijena', onRequest: 'Na upit',
    availability: 'Objavljena količina: 22 t. Preostalu količinu i datum otpreme potvrđujemo u ponudi.',
    technicalTitle: 'Tehnički podaci i uzorkovanje',
    technicalBody: 'Za proizvodnju folija ili ploča usklađujemo potrebna svojstva i eventualno uzorkovanje. Zatražite fotografije konkretne šarže te raspoloživi tehnički list ili analizu. IV, vlaga, veličina čestica i nečistoće potvrđuju se za svaku šaržu.',
    logisticsTitle: 'Pakiranje i prijevoz',
    logisticsBody: 'Predviđeni su pariteti FCA ili DAP. Za FCA dogovaramo imenovano mjesto utovara; za DAP je potrebna puna adresa dostave. Pakiranje, neto masu, uvjete utovara i istovara te cijenu prijevoza potvrđujemo u ponudi.',
    quoteTitle: 'Zatražite ponudu za ovu šaržu',
    quoteBody: 'Navedite željenu količinu, odredište s poštanskim brojem, termin i zahtjeve proizvodnje. Upit već sadrži referencu ponude, materijal i objavljenu količinu.',
    unavailable: 'Ova ponuda više nije aktivna.',
  },
  cs: {
    details: 'Podrobnosti nabídky', reference: 'Reference nabídky', price: 'Cena', onRequest: 'Na dotaz',
    availability: 'Zveřejněné množství: 22 t. Zbývající množství a termín expedice potvrdíme v cenové nabídce.',
    technicalTitle: 'Technické údaje a vzorkování',
    technicalBody: 'Pro výrobu fólií nebo desek nejprve sladíme požadavky a případné vzorkování. Vyžádejte si fotografie konkrétní šarže a dostupný technický list nebo rozbor. IV, vlhkost, velikost částic a nečistoty je třeba potvrdit pro danou šarži.',
    logisticsTitle: 'Balení a doprava',
    logisticsBody: 'Nabízíme podmínky FCA nebo DAP. Pro FCA dohodneme jmenované místo nakládky; pro DAP potřebujeme úplnou dodací adresu. Balení, čistou hmotnost, nakládku, vykládku a cenu dopravy potvrdíme v nabídce.',
    quoteTitle: 'Poptat tuto šarži',
    quoteBody: 'Uveďte požadované množství, místo dodání s PSČ, termín a výrobní požadavky. Poptávka již obsahuje referenci nabídky, materiál a zveřejněné množství.',
    unavailable: 'Tato nabídka již není aktivní.',
  },
  sk: {
    details: 'Podrobnosti ponuky', reference: 'Referencia ponuky', price: 'Cena', onRequest: 'Na dopyt',
    availability: 'Zverejnené množstvo: 22 t. Zostávajúce množstvo a termín expedície potvrdíme v cenovej ponuke.',
    technicalTitle: 'Technické údaje a vzorkovanie',
    technicalBody: 'Pre výrobu fólií alebo dosiek najprv zosúladíme požiadavky a prípadné vzorkovanie. Vyžiadajte si fotografie konkrétnej šarže a dostupný technický list alebo rozbor. IV, vlhkosť, veľkosť častíc a nečistoty treba potvrdiť pre danú šaržu.',
    logisticsTitle: 'Balenie a doprava',
    logisticsBody: 'Ponúkame podmienky FCA alebo DAP. Pre FCA dohodneme menované miesto nakládky; pre DAP potrebujeme úplnú dodaciu adresu. Balenie, čistú hmotnosť, nakládku, vykládku a cenu dopravy potvrdíme v ponuke.',
    quoteTitle: 'Dopyt na túto šaržu',
    quoteBody: 'Uveďte požadované množstvo, miesto dodania s PSČ, termín a výrobné požiadavky. Dopyt už obsahuje referenciu ponuky, materiál a zverejnené množstvo.',
    unavailable: 'Táto ponuka už nie je aktívna.',
  },
  sr: {
    details: 'Detalji ponude', reference: 'Referenca ponude', price: 'Cena', onRequest: 'Na upit',
    availability: 'Objavljena količina: 22 t. Preostalu količinu i datum otpreme potvrđujemo u ponudi.',
    technicalTitle: 'Tehnički podaci i uzorkovanje',
    technicalBody: 'Za proizvodnju folija ili ploča usklađujemo potrebna svojstva i eventualno uzorkovanje. Zatražite fotografije konkretne šarže i raspoloživi tehnički list ili analizu. IV, vlaga, veličina čestica i nečistoće potvrđuju se za svaku šaržu.',
    logisticsTitle: 'Pakovanje i prevoz',
    logisticsBody: 'Predviđeni su pariteti FCA ili DAP. Za FCA dogovaramo imenovano mesto utovara; za DAP je potrebna puna adresa isporuke. Pakovanje, neto masu, uslove utovara i istovara i cenu prevoza potvrđujemo u ponudi.',
    quoteTitle: 'Zatražite ponudu za ovu šaržu',
    quoteBody: 'Navedite željenu količinu, odredište sa poštanskim brojem, termin i zahteve proizvodnje. Upit već sadrži referencu ponude, materijal i objavljenu količinu.',
    unavailable: 'Ova ponuda više nije aktivna.',
  },
  de: {
    details: 'Angebotsdetails', reference: 'Angebotsreferenz', price: 'Preis', onRequest: 'Auf Anfrage',
    availability: 'Veröffentlichte Menge: 22 t. Restmenge und Versandtermin bestätigen wir mit dem Angebot.',
    technicalTitle: 'Technische Daten und Bemusterung',
    technicalBody: 'Für die Verarbeitung zu Folien oder Platten stimmen wir Anforderungen und eine mögliche Bemusterung ab. Fragen Sie Fotos der konkreten Partie und vorhandene Datenblätter oder Analysen an. IV, Feuchte, Korngröße und Verunreinigungen müssen für diese Partie bestätigt werden.',
    logisticsTitle: 'Verpackung und Transport',
    logisticsBody: 'Angeboten werden FCA oder DAP. Für FCA wird der benannte Ladeort vereinbart; für DAP benötigen wir die vollständige Lieferadresse. Verpackung, Nettogewicht, Be- und Entladung sowie Transportkosten werden im Angebot bestätigt.',
    quoteTitle: 'Angebot für diese Partie anfordern',
    quoteBody: 'Nennen Sie Bedarfsmenge, Lieferort mit Postleitzahl, Wunschtermin und Produktionsanforderungen. Referenz, Material und veröffentlichte Menge sind in der Anfrage bereits eingetragen.',
    unavailable: 'Dieses Angebot ist nicht mehr aktiv.',
  },
};

export function getOfferDetailsCopy(locale: string): OfferDetailsCopy {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const copy = copies[language] ?? copies.en;
  if (locale.toLowerCase() === 'de-at') return {
    ...copy,
    quoteTitle: 'Diese Partie für Ihre Verarbeitung in Österreich anfragen',
    quoteBody: 'Für eine Lieferung nach Österreich nennen Sie Zieladresse, Warenannahme und Entlademöglichkeiten. Ergänzen Sie Bedarfsmenge, Anwendung und Terminwunsch. GAS Minerali in Koper stimmt Material und Transport für diese konkrete Partie mit Ihnen ab.',
  };
  if (locale.toLowerCase() === 'de-de') return {
    ...copy,
    quoteTitle: 'Diese Partie für Ihren deutschen Produktionsstandort anfragen',
    quoteBody: 'Teilen Sie Lieferort und Postleitzahl in Deutschland, benötigte Menge und Anforderungen Ihrer Folien- oder Plattenproduktion mit. Mit Warenannahmezeiten und gewünschtem Termin kann GAS Minerali in Koper Material und Transport gemeinsam kalkulieren.',
  };
  return copy;
}
