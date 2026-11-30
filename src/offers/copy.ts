type OffersCopy = {
  nav: string; heading: string; intro: string; title: string; available: string;
  ready: string; quantity: string; colour: string; clear: string; terms: string;
  use: string; application: string; published: string; today: string; inquiry: string;
};

const copies: Record<string, OffersCopy> = {
  sl: {
    nav: 'Aktualne ponudbe', heading: 'Aktualne ponudbe', intro: 'PET materiali, ki so trenutno na voljo za prodajo.',
    title: 'Prozorni mlevec PET predform', available: 'Na voljo', ready: 'Pripravljeno za odpremo',
    quantity: 'Količina', colour: 'Barva', clear: 'Prozorna', terms: 'Pariteta',
    use: 'Namen uporabe', application: 'Za izdelavo folij ali plošč', published: 'Objavljeno', today: 'Objavljeno danes', inquiry: 'Povprašajte za to ponudbo',
  },
  en: {
    nav: 'Current offers', heading: 'Current offers', intro: 'PET materials currently available for sale.',
    title: 'Clear PET preform regrind', available: 'Available', ready: 'Ready to ship',
    quantity: 'Quantity', colour: 'Colour', clear: 'Clear', terms: 'Delivery terms',
    use: 'Application', application: 'For film or sheet production', published: 'Published', today: 'Published today', inquiry: 'Enquire about this offer',
  },
  it: {
    nav: 'Offerte attuali', heading: 'Offerte attuali', intro: 'Materiali PET attualmente disponibili per la vendita.',
    title: 'Macinato di preforme PET trasparente', available: 'Disponibile', ready: 'Pronto per la spedizione',
    quantity: 'Quantità', colour: 'Colore', clear: 'Trasparente', terms: 'Resa',
    use: 'Applicazione', application: 'Per la produzione di film o lastre', published: 'Pubblicato', today: 'Pubblicato oggi', inquiry: 'Richiedi questa offerta',
  },
  hu: {
    nav: 'Aktuális ajánlatok', heading: 'Aktuális ajánlatok', intro: 'Jelenleg értékesítésre elérhető PET alapanyagok.',
    title: 'Átlátszó PET előforma-darálék', available: 'Elérhető', ready: 'Szállításra kész',
    quantity: 'Mennyiség', colour: 'Szín', clear: 'Átlátszó', terms: 'Szállítási feltételek',
    use: 'Felhasználás', application: 'Fólia- vagy lemezgyártáshoz', published: 'Közzétéve', today: 'Ma közzétéve', inquiry: 'Érdeklődés az ajánlatról',
  },
  hr: {
    nav: 'Aktualne ponude', heading: 'Aktualne ponude', intro: 'PET materijali trenutačno dostupni za prodaju.',
    title: 'Prozirni mljeveni PET predoblici', available: 'Dostupno', ready: 'Spremno za otpremu',
    quantity: 'Količina', colour: 'Boja', clear: 'Prozirna', terms: 'Paritet',
    use: 'Namjena', application: 'Za proizvodnju folija ili ploča', published: 'Objavljeno', today: 'Objavljeno danas', inquiry: 'Pošaljite upit za ovu ponudu',
  },
  cs: {
    nav: 'Aktuální nabídky', heading: 'Aktuální nabídky', intro: 'PET materiály aktuálně dostupné k prodeji.',
    title: 'Čirá drť z PET preforem', available: 'K dispozici', ready: 'Připraveno k expedici',
    quantity: 'Množství', colour: 'Barva', clear: 'Čirá', terms: 'Dodací podmínky',
    use: 'Použití', application: 'Pro výrobu fólií nebo desek', published: 'Zveřejněno', today: 'Zveřejněno dnes', inquiry: 'Poptat tuto nabídku',
  },
  sk: {
    nav: 'Aktuálne ponuky', heading: 'Aktuálne ponuky', intro: 'PET materiály aktuálne dostupné na predaj.',
    title: 'Číra drvina z PET predliskov', available: 'K dispozícii', ready: 'Pripravené na expedíciu',
    quantity: 'Množstvo', colour: 'Farba', clear: 'Číra', terms: 'Dodacie podmienky',
    use: 'Použitie', application: 'Na výrobu fólií alebo dosiek', published: 'Zverejnené', today: 'Zverejnené dnes', inquiry: 'Dopyt k tejto ponuke',
  },
  sr: {
    nav: 'Aktuelne ponude', heading: 'Aktuelne ponude', intro: 'PET materijali trenutno dostupni za prodaju.',
    title: 'Providne mlevene PET predforme', available: 'Dostupno', ready: 'Spremno za otpremu',
    quantity: 'Količina', colour: 'Boja', clear: 'Providna', terms: 'Paritet',
    use: 'Namena', application: 'Za proizvodnju folija ili ploča', published: 'Objavljeno', today: 'Objavljeno danas', inquiry: 'Pošaljite upit za ovu ponudu',
  },
  de: {
    nav: 'Aktuelle Angebote', heading: 'Aktuelle Angebote', intro: 'Aktuell zum Verkauf verfügbare PET-Materialien.',
    title: 'Transparentes PET-Preform-Mahlgut', available: 'Verfügbar', ready: 'Versandbereit',
    quantity: 'Menge', colour: 'Farbe', clear: 'Transparent', terms: 'Lieferbedingungen',
    use: 'Anwendung', application: 'Für die Herstellung von Folien oder Platten', published: 'Veröffentlicht', today: 'Heute veröffentlicht', inquiry: 'Dieses Angebot anfragen',
  },
};

export function getOffersCopy(language: string): OffersCopy { return copies[language] ?? copies.en; }
