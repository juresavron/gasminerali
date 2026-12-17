import { regionalSiteCopy } from './regional-copy';

export type MaterialSlug = 'pet-flakes' | 'preform-regrind' | 'pet-preforms'

export interface MaterialInfo {
  slug: MaterialSlug
  name: string
  /** Physical form, without commercial direction in the display name. */
  formLabel?: string
  tag: string
  description: string
  properties: [string, string, string]
  /** GAS purchases this material; it is not offered for sale. */
  purchaseOnly?: boolean
  /** Lot details to request, not published material values. */
  requirements?: string[]
}

export interface SiteCopy {
  nav: { materials: string; sellers: string; buyers: string; process: string; contact: string }
  eyebrow: string
  design: { illustrationLabel: string; materialIndex: string; viewAll: string; materialForms: string; tradingLabel: string; sellerShort: string; buyerShort: string; contactShort: string; companyLabel: string }
  heroTitle: [string, string]
  spec: { heading: string; polymer: string; form: string; lotTitle: string; lotDescription: string; parameters: [string, string, string, string, string] }
  heroDescription: string
  sellCta: string
  buyCta: string
  explore: string
  heroNote: string
  circularLabel: string
  materialLabel: string
  materialTitle: string
  materialDescription: string
  materials: MaterialInfo[]
  detailLabel: string
  relatedMaterialTitle: string
  sellers: { eyebrow: string; title: string; description: string; items: [string, string, string]; cta: string }
  buyers: { eyebrow: string; title: string; description: string; items: [string, string, string]; cta: string }
  process: { eyebrow: string; title: string; steps: Array<{ title: string; description: string }> }
  contact: { eyebrow: string; title: string; description: string }
  footer: string
  rights: string
  close: string
  back: string
  faqTitle: string
  faqs: Array<{ q: string; a: string }>
  seo: { homeTitle: string; homeDescription: string; sellTitle: string; sellDescription: string; buyTitle: string; buyDescription: string; materialTitles: Record<MaterialSlug, string>; materialDescriptions: Record<MaterialSlug, string> }
  flow: {
    sell: { title: string; description: string; details: string[] }
    buy: { title: string; description: string; details: string[] }
  }
}

const sl: SiteCopy = {
  "relatedMaterialTitle": "Drugi PET materiali",
  "spec": {
    "heading": "Podrobnosti materiala",
    "polymer": "Polimer",
    "form": "Oblika",
    "lotTitle": "Uskladimo podrobnosti vsake serije",
    "lotDescription": "Navedite izvor materiala, barvo, razpoložljivo količino in tehnične podatke, da lahko uskladimo uporabo ter pogoje odkupa ali prodaje.",
    "parameters": [
      "Barva in izvor",
      "IV in metoda merjenja",
      "Vlaga in nečistoče",
      "Pakiranje in količina serije",
      "Nakladanje / dostava in termin"
    ]
  },
  "design": {
    "materialIndex": "Materiali",
    "viewAll": "Pregled materialov",
    "materialForms": "Oblika PET-a",
    "tradingLabel": "Odkup in prodaja PET-a",
    "sellerShort": "Ponudite material",
    "buyerShort": "Povprašajte za material",
    "contactShort": "Pošljite povpraševanje",
    "companyLabel": "O podjetju",
    "illustrationLabel": "Ilustrativna slika"
  },
  "nav": {
    "materials": "Materiali",
    "sellers": "Za prodajalce",
    "buyers": "Za kupce",
    "process": "Potek sodelovanja",
    "contact": "Kontakt"
  },
  "eyebrow": "PET kosmiči / mlete predoblike",
  "heroTitle": ["PET plastika.", "Kosmiči in mlevec."],
  "heroDescription": "Pri polnilnicah in proizvajalcih predoblik odkupujemo PET kosmiče, mlete predoblike in cele PET predoblike. Proizvajalcem povezovalnih trakov in folij prodajamo kosmiče in mlete predoblike.",
  "sellCta": "Prodajte nam PET",
  "buyCta": "Kupite PET pri nas",
  "explore": "Raziščite materiale",
  "heroNote": "Prodaja ali nakup PET-a",
  "circularLabel": "PET kosmiči in mlete predoblike",
  "materialLabel": "Materiali",
  "materialTitle": "PET materiali",
  "materialDescription": "PET kosmiče in mlete predoblike odkupujemo in prodajamo. Cele PET predoblike odkupujemo.",
  "materials": [
    {
      "slug": "pet-flakes",
      "name": "Reciklirani PET kosmiči",
      "tag": "PET FLAKES",
      "description": "Reciklirani PET kosmiči za industrijsko predelavo v Sloveniji. Za ponudbo navedite zahtevano kakovost, neto količino, način pakiranja in poštno številko dostave.",
      "properties": [
        "Barva in izvor",
        "Vlaga in nečistoče",
        "Količina in pakiranje"
      ]
    },
    {
      "slug": "preform-regrind",
      "name": "Mlete predoblike",
      "tag": "PREFORM REGRIND",
      "description": "Mleti material iz PET predoblik.",
      "properties": [
        "Izvor predoblik",
        "IV in granulacija",
        "Barva in čistost"
      ]
    },
    {
      "slug": "pet-preforms",
      "name": "PET predoblike — odkup",
      "tag": "PET PREFORMS",
      "description": "Odkupujemo cele PET predoblike od polnilnic in proizvajalcev predoblik.",
      "properties": [
        "Barva in izvor",
        "Stanje predoblik",
        "Količina in pakiranje"
      ],
      "purchaseOnly": true,
      "requirements": [
        "Barva in izvor",
        "Masa in izvedba grla, če sta znani",
        "Stanje in nečistoče",
        "Pakiranje in količina serije",
        "Lokacija nakladanja in termin"
      ],
      "formLabel": "Cele PET predoblike"
    }
  ],
  "detailLabel": "Podrobnosti materiala",
  "sellers": {
    "eyebrow": "Odkupujemo od",
    "title": "Polnilnice in proizvajalci predoblik",
    "description": "Odkupujemo PET kosmiče, mlete predoblike in cele PET predoblike. Pošljite podatke o količini, izvoru, stanju in lokaciji materiala.",
    "items": [
      "Polnilnice pijač",
      "Proizvajalci PET predoblik",
      "Enkratne ali redne količine"
    ],
    "cta": "Oddajte ponudbo"
  },
  "buyers": {
    "eyebrow": "Prodajamo za",
    "title": "Proizvajalci povezovalnih trakov in folij",
    "description": "Prodajamo PET kosmiče in mlete predoblike glede na zahtevano specifikacijo. Navedite tehnične zahteve in potrebno količino.",
    "items": [
      "Povezovalni trakovi",
      "PET folije",
      "Zahteve proizvodnega procesa"
    ],
    "cta": "Oddajte povpraševanje"
  },
  "process": {
    "eyebrow": "Potek sodelovanja",
    "title": "Od podatkov do ponudbe.",
    "steps": [
      {
        "title": "Pošljite podatke",
        "description": "Navedite material, količino, izvor oziroma namen uporabe ter lokacijo."
      },
      {
        "title": "Uskladimo specifikacijo",
        "description": "Obravnavamo tehnične podatke, zahteve materiala in želeni termin."
      },
      {
        "title": "Dogovorimo se o pogojih",
        "description": "Uskladimo pogoje odkupa ali prodaje ter podrobnosti prevzema ali dostave."
      }
    ]
  },
  "contact": {
    "eyebrow": "Ponudbe in povpraševanja",
    "title": "Ponudba ali povpraševanje za PET.",
    "description": "Navedite obliko materiala, količino, lokacijo in razpoložljivo specifikacijo. Pri nakupu dodajte namen uporabe."
  },
  "footer": "Odkup in prodaja PET kosmičev in mletih predoblik.",
  "rights": "Vse pravice pridržane.",
  "close": "Zapri",
  "back": "Nazaj na začetek",
  "faqTitle": "Vprašanja o materialu in ponudbi",
  "faqs": [
    {
      "q": "Katere PET materiale odkupujete in prodajate?",
      "a": "Odkupujemo PET kosmiče, mlete PET predoblike in cele PET predoblike. Prodajamo PET kosmiče in mlete predoblike. Pogoje uskladimo glede na izvor, sestavo, barvo, stanje in količino posamezne serije."
    },
    {
      "q": "Katere podatke naj vključim v ponudbo?",
      "a": "Navedite vrsto in izvor materiala, državo, barvo, razpoložljivo ali mesečno količino ter morebitne tehnične podatke. Če jih imate, dodajte v opis tudi podatke o IV, vlagi in nečistočah."
    },
    {
      "q": "Ali lahko povprašam za PET za trakove ali folijo?",
      "a": "Da. Pri povpraševanju izberite namen uporabe in navedite zahtevane lastnosti ter predvideno porabo. Ustreznost materiala in komercialne pogoje uskladimo posamično."
    }
  ],
  "seo": {
    "homeTitle": "PET plastika – odkup in prodaja | Gas Minerali",
    "homeDescription": "PET plastika: odkup in prodaja PET kosmičev in mletih predoblik. Nakup surovine za folije, plošče in povezovalne trakove. Pošljite povpraševanje.",
    "sellTitle": "Odkup PET kosmičev, mletih in celih predoblik | Gas Minerali",
    "sellDescription": "Prodajte nam PET kosmiče, mlete predoblike ali cele PET predoblike. Pošljite ponudbo s količino, izvorom, stanjem in lokacijo materiala.",
    "buyTitle": "Nakup PET plastike – kosmiči in mlevec | Gas Minerali",
    "buyDescription": "Nakup PET kosmičev in mletih predoblik za industrijsko predelavo. Preverite aktualne ponudbe in povprašajte za ceno, specifikacijo ter dostavo.",
    "materialTitles": {
      "pet-flakes": "Reciklirani PET kosmiči za industrijo v Sloveniji",
      "preform-regrind": "PET mlevec iz predoblik – odkup in prodaja",
      "pet-preforms": "Odkup celih PET predoblik"
    },
    "materialDescriptions": {
      "pet-flakes": "Reciklirani PET kosmiči za industrijsko predelavo v Sloveniji. Povprašajte za specifikacijo serije, vzorec, pakiranje in ceno dostave.",
      "preform-regrind": "Odkup in prodaja mletih PET predoblik. Ponudite material ali navedite zahtevano specifikacijo in količino za povezovalne trakove ali folije.",
      "pet-preforms": "Odkup celih PET predoblik od polnilnic in proizvajalcev. Prodajte nam PET predoblike: navedite količino, barvo, izvor, stanje in lokacijo."
    }
  },
  "flow": {
    "sell": {
      "title": "Odkup PET kosmičev, mletih in celih predoblik",
      "description": "Podjetjem, ki prodajate PET kosmiče, mlete ali cele predoblike, je namenjen odkup materiala. Za pregled ponudbe navedite izvor, barvo, neto količino in kraj prevzema.",
      "details": [
        "Opišite izvor: polnilnica, proizvodnja predoblik ali druga predelava.",
        "Navedite barvo, čistost, stanje in količino ter pogostost dobav.",
        "Po pregledu ponudbe uskladimo specifikacijo, pogoje in logistiko."
      ]
    },
    "buy": {
      "title": "Nakup PET plastike – kosmiči in mlete predoblike",
      "description": "Za nakup navedite, ali potrebujete reciklirane PET kosmiče ali mlevec iz predoblik. Za industrijsko uporabo v Sloveniji uskladimo zahtevano kakovost, pakiranje in kraj dostave.",
      "details": [
        "Izberite PET kosmiče ali mlete predoblike.",
        "Opišite uporabo ter zahteve glede barve, IV, vlage in nečistoč.",
        "Navedite neto količino, poštno številko dostave, pakiranje in želeni termin. Dodajte zahtevo za vzorec, če ga potrebujete pred naročilom."
      ]
    }
  }
}

const en: SiteCopy = {
  "relatedMaterialTitle": "Other PET materials",
  "spec": {
    "heading": "Material details",
    "polymer": "Polymer",
    "form": "Form",
    "lotTitle": "Confirm the details for each lot",
    "lotDescription": "Include the material origin, colour, available quantity and technical information so we can discuss the application and trade.",
    "parameters": [
      "Colour and origin",
      "IV and test method",
      "Moisture and contamination",
      "Packaging and lot quantity",
      "Loading / delivery and timing"
    ]
  },
  "design": {
    "materialIndex": "Materials",
    "viewAll": "View materials",
    "materialForms": "PET form",
    "tradingLabel": "We buy and sell PET",
    "sellerShort": "Offer material",
    "buyerShort": "Request material",
    "contactShort": "Send an enquiry",
    "companyLabel": "Company",
    "illustrationLabel": "Illustrative image"
  },
  "nav": {
    "materials": "Materials",
    "sellers": "For sellers",
    "buyers": "For buyers",
    "process": "The process",
    "contact": "Contact"
  },
  "eyebrow": "PET flakes / preform regrind",
  "heroTitle": ["PET plastic.", "Flakes and regrind."],
  "heroDescription": "We buy PET flakes, preform regrind and intact PET preforms from bottlers and preform manufacturers. We sell flakes and preform regrind to strapping and film manufacturers.",
  "sellCta": "Sell PET to us",
  "buyCta": "Buy PET from us",
  "explore": "Explore our materials",
  "heroNote": "Sell or buy PET",
  "circularLabel": "PET flakes and preform regrind",
  "materialLabel": "Materials",
  "materialTitle": "PET materials",
  "materialDescription": "We buy and sell PET flakes and preform regrind. We also buy intact PET preforms.",
  "materials": [
    {
      "slug": "pet-flakes",
      "name": "PET flakes",
      "tag": "PET FLAKES",
      "description": "PET flakes for further processing.",
      "properties": [
        "Colour and origin",
        "Moisture and contamination",
        "Quantity and packaging"
      ]
    },
    {
      "slug": "preform-regrind",
      "name": "Preform regrind",
      "tag": "PREFORM REGRIND",
      "description": "Reground material from PET preforms.",
      "properties": [
        "Preform origin",
        "IV and particle size",
        "Colour and purity"
      ]
    },
    {
      "slug": "pet-preforms",
      "name": "PET preforms — we buy",
      "tag": "PET PREFORMS",
      "description": "We buy intact PET preforms from bottlers and preform manufacturers.",
      "properties": [
        "Colour and origin",
        "Preform condition",
        "Quantity and packaging"
      ],
      "purchaseOnly": true,
      "requirements": [
        "Colour and origin",
        "Weight and neck finish, if known",
        "Condition and contamination",
        "Packaging and lot quantity",
        "Loading location and timing"
      ],
      "formLabel": "Intact PET preforms"
    }
  ],
  "detailLabel": "Material details",
  "sellers": {
    "eyebrow": "We buy from",
    "title": "Bottlers and preform manufacturers",
    "description": "We buy PET flakes, preform regrind and intact PET preforms. Send the quantity, origin, condition and location of your material.",
    "items": [
      "Beverage bottlers",
      "PET preform manufacturers",
      "One-off or regular quantities"
    ],
    "cta": "Submit an offer"
  },
  "buyers": {
    "eyebrow": "We sell to",
    "title": "Strapping and film manufacturers",
    "description": "We sell PET flakes and preform regrind to the requested specification. Tell us the technical requirements and quantity needed.",
    "items": [
      "Strapping",
      "PET film",
      "Production requirements"
    ],
    "cta": "Submit an enquiry"
  },
  "process": {
    "eyebrow": "The process",
    "title": "From material details to an offer.",
    "steps": [
      {
        "title": "Send the details",
        "description": "Specify the material, quantity, origin or application, and location."
      },
      {
        "title": "Discuss the specification",
        "description": "We review technical information, material requirements and your preferred timing."
      },
      {
        "title": "Agree the terms",
        "description": "We discuss buying or selling terms and collection or delivery details."
      }
    ]
  },
  "contact": {
    "eyebrow": "Offers and enquiries",
    "title": "Offer or request PET.",
    "description": "Include the material form, quantity, location and available specifications. For purchases, add the intended application."
  },
  "footer": "Buying and selling PET flakes and preform regrind.",
  "rights": "All rights reserved.",
  "close": "Close",
  "back": "Back to home",
  "faqTitle": "Material and enquiry questions",
  "faqs": [
    {
      "q": "Which PET materials do you buy and sell?",
      "a": "We buy PET flakes, PET preform regrind and intact PET preforms. We sell PET flakes and preform regrind. Terms are discussed for each lot according to its origin, composition, colour, condition and quantity."
    },
    {
      "q": "What should I include in my offer?",
      "a": "Include the material type and origin, country, colour, available or monthly quantity and any technical information. If available, mention IV, moisture and contamination levels in your description."
    },
    {
      "q": "Can I enquire about PET for strapping or film?",
      "a": "Yes. Select your application and describe the required properties and expected consumption. Material suitability and commercial terms are discussed individually."
    }
  ],
  "seo": {
    "homeTitle": "PET Plastic – Buy and Sell Flakes & Regrind | Gas Minerali",
    "homeDescription": "Buy and sell PET plastic: PET flakes and preform regrind for film, sheets and strapping. Send your material specification or request a lot quotation.",
    "sellTitle": "Sell PET Flakes, Regrind & Preforms | Gas Minerali",
    "sellDescription": "Sell PET flakes, preform regrind or intact PET preforms to Gas Minerali. Submit the quantity, material origin, condition and location.",
    "buyTitle": "Buy PET Plastic – Flakes & Preform Regrind | Gas Minerali",
    "buyDescription": "Buy PET flakes and preform regrind for industrial processing. Explore current offers and request lot pricing, specifications and delivery terms.",
    "materialTitles": {
      "pet-flakes": "PET flakes – bulk buying and selling",
      "preform-regrind": "PET preform regrind – bulk buying and selling",
      "pet-preforms": "Buying whole PET preforms"
    },
    "materialDescriptions": {
      "pet-flakes": "Buy or sell PET flakes for further processing. Submit an offer or enquiry with the quantity, material origin and technical requirements.",
      "preform-regrind": "Buy or sell PET preform regrind. Submit an offer or specify the material requirements and quantity for strapping or film production.",
      "pet-preforms": "Sell intact PET preforms to Gas Minerali. We buy from bottlers and preform manufacturers. Send the quantity, colour, origin, condition and location."
    }
  },
  "flow": {
    "sell": {
      "title": "Sell PET flakes, preform regrind and preforms",
      "description": "Offer PET flakes, preform regrind or intact PET preforms with the origin, condition, colour, quantity, location and supply frequency.",
      "details": [
        "Describe the source: bottling, preform production or other processing.",
        "Specify colour, purity, condition, quantity and supply frequency.",
        "After reviewing your offer, we discuss specifications, terms and logistics."
      ]
    },
    "buy": {
      "title": "Buy PET plastic",
      "description": "To buy PET flakes or preform regrind, specify the strapping or film application, required properties and expected consumption.",
      "details": [
        "Choose PET flakes or preform regrind.",
        "Describe the application and requirements for colour, IV, moisture and contamination.",
        "Specify quantity, delivery country and your preferred schedule."
      ]
    }
  }
}

const it: SiteCopy = {
  "relatedMaterialTitle": "Altri materiali PET",
  "spec": {
    "heading": "Dettagli del materiale",
    "polymer": "Polimero",
    "form": "Forma",
    "lotTitle": "Definiamo i dettagli di ogni lotto",
    "lotDescription": "Indicate origine del materiale, colore, quantità disponibile e dati tecnici per valutare l’applicazione e le condizioni di acquisto o vendita.",
    "parameters": [
      "Colore e origine",
      "IV e metodo di prova",
      "Umidità e contaminazioni",
      "Imballaggio e quantità del lotto",
      "Carico / consegna e tempistiche"
    ]
  },
  "design": {
    "materialIndex": "Materiali",
    "viewAll": "Tutti i materiali",
    "materialForms": "Forma del PET",
    "tradingLabel": "Acquistiamo e vendiamo PET",
    "sellerShort": "Offri materiale",
    "buyerShort": "Richiedi materiale",
    "contactShort": "Invia una richiesta",
    "companyLabel": "Azienda",
    "illustrationLabel": "Immagine illustrativa"
  },
  "nav": {
    "materials": "Materiali",
    "sellers": "Per chi vende",
    "buyers": "Per chi acquista",
    "process": "Come lavoriamo",
    "contact": "Contatti"
  },
  "eyebrow": "Scaglie PET / macinato di preforme",
  "heroTitle": ["Plastica PET.", "Scaglie e macinato."],
  "heroDescription": "Acquistiamo scaglie PET, macinato di preforme e preforme PET intere da imbottigliatori e produttori di preforme. Vendiamo scaglie e macinato ai produttori di reggette e film.",
  "sellCta": "Vendici il PET",
  "buyCta": "Acquista PET da noi",
  "explore": "Scopri i materiali",
  "heroNote": "Vendere o acquistare PET",
  "circularLabel": "Scaglie PET e macinato di preforme",
  "materialLabel": "Materiali",
  "materialTitle": "Materiali PET",
  "materialDescription": "Acquistiamo e vendiamo scaglie PET e macinato di preforme. Acquistiamo anche preforme PET intere.",
  "materials": [
    {
      "slug": "pet-flakes",
      "name": "Scaglie di PET riciclato",
      "tag": "PET FLAKES",
      "description": "Scaglie di PET riciclato per lavorazioni industriali in Italia. Indicate impiego, quantità netta, specifica richiesta e CAP di consegna.",
      "properties": [
        "Colore e origine",
        "Umidità e contaminazioni",
        "Quantità e imballaggio"
      ]
    },
    {
      "slug": "preform-regrind",
      "name": "Macinato di preforme",
      "tag": "PREFORM REGRIND",
      "description": "Materiale ottenuto dalla macinazione di preforme PET.",
      "properties": [
        "Origine delle preforme",
        "IV e granulometria",
        "Colore e purezza"
      ]
    },
    {
      "slug": "pet-preforms",
      "name": "Acquistiamo preforme PET intere",
      "tag": "PET PREFORMS",
      "description": "Acquistiamo preforme PET intere da produttori e imbottigliatori. Per vendere un lotto in Italia, indicate colore, origine, peso netto, tipo di imballo e CAP di ritiro.",
      "properties": [
        "Colore e origine",
        "Condizioni delle preforme",
        "Quantità e imballaggio"
      ],
      "purchaseOnly": true,
      "requirements": [
        "Colore e origine",
        "Peso e finitura del collo, se noti",
        "Condizioni e contaminazioni",
        "Imballaggio e quantità del lotto",
        "Luogo di carico e tempistiche"
      ],
      "formLabel": "Preforme PET intere"
    }
  ],
  "detailLabel": "Dettagli del materiale",
  "sellers": {
    "eyebrow": "Acquistiamo da",
    "title": "Imbottigliatori e produttori di preforme",
    "description": "Acquistiamo scaglie PET, macinato di preforme e preforme PET intere. Inviate quantità, origine, condizioni e ubicazione del materiale.",
    "items": [
      "Imbottigliatori di bevande",
      "Produttori di preforme PET",
      "Quantità occasionali o regolari"
    ],
    "cta": "Invia un’offerta"
  },
  "buyers": {
    "eyebrow": "Vendiamo a",
    "title": "Produttori di reggette e film",
    "description": "Vendiamo scaglie PET e macinato di preforme secondo le specifiche richieste. Indicate requisiti tecnici e quantità necessaria.",
    "items": [
      "Reggette",
      "Film in PET",
      "Requisiti del processo produttivo"
    ],
    "cta": "Invia una richiesta"
  },
  "process": {
    "eyebrow": "Come lavoriamo",
    "title": "Dai dati del materiale all’offerta.",
    "steps": [
      {
        "title": "Inviate i dati",
        "description": "Indicate materiale, quantità, origine o applicazione e ubicazione."
      },
      {
        "title": "Definiamo le specifiche",
        "description": "Valutiamo dati tecnici, requisiti del materiale e tempistiche richieste."
      },
      {
        "title": "Concordiamo le condizioni",
        "description": "Definiamo le condizioni di acquisto o vendita e i dettagli di ritiro o consegna."
      }
    ]
  },
  "contact": {
    "eyebrow": "Offerte e richieste",
    "title": "Offrite o richiedete PET.",
    "description": "Indicate forma del materiale, quantità, ubicazione e specifiche disponibili. Per gli acquisti, aggiungete l’applicazione prevista."
  },
  "footer": "Acquisto e vendita di scaglie PET e macinato di preforme.",
  "rights": "Tutti i diritti riservati.",
  "close": "Chiudi",
  "back": "Torna alla pagina iniziale",
  "faqTitle": "Domande su materiali e richieste",
  "faqs": [
    {
      "q": "Quali materiali PET acquistate e vendete?",
      "a": "Acquistiamo scaglie PET, macinato di preforme e preforme PET intere. Vendiamo scaglie PET e macinato di preforme. Le condizioni vengono concordate per ogni lotto in base a origine, composizione, colore, stato e quantità."
    },
    {
      "q": "Quali informazioni devo inserire nell’offerta?",
      "a": "Indicate tipo e origine del materiale, Paese, colore, quantità disponibile o mensile ed eventuali dati tecnici. Se disponibili, aggiungete dati su IV, umidità e contaminazioni."
    },
    {
      "q": "Posso richiedere PET per reggette o film?",
      "a": "Sì. Selezionate l’applicazione e descrivete caratteristiche richieste e consumi previsti. L’idoneità del materiale e le condizioni commerciali vengono valutate singolarmente."
    }
  ],
  "seo": {
    "homeTitle": "Plastica PET – acquisto e vendita | Gas Minerali",
    "homeDescription": "Acquisto e vendita di plastica PET: scaglie e macinato di preforme per film, lastre e reggette. Inviate la specifica o richiedete un’offerta.",
    "sellTitle": "Vendere scaglie PET, macinato e preforme | Gas Minerali",
    "sellDescription": "Vendete a Gas Minerali scaglie PET, macinato di preforme o preforme PET intere. Inviate quantità, origine, condizioni e ubicazione del materiale.",
    "buyTitle": "Acquisto plastica PET – scaglie e macinato | Gas Minerali",
    "buyDescription": "Acquistate scaglie PET e macinato di preforme per uso industriale. Consultate le offerte e richiedete prezzo, specifica e condizioni di consegna.",
    "materialTitles": {
      "pet-flakes": "Scaglie di PET riciclato per l’industria in Italia",
      "preform-regrind": "Macinato di preforme PET – acquisto e vendita",
      "pet-preforms": "Vendere preforme PET intere in Italia"
    },
    "materialDescriptions": {
      "pet-flakes": "Richiedete un’offerta di scaglie di PET riciclato con specifica del lotto, eventuale campione, imballaggio e consegna al vostro stabilimento.",
      "preform-regrind": "Acquisto e vendita di macinato di preforme PET. Offrite materiale o indicate specifiche e quantità richieste per reggette o film.",
      "pet-preforms": "Proponete preforme PET intere a Gas Minerali. Inviate origine, colore, peso netto, foto del lotto, imballaggio e CAP del luogo di ritiro."
    }
  },
  "flow": {
    "sell": {
      "title": "Vendere scaglie PET, macinato e preforme intere",
      "description": "Se volete vendere preforme PET intere, scaglie o macinato, inviate origine, stato del materiale, colore e dati per il ritiro del lotto.",
      "details": [
        "Descrivete l’origine: imbottigliamento, produzione di preforme o altra lavorazione.",
        "Indicate colore, purezza, condizioni, quantità e frequenza delle forniture.",
        "Indicate tonnellate nette, imballaggio, CAP di ritiro, disponibilità e modalità di carico."
      ]
    },
    "buy": {
      "title": "Acquisto plastica PET – scaglie riciclate e macinato",
      "description": "Per acquistare scaglie di PET riciclato o macinato di preforme, indicate l’applicazione, la specifica richiesta e i dati per la consegna in Italia.",
      "details": [
        "Scegliete scaglie PET o macinato di preforme.",
        "Descrivete l’impiego e i requisiti di colore, IV, umidità e contaminazioni.",
        "Quantità netta, tipo di imballaggio, CAP di consegna e data richiesta. Indicate se serve un campione prima dell’ordine."
      ]
    }
  }
}

const hr: SiteCopy = {
  "relatedMaterialTitle": "Ostali PET materijali",
  "spec": {
    "heading": "Podaci o materijalu",
    "polymer": "Polimer",
    "form": "Oblik",
    "lotTitle": "Uskladimo pojedinosti svake šarže",
    "lotDescription": "Navedite podrijetlo materijala, boju, raspoloživu količinu i tehničke podatke kako bismo razgovarali o primjeni te uvjetima otkupa ili prodaje.",
    "parameters": [
      "Boja i podrijetlo",
      "IV i metoda ispitivanja",
      "Vlaga i nečistoće",
      "Pakiranje i količina šarže",
      "Utovar / isporuka i rokovi"
    ]
  },
  "design": {
    "materialIndex": "Materijali",
    "viewAll": "Pregled materijala",
    "materialForms": "Oblik PET-a",
    "tradingLabel": "Otkupljujemo i prodajemo PET",
    "sellerShort": "Ponudite materijal",
    "buyerShort": "Zatražite materijal",
    "contactShort": "Pošaljite upit",
    "companyLabel": "O tvrtki",
    "illustrationLabel": "Ilustrativna slika"
  },
  "nav": {
    "materials": "Materijali",
    "sellers": "Za prodavatelje",
    "buyers": "Za kupce",
    "process": "Tijek suradnje",
    "contact": "Kontakt"
  },
  "eyebrow": "PET pahuljice / mljevene predoblike",
  "heroTitle": ["PET plastika.", "Pahuljice i mljevene predforme."],
  "heroDescription": "Otkupljujemo PET pahuljice, mljevene predoblike i cijele PET predforme od punionica i proizvođača predoblika. Proizvođačima traka za vezivanje i folija prodajemo pahuljice i mljevene predoblike.",
  "sellCta": "Prodajte nam PET",
  "buyCta": "Kupite PET od nas",
  "explore": "Istražite materijale",
  "heroNote": "Prodaja ili kupnja PET-a",
  "circularLabel": "PET pahuljice i mljevene predoblike",
  "materialLabel": "Materijali",
  "materialTitle": "PET materijali",
  "materialDescription": "Otkupljujemo i prodajemo PET pahuljice i mljevene predoblike. Također otkupljujemo cijele PET predforme.",
  "materials": [
    {
      "slug": "pet-flakes",
      "name": "Reciklirane PET pahuljice",
      "tag": "PET FLAKES",
      "description": "Reciklirane PET pahuljice za industrijsku preradu u Hrvatskoj. Za ponudu navedite traženu kvalitetu, neto količinu, pakiranje i poštanski broj mjesta isporuke.",
      "properties": [
        "Boja i podrijetlo",
        "Vlaga i nečistoće",
        "Količina i pakiranje"
      ]
    },
    {
      "slug": "preform-regrind",
      "name": "Mljevene predoblike",
      "tag": "PREFORM REGRIND",
      "description": "Mljeveni materijal iz PET predoblika.",
      "properties": [
        "Podrijetlo predoblika",
        "IV i granulacija",
        "Boja i čistoća"
      ]
    },
    {
      "slug": "pet-preforms",
      "name": "PET predforme — otkup",
      "tag": "PET PREFORMS",
      "description": "Otkupljujemo cijele PET predforme od punionica i proizvođača u Hrvatskoj. Za ponudu otkupa navedite podrijetlo, boju, masu komada ako je poznata, neto količinu i lokaciju preuzimanja.",
      "properties": [
        "Boja i podrijetlo",
        "Stanje predformi",
        "Količina i pakiranje"
      ],
      "purchaseOnly": true,
      "requirements": [
        "Boja i podrijetlo",
        "Masa i izvedba grla, ako su poznate",
        "Stanje i nečistoće",
        "Pakiranje i količina šarže",
        "Lokacija utovara i rokovi"
      ],
      "formLabel": "Cijele PET predforme"
    }
  ],
  "detailLabel": "Podaci o materijalu",
  "sellers": {
    "eyebrow": "Otkupljujemo od",
    "title": "Punionice i proizvođači predoblika",
    "description": "Otkupljujemo PET pahuljice, mljevene predoblike i cijele PET predforme. Pošaljite podatke o količini, podrijetlu, stanju i lokaciji materijala.",
    "items": [
      "Punionice pića",
      "Proizvođači PET predoblika",
      "Jednokratne ili redovite količine"
    ],
    "cta": "Pošaljite ponudu"
  },
  "buyers": {
    "eyebrow": "Prodajemo za",
    "title": "Proizvođači traka za vezivanje i folija",
    "description": "Prodajemo PET pahuljice i mljevene predoblike prema traženoj specifikaciji. Navedite tehničke zahtjeve i potrebnu količinu.",
    "items": [
      "Trake za vezivanje",
      "PET folije",
      "Zahtjevi proizvodnog procesa"
    ],
    "cta": "Pošaljite upit"
  },
  "process": {
    "eyebrow": "Tijek suradnje",
    "title": "Od podataka do ponude.",
    "steps": [
      {
        "title": "Pošaljite podatke",
        "description": "Navedite materijal, količinu, podrijetlo ili namjenu i lokaciju."
      },
      {
        "title": "Usklađujemo specifikaciju",
        "description": "Razmatramo tehničke podatke, zahtjeve materijala i željeni rok."
      },
      {
        "title": "Dogovaramo uvjete",
        "description": "Usklađujemo uvjete otkupa ili prodaje te pojedinosti preuzimanja ili isporuke."
      }
    ]
  },
  "contact": {
    "eyebrow": "Ponude i upiti",
    "title": "Ponudite ili zatražite PET.",
    "description": "Navedite oblik materijala, količinu, lokaciju i raspoloživu specifikaciju. Za kupnju dodajte namjenu."
  },
  "footer": "Otkup i prodaja PET pahuljica i mljevenih predoblika.",
  "rights": "Sva prava pridržana.",
  "close": "Zatvori",
  "back": "Povratak na početnu",
  "faqTitle": "Pitanja o materijalu i ponudama",
  "faqs": [
    {
      "q": "Koje PET materijale otkupljujete i prodajete?",
      "a": "Otkupljujemo PET pahuljice, mljevene PET predoblike i cijele PET predforme. Prodajemo PET pahuljice i mljevene predoblike. Uvjete dogovaramo za svaku šaržu prema podrijetlu, sastavu, boji, stanju i količini."
    },
    {
      "q": "Koje podatke trebam uključiti u ponudu?",
      "a": "Navedite vrstu i podrijetlo materijala, državu, boju, raspoloživu ili mjesečnu količinu i tehničke podatke. Ako ih imate, u opis uključite podatke o IV-u, vlazi i nečistoćama."
    },
    {
      "q": "Mogu li poslati upit za PET za trake ili foliju?",
      "a": "Da. Odaberite namjenu i navedite potrebna svojstva i planiranu potrošnju. Prikladnost materijala i komercijalne uvjete dogovaramo pojedinačno."
    }
  ],
  "seo": {
    "homeTitle": "PET plastika – otkup i prodaja | Gas Minerali",
    "homeDescription": "Otkup i prodaja PET plastike: PET pahuljice i mljevene predforme za folije, ploče i trake za vezivanje. Pošaljite specifikaciju ili upit.",
    "sellTitle": "Otkup PET pahuljica, mljevenih i cijelih predformi | Gas Minerali",
    "sellDescription": "Prodajte nam PET pahuljice, mljevene predoblike ili cijele PET predforme. Pošaljite količinu, podrijetlo, stanje i lokaciju materijala.",
    "buyTitle": "Kupnja PET plastike – pahuljice i mljevene predforme | Gas Minerali",
    "buyDescription": "Kupnja PET pahuljica i mljevenih predformi za industrijsku preradu. Pregledajte aktualne ponude i zatražite cijenu, specifikaciju i dostavu.",
    "materialTitles": {
      "pet-flakes": "Reciklirane PET pahuljice za industriju u Hrvatskoj",
      "preform-regrind": "Mljevene PET predforme – otkup i prodaja",
      "pet-preforms": "Otkup cijelih PET predformi u Hrvatskoj"
    },
    "materialDescriptions": {
      "pet-flakes": "Reciklirane PET pahuljice za industrijsku preradu u Hrvatskoj. Zatražite specifikaciju serije, uzorak te ponudu za pakiranje i isporuku.",
      "preform-regrind": "Otkup i prodaja mljevenih PET predoblika. Ponudite materijal ili navedite traženu specifikaciju i količinu za trake za vezivanje ili foliju.",
      "pet-preforms": "Otkup cijelih PET predformi od punionica i proizvođača. Prodajte nam PET predforme: navedite količinu, boju, podrijetlo, stanje i lokaciju."
    }
  },
  "flow": {
    "sell": {
      "title": "Otkup PET pahuljica, mljevenih i cijelih predformi",
      "description": "Prodajete PET pahuljice, mljevene predoblike ili cijele PET predforme? Za procjenu otkupa pošaljite podatke o podrijetlu, stanju, neto količini, pakiranju i mjestu preuzimanja.",
      "details": [
        "Opišite izvor: punionica, proizvodnja predoblika ili druga prerada.",
        "Navedite boju, čistoću, stanje, količinu i učestalost isporuka.",
        "Nakon pregleda ponude dogovaramo specifikaciju, uvjete i logistiku."
      ]
    },
    "buy": {
      "title": "Kupnja PET plastike – pahuljice i mljevene predforme",
      "description": "Za kupnju odaberite reciklirane PET pahuljice ili mljevene PET predforme. Za vaš pogon u Hrvatskoj navedite planiranu primjenu, traženu kvalitetu i željeni način isporuke.",
      "details": [
        "Odaberite PET pahuljice ili mljevene predoblike.",
        "Opišite primjenu i zahtjeve za boju, IV, vlagu i nečistoće.",
        "Navedite neto količinu, poštanski broj mjesta isporuke, pakiranje i rok. Ako vam treba uzorak, navedite to u upitu."
      ]
    }
  }
}

const de: SiteCopy = {
  "relatedMaterialTitle": "Weitere PET-Materialien",
  "spec": {
    "heading": "Materialdetails",
    "polymer": "Polymer",
    "form": "Form",
    "lotTitle": "Details für jede Charge abstimmen",
    "lotDescription": "Nennen Sie Materialherkunft, Farbe, verfügbare Menge und technische Angaben, damit wir Anwendung und Handelskonditionen besprechen können.",
    "parameters": [
      "Farbe und Herkunft",
      "IV und Prüfverfahren",
      "Feuchtigkeit und Verunreinigungen",
      "Verpackung und Chargenmenge",
      "Verladung / Lieferung und Termin"
    ]
  },
  "design": {
    "materialIndex": "Materialien",
    "viewAll": "Materialübersicht",
    "materialForms": "PET-Form",
    "tradingLabel": "Wir kaufen und verkaufen PET",
    "sellerShort": "Material anbieten",
    "buyerShort": "Material anfragen",
    "contactShort": "Anfrage senden",
    "companyLabel": "Unternehmen",
    "illustrationLabel": "Illustrative Abbildung"
  },
  "nav": {
    "materials": "Materialien",
    "sellers": "Für Verkäufer",
    "buyers": "Für Käufer",
    "process": "Der Ablauf",
    "contact": "Kontakt"
  },
  "eyebrow": "PET-Flakes / Preform-Mahlgut",
  "heroTitle": ["PET-Kunststoff.", "Flakes und Mahlgut."],
  "heroDescription": "Wir kaufen PET-Flakes, Preform-Mahlgut und ganze PET-Preforms von Abfüllern und Preform-Herstellern. An Hersteller von Umreifungsbändern und Folien verkaufen wir Flakes und Preform-Mahlgut.",
  "sellCta": "PET an uns verkaufen",
  "buyCta": "PET bei uns kaufen",
  "explore": "Materialien entdecken",
  "heroNote": "PET verkaufen oder kaufen",
  "circularLabel": "PET-Flakes und Preform-Mahlgut",
  "materialLabel": "Materialien",
  "materialTitle": "PET-Materialien",
  "materialDescription": "Wir kaufen und verkaufen PET-Flakes und Preform-Mahlgut. Ganze PET-Preforms kaufen wir ebenfalls an.",
  "materials": [
    {
      "slug": "pet-flakes",
      "name": "PET-Flakes",
      "tag": "PET FLAKES",
      "description": "PET-Flakes zur Weiterverarbeitung.",
      "properties": [
        "Farbe und Herkunft",
        "Feuchtigkeit und Verunreinigungen",
        "Menge und Verpackung"
      ]
    },
    {
      "slug": "preform-regrind",
      "name": "Preform-Mahlgut",
      "tag": "PREFORM REGRIND",
      "description": "Mahlgut aus PET-Preforms.",
      "properties": [
        "Herkunft der Preforms",
        "IV und Korngröße",
        "Farbe und Reinheit"
      ]
    },
    {
      "slug": "pet-preforms",
      "name": "PET-Preforms — Ankauf",
      "tag": "PET PREFORMS",
      "description": "Wir kaufen ganze PET-Preforms von Abfüllern und Preform-Herstellern.",
      "properties": [
        "Farbe und Herkunft",
        "Zustand der Preforms",
        "Menge und Verpackung"
      ],
      "purchaseOnly": true,
      "requirements": [
        "Farbe und Herkunft",
        "Gewicht und Mündungsausführung, falls bekannt",
        "Zustand und Verunreinigungen",
        "Verpackung und Chargenmenge",
        "Verladeort und Termin"
      ],
      "formLabel": "Ganze PET-Preforms"
    }
  ],
  "detailLabel": "Materialdetails",
  "sellers": {
    "eyebrow": "Wir kaufen von",
    "title": "Abfüller und Preform-Hersteller",
    "description": "Wir kaufen PET-Flakes, Preform-Mahlgut und ganze PET-Preforms. Senden Sie Angaben zu Menge, Herkunft, Zustand und Standort des Materials.",
    "items": [
      "Getränkeabfüller",
      "PET-Preform-Hersteller",
      "Einmalige oder regelmäßige Mengen"
    ],
    "cta": "Angebot senden"
  },
  "buyers": {
    "eyebrow": "Wir verkaufen an",
    "title": "Hersteller von Umreifungsbändern und Folien",
    "description": "Wir verkaufen PET-Flakes und Preform-Mahlgut nach angefragter Spezifikation. Nennen Sie technische Anforderungen und benötigte Menge.",
    "items": [
      "Umreifungsbänder",
      "PET-Folien",
      "Anforderungen des Produktionsprozesses"
    ],
    "cta": "Anfrage senden"
  },
  "process": {
    "eyebrow": "Der Ablauf",
    "title": "Von den Materialdaten zum Angebot.",
    "steps": [
      {
        "title": "Daten senden",
        "description": "Nennen Sie Material, Menge, Herkunft oder Anwendung und Standort."
      },
      {
        "title": "Spezifikation abstimmen",
        "description": "Wir besprechen technische Angaben, Materialanforderungen und den gewünschten Termin."
      },
      {
        "title": "Konditionen vereinbaren",
        "description": "Wir klären An- oder Verkaufsbedingungen sowie Einzelheiten zu Abholung oder Lieferung."
      }
    ]
  },
  "contact": {
    "eyebrow": "Angebote und Anfragen",
    "title": "PET anbieten oder anfragen.",
    "description": "Nennen Sie Materialform, Menge, Standort und verfügbare Spezifikationen. Beim Kauf ergänzen Sie die geplante Anwendung."
  },
  "footer": "An- und Verkauf von PET-Flakes und Preform-Mahlgut.",
  "rights": "Alle Rechte vorbehalten.",
  "close": "Schließen",
  "back": "Zur Startseite",
  "faqTitle": "Fragen zu Material und Anfragen",
  "faqs": [
    {
      "q": "Welche PET-Materialien kaufen und verkaufen Sie?",
      "a": "Wir kaufen PET-Flakes, PET-Preform-Mahlgut und ganze PET-Preforms. Wir verkaufen PET-Flakes und Preform-Mahlgut. Die Konditionen werden je Charge nach Herkunft, Zusammensetzung, Farbe, Zustand und Menge abgestimmt."
    },
    {
      "q": "Welche Angaben sollte mein Angebot enthalten?",
      "a": "Nennen Sie Materialart und Herkunft, Land, Farbe, verfügbare oder monatliche Menge sowie technische Angaben. Falls vorhanden, ergänzen Sie Werte zu IV, Feuchtigkeit und Verunreinigungen."
    },
    {
      "q": "Kann ich PET für Umreifungsbänder oder Folien anfragen?",
      "a": "Ja. Wählen Sie die Anwendung und beschreiben Sie benötigte Eigenschaften und erwarteten Verbrauch. Materialeignung und kommerzielle Konditionen werden individuell abgestimmt."
    }
  ],
  "seo": {
    "homeTitle": "PET-Kunststoff – Ankauf und Verkauf | Gas Minerali",
    "homeDescription": "PET-Kunststoff kaufen und verkaufen: PET-Flakes und Preform-Mahlgut für Folien, Platten und Umreifungsbänder. Spezifikation senden oder Angebot anfragen.",
    "sellTitle": "PET-Flakes, Mahlgut und Preforms verkaufen | Gas Minerali",
    "sellDescription": "PET-Flakes, Preform-Mahlgut oder ganze PET-Preforms an Gas Minerali verkaufen. Senden Sie Menge, Herkunft, Zustand und Standort des Materials.",
    "buyTitle": "PET-Kunststoff kaufen – Flakes und Mahlgut | Gas Minerali",
    "buyDescription": "PET-Flakes und Preform-Mahlgut für die industrielle Verarbeitung kaufen. Aktuelle Angebote ansehen und Preis, Spezifikation und Lieferung anfragen.",
    "materialTitles": {
      "pet-flakes": "PET-Flakes – Ankauf und Verkauf",
      "preform-regrind": "PET-Preform-Mahlgut – Ankauf und Verkauf",
      "pet-preforms": "Ankauf ganzer PET-Preforms"
    },
    "materialDescriptions": {
      "pet-flakes": "PET-Flakes zur Weiterverarbeitung kaufen oder verkaufen. Senden Sie ein Angebot oder eine Anfrage mit Menge, Herkunft und technischer Spezifikation.",
      "preform-regrind": "PET-Preform-Mahlgut kaufen oder verkaufen. Bieten Sie Material an oder nennen Sie Spezifikation und Menge für Umreifungsbänder oder Folien.",
      "pet-preforms": "Ganze PET-Preforms an Gas Minerali verkaufen. Wir kaufen von Abfüllern und Herstellern. Nennen Sie Menge, Farbe, Herkunft, Zustand und Standort."
    }
  },
  "flow": {
    "sell": {
      "title": "Ankauf von PET-Flakes, Mahlgut und Preforms",
      "description": "Bieten Sie PET-Flakes, Preform-Mahlgut oder ganze PET-Preforms mit Angaben zu Herkunft, Zustand, Farbe, Menge, Standort und Lieferhäufigkeit an.",
      "details": [
        "Beschreiben Sie die Herkunft: Abfüllung, Preform-Produktion oder andere Verarbeitung.",
        "Nennen Sie Farbe, Reinheit, Zustand, Menge und Lieferhäufigkeit.",
        "Nach Prüfung des Angebots stimmen wir Spezifikation, Konditionen und Logistik ab."
      ]
    },
    "buy": {
      "title": "PET-Kunststoff kaufen",
      "description": "Für den Kauf von PET-Flakes oder Preform-Mahlgut nennen Sie die Anwendung für Bänder oder Folien, benötigte Eigenschaften und erwarteten Verbrauch.",
      "details": [
        "Wählen Sie PET-Flakes oder Preform-Mahlgut.",
        "Beschreiben Sie Anwendung und Anforderungen an Farbe, IV, Feuchtigkeit und Verunreinigungen.",
        "Nennen Sie Menge, Lieferland und gewünschten Zeitplan."
      ]
    }
  }
}

const additional: Record<string, SiteCopy> = {
  "hu": {
    "relatedMaterialTitle": "További PET-anyagok",
    "nav": {
      "materials": "Anyagok",
      "sellers": "Eladóknak",
      "buyers": "Vevőknek",
      "process": "Az együttműködés menete",
      "contact": "Kapcsolat"
    },
    "eyebrow": "PET-pehely / előforma-darálék",
    "heroTitle": ["PET műanyag.", "Pehely és darálék."],
    "heroDescription": "PET-pelyhet, előforma-darálékot és egész PET-előformákat vásárolunk palackozóktól és előformagyártóktól. Pántolószalag- és fóliagyártóknak PET-pelyhet és előforma-darálékot értékesítünk.",
    "sellCta": "Adjon el nekünk PET-et",
    "buyCta": "Vásároljon tőlünk PET-et",
    "explore": "Anyagok megtekintése",
    "heroNote": "PET eladása vagy vásárlása",
    "circularLabel": "PET-pehely és előforma-darálék",
    "materialLabel": "Anyagok",
    "materialTitle": "PET-alapanyagok",
    "materialDescription": "PET-pelyhet és előforma-darálékot vásárolunk és értékesítünk. Egész PET-előformákat is felvásárolunk.",
    "materials": [
      {
        "slug": "pet-flakes",
        "name": "Újrahasznosított PET-pehely",
        "tag": "FLAKES",
        "description": "Újrahasznosított PET-pehely ipari feldolgozáshoz. Nagy tételű beszerzéshez adja meg a minőségi követelményeket, a nettó mennyiséget és a szállítási irányítószámot.",
        "properties": [
          "Szín és eredet",
          "Nedvesség és szennyeződések",
          "Mennyiség és csomagolás"
        ]
      },
      {
        "slug": "preform-regrind",
        "name": "PET-előforma-darálék",
        "tag": "REGRIND",
        "description": "PET-előformákból készült darálék ipari feldolgozáshoz. Külön adja meg a szükséges színt, szemcseméretet, nettó mennyiséget és szállítási címet.",
        "properties": [
          "Az előformák eredete",
          "IV és szemcseméret",
          "Szín és tisztaság"
        ]
      },
      {
        "slug": "pet-preforms",
        "name": "PET-előformák — felvásárlás",
        "tag": "PET PREFORMS",
        "description": "Egész PET-előformákat vásárolunk palackozóktól és előformagyártóktól.",
        "properties": [
          "Szín és eredet",
          "Az előformák állapota",
          "Mennyiség és csomagolás"
        ],
        "purchaseOnly": true,
        "requirements": [
          "Szín és eredet",
          "Tömeg és nyakkialakítás, ha ismert",
          "Állapot és szennyeződések",
          "Csomagolás és tételmennyiség",
          "Rakodási hely és időpont"
        ],
        "formLabel": "Egész PET-előformák"
      }
    ],
    "detailLabel": "Anyagadatok",
    "sellers": {
      "eyebrow": "Tőlük vásárolunk",
      "title": "Palackozók és előformagyártók",
      "description": "PET-pelyhet, előforma-darálékot és egész PET-előformákat vásárolunk. Küldje el az anyag mennyiségét, eredetét, állapotát és helyét.",
      "items": [
        "Italpalackozók",
        "PET-előformagyártók",
        "Egyszeri vagy rendszeres mennyiségek"
      ],
      "cta": "Ajánlat küldése"
    },
    "buyers": {
      "eyebrow": "Nekik értékesítünk",
      "title": "Pántolószalag- és fóliagyártók",
      "description": "PET-pelyhet és előforma-darálékot értékesítünk az igényelt specifikáció alapján. Adja meg a műszaki követelményeket és a szükséges mennyiséget.",
      "items": [
        "Pántolószalag",
        "PET-fólia",
        "A gyártási folyamat követelményei"
      ],
      "cta": "Ajánlatkérés küldése"
    },
    "process": {
      "eyebrow": "Az együttműködés menete",
      "title": "Az anyagadatoktól az ajánlatig.",
      "steps": [
        {
          "title": "Küldje el az adatokat",
          "description": "Adja meg az anyagot, mennyiséget, eredetet vagy felhasználást és a helyszínt."
        },
        {
          "title": "Egyeztetjük a specifikációt",
          "description": "Áttekintjük a műszaki adatokat, az anyagkövetelményeket és a kívánt időzítést."
        },
        {
          "title": "Megállapodunk a feltételekről",
          "description": "Egyeztetjük a vétel vagy eladás feltételeit, valamint az átvétel vagy szállítás részleteit."
        }
      ]
    },
    "contact": {
      "eyebrow": "Ajánlatok és megkeresések",
      "title": "Kínáljon vagy kérjen PET-anyagot.",
      "description": "Adja meg az anyag formáját, mennyiségét, helyét és az elérhető specifikációt. Vásárlásnál a tervezett felhasználást is jelezze."
    },
    "footer": "PET-pehely és előforma-darálék felvásárlása és értékesítése.",
    "rights": "Minden jog fenntartva.",
    "close": "Bezárás",
    "back": "Vissza",
    "faqTitle": "Anyagokkal és ajánlatokkal kapcsolatos kérdések",
    "faqs": [
      {
        "q": "Milyen PET-anyagokat vásárolnak?",
        "a": "PET-pelyhet, PET-előforma-darálékot és egész PET-előformákat vásárolunk. PET-pelyhet és előforma-darálékot értékesítünk. A feltételeket az adott tétel eredete, összetétele, színe, állapota és mennyisége alapján egyeztetjük."
      },
      {
        "q": "Milyen adatokat adjak meg a vásárlási igényhez?",
        "a": "Az anyag típusa és mennyisége mellett adja meg a felhasználást, a kívánt színt és az elérhető műszaki követelményeket, például az IV-t, a nedvességet vagy a tisztaságot."
      },
      {
        "q": "Egyszeri és rendszeres tételekről is lehet egyeztetni?",
        "a": "Mindkét esetben küldhet megkeresést. Jelezze a tétel nagyságát, gyakoriságát és helyét; a lehetőségeket egyedileg vizsgáljuk meg."
      }
    ],
    "seo": {
      "homeTitle": "PET műanyag – felvásárlás és értékesítés | Gas Minerali",
      "homeDescription": "PET műanyag felvásárlása és értékesítése: PET-pehely és előforma-darálék fóliákhoz, lemezekhez és pántolószalagokhoz. Kérjen ajánlatot.",
      "sellTitle": "PET-pehely, darálék és előformák felvásárlása | Gas Minerali",
      "sellDescription": "Adjon el nekünk PET-pelyhet, előforma-darálékot vagy egész PET-előformákat. Küldje el a mennyiséget, az eredetet, az állapotot és a helyszínt.",
      "buyTitle": "PET műanyag vásárlása – pehely és darálék | Gas Minerali",
      "buyDescription": "PET-pehely és előforma-darálék vásárlása ipari feldolgozáshoz. Tekintse meg az aktuális ajánlatokat, és kérjen árat, specifikációt és szállítást.",
      "materialTitles": {
        "pet-flakes": "Újrahasznosított PET-pehely ipari felhasználásra",
        "preform-regrind": "PET-előforma-darálék ipari feldolgozáshoz",
        "pet-preforms": "Egész PET-előformák felvásárlása"
      },
      "materialDescriptions": {
        "pet-flakes": "Kérjen ajánlatot nagy tételű PET-pehelyre magyarországi telephelyére. Adja meg az elvárt minőséget, a csomagolást és a mintavételi igényt.",
        "preform-regrind": "Kérjen ajánlatot PET-előforma-darálékra. Adja meg a szemcseméretet, az elvárt minőséget, a nettó mennyiséget és a szállítási irányítószámot.",
        "pet-preforms": "Egész PET-előformák felvásárlása palackozóktól és előformagyártóktól. Adja meg a mennyiséget, színt, eredetet, állapotot és helyszínt a Gas Minerali részére."
      }
    },
    "flow": {
      "sell": {
        "title": "PET-pehely, darálék és ép előformák felvásárlása",
        "description": "Ha PET-pelyhet, darálékot vagy ép előformákat kínál, küldje el az anyag eredetét, állapotát és az átvételhez szükséges adatokat.",
        "details": [
          "Adja meg, hogy PET-pelyhet, előforma-darálékot vagy egész PET-előformákat kínál.",
          "Írja le az eredetet, a színt, a tisztaságot, a mennyiséget és a csomagolást. Ha van, csatolja későbbi egyeztetéskor a specifikációt.",
          "Adja meg a nettó mennyiséget, a csomagok számát, a rakodási hely irányítószámát és az elérhető átvételi időpontot."
        ]
      },
      "buy": {
        "title": "PET műanyag vásárlása – újrahasznosított pehely és darálék",
        "description": "PET-pehely vagy előforma-darálék beszerzéséhez írja le a felhasználást, az átvételi határértékeket és a magyarországi szállítási helyet.",
        "details": [
          "Válassza ki a felhasználást: pántolószalag, fólia vagy egyéb ipari feldolgozás.",
          "Adja meg a szükséges havi mennyiséget, a színt és az elvárt IV-t, nedvességet, tisztaságot vagy más fontos jellemzőt.",
          "Adja meg a nettó mennyiséget, a csomagolást, a szállítási irányítószámot és az ütemezést. A mintaigényt jelezze az ajánlatkérésben."
        ]
      }
    },
    "design": {
      "materialIndex": "Anyagok",
      "viewAll": "Anyagáttekintés",
      "materialForms": "PET-forma",
      "tradingLabel": "PET-et vásárolunk és értékesítünk",
      "sellerShort": "Anyagot kínálok",
      "buyerShort": "Anyagot keresek",
      "contactShort": "Megkeresés küldése",
      "companyLabel": "Cégünkről",
      "illustrationLabel": "Illusztráció"
    },
    "spec": {
      "heading": "Az anyag részletei",
      "polymer": "Polimer",
      "form": "Forma",
      "lotTitle": "Egyeztessük minden tétel részleteit",
      "lotDescription": "Adja meg az anyag eredetét, színét, a rendelkezésre álló mennyiséget és a műszaki adatokat, hogy egyeztethessük a felhasználást és a kereskedelmi feltételeket.",
      "parameters": [
        "Szín és eredet",
        "IV és vizsgálati módszer",
        "Nedvesség és szennyeződések",
        "Csomagolás és tételmennyiség",
        "Rakodás / szállítás és időzítés"
      ]
    }
  },
  "cs": {
    "relatedMaterialTitle": "Další PET materiály",
    "nav": {
      "materials": "Materiály",
      "sellers": "Pro dodavatele",
      "buyers": "Pro odběratele",
      "process": "Postup spolupráce",
      "contact": "Kontakt"
    },
    "eyebrow": "PET vločky / drť z předlisků",
    "heroTitle": ["PET plast.", "Vločky a drť."],
    "heroDescription": "Vykupujeme PET vločky, drť z předlisků a celé PET předlisky od stáčíren a výrobců předlisků. Výrobcům vázacích pásek a fólií prodáváme vločky a drť z předlisků.",
    "sellCta": "Prodejte nám PET",
    "buyCta": "Kupte PET od nás",
    "explore": "Prohlédnout materiály",
    "heroNote": "Prodej nebo nákup PET",
    "circularLabel": "PET vločky a drť z předlisků",
    "materialLabel": "Materiály",
    "materialTitle": "PET materiály",
    "materialDescription": "Vykupujeme a prodáváme PET vločky a drť z předlisků. Vykupujeme také celé PET předlisky.",
    "materials": [
      {
        "slug": "pet-flakes",
        "name": "Recyklované PET vločky",
        "tag": "FLAKES",
        "description": "Recyklované PET vločky pro průmyslové zpracování v Česku. Uveďte požadovanou kvalitu, čistou hmotnost, balení a PSČ dodání.",
        "properties": [
          "Barva a původ",
          "Vlhkost a nečistoty",
          "Množství a balení"
        ]
      },
      {
        "slug": "preform-regrind",
        "name": "PET drť z předlisků",
        "tag": "REGRIND",
        "description": "Drcený materiál z PET předlisků.",
        "properties": [
          "Původ předlisků",
          "IV a velikost částic",
          "Barva a čistota"
        ]
      },
      {
        "slug": "pet-preforms",
        "name": "Výkup celých PET předlisků",
        "tag": "PET PREFORMS",
        "description": "Vykupujeme celé PET předlisky od plníren a výrobců. Pro nabídku šarže v Česku uveďte původ, barvu, čistou hmotnost a PSČ místa odběru.",
        "properties": [
          "Barva a původ",
          "Stav předlisků",
          "Množství a balení"
        ],
        "purchaseOnly": true,
        "requirements": [
          "Barva a původ",
          "Hmotnost a provedení hrdla, jsou-li známé",
          "Stav a znečištění",
          "Balení a množství šarže",
          "Místo nakládky a termín"
        ],
        "formLabel": "Celé PET předlisky"
      }
    ],
    "detailLabel": "Údaje o materiálu",
    "sellers": {
      "eyebrow": "Vykupujeme od",
      "title": "Stáčírny a výrobci předlisků",
      "description": "Vykupujeme PET vločky, drť z předlisků a celé PET předlisky. Pošlete údaje o množství, původu, stavu a umístění materiálu.",
      "items": [
        "Stáčírny nápojů",
        "Výrobci PET předlisků",
        "Jednorázové nebo pravidelné množství"
      ],
      "cta": "Poslat nabídku"
    },
    "buyers": {
      "eyebrow": "Prodáváme pro",
      "title": "Výrobci vázacích pásek a fólií",
      "description": "Prodáváme PET vločky a drť z předlisků podle požadované specifikace. Uveďte technické požadavky a potřebné množství.",
      "items": [
        "Vázací pásky",
        "PET fólie",
        "Požadavky výrobního procesu"
      ],
      "cta": "Poslat poptávku"
    },
    "process": {
      "eyebrow": "Postup spolupráce",
      "title": "Od údajů o materiálu k nabídce.",
      "steps": [
        {
          "title": "Pošlete údaje",
          "description": "Uveďte materiál, množství, původ nebo použití a místo."
        },
        {
          "title": "Upřesníme specifikaci",
          "description": "Projdeme technické údaje, požadavky na materiál a požadovaný termín."
        },
        {
          "title": "Dohodneme podmínky",
          "description": "Upřesníme podmínky výkupu nebo prodeje a podrobnosti odběru či dodání."
        }
      ]
    },
    "contact": {
      "eyebrow": "Nabídky a poptávky",
      "title": "Nabídněte nebo poptejte PET.",
      "description": "Uveďte formu materiálu, množství, místo a dostupnou specifikaci. Při nákupu doplňte zamýšlené použití."
    },
    "footer": "Výkup a prodej PET vloček a drti z předlisků.",
    "rights": "Všechna práva vyhrazena.",
    "close": "Zavřít",
    "back": "Zpět",
    "faqTitle": "Dotazy k materiálu a nabídkám",
    "faqs": [
      {
        "q": "Jaké PET materiály vykupujete?",
        "a": "Vykupujeme PET vločky, drť z PET předlisků a celé PET předlisky. Prodáváme PET vločky a drť z předlisků. Podmínky projednáváme pro každou šarži podle původu, složení, barvy, stavu a množství."
      },
      {
        "q": "Co má obsahovat poptávka po materiálu?",
        "a": "Kromě druhu a množství materiálu uveďte použití, požadovanou barvu a dostupné technické požadavky, například IV, vlhkost nebo čistotu."
      },
      {
        "q": "Mohu nabídnout jednorázovou i pravidelnou dodávku?",
        "a": "Ano, v obou případech nám můžete poslat nabídku. Uveďte velikost šarže, četnost a místo; možnosti projednáme individuálně."
      }
    ],
    "seo": {
      "homeTitle": "PET plast – výkup a prodej | Gas Minerali",
      "homeDescription": "Výkup a prodej PET plastu: PET vločky a drť z předlisků pro fólie, desky a vázací pásky. Pošlete specifikaci nebo poptávku konkrétní šarže.",
      "sellTitle": "Výkup PET vloček, drti a předlisků | Gas Minerali",
      "sellDescription": "Prodejte nám PET vločky, drť z předlisků nebo celé PET předlisky. Pošlete nabídku s množstvím, původem, stavem a umístěním materiálu.",
      "buyTitle": "Nákup PET plastu – vločky a drť | Gas Minerali",
      "buyDescription": "Nákup PET vloček a drti z předlisků pro průmyslové zpracování. Prohlédněte si aktuální nabídky a poptejte cenu, specifikaci a dopravu.",
      "materialTitles": {
        "pet-flakes": "Recyklované PET vločky pro průmysl v Česku",
        "preform-regrind": "PET drť z preforem – výkup a prodej",
        "pet-preforms": "Výkup PET předforem v Česku"
      },
      "materialDescriptions": {
        "pet-flakes": "Poptávejte recyklované PET vločky pro svůj provoz. Vyžádejte si specifikaci konkrétní šarže, vzorek, způsob balení a cenu dopravy.",
        "preform-regrind": "Výkup a prodej drti z PET předlisků. Nabídněte materiál nebo uveďte požadovanou specifikaci a množství pro vázací pásky či fólie.",
        "pet-preforms": "Chcete prodat celé PET předlisky (preformy)? Pošlete původ, barvu, čistou hmotnost, fotografie balení a PSČ místa nakládky."
      }
    },
    "flow": {
      "sell": {
        "title": "Výkup PET vloček, drti a celých předlisků",
        "description": "Pokud prodáváte celé PET předlisky, vločky nebo drť, pošlete údaje o původu, barvě, čisté hmotnosti a místě odběru.",
        "details": [
          "Uveďte, zda nabízíte PET vločky, drť z předlisků nebo celé PET předlisky.",
          "Popište původ, barvu, čistotu, množství a balení. Dostupnou specifikaci lze doplnit při dalším jednání.",
          "Uveďte počet a typ obalů, PSČ skladu, možnosti nakládky a nejbližší termín odběru."
        ]
      },
      "buy": {
        "title": "Nákup PET plastu – recyklované vločky a drť",
        "description": "Pro nákup vloček nebo drti z PET předlisků uveďte způsob zpracování, požadovanou kvalitu a místo dodání v Česku.",
        "details": [
          "Zvolte použití: vázací pásky, fólie nebo jiné průmyslové zpracování.",
          "Uveďte měsíční potřebu, barvu a požadavky na IV, vlhkost, čistotu či jiné důležité parametry.",
          "Připojte čistou hmotnost, požadované balení, PSČ dodání a termín. Uveďte, pokud potřebujete vzorek před objednávkou."
        ]
      }
    },
    "design": {
      "materialIndex": "Materiály",
      "viewAll": "Přehled materiálů",
      "materialForms": "Forma PET",
      "tradingLabel": "Vykupujeme a prodáváme PET",
      "sellerShort": "Nabídnout materiál",
      "buyerShort": "Poptat materiál",
      "contactShort": "Poslat poptávku",
      "companyLabel": "O společnosti",
      "illustrationLabel": "Ilustrační obrázek"
    },
    "spec": {
      "heading": "Údaje o materiálu",
      "polymer": "Polymer",
      "form": "Forma",
      "lotTitle": "Upřesněme údaje pro každou šarži",
      "lotDescription": "Uveďte původ materiálu, barvu, dostupné množství a technické údaje, abychom mohli projednat použití a obchodní podmínky.",
      "parameters": [
        "Barva a původ",
        "IV a zkušební metoda",
        "Vlhkost a nečistoty",
        "Balení a množství šarže",
        "Nakládka / dodání a termín"
      ]
    }
  },
  "sk": {
    "relatedMaterialTitle": "Ďalšie PET materiály",
    "nav": {
      "materials": "Materiály",
      "sellers": "Pre dodávateľov",
      "buyers": "Pre odberateľov",
      "process": "Postup spolupráce",
      "contact": "Kontakt"
    },
    "eyebrow": "PET vločky / drť z predliskov",
    "heroTitle": ["PET plast.", "Vločky a drť."],
    "heroDescription": "Vykupujeme PET vločky, drť z predliskov a celé PET predlisky od plniarní a výrobcov predliskov. Výrobcom viazacích pások a fólií predávame vločky a drť z predliskov.",
    "sellCta": "Predajte nám PET",
    "buyCta": "Kúpte PET od nás",
    "explore": "Prezrieť materiály",
    "heroNote": "Predaj alebo nákup PET",
    "circularLabel": "PET vločky a drť z predliskov",
    "materialLabel": "Materiály",
    "materialTitle": "PET materiály",
    "materialDescription": "Vykupujeme a predávame PET vločky a drť z predliskov. Vykupujeme aj celé PET predlisky.",
    "materials": [
      {
        "slug": "pet-flakes",
        "name": "PET vločky",
        "tag": "FLAKES",
        "description": "Recyklované PET vločky pre priemyselné spracovanie na Slovensku. Vyžiadajte si ponuku podľa šarže, požadovaného balenia a miesta dodania.",
        "properties": [
          "Farba a pôvod",
          "Vlhkosť a nečistoty",
          "Množstvo a balenie"
        ]
      },
      {
        "slug": "preform-regrind",
        "name": "PET drť z predliskov",
        "tag": "REGRIND",
        "description": "Drvený materiál z PET predliskov.",
        "properties": [
          "Pôvod predliskov",
          "IV a veľkosť častíc",
          "Farba a čistota"
        ]
      },
      {
        "slug": "pet-preforms",
        "name": "PET predlisky — výkup",
        "tag": "PET PREFORMS",
        "description": "Vykupujeme celé PET predlisky od plniarní a výrobcov predliskov.",
        "properties": [
          "Farba a pôvod",
          "Stav predliskov",
          "Množstvo a balenie"
        ],
        "purchaseOnly": true,
        "requirements": [
          "Farba a pôvod",
          "Hmotnosť a vyhotovenie hrdla, ak sú známe",
          "Stav a znečistenie",
          "Balenie a množstvo šarže",
          "Miesto nakládky a termín"
        ],
        "formLabel": "Celé PET predlisky"
      }
    ],
    "detailLabel": "Údaje o materiáli",
    "sellers": {
      "eyebrow": "Vykupujeme od",
      "title": "Plniarne a výrobcovia predliskov",
      "description": "Vykupujeme PET vločky, drť z predliskov a celé PET predlisky. Pošlite údaje o množstve, pôvode, stave a umiestnení materiálu.",
      "items": [
        "Plniarne nápojov",
        "Výrobcovia PET predliskov",
        "Jednorazové alebo pravidelné množstvá"
      ],
      "cta": "Poslať ponuku"
    },
    "buyers": {
      "eyebrow": "Predávame pre",
      "title": "Výrobcovia viazacích pások a fólií",
      "description": "Predávame PET vločky a drť z predliskov podľa požadovanej špecifikácie. Uveďte technické požiadavky a potrebné množstvo.",
      "items": [
        "Viazacie pásky",
        "PET fólie",
        "Požiadavky výrobného procesu"
      ],
      "cta": "Poslať dopyt"
    },
    "process": {
      "eyebrow": "Postup spolupráce",
      "title": "Od údajov o materiáli k ponuke.",
      "steps": [
        {
          "title": "Pošlite údaje",
          "description": "Uveďte materiál, množstvo, pôvod alebo použitie a miesto."
        },
        {
          "title": "Upresníme špecifikáciu",
          "description": "Prejdeme technické údaje, požiadavky na materiál a požadovaný termín."
        },
        {
          "title": "Dohodneme podmienky",
          "description": "Upresníme podmienky výkupu alebo predaja a podrobnosti odberu či dodania."
        }
      ]
    },
    "contact": {
      "eyebrow": "Ponuky a dopyty",
      "title": "Ponúknite alebo dopytujte PET.",
      "description": "Uveďte formu materiálu, množstvo, miesto a dostupnú špecifikáciu. Pri nákupe doplňte zamýšľané použitie."
    },
    "footer": "Výkup a predaj PET vločiek a drti z predliskov.",
    "rights": "Všetky práva vyhradené.",
    "close": "Zavrieť",
    "back": "Späť",
    "faqTitle": "Otázky o materiáli a ponukách",
    "faqs": [
      {
        "q": "Aké PET materiály vykupujete?",
        "a": "Vykupujeme PET vločky, drť z PET predliskov a celé PET predlisky. Predávame PET vločky a drť z predliskov. Podmienky preberáme pre každú šaržu podľa pôvodu, zloženia, farby, stavu a množstva."
      },
      {
        "q": "Čo má obsahovať dopyt po materiáli?",
        "a": "Okrem druhu a množstva materiálu uveďte použitie, požadovanú farbu a dostupné technické požiadavky, napríklad IV, vlhkosť alebo čistotu."
      },
      {
        "q": "Môžem ponúknuť jednorazovú aj pravidelnú dodávku?",
        "a": "Áno, v oboch prípadoch nám môžete poslať ponuku. Uveďte veľkosť šarže, frekvenciu a miesto; možnosti prejdeme individuálne."
      }
    ],
    "seo": {
      "homeTitle": "PET plast – výkup a predaj | Gas Minerali",
      "homeDescription": "Výkup a predaj PET plastu: PET vločky a drť z predliskov na fólie, dosky a viazacie pásky. Pošlite špecifikáciu alebo dopyt na konkrétnu šaržu.",
      "sellTitle": "Výkup PET vločiek, drti a predliskov | Gas Minerali",
      "sellDescription": "Predajte nám PET vločky, drť z predliskov alebo celé PET predlisky. Pošlite ponuku s množstvom, pôvodom, stavom a umiestnením materiálu.",
      "buyTitle": "Nákup PET plastu – vločky a drť | Gas Minerali",
      "buyDescription": "Nákup PET vločiek a drte z predliskov na priemyselné spracovanie. Pozrite si aktuálne ponuky a vyžiadajte si cenu, špecifikáciu a dopravu.",
      "materialTitles": {
        "pet-flakes": "Recyklované PET vločky – predaj a výkup",
        "preform-regrind": "PET drvina z predliskov – výkup a predaj",
        "pet-preforms": "Výkup celých PET predliskov"
      },
      "materialDescriptions": {
        "pet-flakes": "Predaj a výkup recyklovaných PET vločiek na Slovensku. Zadajte množstvo, špecifikáciu, balenie a PSČ dodania pre ponuku konkrétnej šarže.",
        "preform-regrind": "Výkup a predaj drti z PET predliskov. Ponúknite materiál alebo uveďte požadovanú špecifikáciu a množstvo na viazacie pásky či fólie.",
        "pet-preforms": "Predajte celé PET predlisky Gas Minerali. Vykupujeme od plniarní a výrobcov predliskov. Uveďte množstvo, farbu, pôvod, stav a miesto odberu."
      }
    },
    "flow": {
      "sell": {
        "title": "Výkup PET vločiek, drti a predliskov",
        "description": "Ponúknite PET vločky, drť z predliskov alebo celé PET predlisky s údajmi o pôvode, stave, farbe, množstve, mieste a frekvencii dodávok.",
        "details": [
          "Uveďte, či ponúkate PET vločky, drť z predliskov alebo celé PET predlisky.",
          "Opíšte pôvod, farbu, čistotu, množstvo a balenie. Dostupnú špecifikáciu možno doplniť pri ďalšom rokovaní.",
          "Uveďte miesto odberu a informáciu, či ide o jednorazovú alebo pravidelnú dodávku."
        ]
      },
      "buy": {
        "title": "Nákup PET plastu",
        "description": "Pri nákupe PET vločiek alebo drti z predliskov uveďte použitie na pásky či fólie, požadované vlastnosti a očakávanú spotrebu.",
        "details": [
          "Zvoľte použitie: viazacie pásky, fólie alebo iné priemyselné spracovanie.",
          "Uveďte mesačnú potrebu, farbu a požiadavky na IV, vlhkosť, čistotu či ďalšie dôležité parametre.",
          "Konkrétnu kvalitu, vzorkovanie, dostupnosť a dodacie podmienky vždy upresníme samostatne."
        ]
      }
    },
    "design": {
      "materialIndex": "Materiály",
      "viewAll": "Prehľad materiálov",
      "materialForms": "Forma PET",
      "tradingLabel": "Vykupujeme a predávame PET",
      "sellerShort": "Ponúknuť materiál",
      "buyerShort": "Dopytovať materiál",
      "contactShort": "Poslať dopyt",
      "companyLabel": "O spoločnosti",
      "illustrationLabel": "Ilustračný obrázok"
    },
    "spec": {
      "heading": "Údaje o materiáli",
      "polymer": "Polymér",
      "form": "Forma",
      "lotTitle": "Upresnime údaje o každej šarži",
      "lotDescription": "Uveďte pôvod materiálu, farbu, dostupné množstvo a technické údaje, aby sme mohli prediskutovať použitie a obchodné podmienky.",
      "parameters": [
        "Farba a pôvod",
        "IV a skúšobná metóda",
        "Vlhkosť a nečistoty",
        "Balenie a množstvo šarže",
        "Nakládka / dodanie a termín"
      ]
    }
  },
  "sr": {
    "relatedMaterialTitle": "Ostali PET materijali",
    "nav": {
      "materials": "Materijali",
      "sellers": "Za prodavce",
      "buyers": "Za kupce",
      "process": "Tok saradnje",
      "contact": "Kontakt"
    },
    "eyebrow": "PET pahuljice / mlevene predforme",
    "heroTitle": ["PET plastika.", "Pahuljice i mlevene predforme."],
    "heroDescription": "Otkupljujemo PET pahuljice, mlevene predforme i cele PET predforme od punionica i proizvođača predformi. Proizvođačima traka za vezivanje i folija prodajemo pahuljice i mlevene predforme.",
    "sellCta": "Prodajte nam PET",
    "buyCta": "Kupite PET od nas",
    "explore": "Pogledajte materijale",
    "heroNote": "Prodaja ili kupovina PET-a",
    "circularLabel": "PET pahuljice i mlevene predforme",
    "materialLabel": "Materijali",
    "materialTitle": "PET materijali",
    "materialDescription": "Otkupljujemo i prodajemo PET pahuljice i mlevene predforme. Otkupljujemo i cele PET predforme.",
    "materials": [
      {
        "slug": "pet-flakes",
        "name": "PET pahuljice",
        "tag": "FLAKES",
        "description": "Reciklirane PET pahuljice za industrijsku preradu u Srbiji. Zatražite ponudu za količinu, pakovanje i mesto isporuke koje su vam potrebne.",
        "properties": [
          "Boja i poreklo",
          "Vlaga i nečistoće",
          "Količina i pakovanje"
        ]
      },
      {
        "slug": "preform-regrind",
        "name": "Mlevene PET predforme",
        "tag": "REGRIND",
        "description": "Mleveni materijal iz PET predformi.",
        "properties": [
          "Poreklo predformi",
          "IV i granulacija",
          "Boja i čistoća"
        ]
      },
      {
        "slug": "pet-preforms",
        "name": "PET predforme — otkup",
        "tag": "PET PREFORMS",
        "description": "Otkupljujemo cele PET predforme od punionica i proizvođača predformi.",
        "properties": [
          "Boja i poreklo",
          "Stanje predformi",
          "Količina i pakovanje"
        ],
        "purchaseOnly": true,
        "requirements": [
          "Boja i poreklo",
          "Masa i oblik grla, ako su poznati",
          "Stanje i nečistoće",
          "Pakovanje i količina šarže",
          "Lokacija utovara i rokovi"
        ],
        "formLabel": "Cele PET predforme"
      }
    ],
    "detailLabel": "Podaci o materijalu",
    "sellers": {
      "eyebrow": "Otkupljujemo od",
      "title": "Punionice i proizvođači predformi",
      "description": "Otkupljujemo PET pahuljice, mlevene predforme i cele PET predforme. Pošaljite podatke o količini, poreklu, stanju i lokaciji materijala.",
      "items": [
        "Punionice pića",
        "Proizvođači PET predformi",
        "Jednokratne ili redovne količine"
      ],
      "cta": "Pošaljite ponudu"
    },
    "buyers": {
      "eyebrow": "Prodajemo za",
      "title": "Proizvođači traka za vezivanje i folija",
      "description": "Prodajemo PET pahuljice i mlevene predforme prema traženoj specifikaciji. Navedite tehničke zahteve i potrebnu količinu.",
      "items": [
        "Trake za vezivanje",
        "PET folije",
        "Zahtevi proizvodnog procesa"
      ],
      "cta": "Pošaljite upit"
    },
    "process": {
      "eyebrow": "Tok saradnje",
      "title": "Od podataka do ponude.",
      "steps": [
        {
          "title": "Pošaljite podatke",
          "description": "Navedite materijal, količinu, poreklo ili namenu i lokaciju."
        },
        {
          "title": "Usklađujemo specifikaciju",
          "description": "Razmatramo tehničke podatke, zahteve materijala i željeni rok."
        },
        {
          "title": "Dogovaramo uslove",
          "description": "Usklađujemo uslove otkupa ili prodaje i detalje preuzimanja ili isporuke."
        }
      ]
    },
    "contact": {
      "eyebrow": "Ponude i upiti",
      "title": "Ponudite ili zatražite PET.",
      "description": "Navedite oblik materijala, količinu, lokaciju i raspoloživu specifikaciju. Za kupovinu dodajte namenu."
    },
    "footer": "Otkup i prodaja PET pahuljica i mlevenih predformi.",
    "rights": "Sva prava zadržana.",
    "close": "Zatvori",
    "back": "Nazad",
    "faqTitle": "Pitanja o materijalu i ponudama",
    "faqs": [
      {
        "q": "Koje PET materijale otkupljujete?",
        "a": "Otkupljujemo PET pahuljice, mlevene PET predforme i cele PET predforme. Prodajemo PET pahuljice i mlevene predforme. Uslove dogovaramo za svaku šaržu prema poreklu, sastavu, boji, stanju i količini."
      },
      {
        "q": "Koje podatke treba da sadrži upit za kupovinu?",
        "a": "Pored vrste i količine materijala, navedite namenu, traženu boju i dostupne tehničke zahteve, na primer IV, vlagu ili čistoću."
      },
      {
        "q": "Da li mogu da ponudim jednokratne i redovne količine?",
        "a": "U oba slučaja možete poslati ponudu. Navedite veličinu partije, učestalost i lokaciju; mogućnosti razmatramo pojedinačno."
      }
    ],
    "seo": {
      "homeTitle": "PET plastika – otkup i prodaja | Gas Minerali",
      "homeDescription": "Otkup i prodaja PET plastike: PET pahuljice i mlevene predforme za folije, ploče i trake za vezivanje. Pošaljite specifikaciju ili upit.",
      "sellTitle": "Otkup PET pahuljica, mlevenih i celih predformi | Gas Minerali",
      "sellDescription": "Prodajte nam PET pahuljice, mlevene predforme ili cele PET predforme. Pošaljite količinu, poreklo, stanje i lokaciju materijala.",
      "buyTitle": "Kupovina PET plastike – pahuljice i mlevene predforme | Gas Minerali",
      "buyDescription": "Kupovina PET pahuljica i mlevenih predformi za industrijsku preradu. Pogledajte aktuelne ponude i zatražite cenu, specifikaciju i isporuku.",
      "materialTitles": {
        "pet-flakes": "Reciklirane PET pahuljice – prodaja i otkup",
        "preform-regrind": "Mlevene PET predforme – otkup i prodaja",
        "pet-preforms": "Otkup celih PET predformi"
      },
      "materialDescriptions": {
        "pet-flakes": "Prodaja i otkup recikliranih PET pahuljica za industriju u Srbiji. Navedite neto količinu, traženu specifikaciju, pakovanje i mesto isporuke.",
        "preform-regrind": "Otkup i prodaja mlevenih PET predformi. Ponudite materijal ili navedite traženu specifikaciju i količinu za trake za vezivanje ili foliju.",
        "pet-preforms": "Otkup celih PET predformi od punionica i proizvođača. Prodajte nam PET predforme: navedite količinu, boju, poreklo, stanje i lokaciju."
      }
    },
    "flow": {
      "sell": {
        "title": "Otkup PET pahuljica, mlevenih i celih predformi",
        "description": "Ponudite PET pahuljice, mlevene predforme ili cele PET predforme uz podatke o poreklu, stanju, boji, količini, lokaciji i učestalosti isporuka.",
        "details": [
          "Navedite da li nudite PET pahuljice, mlevene predforme ili cele PET predforme.",
          "Opišite poreklo, boju, čistoću, količinu i pakovanje. Raspoloživu specifikaciju možete dostaviti tokom daljeg dogovora.",
          "Navedite lokaciju preuzimanja i da li je reč o jednokratnoj ili redovnoj količini."
        ]
      },
      "buy": {
        "title": "Kupovina PET plastike",
        "description": "Za kupovinu PET pahuljica ili mlevenih predformi navedite primenu za trake ili foliju, potrebna svojstva i planiranu potrošnju.",
        "details": [
          "Izaberite namenu: trake za vezivanje, folije ili druga industrijska prerada.",
          "Navedite mesečnu potrebu, boju i zahteve za IV, vlagu, čistoću ili druge važne karakteristike.",
          "Konkretan kvalitet, uzorkovanje, raspoloživost i uslove isporuke dogovaramo posebno."
        ]
      }
    },
    "design": {
      "materialIndex": "Materijali",
      "viewAll": "Pregled materijala",
      "materialForms": "Oblik PET-a",
      "tradingLabel": "Otkupljujemo i prodajemo PET",
      "sellerShort": "Ponudite materijal",
      "buyerShort": "Zatražite materijal",
      "contactShort": "Pošaljite upit",
      "companyLabel": "O kompaniji",
      "illustrationLabel": "Ilustrativna slika"
    },
    "spec": {
      "heading": "Podaci o materijalu",
      "polymer": "Polimer",
      "form": "Oblik",
      "lotTitle": "Uskladimo detalje za svaku šaržu",
      "lotDescription": "Navedite poreklo materijala, boju, raspoloživu količinu i tehničke podatke kako bismo razgovarali o primeni i uslovima otkupa ili prodaje.",
      "parameters": [
        "Boja i poreklo",
        "IV i metoda ispitivanja",
        "Vlaga i nečistoće",
        "Pakovanje i količina šarže",
        "Utovar / isporuka i rokovi"
      ]
    }
  }
}

export const COPY: Readonly<Record<string, SiteCopy>> = { sl, en, it, hr, de, ...additional }

export function getCopy(language: string): SiteCopy {
  const locale = language.toLowerCase().replace('_', '-')
  const base = locale.split('-')[0]
  return regionalSiteCopy(locale, COPY[base] ?? COPY.en)
}
