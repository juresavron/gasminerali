import { getAnalyticsPrivacy } from '../analytics/privacy';
import { getNewsletterCopy } from '../newsletter/copy';
import { getAttachmentPrivacy } from '../attachments/copy';
export type PrivacyCopy = {
  linkLabel: string;
  opensInNewTab: string;
  title: string;
  backLabel: string;
  draftLabel: string;
  draftNotice: string;
  controllerHeading: string;
  nameLabel: string;
  addressLabel: string;
  emailLabel: string;
  intro: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
};

const notices: Record<string, PrivacyCopy> = {
  "en": {
    "linkLabel": "Privacy",
    "opensInNewTab": "Opens in a new tab",
    "title": "Privacy notice",
    "backLabel": "Back to Gas Minerali",
    "draftLabel": "Draft",
    "draftNotice": "This notice is a draft. The business address and privacy contact must be completed and the notice reviewed before publication. Missing controller details are listed below.",
    "controllerHeading": "Data controller",
    "nameLabel": "Legal name",
    "addressLabel": "Address",
    "emailLabel": "Privacy contact",
    "intro": "This notice explains how Gas Minerali handles personal data in PET material offers and inquiries.",
    "sections": [
      {
        "heading": "Information in an inquiry",
        "paragraphs": [
          "We process the company, contact person, business email, country, material, quantity, frequency, collection or delivery location and timing, colour, supplier type or application, and any optional notes you provide. The market, language, submission time, reference and handling status support administration."
        ]
      },
      {
        "heading": "Purpose and legal basis",
        "paragraphs": [
          "We use these details to assess offers and requirements, discuss specifications and commercial terms, and reply. For an individual requesting steps towards a contract, the basis is pre-contractual processing under GDPR Article 6(1)(b). For contacts representing a company, the basis is our legitimate interest in handling B2B requests and business correspondence under Article 6(1)(f)."
        ]
      },
      {
        "heading": "Access and infrastructure",
        "paragraphs": [
          "Inquiries are not publicly listed. Access to the internal inbox is restricted to authorised staff. For production, the application is set up to use Cloudflare for website hosting and Supabase for inquiry storage and administrator authentication. Infrastructure providers also process the technical connection data needed to deliver and secure their services."
        ]
      },
      {
        "heading": "Retention",
        "paragraphs": [
          "Retention depends on whether the inquiry is active, whether it leads to a business relationship, and applicable recordkeeping or legal-claim requirements. An inquiry is not a subscription to marketing messages."
        ]
      },
      {
        "heading": "Your rights",
        "paragraphs": [
          "Where applicable, you may request access, correction, deletion, restriction or portability of your personal data, and object to processing based on legitimate interests. Contact the business using the privacy contact above. You may also complain to the competent data protection authority."
        ]
      },
      {
        "heading": "Browser storage and tracking",
        "paragraphs": [
          "Public pages do not implement advertising or analytics tracking, and no visitor account is required to inquire. Unsubmitted form details remain in the open form. Administrator sign-in uses essential browser storage for the authentication session."
        ]
      }
    ]
  },
  "sl": {
    "linkLabel": "Zasebnost",
    "opensInNewTab": "Odpre se v novem zavihku",
    "title": "Obvestilo o zasebnosti",
    "backLabel": "Nazaj na Gas Minerali",
    "draftLabel": "Osnutek",
    "draftNotice": "To obvestilo je osnutek. Pred objavo je treba dopolniti naslov podjetja in kontakt za zasebnost ter pregledati obvestilo. Manjkajoči podatki upravljavca so navedeni spodaj.",
    "controllerHeading": "Upravljavec osebnih podatkov",
    "nameLabel": "Naziv podjetja",
    "addressLabel": "Naslov",
    "emailLabel": "Kontakt za zasebnost",
    "intro": "To obvestilo pojasnjuje obdelavo osebnih podatkov v ponudbah in povpraševanjih za PET materiale.",
    "sections": [
      {
        "heading": "Podatki v ponudbi ali povpraševanju",
        "paragraphs": [
          "Obdelujemo podjetje, kontaktno osebo, poslovni e-naslov, državo, material, količino, pogostost, lokacijo in termin prevzema ali dostave, barvo, vrsto dobavitelja oziroma namen uporabe ter neobvezne opombe. Za obravnavo se uporabljajo tudi trg, jezik, čas oddaje, referenca in status."
        ]
      },
      {
        "heading": "Namen in pravna podlaga",
        "paragraphs": [
          "Podatke uporabljamo za obravnavo ponudbe ali potreb, uskladitev specifikacije in komercialnih pogojev ter odgovor. Pri posamezniku, ki zahteva ukrepe pred sklenitvijo pogodbe, je podlaga člen 6(1)(b) GDPR. Pri kontaktih, ki zastopajo podjetje, je podlaga zakoniti interes za obravnavo poslovnih zahtev in korespondence po členu 6(1)(f)."
        ]
      },
      {
        "heading": "Dostop in infrastruktura",
        "paragraphs": [
          "Ponudbe in povpraševanja niso javno objavljena. Do interne mape imajo dostop pooblaščeni sodelavci. Za produkcijsko uporabo je aplikacija pripravljena za gostovanje pri Cloudflare ter shranjevanje povpraševanj in prijavo skrbnikov pri Supabase. Ponudniki infrastrukture obdelujejo tudi tehnične podatke povezave, potrebne za izvajanje in varovanje storitev."
        ]
      },
      {
        "heading": "Hramba",
        "paragraphs": [
          "Trajanje hrambe je odvisno od tega, ali je obravnava še odprta, ali nastane poslovno razmerje ter od veljavnih obveznosti hrambe in uveljavljanja pravnih zahtevkov. Oddaja povpraševanja ni prijava na tržna sporočila."
        ]
      },
      {
        "heading": "Vaše pravice",
        "paragraphs": [
          "Kadar so izpolnjeni pogoji, lahko zahtevate dostop, popravek, izbris, omejitev ali prenos osebnih podatkov ter ugovarjate obdelavi na podlagi zakonitega interesa. Uporabite zgornji kontakt za zasebnost. Pritožbo lahko vložite tudi pri pristojnem nadzornem organu za varstvo osebnih podatkov."
        ]
      },
      {
        "heading": "Shramba brskalnika in sledenje",
        "paragraphs": [
          "Javne strani ne izvajajo oglaševalskega ali analitičnega sledenja; za povpraševanje ni potreben uporabniški račun. Neposlani podatki ostanejo v odprtem obrazcu. Prijava skrbnika uporablja nujno shrambo brskalnika za prijavno sejo."
        ]
      }
    ]
  },
  "it": {
    "linkLabel": "Privacy",
    "opensInNewTab": "Si apre in una nuova scheda",
    "title": "Informativa sulla privacy",
    "backLabel": "Torna a Gas Minerali",
    "draftLabel": "Bozza",
    "draftNotice": "Questa informativa è una bozza. Prima della pubblicazione occorre completare indirizzo e contatto privacy dell’azienda e riesaminare il testo. I dati mancanti del titolare sono indicati sotto.",
    "controllerHeading": "Titolare del trattamento",
    "nameLabel": "Ragione sociale",
    "addressLabel": "Indirizzo",
    "emailLabel": "Contatto privacy",
    "intro": "Questa informativa descrive il trattamento dei dati personali nelle offerte e richieste di materiali PET.",
    "sections": [
      {
        "heading": "Dati della richiesta",
        "paragraphs": [
          "Trattiamo azienda, referente, email professionale, Paese, materiale, quantità, frequenza, luogo e tempi di ritiro o consegna, colore, tipo di fornitore o applicazione e note facoltative. Mercato, lingua, data di invio, riferimento e stato servono alla gestione."
        ]
      },
      {
        "heading": "Finalità e base giuridica",
        "paragraphs": [
          "Usiamo i dati per esaminare offerte e necessità, concordare specifiche e condizioni commerciali e rispondere. Per una persona che richiede misure precontrattuali, la base è l’articolo 6(1)(b) GDPR. Per i referenti aziendali, la base è il legittimo interesse alla gestione delle richieste B2B e della corrispondenza ai sensi dell’articolo 6(1)(f)."
        ]
      },
      {
        "heading": "Accesso e infrastruttura",
        "paragraphs": [
          "Le richieste non sono pubblicate. L’accesso alla casella interna è riservato al personale autorizzato. Per l’ambiente di produzione, l’applicazione è predisposta per Cloudflare come hosting e Supabase per l’archiviazione delle richieste e l’autenticazione degli amministratori. I fornitori trattano anche i dati tecnici di connessione necessari a erogare e proteggere i servizi."
        ]
      },
      {
        "heading": "Conservazione",
        "paragraphs": [
          "La conservazione dipende dall’attualità della richiesta, dall’eventuale rapporto commerciale e dagli obblighi applicabili di conservazione o tutela dei diritti. Una richiesta non costituisce iscrizione a messaggi di marketing."
        ]
      },
      {
        "heading": "Diritti",
        "paragraphs": [
          "Quando applicabile, potete richiedere accesso, rettifica, cancellazione, limitazione o portabilità dei dati e opporvi al trattamento basato sul legittimo interesse. Utilizzate il contatto privacy sopra indicato. Potete inoltre presentare reclamo all’autorità di controllo competente."
        ]
      },
      {
        "heading": "Memoria del browser e tracciamento",
        "paragraphs": [
          "Le pagine pubbliche non implementano tracciamento pubblicitario o analitico e non richiedono un account per inviare una richiesta. I dati non inviati rimangono nel modulo aperto. L’accesso degli amministratori utilizza la memoria del browser necessaria alla sessione di autenticazione."
        ]
      }
    ]
  },
  "hr": {
    "linkLabel": "Privatnost",
    "opensInNewTab": "Otvara se u novoj kartici",
    "title": "Obavijest o privatnosti",
    "backLabel": "Povratak na Gas Minerali",
    "draftLabel": "Nacrt",
    "draftNotice": "Ova je obavijest nacrt. Prije objave potrebno je dopuniti adresu tvrtke i kontakt za privatnost te pregledati tekst. Podaci voditelja obrade koji nedostaju navedeni su u nastavku.",
    "controllerHeading": "Voditelj obrade",
    "nameLabel": "Naziv tvrtke",
    "addressLabel": "Adresa",
    "emailLabel": "Kontakt za privatnost",
    "intro": "Ova obavijest opisuje obradu osobnih podataka u ponudama i upitima za PET materijale.",
    "sections": [
      {
        "heading": "Podaci u ponudi ili upitu",
        "paragraphs": [
          "Obrađujemo tvrtku, kontakt osobu, poslovnu e-adresu, državu, materijal, količinu, učestalost, mjesto i rok preuzimanja ili isporuke, boju, vrstu dobavljača ili namjenu te neobvezne napomene. Tržište, jezik, vrijeme slanja, referenca i status služe obradi zahtjeva."
        ]
      },
      {
        "heading": "Svrha i pravna osnova",
        "paragraphs": [
          "Podatke koristimo za razmatranje ponuda i potreba, usklađivanje specifikacija i komercijalnih uvjeta te odgovor. Za pojedinca koji traži predugovorne radnje osnova je članak 6(1)(b) GDPR-a. Za predstavnike tvrtki osnova je legitimni interes za obradu poslovnih zahtjeva i korespondencije prema članku 6(1)(f)."
        ]
      },
      {
        "heading": "Pristup i infrastruktura",
        "paragraphs": [
          "Upiti se ne objavljuju javno. Pristup internoj ulaznoj pošti ograničen je na ovlaštene suradnike. Za produkciju je aplikacija pripremljena za Cloudflare kao pružatelja hostinga i Supabase za pohranu upita i autentifikaciju administratora. Pružatelji obrađuju i tehničke podatke veze potrebne za rad i zaštitu usluga."
        ]
      },
      {
        "heading": "Čuvanje podataka",
        "paragraphs": [
          "Trajanje čuvanja ovisi o tome je li upit aktivan, nastaje li poslovni odnos te o primjenjivim obvezama čuvanja i pravnim zahtjevima. Slanje upita nije prijava na marketinške poruke."
        ]
      },
      {
        "heading": "Vaša prava",
        "paragraphs": [
          "Kada je primjenjivo, možete zatražiti pristup, ispravak, brisanje, ograničenje ili prenosivost podataka te uložiti prigovor na obradu temeljem legitimnog interesa. Koristite gore navedeni kontakt za privatnost. Možete podnijeti i pritužbu nadležnom tijelu za zaštitu osobnih podataka."
        ]
      },
      {
        "heading": "Pohrana preglednika i praćenje",
        "paragraphs": [
          "Javne stranice ne primjenjuju oglašivačko ili analitičko praćenje; za upit nije potreban korisnički račun. Neposlani podaci ostaju u otvorenom obrascu. Prijava administratora koristi nužnu pohranu preglednika za sesiju autentifikacije."
        ]
      }
    ]
  },
  "de": {
    "linkLabel": "Datenschutz",
    "opensInNewTab": "Öffnet in einem neuen Tab",
    "title": "Datenschutzhinweise",
    "backLabel": "Zurück zu Gas Minerali",
    "draftLabel": "Entwurf",
    "draftNotice": "Diese Hinweise sind ein Entwurf. Vor der Veröffentlichung müssen Geschäftsanschrift und Datenschutzkontakt ergänzt und der Text geprüft werden. Fehlende Angaben zum Verantwortlichen stehen unten.",
    "controllerHeading": "Verantwortlicher",
    "nameLabel": "Unternehmensname",
    "addressLabel": "Anschrift",
    "emailLabel": "Datenschutzkontakt",
    "intro": "Diese Hinweise beschreiben die Verarbeitung personenbezogener Daten bei Angeboten und Anfragen zu PET-Materialien.",
    "sections": [
      {
        "heading": "Angaben in einer Anfrage",
        "paragraphs": [
          "Wir verarbeiten Unternehmen, Kontaktperson, geschäftliche E-Mail, Land, Material, Menge, Häufigkeit, Abhol- oder Lieferort und Termin, Farbe, Lieferantentyp oder Anwendung sowie freiwillige Notizen. Markt, Sprache, Eingangszeit, Referenz und Status dienen der Bearbeitung."
        ]
      },
      {
        "heading": "Zweck und Rechtsgrundlage",
        "paragraphs": [
          "Wir verwenden die Angaben, um Angebote und Bedarf zu prüfen, Spezifikationen und Konditionen abzustimmen und zu antworten. Bei einer Person, die vorvertragliche Schritte anfragt, gilt Artikel 6(1)(b) DSGVO. Bei Unternehmenskontakten ist unser berechtigtes Interesse an der Bearbeitung von B2B-Anfragen und Geschäftskorrespondenz nach Artikel 6(1)(f) die Grundlage."
        ]
      },
      {
        "heading": "Zugriff und Infrastruktur",
        "paragraphs": [
          "Anfragen werden nicht öffentlich aufgeführt. Der interne Posteingang ist nur für berechtigte Mitarbeitende zugänglich. Für den Produktivbetrieb ist die Anwendung für Cloudflare als Hostinganbieter und Supabase für Anfragespeicherung und Administratoranmeldung vorbereitet. Die Anbieter verarbeiten auch technische Verbindungsdaten, die für Betrieb und Schutz ihrer Dienste erforderlich sind."
        ]
      },
      {
        "heading": "Aufbewahrung",
        "paragraphs": [
          "Die Aufbewahrung richtet sich danach, ob die Anfrage noch bearbeitet wird, ob eine Geschäftsbeziehung entsteht und welche Aufbewahrungs- oder Rechtsverfolgungspflichten gelten. Eine Anfrage ist keine Anmeldung für Werbenachrichten."
        ]
      },
      {
        "heading": "Ihre Rechte",
        "paragraphs": [
          "Soweit anwendbar, können Sie Auskunft, Berichtigung, Löschung, Einschränkung oder Datenübertragbarkeit verlangen und der Verarbeitung auf Grundlage berechtigter Interessen widersprechen. Nutzen Sie den oben genannten Datenschutzkontakt. Sie können sich auch bei der zuständigen Datenschutzaufsichtsbehörde beschweren."
        ]
      },
      {
        "heading": "Browserspeicher und Tracking",
        "paragraphs": [
          "Öffentliche Seiten setzen kein Werbe- oder Analysetracking ein. Für eine Anfrage ist kein Besucherkonto nötig. Nicht gesendete Angaben verbleiben im geöffneten Formular. Die Administratoranmeldung verwendet notwendigen Browserspeicher für die Authentifizierungssitzung."
        ]
      }
    ]
  },
  "hu": {
    "linkLabel": "Adatvédelem",
    "opensInNewTab": "Új lapon nyílik meg",
    "title": "Adatkezelési tájékoztató",
    "backLabel": "Vissza a Gas Minerali oldalára",
    "draftLabel": "Tervezet",
    "draftNotice": "Ez a tájékoztató tervezet. Közzététel előtt ki kell egészíteni a vállalkozás címét és adatvédelmi elérhetőségét, és át kell tekinteni a szöveget. A hiányzó adatok alább szerepelnek.",
    "controllerHeading": "Adatkezelő",
    "nameLabel": "Cégnév",
    "addressLabel": "Cím",
    "emailLabel": "Adatvédelmi elérhetőség",
    "intro": "Ez a tájékoztató a PET-anyagokra vonatkozó ajánlatok és megkeresések személyes adatainak kezelését ismerteti.",
    "sections": [
      {
        "heading": "A megkeresés adatai",
        "paragraphs": [
          "Kezeljük a vállalat, kapcsolattartó, üzleti e-mail, ország, anyag, mennyiség, gyakoriság, átvételi vagy szállítási hely és idő, szín, beszállítótípus vagy felhasználás és a megadott megjegyzések adatait. A piac, nyelv, beküldési idő, hivatkozás és státusz az ügyintézést szolgálja."
        ]
      },
      {
        "heading": "Cél és jogalap",
        "paragraphs": [
          "Az adatokat az ajánlatok és igények értékelésére, a specifikációk és kereskedelmi feltételek egyeztetésére és válaszadásra használjuk. Magánszemély által kért szerződéskötést megelőző lépéseknél a GDPR 6(1)(b) cikke a jogalap. Vállalati kapcsolattartóknál a B2B-megkeresések és üzleti levelezés kezeléséhez fűződő jogos érdekünk a jogalap a 6(1)(f) cikk szerint."
        ]
      },
      {
        "heading": "Hozzáférés és infrastruktúra",
        "paragraphs": [
          "A megkeresések nem nyilvánosak. A belső postafiókhoz csak jogosult munkatársak férhetnek hozzá. Éles használatra az alkalmazás Cloudflare tárhelyre és Supabase adattárolásra, illetve adminisztrátori hitelesítésre van előkészítve. A szolgáltatók a működéshez és biztonsághoz szükséges technikai kapcsolati adatokat is kezelik."
        ]
      },
      {
        "heading": "Megőrzés",
        "paragraphs": [
          "A megőrzést a megkeresés aktivitása, az esetleges üzleti kapcsolat, valamint az alkalmazandó nyilvántartási és jogi igényérvényesítési követelmények határozzák meg. A megkeresés nem jelent feliratkozást marketingüzenetekre."
        ]
      },
      {
        "heading": "Az Ön jogai",
        "paragraphs": [
          "A feltételek fennállása esetén hozzáférést, helyesbítést, törlést, korlátozást vagy adathordozhatóságot kérhet, és tiltakozhat a jogos érdeken alapuló kezelés ellen. Használja a fenti adatvédelmi elérhetőséget. Az illetékes adatvédelmi hatóságnál panaszt is tehet."
        ]
      },
      {
        "heading": "Böngészőtárolás és követés",
        "paragraphs": [
          "A nyilvános oldalakon nincs hirdetési vagy analitikai követés, és megkereséshez nem kell látogatói fiók. Az el nem küldött adatok a nyitott űrlapon maradnak. Az adminisztrátori bejelentkezés a hitelesítési munkamenethez szükséges böngészőtárolást használja."
        ]
      }
    ]
  },
  "cs": {
    "linkLabel": "Soukromí",
    "opensInNewTab": "Otevře se na nové kartě",
    "title": "Informace o ochraně osobních údajů",
    "backLabel": "Zpět na Gas Minerali",
    "draftLabel": "Návrh",
    "draftNotice": "Tyto informace jsou návrhem. Před zveřejněním je nutné doplnit adresu společnosti a kontakt pro ochranu údajů a zkontrolovat text. Chybějící údaje správce jsou uvedeny níže.",
    "controllerHeading": "Správce osobních údajů",
    "nameLabel": "Název společnosti",
    "addressLabel": "Adresa",
    "emailLabel": "Kontakt pro ochranu údajů",
    "intro": "Tyto informace popisují zpracování osobních údajů v nabídkách a poptávkách po PET materiálech.",
    "sections": [
      {
        "heading": "Údaje v nabídce nebo poptávce",
        "paragraphs": [
          "Zpracováváme společnost, kontaktní osobu, pracovní e-mail, zemi, materiál, množství, četnost, místo a termín odběru nebo dodání, barvu, typ dodavatele či použití a dobrovolné poznámky. Trh, jazyk, čas odeslání, reference a stav slouží k vyřízení."
        ]
      },
      {
        "heading": "Účel a právní základ",
        "paragraphs": [
          "Údaje používáme k posouzení nabídek a požadavků, dohodnutí specifikací a obchodních podmínek a odpovědi. U jednotlivce žádajícího předsmluvní kroky je základem článek 6(1)(b) GDPR. U firemních kontaktů je základem náš oprávněný zájem na vyřizování B2B požadavků a obchodní korespondence podle článku 6(1)(f)."
        ]
      },
      {
        "heading": "Přístup a infrastruktura",
        "paragraphs": [
          "Poptávky nejsou veřejně vystaveny. K interní schránce mají přístup pouze oprávnění pracovníci. Pro produkční použití je aplikace připravena na hosting Cloudflare a Supabase pro ukládání poptávek a ověřování administrátorů. Poskytovatelé zpracovávají také technické údaje o připojení potřebné k provozu a zabezpečení služeb."
        ]
      },
      {
        "heading": "Uchovávání",
        "paragraphs": [
          "Doba uchování závisí na tom, zda je požadavek aktivní, zda vznikne obchodní vztah a jaké platí povinnosti evidence či ochrany právních nároků. Odeslání poptávky není přihlášením k marketingovým zprávám."
        ]
      },
      {
        "heading": "Vaše práva",
        "paragraphs": [
          "Za příslušných podmínek můžete žádat přístup, opravu, výmaz, omezení nebo přenositelnost údajů a vznést námitku proti zpracování na základě oprávněného zájmu. Použijte výše uvedený kontakt. Můžete také podat stížnost příslušnému dozorovému úřadu."
        ]
      },
      {
        "heading": "Úložiště prohlížeče a sledování",
        "paragraphs": [
          "Veřejné stránky nepoužívají reklamní ani analytické sledování a pro poptávku není nutný návštěvnický účet. Neodeslané údaje zůstávají v otevřeném formuláři. Přihlášení administrátora používá nezbytné úložiště prohlížeče pro autentizační relaci."
        ]
      }
    ]
  },
  "sk": {
    "linkLabel": "Súkromie",
    "opensInNewTab": "Otvorí sa na novej karte",
    "title": "Informácie o ochrane osobných údajov",
    "backLabel": "Späť na Gas Minerali",
    "draftLabel": "Návrh",
    "draftNotice": "Tieto informácie sú návrhom. Pred zverejnením treba doplniť adresu spoločnosti a kontakt na ochranu údajov a skontrolovať text. Chýbajúce údaje prevádzkovateľa sú uvedené nižšie.",
    "controllerHeading": "Prevádzkovateľ osobných údajov",
    "nameLabel": "Názov spoločnosti",
    "addressLabel": "Adresa",
    "emailLabel": "Kontakt na ochranu údajov",
    "intro": "Tieto informácie opisujú spracúvanie osobných údajov v ponukách a dopytoch po PET materiáloch.",
    "sections": [
      {
        "heading": "Údaje v ponuke alebo dopyte",
        "paragraphs": [
          "Spracúvame spoločnosť, kontaktnú osobu, pracovný e-mail, krajinu, materiál, množstvo, frekvenciu, miesto a termín odberu alebo dodania, farbu, typ dodávateľa či použitie a dobrovoľné poznámky. Trh, jazyk, čas odoslania, referencia a stav slúžia na vybavenie."
        ]
      },
      {
        "heading": "Účel a právny základ",
        "paragraphs": [
          "Údaje používame na posúdenie ponúk a požiadaviek, dohodnutie špecifikácií a obchodných podmienok a odpoveď. Pri jednotlivcovi žiadajúcom predzmluvné kroky je základom článok 6(1)(b) GDPR. Pri firemných kontaktoch je základom náš oprávnený záujem na vybavovaní B2B požiadaviek a obchodnej korešpondencie podľa článku 6(1)(f)."
        ]
      },
      {
        "heading": "Prístup a infraštruktúra",
        "paragraphs": [
          "Dopyty nie sú verejne vystavené. K internej schránke majú prístup iba oprávnení pracovníci. Na produkčné použitie je aplikácia pripravená na hosting Cloudflare a Supabase na ukladanie dopytov a overovanie administrátorov. Poskytovatelia spracúvajú aj technické údaje o pripojení potrebné na prevádzku a zabezpečenie služieb."
        ]
      },
      {
        "heading": "Uchovávanie",
        "paragraphs": [
          "Doba uchovávania závisí od toho, či je požiadavka aktívna, či vznikne obchodný vzťah a aké platia povinnosti evidencie alebo ochrany právnych nárokov. Odoslanie dopytu nie je prihlásením na marketingové správy."
        ]
      },
      {
        "heading": "Vaše práva",
        "paragraphs": [
          "Za príslušných podmienok môžete žiadať prístup, opravu, vymazanie, obmedzenie alebo prenosnosť údajov a namietať spracúvanie na základe oprávneného záujmu. Použite vyššie uvedený kontakt. Môžete podať aj sťažnosť príslušnému dozornému orgánu."
        ]
      },
      {
        "heading": "Úložisko prehliadača a sledovanie",
        "paragraphs": [
          "Verejné stránky nepoužívajú reklamné ani analytické sledovanie a na dopyt nie je potrebný návštevnícky účet. Neodoslané údaje zostávajú v otvorenom formulári. Prihlásenie administrátora používa nevyhnutné úložisko prehliadača na autentifikačnú reláciu."
        ]
      }
    ]
  },
  "sr": {
    "linkLabel": "Privatnost",
    "opensInNewTab": "Otvara se u novoj kartici",
    "title": "Obaveštenje o privatnosti",
    "backLabel": "Povratak na Gas Minerali",
    "draftLabel": "Nacrt",
    "draftNotice": "Ovo obaveštenje je nacrt. Pre objave treba dopuniti adresu kompanije i kontakt za privatnost i pregledati tekst. Podaci rukovaoca koji nedostaju navedeni su ispod.",
    "controllerHeading": "Rukovalac podacima",
    "nameLabel": "Naziv kompanije",
    "addressLabel": "Adresa",
    "emailLabel": "Kontakt za privatnost",
    "intro": "Ovo obaveštenje opisuje obradu ličnih podataka u ponudama i upitima za PET materijale.",
    "sections": [
      {
        "heading": "Podaci u ponudi ili upitu",
        "paragraphs": [
          "Obrađujemo kompaniju, kontakt osobu, poslovnu imejl adresu, državu, materijal, količinu, učestalost, mesto i rok preuzimanja ili isporuke, boju, vrstu dobavljača ili namenu i neobavezne napomene. Tržište, jezik, vreme slanja, referenca i status služe obradi zahteva."
        ]
      },
      {
        "heading": "Svrha i pravni osnov",
        "paragraphs": [
          "Podatke koristimo za razmatranje ponuda i potreba, usklađivanje specifikacija i komercijalnih uslova i odgovor. Za pojedinca koji traži predugovorne radnje osnov je član 6(1)(b) GDPR-a. Za predstavnike kompanija osnov je legitimni interes za obradu poslovnih zahteva i korespondencije prema članu 6(1)(f)."
        ]
      },
      {
        "heading": "Pristup i infrastruktura",
        "paragraphs": [
          "Upiti se ne objavljuju javno. Pristup internoj pošti ograničen je na ovlašćene saradnike. Za produkciju je aplikacija pripremljena za Cloudflare hosting i Supabase za čuvanje upita i autentifikaciju administratora. Pružaoci obrađuju i tehničke podatke veze potrebne za rad i zaštitu usluga."
        ]
      },
      {
        "heading": "Čuvanje podataka",
        "paragraphs": [
          "Trajanje čuvanja zavisi od toga da li je upit aktivan, da li nastaje poslovni odnos i od primenjivih obaveza čuvanja i pravnih zahteva. Slanje upita nije prijava na marketinške poruke."
        ]
      },
      {
        "heading": "Vaša prava",
        "paragraphs": [
          "Kada je primenjivo, možete zatražiti pristup, ispravku, brisanje, ograničenje ili prenosivost podataka i uložiti prigovor na obradu na osnovu legitimnog interesa. Koristite gore navedeni kontakt za privatnost. Možete podneti i pritužbu nadležnom organu za zaštitu podataka."
        ]
      },
      {
        "heading": "Skladištenje u pregledaču i praćenje",
        "paragraphs": [
          "Javne stranice ne primenjuju oglašivačko ili analitičko praćenje; za upit nije potreban korisnički nalog. Neposlati podaci ostaju u otvorenom obrascu. Prijava administratora koristi neophodno skladištenje pregledača za sesiju autentifikacije."
        ]
      }
    ]
  }
};

export function getPrivacyCopy(language: string): PrivacyCopy {
  const base = language.toLowerCase().replace('_', '-').split('-')[0];
  const notice = Object.hasOwn(notices, base) ? notices[base] : notices.en;
  const newsletter = getNewsletterCopy(base);
  const sections = notice.sections.map((section, index) => index === 0
    ? { ...section, paragraphs: [...section.paragraphs, getAttachmentPrivacy(base)] } : section);
  return { ...notice, sections: [...sections.slice(0, -1), getAnalyticsPrivacy(base), { heading: newsletter.privacyTitle, paragraphs: [newsletter.privacyText] }] };
}
