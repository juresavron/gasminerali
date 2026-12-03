import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, ExternalLink, LoaderCircle, X } from 'lucide-react';
import { getPrivacyCopy } from './lib/privacy-copy';
import { isInquiryEmail } from './lib/inquiry-email';
import { acquireOverlayLock } from './lib/overlay-lock';
import { AttachmentFields } from './attachments/AttachmentFields';
import { attachmentManifest, validAttachments, type SelectedAttachment } from './attachments/model';
import { getAttachmentCopy } from './attachments/copy';
import { uploadAttachments } from './attachments/upload';
import './inquiry.css';

export type InquiryRole = 'sell' | 'buy';
export type InquiryMaterial = 'flakes' | 'regrind' | 'preforms';
export type InquiryDefaults = { quantityTonnes: number; color: 'clear'; notes: string };

type InquiryFormProps = {
  role: InquiryRole;
  language: string;
  initialMaterial?: InquiryMaterial;
  initialDetails?: InquiryDefaults;
  privacyHref?: string;
  onClose: () => void;
};

const en = {
  eyebrow: 'PET MATERIAL TRADE',
  sellTitle: 'PET material offer',
  buyTitle: 'PET material inquiry',
  sellIntro: 'Describe the available material, quantity and collection details.',
  buyIntro: 'Specify the required material, quantity and delivery details.',
  contactSection: 'Contact details',
  materialSection: 'Material details',
  deliverySection: 'Delivery & availability',
  close: 'Close inquiry form', company: 'Company', companyPlaceholder: 'Company name',
  contact: 'Contact person', contactPlaceholder: 'Full name', email: 'Business email', country: 'Country',
  material: 'Material', select: 'Select an option', quantity: 'Quantity (tonnes)', color: 'Material colour',
  source: 'Company type', application: 'Application', notes: 'Additional information', optional: 'optional', other: 'Other',
  sellNotes: 'Origin, purity, packaging, availability, specification…',
  buyNotes: 'Required quality, IV, colour, packaging, delivery location…',
  submitSell: 'Submit offer', submitBuy: 'Submit inquiry', submitting: 'Submitting…',
  footer: 'An asterisk marks required fields. Your inquiry will be received by the Gas Minerali team.',
  receivedSell: 'Your offer has been received.', receivedBuy: 'Your inquiry has been received.',
  receivedBody: 'Thank you. The Gas Minerali team will review your details and contact you using the email provided.',
  reference: 'Your reference', error: 'We couldn’t confirm receipt. Your details are still here. Please check your connection and try again.',
  done: 'Done',
  materials: ['PET flakes', 'PET regrind / ground preforms', 'PET preforms'],
  colors: ['Clear', 'Light blue', 'Green', 'Mixed', 'Other / to be confirmed'],
  sources: ['Bottler', 'Preform manufacturer', 'Processor / recycler', 'Other'],
  applications: ['Strapping', 'Film', 'Other'],
};

type FormCopy = typeof en;

const translations: Record<string, FormCopy> = {
  en,
  sl: {
    eyebrow: 'TRGOVANJE S PET MATERIALI',
    sellTitle: 'Ponudba PET materiala',
    buyTitle: 'Povpraševanje za PET material',
    sellIntro: 'Navedite razpoložljiv material, količino in podatke za prevzem.',
    buyIntro: 'Navedite želeni material, količino in podatke za dostavo.',
    contactSection: 'Kontaktni podatki',
    materialSection: 'Podatki o materialu',
    deliverySection: 'Dobava in razpoložljivost',
    close: 'Zapri obrazec', company: 'Podjetje', companyPlaceholder: 'Ime podjetja',
    contact: 'Kontaktna oseba', contactPlaceholder: 'Ime in priimek', email: 'Poslovni e-naslov', country: 'Država',
    material: 'Material', select: 'Izberite možnost', quantity: 'Količina (t)', color: 'Barva materiala',
    source: 'Vrsta podjetja', application: 'Namen uporabe', notes: 'Dodatne informacije', optional: 'neobvezno', other: 'Drugo',
    sellNotes: 'Izvor, čistost, embalaža, razpoložljivost, specifikacija …',
    buyNotes: 'Zahtevana kakovost, IV, barva, pakiranje, lokacija dobave …',
    submitSell: 'Pošlji ponudbo', submitBuy: 'Pošlji povpraševanje', submitting: 'Pošiljanje …',
    footer: 'Zvezdica označuje obvezna polja. Vaše sporočilo bo prejela ekipa Gas Minerali.',
    receivedSell: 'Vaša ponudba je prejeta.', receivedBuy: 'Vaše povpraševanje je prejeto.',
    receivedBody: 'Hvala. Ekipa Gas Minerali bo pregledala podatke in vas kontaktirala na navedeni e-naslov.',
    reference: 'Vaša referenca', error: 'Prejema ni bilo mogoče potrditi. Podatki so ohranjeni v obrazcu. Preverite povezavo in poskusite znova.',
    done: 'Zaključi',
    materials: ['PET kosmiči', 'Mleti PET / mlete predoblike', 'PET predoblike'],
    colors: ['Prozorna', 'Svetlo modra', 'Zelena', 'Mešana', 'Druga / še ni določena'],
    sources: ['Polnilnica', 'Proizvajalec predoblik', 'Predelovalec / recikler', 'Drugo'],
    applications: ['Povezovalni trakovi (strapping)', 'Folije (film)', 'Drugo'],
  },
  it: {
    eyebrow: 'COMMERCIO DI MATERIALI PET',
    sellTitle: 'Offerta di materiale PET',
    buyTitle: 'Richiesta di materiale PET',
    sellIntro: 'Indicate il materiale disponibile, la quantità e i dettagli per il ritiro.',
    buyIntro: 'Indicate il materiale richiesto, la quantità e i dettagli per la consegna.',
    contactSection: 'Dati di contatto',
    materialSection: 'Dati del materiale',
    deliverySection: 'Consegna e disponibilità',
    close: 'Chiudi il modulo', company: 'Azienda', companyPlaceholder: 'Nome dell’azienda',
    contact: 'Referente', contactPlaceholder: 'Nome e cognome', email: 'Email aziendale', country: 'Paese',
    material: 'Materiale', select: 'Selezionate un’opzione', quantity: 'Quantità (t)', color: 'Colore del materiale',
    source: 'Tipo di azienda', application: 'Applicazione', notes: 'Ulteriori informazioni', optional: 'facoltativo', other: 'Altro',
    sellNotes: 'Origine, purezza, imballaggio, disponibilità, specifiche…',
    buyNotes: 'Qualità richiesta, IV, colore, imballaggio, luogo di consegna…',
    submitSell: 'Invia offerta', submitBuy: 'Invia richiesta', submitting: 'Invio in corso…',
    footer: 'L’asterisco indica i campi obbligatori. La richiesta sarà ricevuta dal team Gas Minerali.',
    receivedSell: 'La vostra offerta è stata ricevuta.', receivedBuy: 'La vostra richiesta è stata ricevuta.',
    receivedBody: 'Grazie. Il team Gas Minerali esaminerà i dati e vi contatterà all’indirizzo email indicato.',
    reference: 'Il vostro riferimento', error: 'Non è stato possibile confermare la ricezione. I dati restano nel modulo. Verificate la connessione e riprovate.',
    done: 'Chiudi',
    materials: ['Scaglie di PET', 'PET macinato / preforme macinate', 'Preforme in PET'],
    colors: ['Trasparente', 'Azzurro', 'Verde', 'Misto', 'Altro / da confermare'],
    sources: ['Imbottigliatore', 'Produttore di preforme', 'Trasformatore / riciclatore', 'Altro'],
    applications: ['Reggia (strapping)', 'Film', 'Altro'],
  },
  hu: {
    eyebrow: 'PET-ANYAGOK KERESKEDELME',
    sellTitle: 'PET-anyag ajánlat',
    buyTitle: 'PET-anyag ajánlatkérés',
    sellIntro: 'Adja meg az elérhető anyagot, a mennyiséget és az átvétel részleteit.',
    buyIntro: 'Adja meg a szükséges anyagot, a mennyiséget és a szállítás részleteit.',
    contactSection: 'Kapcsolattartási adatok',
    materialSection: 'Anyagadatok',
    deliverySection: 'Szállítás és rendelkezésre állás',
    close: 'Űrlap bezárása', company: 'Vállalat', companyPlaceholder: 'Vállalat neve',
    contact: 'Kapcsolattartó', contactPlaceholder: 'Teljes név', email: 'Üzleti e-mail-cím', country: 'Ország',
    material: 'Anyag', select: 'Válasszon egy lehetőséget', quantity: 'Mennyiség (t)', color: 'Anyag színe',
    source: 'Vállalat típusa', application: 'Felhasználás', notes: 'További információk', optional: 'nem kötelező', other: 'Egyéb',
    sellNotes: 'Eredet, tisztaság, csomagolás, elérhetőség, specifikáció…',
    buyNotes: 'Elvárt minőség, IV, szín, csomagolás, szállítási hely…',
    submitSell: 'Ajánlat küldése', submitBuy: 'Ajánlatkérés küldése', submitting: 'Küldés…',
    footer: 'A csillaggal jelölt mezők kitöltése kötelező. Üzenetét a Gas Minerali csapata fogadja.',
    receivedSell: 'Ajánlatát megkaptuk.', receivedBuy: 'Ajánlatkérését megkaptuk.',
    receivedBody: 'Köszönjük. A Gas Minerali csapata áttekinti az adatokat, és a megadott e-mail-címen felveszi Önnel a kapcsolatot.',
    reference: 'Hivatkozási szám', error: 'A beérkezést nem tudtuk megerősíteni. Az adatok az űrlapon maradnak. Ellenőrizze a kapcsolatot, és próbálja újra.',
    done: 'Bezárás',
    materials: ['PET-pehely', 'PET-őrlemény / őrölt előformák', 'PET-előformák'],
    colors: ['Víztiszta', 'Világoskék', 'Zöld', 'Vegyes', 'Egyéb / később pontosítandó'],
    sources: ['Palackozó', 'Előformagyártó', 'Feldolgozó / újrahasznosító', 'Egyéb'],
    applications: ['Pántolószalag', 'Fólia', 'Egyéb'],
  },
  hr: {
    eyebrow: 'TRGOVINA PET MATERIJALIMA',
    sellTitle: 'Ponuda PET materijala',
    buyTitle: 'Upit za PET materijal',
    sellIntro: 'Navedite raspoloživi materijal, količinu i podatke za preuzimanje.',
    buyIntro: 'Navedite traženi materijal, količinu i podatke za isporuku.',
    contactSection: 'Kontaktni podaci',
    materialSection: 'Podaci o materijalu',
    deliverySection: 'Isporuka i raspoloživost',
    close: 'Zatvori obrazac', company: 'Tvrtka', companyPlaceholder: 'Naziv tvrtke',
    contact: 'Kontakt osoba', contactPlaceholder: 'Ime i prezime', email: 'Poslovna e-adresa', country: 'Država',
    material: 'Materijal', select: 'Odaberite mogućnost', quantity: 'Količina (t)', color: 'Boja materijala',
    source: 'Vrsta tvrtke', application: 'Namjena', notes: 'Dodatne informacije', optional: 'neobvezno', other: 'Drugo',
    sellNotes: 'Podrijetlo, čistoća, pakiranje, raspoloživost, specifikacija…',
    buyNotes: 'Tražena kvaliteta, IV, boja, pakiranje, mjesto isporuke…',
    submitSell: 'Pošalji ponudu', submitBuy: 'Pošalji upit', submitting: 'Slanje…',
    footer: 'Zvjezdica označava obvezna polja. Vašu poruku primit će tim Gas Minerali.',
    receivedSell: 'Vaša ponuda je zaprimljena.', receivedBuy: 'Vaš upit je zaprimljen.',
    receivedBody: 'Hvala. Tim Gas Minerali pregledat će podatke i javiti vam se na navedenu e-adresu.',
    reference: 'Vaša referenca', error: 'Primitak nije moguće potvrditi. Podaci ostaju u obrascu. Provjerite vezu i pokušajte ponovno.',
    done: 'Zatvori',
    materials: ['PET pahuljice', 'Mljeveni PET / mljevene predforme', 'PET predforme'],
    colors: ['Prozirna', 'Svijetloplava', 'Zelena', 'Miješana', 'Druga / još nije određena'],
    sources: ['Punionica', 'Proizvođač predformi', 'Prerađivač / recikler', 'Drugo'],
    applications: ['Trake za vezivanje (strapping)', 'Folije (film)', 'Drugo'],
  },
  cs: {
    eyebrow: 'OBCHOD S PET MATERIÁLY',
    sellTitle: 'Nabídka PET materiálu',
    buyTitle: 'Poptávka PET materiálu',
    sellIntro: 'Uveďte dostupný materiál, množství a podrobnosti o vyzvednutí.',
    buyIntro: 'Uveďte požadovaný materiál, množství a podrobnosti o dodání.',
    contactSection: 'Kontaktní údaje',
    materialSection: 'Údaje o materiálu',
    deliverySection: 'Dodání a dostupnost',
    close: 'Zavřít formulář', company: 'Společnost', companyPlaceholder: 'Název společnosti',
    contact: 'Kontaktní osoba', contactPlaceholder: 'Jméno a příjmení', email: 'Firemní e-mail', country: 'Země',
    material: 'Materiál', select: 'Vyberte možnost', quantity: 'Množství (t)', color: 'Barva materiálu',
    source: 'Typ společnosti', application: 'Použití', notes: 'Další informace', optional: 'nepovinné', other: 'Jiné',
    sellNotes: 'Původ, čistota, balení, dostupnost, specifikace…',
    buyNotes: 'Požadovaná kvalita, IV, barva, balení, místo dodání…',
    submitSell: 'Odeslat nabídku', submitBuy: 'Odeslat poptávku', submitting: 'Odesílání…',
    footer: 'Hvězdička označuje povinná pole. Vaši zprávu obdrží tým Gas Minerali.',
    receivedSell: 'Vaše nabídka byla přijata.', receivedBuy: 'Vaše poptávka byla přijata.',
    receivedBody: 'Děkujeme. Tým Gas Minerali posoudí údaje a kontaktuje vás na uvedeném e-mailu.',
    reference: 'Vaše reference', error: 'Příjem se nepodařilo potvrdit. Údaje zůstávají ve formuláři. Zkontrolujte připojení a zkuste to znovu.',
    done: 'Zavřít',
    materials: ['PET vločky', 'PET drť / drcené preformy', 'PET preformy'],
    colors: ['Čirá', 'Světle modrá', 'Zelená', 'Směs barev', 'Jiná / bude upřesněna'],
    sources: ['Stáčírna', 'Výrobce preforem', 'Zpracovatel / recyklátor', 'Jiné'],
    applications: ['Vázací pásky (strapping)', 'Fólie (film)', 'Jiné'],
  },
  sk: {
    eyebrow: 'OBCHOD S PET MATERIÁLMI',
    sellTitle: 'Ponuka PET materiálu',
    buyTitle: 'Dopyt po PET materiáli',
    sellIntro: 'Uveďte dostupný materiál, množstvo a podrobnosti o prevzatí.',
    buyIntro: 'Uveďte požadovaný materiál, množstvo a podrobnosti o dodaní.',
    contactSection: 'Kontaktné údaje',
    materialSection: 'Údaje o materiáli',
    deliverySection: 'Dodanie a dostupnosť',
    close: 'Zavrieť formulár', company: 'Spoločnosť', companyPlaceholder: 'Názov spoločnosti',
    contact: 'Kontaktná osoba', contactPlaceholder: 'Meno a priezvisko', email: 'Firemný e-mail', country: 'Krajina',
    material: 'Materiál', select: 'Vyberte možnosť', quantity: 'Množstvo (t)', color: 'Farba materiálu',
    source: 'Typ spoločnosti', application: 'Použitie', notes: 'Ďalšie informácie', optional: 'nepovinné', other: 'Iné',
    sellNotes: 'Pôvod, čistota, balenie, dostupnosť, špecifikácia…',
    buyNotes: 'Požadovaná kvalita, IV, farba, balenie, miesto dodania…',
    submitSell: 'Odoslať ponuku', submitBuy: 'Odoslať dopyt', submitting: 'Odosielanie…',
    footer: 'Hviezdička označuje povinné polia. Vašu správu dostane tím Gas Minerali.',
    receivedSell: 'Vaša ponuka bola prijatá.', receivedBuy: 'Váš dopyt bol prijatý.',
    receivedBody: 'Ďakujeme. Tím Gas Minerali posúdi údaje a kontaktuje vás na uvedenom e-maile.',
    reference: 'Vaša referencia', error: 'Prijatie sa nepodarilo potvrdiť. Údaje zostávajú vo formulári. Skontrolujte pripojenie a skúste to znova.',
    done: 'Zavrieť',
    materials: ['PET vločky', 'PET drvina / drvené predlisky', 'PET predlisky'],
    colors: ['Číra', 'Svetlomodrá', 'Zelená', 'Zmes farieb', 'Iná / bude upresnená'],
    sources: ['Plniareň', 'Výrobca predliskov', 'Spracovateľ / recyklátor', 'Iné'],
    applications: ['Viazacie pásky (strapping)', 'Fólie (film)', 'Iné'],
  },
  sr: {
    eyebrow: 'TRGOVINA PET MATERIJALIMA',
    sellTitle: 'Ponuda PET materijala',
    buyTitle: 'Upit za PET materijal',
    sellIntro: 'Navedite raspoloživi materijal, količinu i podatke za preuzimanje.',
    buyIntro: 'Navedite traženi materijal, količinu i podatke za isporuku.',
    contactSection: 'Kontakt podaci',
    materialSection: 'Podaci o materijalu',
    deliverySection: 'Isporuka i raspoloživost',
    close: 'Zatvori obrazac', company: 'Kompanija', companyPlaceholder: 'Naziv kompanije',
    contact: 'Kontakt osoba', contactPlaceholder: 'Ime i prezime', email: 'Poslovna imejl adresa', country: 'Država',
    material: 'Materijal', select: 'Izaberite opciju', quantity: 'Količina (t)', color: 'Boja materijala',
    source: 'Vrsta kompanije', application: 'Namena', notes: 'Dodatne informacije', optional: 'opciono', other: 'Drugo',
    sellNotes: 'Poreklo, čistoća, pakovanje, dostupnost, specifikacija…',
    buyNotes: 'Zahtevani kvalitet, IV, boja, pakovanje, mesto isporuke…',
    submitSell: 'Pošalji ponudu', submitBuy: 'Pošalji upit', submitting: 'Slanje…',
    footer: 'Zvezdica označava obavezna polja. Vašu poruku će primiti tim Gas Minerali.',
    receivedSell: 'Vaša ponuda je primljena.', receivedBuy: 'Vaš upit je primljen.',
    receivedBody: 'Hvala. Tim Gas Minerali će pregledati podatke i kontaktirati vas na navedenu imejl adresu.',
    reference: 'Vaša referenca', error: 'Prijem nije moguće potvrditi. Podaci ostaju u obrascu. Proverite vezu i pokušajte ponovo.',
    done: 'Zatvori',
    materials: ['PET pahuljice', 'Mleveni PET / mlevene predforme', 'PET predforme'],
    colors: ['Providna', 'Svetloplava', 'Zelena', 'Mešana', 'Druga / još nije određena'],
    sources: ['Punionica', 'Proizvođač predformi', 'Prerađivač / recikler', 'Drugo'],
    applications: ['Trake za vezivanje (strapping)', 'Folije (film)', 'Drugo'],
  },
  de: {
    eyebrow: 'HANDEL MIT PET-MATERIALIEN',
    sellTitle: 'PET-Material anbieten',
    buyTitle: 'PET-Material anfragen',
    sellIntro: 'Geben Sie das verfügbare Material, die Menge und die Abholdetails an.',
    buyIntro: 'Geben Sie das benötigte Material, die Menge und die Lieferdetails an.',
    contactSection: 'Kontaktdaten',
    materialSection: 'Materialangaben',
    deliverySection: 'Lieferung und Verfügbarkeit',
    close: 'Formular schließen', company: 'Unternehmen', companyPlaceholder: 'Name des Unternehmens',
    contact: 'Ansprechperson', contactPlaceholder: 'Vor- und Nachname', email: 'Geschäftliche E-Mail', country: 'Land',
    material: 'Material', select: 'Bitte auswählen', quantity: 'Menge (t)', color: 'Materialfarbe',
    source: 'Unternehmenstyp', application: 'Verwendung', notes: 'Weitere Informationen', optional: 'optional', other: 'Sonstiges',
    sellNotes: 'Herkunft, Reinheit, Verpackung, Verfügbarkeit, Spezifikation…',
    buyNotes: 'Benötigte Qualität, IV, Farbe, Verpackung, Lieferort…',
    submitSell: 'Angebot senden', submitBuy: 'Anfrage senden', submitting: 'Wird gesendet…',
    footer: 'Ein Stern kennzeichnet Pflichtfelder. Ihre Nachricht geht beim Team von Gas Minerali ein.',
    receivedSell: 'Ihr Angebot ist eingegangen.', receivedBuy: 'Ihre Anfrage ist eingegangen.',
    receivedBody: 'Vielen Dank. Das Team von Gas Minerali prüft Ihre Angaben und kontaktiert Sie unter der angegebenen E-Mail-Adresse.',
    reference: 'Ihre Referenz', error: 'Der Empfang konnte nicht bestätigt werden. Ihre Angaben bleiben im Formular. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
    done: 'Schließen',
    materials: ['PET-Flakes', 'PET-Mahlgut / gemahlene Preforms', 'PET-Preforms'],
    colors: ['Transparent', 'Hellblau', 'Grün', 'Gemischt', 'Sonstige / noch offen'],
    sources: ['Abfüller', 'Preform-Hersteller', 'Verarbeiter / Recycler', 'Sonstiges'],
    applications: ['Umreifungsbänder (Strapping)', 'Folien (Film)', 'Sonstiges'],
  },
};

type CommercialDetails = {
  frequency: string;
  frequencies: string[];
  sellLocation: string;
  buyLocation: string;
  sellTiming: string;
  buyTiming: string;
};

const commercialDetails: Record<string, CommercialDetails> = {
  en: {
    frequency: 'Supply frequency', frequencies: ['One-off', 'Recurring', 'To be confirmed'],
    sellLocation: 'Loading / collection location', buyLocation: 'Delivery location',
    sellTiming: 'When is the material available?', buyTiming: 'When do you need the material?',
  },
  sl: {
    frequency: 'Pogostost dobav', frequencies: ['Enkratno', 'Redno', 'Po dogovoru'],
    sellLocation: 'Lokacija nakladanja / prevzema', buyLocation: 'Lokacija dostave',
    sellTiming: 'Kdaj je material na voljo?', buyTiming: 'Kdaj potrebujete material?',
  },
  it: {
    frequency: 'Frequenza delle forniture', frequencies: ['Una tantum', 'Ricorrente', 'Da concordare'],
    sellLocation: 'Luogo di carico / ritiro', buyLocation: 'Luogo di consegna',
    sellTiming: 'Quando è disponibile il materiale?', buyTiming: 'Quando serve il materiale?',
  },
  hu: {
    frequency: 'Szállítás gyakorisága', frequencies: ['Egyszeri', 'Rendszeres', 'Egyeztetendő'],
    sellLocation: 'Rakodás / átvétel helye', buyLocation: 'Szállítási hely',
    sellTiming: 'Mikor áll rendelkezésre az anyag?', buyTiming: 'Mikor van szüksége az anyagra?',
  },
  hr: {
    frequency: 'Učestalost isporuka', frequencies: ['Jednokratno', 'Redovito', 'Po dogovoru'],
    sellLocation: 'Mjesto utovara / preuzimanja', buyLocation: 'Mjesto isporuke',
    sellTiming: 'Kada je materijal dostupan?', buyTiming: 'Kada trebate materijal?',
  },
  cs: {
    frequency: 'Četnost dodávek', frequencies: ['Jednorázově', 'Pravidelně', 'Po dohodě'],
    sellLocation: 'Místo nakládky / vyzvednutí', buyLocation: 'Místo dodání',
    sellTiming: 'Kdy je materiál k dispozici?', buyTiming: 'Kdy materiál potřebujete?',
  },
  sk: {
    frequency: 'Frekvencia dodávok', frequencies: ['Jednorazovo', 'Pravidelne', 'Po dohode'],
    sellLocation: 'Miesto nakládky / prevzatia', buyLocation: 'Miesto dodania',
    sellTiming: 'Kedy je materiál k dispozícii?', buyTiming: 'Kedy materiál potrebujete?',
  },
  sr: {
    frequency: 'Učestalost isporuka', frequencies: ['Jednokratno', 'Redovno', 'Po dogovoru'],
    sellLocation: 'Mesto utovara / preuzimanja', buyLocation: 'Mesto isporuke',
    sellTiming: 'Kada je materijal dostupan?', buyTiming: 'Kada vam je materijal potreban?',
  },
  de: {
    frequency: 'Lieferhäufigkeit', frequencies: ['Einmalig', 'Regelmäßig', 'Nach Vereinbarung'],
    sellLocation: 'Lade- / Abholort', buyLocation: 'Lieferort',
    sellTiming: 'Wann ist das Material verfügbar?', buyTiming: 'Wann benötigen Sie das Material?',
  },
};

const frequencyValues = ['one-off', 'recurring', 'to-confirm'];

const unavailable: Record<string, string> = {
  sl: 'Sprejem povpraševanj trenutno ni na voljo. Prejema ni bilo mogoče potrditi; vaši podatki ostanejo v obrazcu. Poskusite pozneje.',
  en: 'Inquiry intake is currently unavailable. We could not confirm receipt; your details remain in the form. Please try later.',
  it: 'La ricezione delle richieste non è al momento disponibile. Non è stato possibile confermare la ricezione; i dati restano nel modulo. Riprova più tardi.',
  hu: 'Az ajánlatok fogadása jelenleg nem elérhető. A beérkezést nem tudtuk megerősíteni; az adatok az űrlapon maradnak. Kérjük, próbálja meg később.',
  hr: 'Zaprimanje upita trenutačno nije dostupno. Nije moguće potvrditi primitak; podaci ostaju u obrascu. Pokušajte kasnije.',
  cs: 'Příjem poptávek je momentálně nedostupný. Příjem se nepodařilo potvrdit; údaje zůstávají ve formuláři. Zkuste to později.',
  sk: 'Príjem dopytov je momentálne nedostupný. Prijatie sa nepodarilo potvrdiť; údaje zostávajú vo formulári. Skúste to neskôr.',
  sr: 'Prijem upita trenutno nije dostupan. Prijem nije moguće potvrditi; podaci ostaju u obrascu. Pokušajte kasnije.',
  de: 'Der Anfrageeingang ist derzeit nicht verfügbar. Der Empfang konnte nicht bestätigt werden; Ihre Angaben bleiben im Formular. Bitte versuchen Sie es später.',
};

const rateLimited: Record<string, string> = {
  en: 'Too many attempts. Please wait before trying again. Your details remain in the form.',
  sl: 'Preveč poskusov. Pred ponovnim pošiljanjem počakajte. Podatki ostanejo v obrazcu.',
  it: 'Troppi tentativi. Attendete prima di riprovare. I dati restano nel modulo.',
  hu: 'Túl sok próbálkozás. Várjon az újabb küldés előtt. Az adatok az űrlapon maradnak.',
  hr: 'Previše pokušaja. Pričekajte prije ponovnog slanja. Podaci ostaju u obrascu.',
  cs: 'Příliš mnoho pokusů. Před dalším odesláním počkejte. Údaje zůstávají ve formuláři.',
  sk: 'Príliš veľa pokusov. Pred ďalším odoslaním počkajte. Údaje zostávajú vo formulári.',
  sr: 'Previše pokušaja. Sačekajte pre ponovnog slanja. Podaci ostaju u obrascu.',
  de: 'Zu viele Versuche. Bitte warten Sie vor dem nächsten Versuch. Ihre Angaben bleiben im Formular.',
};

const invalidEmail: Record<string, string> = {
  en: 'Enter a valid business email address.',
  sl: 'Vnesite veljaven poslovni e-naslov.',
  it: 'Inserite un indirizzo email aziendale valido.',
  hu: 'Adjon meg érvényes üzleti e-mail-címet.',
  hr: 'Unesite valjanu poslovnu e-adresu.',
  cs: 'Zadejte platnou firemní e-mailovou adresu.',
  sk: 'Zadajte platnú firemnú e-mailovú adresu.',
  sr: 'Unesite važeću poslovnu imejl adresu.',
  de: 'Geben Sie eine gültige geschäftliche E-Mail-Adresse ein.',
};

const countryCodes = ['SI', 'IT', 'HU', 'HR', 'CZ', 'SK', 'RS', 'AT', 'DE'];
const materialValues: InquiryMaterial[] = ['flakes', 'regrind', 'preforms'];
const colorValues = ['clear', 'light-blue', 'green', 'mixed', 'other'];
const sourceValues = ['bottler', 'preform-manufacturer', 'processor', 'other'];
const applicationValues = ['strapping', 'film', 'other'];

export default function InquiryForm({ role, language, initialMaterial, initialDetails, privacyHref = '/privacy', onClose }: InquiryFormProps) {
  const t = translations[language] ?? en;
  const selling = role === 'sell';
  const availableMaterials = materialValues.filter(material => selling || material !== 'preforms');
  const selectedInitialMaterial = initialMaterial && availableMaterials.includes(initialMaterial) ? initialMaterial : '';
  const details = commercialDetails[language] ?? commercialDetails.en;
  const privacy = getPrivacyCopy(language);
  const titleId = useId();
  const introId = useId();
  const errorId = useId();
  const formId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const submissionIdentityRef = useRef<{ body: string; key: string } | null>(null);
  const mountedRef = useRef(true);
  const backdropPressRef = useRef(false);
  const closeRef = useRef(onClose);
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState<SelectedAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState('');
  const countryNames = new Intl.DisplayNames([translations[language] ? language : 'en'], { type: 'region' });

  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseOverlayLock = acquireOverlayLock();
    const background: Array<{ element: HTMLElement; inert: boolean }> = [];
    let branch: HTMLElement | null = overlayRef.current;
    while (branch?.parentElement) {
      for (const sibling of Array.from(branch.parentElement.children)) {
        if (sibling instanceof HTMLElement && sibling !== branch) {
          background.push({ element: sibling, inert: sibling.inert });
          sibling.inert = true;
        }
      }
      branch = branch.parentElement;
      if (branch === document.body) break;
    }
    const focusableElements = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
    ) ?? []).filter(element => element.getClientRects().length > 0);
    const frame = window.requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
      }
      if (event.key !== 'Tab') return;
      const focusable = focusableElements();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    const containFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !dialogRef.current?.contains(event.target)) {
        focusableElements()[0]?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', containFocus);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', containFocus);
      for (const { element, inert } of background) element.inert = inert;
      releaseOverlayLock();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const viewport = window.visualViewport;
    const updateViewport = () => {
      const height = viewport?.height && viewport.height > 0 ? viewport.height : window.innerHeight;
      const offset = viewport?.height && viewport.height > 0 ? viewport.offsetTop : 0;
      const heightValue = `${height}px`;
      const heightChanged = overlay.style.getPropertyValue('--inquiry-viewport-height') !== heightValue;
      overlay.style.setProperty('--inquiry-viewport-height', heightValue);
      overlay.style.setProperty('--inquiry-viewport-top', `${offset}px`);
      overlay.classList.toggle('inquiry-compact', height <= 500);
      const active = document.activeElement;
      if (heightChanged && dialogRef.current?.contains(active) &&
        (active instanceof HTMLInputElement || active instanceof HTMLSelectElement || active instanceof HTMLTextAreaElement)) {
        active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    viewport?.addEventListener('resize', updateViewport);
    viewport?.addEventListener('scroll', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      viewport?.removeEventListener('resize', updateViewport);
      viewport?.removeEventListener('scroll', updateViewport);
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
      requestRef.current = null;
      submissionIdentityRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!reference && !error) return;
    const frame = window.requestAnimationFrame(() => {
      if (reference) resultRef.current?.focus();
      else errorRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [reference, error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestRef.current || reference) return;
    const form = event.currentTarget;
    for (const name of ['company', 'contactName', 'email']) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.value = field.value.trim();
    }
    const emailField = form.elements.namedItem('email');
    if (emailField instanceof HTMLInputElement) {
      emailField.setCustomValidity(isInquiryEmail(emailField.value) ? '' : invalidEmail[language] ?? invalidEmail.en);
    }
    const materialField = form.elements.namedItem('material');
    if (materialField instanceof HTMLSelectElement && !availableMaterials.includes(materialField.value as InquiryMaterial)) {
      materialField.value = '';
    }
    if (!form.reportValidity()) return;
    const files = selling ? attachments : [];
    if (!validAttachments(files)) { setError(getAttachmentCopy(language).invalid); return; }
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const controller = new AbortController();
    requestRef.current = controller;
    setSubmitting(true);
    setError('');
    setAttachmentError('');
    const timeout = window.setTimeout(() => controller.abort(), files.length ? 120000 : 20000);
    let offerReceived = false;
    try {
      const manifest = await attachmentManifest(files);
      const body = JSON.stringify({
        role,
        company: value('company'),
        contactName: value('contactName'),
        email: value('email'),
        country: value('country'),
        material: value('material'),
        quantityTonnes: Number(value('quantityTonnes')),
        frequency: value('frequency'),
        location: value('location'),
        timing: value('timing'),
        color: value('color'),
        application: value('application'),
        notes: value('notes'),
        language: translations[language] ? language : 'en',
      });
      const identity = body + JSON.stringify(manifest);
      if (submissionIdentityRef.current?.body !== identity) {
        submissionIdentityRef.current = { body: identity, key: window.crypto.randomUUID() };
      }
      const response = await fetch(`/api/inquiries${window.location.search}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': submissionIdentityRef.current.key,
        },
        cache: 'no-store',
        signal: controller.signal,
        body,
      });
      if (!mountedRef.current || requestRef.current !== controller) return;
      if (response.status === 503) { setError(unavailable[language] ?? unavailable.en); return; }
      if (response.status === 429) { setError(rateLimited[language] ?? rateLimited.en); return; }
      if (response.status !== 201) throw new Error('Submission was not accepted');
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object' || !('id' in result) || typeof result.id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(result.id)) {
        throw new Error('Missing inquiry reference');
      }
      if (!mountedRef.current || requestRef.current !== controller) return;
      offerReceived = true;
      await uploadAttachments(result.id, submissionIdentityRef.current.key, files, manifest, controller.signal);
      if (!mountedRef.current || requestRef.current !== controller) return;
      submissionIdentityRef.current = null;
      setReference(result.id);
    } catch {
      if (mountedRef.current && requestRef.current === controller) setError(offerReceived ? getAttachmentCopy(language).failed : t.error);
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
        if (mountedRef.current) setSubmitting(false);
      }
    }
  }

  return (
    <div
      ref={overlayRef}
      className="inquiry-overlay"
      onPointerDown={event => { backdropPressRef.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && backdropPressRef.current) onClose();
        backdropPressRef.current = false;
      }}
    >
      <section ref={dialogRef} className="inquiry-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={reference ? undefined : introId}>
        <div className="inquiry-toolbar">
          <span className="inquiry-eyebrow">{t.eyebrow}</span>
          <button type="button" className="inquiry-close" onClick={onClose} aria-label={t.close}><X size={21} aria-hidden="true" /></button>
        </div>
        <div className="inquiry-scroll">
        <div className="inquiry-heading">
          <h2 ref={headingRef} id={titleId} tabIndex={-1}>{selling ? t.sellTitle : t.buyTitle}</h2>
          {!reference && <p id={introId}>{selling ? t.sellIntro : t.buyIntro}</p>}
        </div>

        {!reference && <form id={formId} onSubmit={submit} aria-busy={submitting} aria-describedby={error ? errorId : undefined}>
          <fieldset className="inquiry-fieldset" disabled={submitting}>
            <fieldset className="inquiry-section">
              <legend>{t.contactSection}</legend>
              <div className="inquiry-grid">
                <label>{t.company} *<input name="company" required autoComplete="organization" placeholder={t.companyPlaceholder} maxLength={160} /></label>
                <label>{t.contact} *<input name="contactName" required autoComplete="name" placeholder={t.contactPlaceholder} maxLength={120} /></label>
                <label>{t.email} *<input type="email" name="email" required pattern={'[^\\s@]+@[^\\s@]+\\.[^\\s@]+'} autoComplete="email" placeholder="name@company.com" maxLength={254} onInput={event => event.currentTarget.setCustomValidity('')} /></label>
                <label>{t.country} *<select name="country" required defaultValue=""><option value="" disabled>{t.select}</option>{countryCodes.map((code) => <option key={code} value={code}>{countryNames.of(code)}</option>)}<option value="other">{t.other}</option></select></label>
              </div>
            </fieldset>
            <fieldset className="inquiry-section">
              <legend>{t.materialSection}</legend>
              <div className="inquiry-grid">
                <label>{t.material} *<select key={role} name="material" required defaultValue={selectedInitialMaterial}><option value="" disabled>{t.select}</option>{availableMaterials.map(material => <option key={material} value={material}>{t.materials[materialValues.indexOf(material)]}</option>)}</select></label>
                <label>{t.quantity} *<input type="number" name="quantityTonnes" required min="0.001" max="1000000" step="any" inputMode="decimal" placeholder="24" defaultValue={initialDetails?.quantityTonnes} /></label>
                <label>{t.color} *<select name="color" required defaultValue={initialDetails?.color ?? ''}><option value="" disabled>{t.select}</option>{t.colors.map((color, index) => <option key={colorValues[index]} value={colorValues[index]}>{color}</option>)}</select></label>
                <label>{selling ? t.source : t.application} *<select key={role} name="application" required defaultValue=""><option value="" disabled>{t.select}</option>{(selling ? t.sources : t.applications).map((application, index) => <option key={application} value={(selling ? sourceValues : applicationValues)[index]}>{application}</option>)}</select></label>
                <label className="inquiry-full">{t.notes} <span className="inquiry-optional">({t.optional})</span><textarea name="notes" rows={3} maxLength={2000} placeholder={selling ? t.sellNotes : t.buyNotes} defaultValue={initialDetails?.notes} /></label>
              </div>
            </fieldset>
            <fieldset className="inquiry-section">
              <legend>{t.deliverySection}</legend>
              <div className="inquiry-grid">
                <label>{details.frequency} *<select name="frequency" required defaultValue="to-confirm">{details.frequencies.map((frequency, index) => <option key={frequencyValues[index]} value={frequencyValues[index]}>{frequency}</option>)}</select></label>
                <label>{selling ? details.sellTiming : details.buyTiming} <span className="inquiry-optional">({t.optional})</span><input name="timing" maxLength={200} /></label>
                <label className="inquiry-full">{selling ? details.sellLocation : details.buyLocation} <span className="inquiry-optional">({t.optional})</span><input name="location" maxLength={200} autoComplete="off" /></label>
              </div>
            </fieldset>
            {selling && <AttachmentFields language={language} optional={t.optional} files={attachments} onChange={setAttachments} onError={setAttachmentError} />}
            {selling && attachmentError && <p className="inquiry-error" role="alert">{attachmentError}</p>}
            <p className="inquiry-form-note">{t.footer}</p>
            {error && <p ref={errorRef} className="inquiry-error" role="alert" id={errorId} tabIndex={-1}><AlertCircle size={18} aria-hidden="true" /><span>{error}</span></p>}
          </fieldset>
        </form>}

        {reference && <div className="inquiry-result" ref={resultRef} tabIndex={-1} role="status">
          <div className="inquiry-result-icon"><Check size={25} aria-hidden="true" /></div>
          <h3>{selling ? t.receivedSell : t.receivedBuy}</h3>
          <p>{t.receivedBody}</p>
          <div className="inquiry-reference"><span>{t.reference}</span><strong>{reference}</strong></div>
        </div>}
        </div>
        <div className={'inquiry-form-footer' + (reference ? ' inquiry-receipt-footer' : '')}>
          {!reference && <a className="inquiry-privacy-link" href={privacyHref} target="_blank" rel="noopener noreferrer" aria-label={`${privacy.linkLabel} — ${privacy.opensInNewTab}`}>
            {privacy.linkLabel}<ExternalLink size={14} aria-hidden="true" />
          </a>}
          {reference ? <button className="inquiry-primary" type="button" onClick={onClose}>{t.done}<Check size={18} aria-hidden="true" /></button>
            : <button className="inquiry-primary" type="submit" form={formId} disabled={submitting} aria-live="polite">{submitting ? t.submitting : selling ? t.submitSell : t.submitBuy}{submitting ? <LoaderCircle className="inquiry-spinner" size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}</button>}
        </div>
      </section>
    </div>
  );
}
