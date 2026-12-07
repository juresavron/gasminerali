import { REGIONAL_GUIDES } from './regional-guide';

export interface PetGuideCopy {
  title: string;
  definition: string;
  forms: string;
  buyLink: string;
  sellLink: string;
  buyingTitle: string;
  questions: { q: string; a: string }[];
}

const guides: Record<string, PetGuideCopy> = {
  sl: {
    title: 'Kaj je PET plastika?',
    definition: 'PET oziroma polietilen tereftalat je plastika, ki se uporablja tudi za plastenke, embalažo, folije in povezovalne trakove. Reciklirani PET (rPET) je surovina za nadaljnjo predelavo; primernost je odvisna od izvora in lastnosti posamezne serije.',
    forms: 'GAS Minerali odkupuje in prodaja PET kosmiče ter mlete PET predoblike oziroma PET mlevec. Cele PET predoblike odkupujemo. Za nakup surovine primerjajte obliko materiala, barvo, IV, vlago in nečistoče, ne samo cene na tono.',
    buyLink: 'Nakup PET plastike: kosmiči in mlevec',
    sellLink: 'Odkup PET plastike in predoblik',
    buyingTitle: 'Nakup PET plastike: cena, kakovost in dostava',
    questions: [
      { q: 'Kakšna je cena PET plastike na tono?', a: 'Cena PET kosmičev in mletih predoblik je odvisna od izvora, barve, kakovosti, količine in dogovorjene dostave. Za primerljivo ponudbo navedite količino v tonah, uporabo, zahtevano specifikacijo in kraj dostave. Ceno in razpoložljivost potrdimo za konkretno serijo.' },
      { q: 'Kaj preveriti pred nakupom PET kosmičev ali mlevca?', a: 'Uskladite izvor, način obdelave, barvo, IV z metodo merjenja, vlago, nečistoče in pakiranje. Povejte, ali bo material namenjen folijam, ploščam ali povezovalnim trakovom. Zahteve za vzorec in tehnično dokumentacijo navedite v povpraševanju; primernosti za stik z živili ne predpostavljajte.' },
      { q: 'Kako se dogovorimo za prevzem ali dostavo?', a: 'Navedite želeno količino, naslov dostave in termin. Aktualne ponudbe prikazujejo objavljene količine ter pogoje, kot sta FCA ali DAP. Nakladalno mesto, prevoz, rok in razpoložljivost uskladimo pred potrditvijo naročila. Cele predoblike so predmet odkupa, ne naše prodajne ponudbe.' },
    ],
  },
  en: {
    title: 'What is PET plastic?',
    definition: 'PET, or polyethylene terephthalate, is a plastic used in bottles, packaging, film and strapping. Recycled PET (rPET) is a raw material for further processing; suitability depends on the origin and properties of each lot.',
    forms: 'GAS Minerali buys and sells PET flakes and PET preform regrind. We purchase intact PET preforms. When buying raw material, compare form, colour, intrinsic viscosity (IV), moisture and contamination alongside the price per tonne.',
    buyLink: 'Buy PET plastic: flakes and preform regrind',
    sellLink: 'Sell PET plastic and preforms',
    buyingTitle: 'Buying PET plastic: price, quality and delivery',
    questions: [
      { q: 'What is the price of PET plastic per tonne?', a: 'PET flakes and preform regrind prices depend on origin, colour, quality, quantity and delivery terms. Include the quantity in tonnes, intended use, required specification and delivery location in your enquiry. Price and availability are confirmed for a specific lot.' },
      { q: 'What should I check before buying PET flakes or regrind?', a: 'Agree on origin, processing method, colour, IV and its test method, moisture, contamination and packaging. Specify whether the material is for film, sheets or strapping. Include sample and technical-documentation requirements in your enquiry; do not assume food-contact suitability.' },
      { q: 'How do we arrange collection or delivery?', a: 'Provide the quantity, delivery address and required date. Current offers show published quantities and terms such as FCA or DAP. Loading location, transport, timing and availability are agreed before order confirmation. Intact preforms are purchased by us, rather than offered for sale.' },
    ],
  },
  it: {
    title: 'Che cos’è la plastica PET?',
    definition: 'Il PET, polietilene tereftalato, è una plastica utilizzata per bottiglie, imballaggi, film e reggette. Il PET riciclato (rPET) è una materia prima per ulteriori lavorazioni: l’idoneità dipende dall’origine e dalle caratteristiche di ogni lotto.',
    forms: 'GAS Minerali acquista e vende scaglie PET e macinato di preforme PET. Acquistiamo anche preforme PET intere. Per scegliere la materia prima, confrontate forma, colore, viscosità intrinseca (IV), umidità e contaminanti oltre al prezzo per tonnellata.',
    buyLink: 'Acquisto di plastica PET: scaglie e macinato',
    sellLink: 'Vendere plastica PET e preforme',
    buyingTitle: 'Acquistare plastica PET: prezzo, qualità e consegna',
    questions: [
      { q: 'Qual è il prezzo della plastica PET per tonnellata?', a: 'Il prezzo di scaglie PET e macinato di preforme dipende da origine, colore, qualità, quantità e condizioni di consegna. Indicate tonnellate, impiego, specifica richiesta e destinazione. Prezzo e disponibilità vengono confermati per il singolo lotto.' },
      { q: 'Cosa verificare prima di acquistare scaglie o macinato PET?', a: 'Concordate origine, lavorazione, colore, IV e metodo di prova, umidità, contaminanti e imballaggio. Specificate l’impiego per film, lastre o reggette e le esigenze di campionatura e documentazione tecnica. L’idoneità al contatto alimentare non va presunta.' },
      { q: 'Come concordare ritiro o consegna?', a: 'Indicate quantità, indirizzo e data richiesta. Le offerte attuali riportano quantità pubblicate e condizioni come FCA o DAP. Luogo di carico, trasporto, tempi e disponibilità vengono concordati prima della conferma. Le preforme intere sono oggetto di acquisto da parte nostra, non di vendita.' },
    ],
  },
  hr: {
    title: 'Što je PET plastika?',
    definition: 'PET, odnosno polietilen tereftalat, plastika je koja se koristi za boce, ambalažu, folije i trake za vezivanje. Reciklirani PET (rPET) sirovina je za daljnju preradu; prikladnost ovisi o podrijetlu i svojstvima svake šarže.',
    forms: 'GAS Minerali otkupljuje i prodaje PET pahuljice i mljevene PET predforme. Cijele PET predforme otkupljujemo. Pri kupnji usporedite oblik, boju, intrinzičnu viskoznost (IV), vlagu i nečistoće, uz cijenu po toni.',
    buyLink: 'Kupnja PET plastike: pahuljice i mljevene predforme',
    sellLink: 'Otkup PET plastike i predformi',
    buyingTitle: 'Kupnja PET plastike: cijena, kvaliteta i dostava',
    questions: [
      { q: 'Kolika je cijena PET plastike po toni?', a: 'Cijena PET pahuljica i mljevenih predformi ovisi o podrijetlu, boji, kvaliteti, količini i uvjetima dostave. Navedite količinu u tonama, namjenu, specifikaciju i odredište. Cijenu i raspoloživost potvrđujemo za konkretnu šaržu.' },
      { q: 'Što provjeriti prije kupnje PET pahuljica ili mljevenih predformi?', a: 'Uskladite podrijetlo, obradu, boju, IV i metodu ispitivanja, vlagu, nečistoće i pakiranje. Navedite namjenu za folije, ploče ili trake te zahtjeve za uzorkom i tehničkom dokumentacijom. Prikladnost za kontakt s hranom ne treba pretpostavljati.' },
      { q: 'Kako dogovaramo preuzimanje ili dostavu?', a: 'Navedite količinu, adresu i željeni rok. Aktualne ponude prikazuju objavljene količine i uvjete poput FCA ili DAP. Mjesto utovara, prijevoz, rok i raspoloživost usklađujemo prije potvrde narudžbe. Cijele predforme otkupljujemo, ne nudimo ih na prodaju.' },
    ],
  },
  de: {
    title: 'Was ist PET-Kunststoff?',
    definition: 'PET, Polyethylenterephthalat, ist ein Kunststoff für Flaschen, Verpackungen, Folien und Umreifungsbänder. Recyceltes PET (rPET) dient als Rohstoff zur Weiterverarbeitung. Die Eignung hängt von Herkunft und Eigenschaften der jeweiligen Charge ab.',
    forms: 'GAS Minerali kauft und verkauft PET-Flakes und Preform-Mahlgut. Ganze PET-Preforms kaufen wir an. Vergleichen Sie beim Rohstoffeinkauf neben dem Tonnenpreis auch Materialform, Farbe, intrinsische Viskosität (IV), Feuchte und Verunreinigungen.',
    buyLink: 'PET-Kunststoff kaufen: Flakes und Mahlgut',
    sellLink: 'PET-Kunststoff und Preforms verkaufen',
    buyingTitle: 'PET-Kunststoff kaufen: Preis, Qualität und Lieferung',
    questions: [
      { q: 'Was kostet PET-Kunststoff pro Tonne?', a: 'Der Preis für PET-Flakes und Preform-Mahlgut hängt von Herkunft, Farbe, Qualität, Menge und Lieferbedingungen ab. Nennen Sie Tonnenmenge, Anwendung, Spezifikation und Lieferort. Preis und Verfügbarkeit werden für die konkrete Charge bestätigt.' },
      { q: 'Was ist vor dem Kauf von PET-Flakes oder Mahlgut zu prüfen?', a: 'Stimmen Sie Herkunft, Aufbereitung, Farbe, IV samt Prüfverfahren, Feuchte, Verunreinigungen und Verpackung ab. Nennen Sie die Anwendung für Folien, Platten oder Umreifungsbänder sowie Anforderungen an Muster und technische Unterlagen. Eine Eignung für Lebensmittelkontakt darf nicht vorausgesetzt werden.' },
      { q: 'Wie vereinbaren wir Abholung oder Lieferung?', a: 'Teilen Sie Menge, Lieferadresse und Wunschtermin mit. Aktuelle Angebote nennen veröffentlichte Mengen und Bedingungen wie FCA oder DAP. Ladeort, Transport, Termin und Verfügbarkeit werden vor Auftragsbestätigung abgestimmt. Ganze Preforms kaufen wir an; sie gehören nicht zu unserem Verkaufsangebot.' },
    ],
  },
  hu: {
    title: 'Mi a PET műanyag?',
    definition: 'A PET, azaz polietilén-tereftalát palackokhoz, csomagolásokhoz, fóliákhoz és pántolószalagokhoz is használt műanyag. Az újrahasznosított PET (rPET) további feldolgozás alapanyaga; alkalmassága az adott tétel eredetétől és tulajdonságaitól függ.',
    forms: 'A GAS Minerali PET-pelyhet és PET-előforma-darálékot vásárol és értékesít. Egész PET-előformákat felvásárolunk. Vásárláskor a tonnánkénti ár mellett hasonlítsa össze az anyagformát, színt, IV-értéket, nedvességet és szennyeződéseket.',
    buyLink: 'PET műanyag vásárlása: pehely és darálék',
    sellLink: 'PET műanyag és előformák felvásárlása',
    buyingTitle: 'PET műanyag vásárlása: ár, minőség és szállítás',
    questions: [
      { q: 'Mennyibe kerül a PET műanyag tonnánként?', a: 'A PET-pehely és előforma-darálék ára az eredettől, színtől, minőségtől, mennyiségtől és szállítási feltételektől függ. Adja meg a tonnában kifejezett mennyiséget, felhasználást, specifikációt és szállítási helyet. Az árat és elérhetőséget az adott tételre erősítjük meg.' },
      { q: 'Mit ellenőrizzek PET-pehely vagy darálék vásárlása előtt?', a: 'Egyeztesse az eredetet, feldolgozást, színt, IV-értéket és mérési módszert, nedvességet, szennyeződéseket és csomagolást. Jelezze, hogy fóliához, lemezhez vagy pántolószalaghoz kell az anyag, és kér-e mintát vagy műszaki dokumentációt. Az élelmiszerrel érintkező alkalmazásra való alkalmasság nem feltételezhető.' },
      { q: 'Hogyan egyeztetjük az átvételt vagy szállítást?', a: 'Adja meg a mennyiséget, címet és kért időpontot. Az aktuális ajánlatok feltüntetik a közzétett mennyiséget és például az FCA vagy DAP feltételeket. A rakodási helyet, fuvarozást, határidőt és elérhetőséget a rendelés megerősítése előtt egyeztetjük. Egész előformákat felvásárolunk, nem értékesítünk.' },
    ],
  },
  cs: {
    title: 'Co je PET plast?',
    definition: 'PET neboli polyethylentereftalát je plast používaný na lahve, obaly, fólie a vázací pásky. Recyklovaný PET (rPET) je surovina pro další zpracování; vhodnost závisí na původu a vlastnostech konkrétní šarže.',
    forms: 'GAS Minerali vykupuje a prodává PET vločky a drť z PET předlisků. Celé PET předlisky vykupujeme. Při nákupu porovnávejte vedle ceny za tunu také formu materiálu, barvu, vnitřní viskozitu (IV), vlhkost a nečistoty.',
    buyLink: 'Nákup PET plastu: vločky a drť z předlisků',
    sellLink: 'Výkup PET plastu a předlisků',
    buyingTitle: 'Nákup PET plastu: cena, kvalita a doprava',
    questions: [
      { q: 'Jaká je cena PET plastu za tunu?', a: 'Cena PET vloček a drti z předlisků závisí na původu, barvě, kvalitě, množství a dodacích podmínkách. Uveďte množství v tunách, použití, specifikaci a místo dodání. Cenu a dostupnost potvrzujeme pro konkrétní šarži.' },
      { q: 'Co ověřit před nákupem PET vloček nebo drti?', a: 'Dohodněte původ, způsob zpracování, barvu, IV a metodu měření, vlhkost, nečistoty a balení. Uveďte použití na fólie, desky či vázací pásky a požadavky na vzorek a technickou dokumentaci. Vhodnost pro styk s potravinami nelze předpokládat.' },
      { q: 'Jak dohodneme odběr nebo dopravu?', a: 'Uveďte množství, dodací adresu a požadovaný termín. Aktuální nabídky uvádějí zveřejněné množství a podmínky jako FCA nebo DAP. Místo nakládky, dopravu, termín a dostupnost dohodneme před potvrzením objednávky. Celé předlisky vykupujeme, nenabízíme je k prodeji.' },
    ],
  },
  sk: {
    title: 'Čo je PET plast?',
    definition: 'PET čiže polyetyléntereftalát je plast používaný na fľaše, obaly, fólie a viazacie pásky. Recyklovaný PET (rPET) je surovina na ďalšie spracovanie; vhodnosť závisí od pôvodu a vlastností konkrétnej šarže.',
    forms: 'GAS Minerali vykupuje a predáva PET vločky a drť z PET predliskov. Celé PET predlisky vykupujeme. Pri nákupe porovnávajte okrem ceny za tonu aj formu materiálu, farbu, vnútornú viskozitu (IV), vlhkosť a nečistoty.',
    buyLink: 'Nákup PET plastu: vločky a drť z predliskov',
    sellLink: 'Výkup PET plastu a predliskov',
    buyingTitle: 'Nákup PET plastu: cena, kvalita a doprava',
    questions: [
      { q: 'Aká je cena PET plastu za tonu?', a: 'Cena PET vločiek a drte z predliskov závisí od pôvodu, farby, kvality, množstva a dodacích podmienok. Uveďte množstvo v tonách, použitie, špecifikáciu a miesto dodania. Cenu a dostupnosť potvrdzujeme pre konkrétnu šaržu.' },
      { q: 'Čo overiť pred nákupom PET vločiek alebo drte?', a: 'Dohodnite pôvod, spôsob spracovania, farbu, IV a metódu merania, vlhkosť, nečistoty a balenie. Uveďte použitie na fólie, dosky či viazacie pásky a požiadavky na vzorku a technickú dokumentáciu. Vhodnosť na styk s potravinami nemožno predpokladať.' },
      { q: 'Ako dohodneme odber alebo dopravu?', a: 'Uveďte množstvo, dodaciu adresu a požadovaný termín. Aktuálne ponuky uvádzajú zverejnené množstvo a podmienky ako FCA alebo DAP. Miesto nakládky, dopravu, termín a dostupnosť dohodneme pred potvrdením objednávky. Celé predlisky vykupujeme, neponúkame ich na predaj.' },
    ],
  },
  sr: {
    title: 'Šta je PET plastika?',
    definition: 'PET, odnosno polietilen tereftalat, plastika je koja se koristi za boce, ambalažu, folije i trake za vezivanje. Reciklirani PET (rPET) je sirovina za dalju preradu; pogodnost zavisi od porekla i svojstava svake šarže.',
    forms: 'GAS Minerali otkupljuje i prodaje PET pahuljice i mlevene PET predforme. Cele PET predforme otkupljujemo. Pri kupovini uporedite oblik, boju, intrinzičnu viskoznost (IV), vlagu i nečistoće, pored cene po toni.',
    buyLink: 'Kupovina PET plastike: pahuljice i mlevene predforme',
    sellLink: 'Otkup PET plastike i predformi',
    buyingTitle: 'Kupovina PET plastike: cena, kvalitet i isporuka',
    questions: [
      { q: 'Kolika je cena PET plastike po toni?', a: 'Cena PET pahuljica i mlevenih predformi zavisi od porekla, boje, kvaliteta, količine i uslova isporuke. Navedite količinu u tonama, namenu, specifikaciju i odredište. Cenu i raspoloživost potvrđujemo za konkretnu šaržu.' },
      { q: 'Šta proveriti pre kupovine PET pahuljica ili mlevenih predformi?', a: 'Uskladite poreklo, obradu, boju, IV i metodu ispitivanja, vlagu, nečistoće i pakovanje. Navedite namenu za folije, ploče ili trake, kao i zahteve za uzorkom i tehničkom dokumentacijom. Pogodnost za kontakt sa hranom ne treba pretpostavljati.' },
      { q: 'Kako dogovaramo preuzimanje ili isporuku?', a: 'Navedite količinu, adresu i željeni rok. Aktuelne ponude prikazuju objavljene količine i uslove poput FCA ili DAP. Mesto utovara, prevoz, rok i raspoloživost usklađujemo pre potvrde narudžbine. Cele predforme otkupljujemo, ne nudimo ih na prodaju.' },
    ],
  },
};

export function getPetGuide(language: string): PetGuideCopy {
  const locale = language.toLowerCase().replace('_', '-');
  return Object.hasOwn(REGIONAL_GUIDES, locale) ? REGIONAL_GUIDES[locale] : guides[locale.split('-')[0]] ?? guides.en;
}
