import type { MaterialSlug } from '../i18n/copy';
import type { PageContentProps } from './types';
import './pet-guide.css';

type Guide = { title: string; paragraphs: string[]; links?: { path: string; label: string }[] };
const guides: Record<string, Partial<Record<MaterialSlug, Guide>>> = {
  'sl-SI': {
    'pet-flakes': {
      title: 'Kaj vključiti v povpraševanje za PET kosmiče',
      paragraphs: [
        'Navedite uporabo, na primer za folije, plošče ali povezovalne trakove, ter zahtevano barvo, izvor in način obdelave. Če za svoj proces potrebujete meritve vlage, velikosti delcev, nečistoč ali IV, pripišite sprejemljive meje in zahtevano metodo. Za odločitev o nakupu zahtevajte podatke, ki se nanašajo na ponujeno serijo.',
        'Za primerljivo ponudbo pošljite neto količino v tonah, želeno pakiranje, poštno številko v Sloveniji in pogoje razklada. Če potrebujete vzorec pred naročilom, ga navedite že v povpraševanju. Na podlagi podatkov uskladimo, katera serija, embalaža in pogoji dostave pridejo v poštev.',
      ],
      links: [
        { path: '/buy-pet', label: 'Nakup PET kosmičev in mletih predoblik' },
        { path: '/sell-pet', label: 'Ponudite PET za odkup' },
      ],
    },
  },
  'hr-HR': {
    'pet-flakes': {
      title: 'Što navesti u upitu za reciklirane PET pahuljice',
      paragraphs: [
        'Za industrijsku preradu navedite namjenu, željenu boju, podrijetlo i način obrade. Ako su za vaš proces važni vlaga, granulacija, nečistoće ili IV, navedite dopuštene vrijednosti i zahtijevane metode ispitivanja. Zatražite raspoloživu analizu konkretne serije i dogovorite način provjere uzorka.',
        'U upit uključite neto količinu, željeno pakiranje, poštanski broj mjesta isporuke u Hrvatskoj te uvjete istovara. Ako prije narudžbe trebate uzorak, navedite potrebnu količinu i rok. Raspoloživost, pakiranje i uvjete isporuke potvrđujemo u ponudi za pojedinu seriju.',
      ],
      links: [
        { path: '/buy-pet', label: 'Kupnja PET pahuljica i mljevenih predformi' },
        { path: '/sell-pet', label: 'Ponudite PET za otkup' },
      ],
    },
    'pet-preforms': {
      title: 'Podaci za otkup cijelih PET predformi',
      paragraphs: [
        'Za procjenu serije pošaljite podatke o boji, podrijetlu i stanju predformi, fotografije materijala i pakiranja te masu pojedine predforme ako je poznata. U ponudi odvojite cijele predforme od mljevenog materijala i PET pahuljica.',
        'Navedite neto količinu, vrstu i broj pakiranja, poštanski broj mjesta preuzimanja u Hrvatskoj i mogućnosti utovara. Ako materijal nastaje redovito, navedite količinu koja je odmah dostupna i očekivanu učestalost daljnjih ponuda.',
      ],
      links: [{ path: '/sell-pet', label: 'Ponudite cijele predforme za otkup' }],
    },
  },
  'de-DE': {
    'pet-flakes': {
      title: 'PET-Flakes für einen deutschen Produktionsstandort',
      paragraphs: [
        'Für den Einkauf nennen Sie bitte Anwendung, Tonnenbedarf und Lieferort in Deutschland. Beschreiben Sie geforderte Farbe, Aufbereitung und Herkunft sowie entscheidende Akzeptanzgrenzen Ihres Prozesses. IV, Feuchte und Verunreinigungen sind zusammen mit den benötigten Prüfverfahren anzugeben. Vorhandene Analysen werden der angebotenen Charge zugeordnet; eine allgemeine Materialbeschreibung ersetzt diese Prüfung nicht.',
        'Wenn Sie Flakes zum Ankauf anbieten, benötigen wir Nettomenge, Abholadresse, Verpackung und bekannte Chargendaten. Nahaufnahmen und Bilder der verpackten Ware helfen beim ersten Abgleich. Bei einer Kaufanfrage ergänzen Sie Warenannahme und Entlademöglichkeiten. Muster, Materialpreis, Transport und Verfügbarkeit werden für das einzelne Geschäft abgestimmt. GAS Minerali handelt von Koper in Slowenien aus.',
      ],
    },
    'preform-regrind': {
      title: 'Preform-Mahlgut: Prüfanforderungen und Lieferabrufe',
      paragraphs: [
        'Für Ihre Verarbeitung in Deutschland sollten Ausgangsmaterial und Aufbereitung des Mahlguts eindeutig beschrieben sein. Benennen Sie, ob der Bedarf für Folien, Platten oder Umreifungsbänder besteht. Teilen Sie geforderte Farbe, Korngröße und Prüfwerte mit. Ein Datenblatt beschreibt nicht automatisch die konkrete Partie: Bemusterung, Analyse und Chargenkennzeichnung werden vor einer Kaufentscheidung aufeinander abgestimmt.',
        'Für einen einmaligen Abruf nennen Sie Menge und gewünschten Termin. Bei wiederkehrendem Bedarf helfen Abrufgröße und Rhythmus. Geben Sie an, ob Sie Big Bags oder eine andere Verpackung benötigen und welche Gebinde Ihr Werk entladen kann. Der deutsche Lieferort mit Postleitzahl gehört in dieselbe Anfrage, damit Material und Transport vergleichbar angeboten werden können. Lieferanten beschreiben stattdessen ihren Abholort und die verfügbare Partie. Zusagen zu Folgeversorgung oder Eigenschaften werden nicht aus einer einzelnen veröffentlichten Offerte abgeleitet.',
      ],
    },
    'pet-preforms': {
      title: 'Ganze PET-Preforms aus Deutschland zum Ankauf vorstellen',
      paragraphs: [
        'Diese Materialseite richtet sich an Abfüller und Preform-Hersteller, die ganze PET-Preforms verkaufen möchten. Stellen Sie bekannte Typen, Farben, Gewichte und Herkunft getrennt dar. Beschreiben Sie Zustand und Vermischungen; zeigen Sie Material und Verpackung auf Fotos. Fehlen einzelne technische Angaben, bleiben diese offen. Ganze Preforms werden unabhängig von Mahlgut und Flakes angeboten.',
        'Nennen Sie die sofort verfügbare Nettomenge, den deutschen Lagerort und die Möglichkeit zur Verladung. Eine Schätzung sollte als solche gekennzeichnet sein. Teilen Sie mit, ob es um eine einzelne Partie oder regelmäßigen Anfall geht. Nach Prüfung werden mögliche Bemusterung, Preis, Transport und Abholung abgestimmt. GAS kauft ganze Preforms an; für eine Rohstofflieferung an Verarbeiter stehen Flakes und Preform-Mahlgut zur Anfrage.',
      ],
    },
  },
  'de-AT': {
    'pet-flakes': {
      title: 'Eine PET-Flakes-Partie aus oder für Österreich beschreiben',
      paragraphs: [
        'Bei einem Verkaufsangebot aus Österreich beginnen Sie mit Materialherkunft, bekannter Aufbereitung und Farbe. Erfassen Sie die verfügbare Menge und zeigen Sie sowohl Flakes als auch Verpackung. Falls verschiedene Partien vermischt wurden, gehört dieser Hinweis in die Beschreibung. Vorhandene Prüfberichte werden mit Datum und Bezug zur angebotenen Partie übermittelt. Nicht gemessene Eigenschaften bleiben unbekannt.',
        'Für Kaufbedarf nennt Ihr Betrieb die vorgesehene Verarbeitung und die benötigten Qualitätsnachweise. Ergänzen Sie die österreichische Postleitzahl, Menge pro Abruf, gewünschte Gebinde und Terminwunsch. Für den Vergleich am Werkstor können Sie die Fracht zum benannten Lieferort mit anfragen. Für eine Abholung bei Ihnen sind Verladung und Bereitstellung wichtig. GAS Minerali sitzt in Koper und stimmt Muster, Qualität sowie die konkreten Transportbedingungen mit Ihnen ab. Eine veröffentlichte Materialform allein bestätigt weder einen Lagerbestand vor Ort noch die Eignung für Ihren Prozess.',
        'Für einen aussagekräftigen Preisvergleich sollten Angebote dieselbe Materialqualität und Menge sowie denselben Lieferort und dieselbe Verpackung zugrunde legen. Fragen Sie, ob der Transport im Preis enthalten ist, welche Analysen sich auf die angebotene Partie beziehen und wie Abweichungen bei der Eingangskontrolle behandelt werden. Ein Muster und vereinbarte Grenzwerte helfen, offene Fragen vor der Bestellung zu klären.',
      ],
    },
    'preform-regrind': {
      title: 'Mahlgut-Partien für Anfragen aus Österreich einordnen',
      paragraphs: [
        'Beschreiben Sie zuerst, aus welchen PET-Preforms das Mahlgut hergestellt wurde und welche Aufbereitung bekannt ist. Verkäufer ergänzen Angaben zu Farbe, Materialtrennung und möglichen weiteren Bestandteilen. Käufer aus Österreich nennen ihre Anwendung und die dafür maßgeblichen Prüfwerte. Fotos, Muster und Unterlagen sollten derselben Partie zugeordnet werden können. Das erleichtert die Entscheidung, welche Prüfungen vor einem Geschäft noch erforderlich sind.',
        'Im zweiten Schritt werden Nettomenge, Verpackung und Standort erfasst. Ein Anbieter nennt Lagerort, verfügbare Menge und mögliche Verladung; ein Käufer ergänzt Lieferadresse und Bedarf je Abruf. Bei FCA- oder DAP-Bedingungen wird der benannte Ort konkret festgelegt. Preis, Transport, Termin und tatsächliche Verfügbarkeit werden für die jeweilige Partie bestätigt. Ganze Preforms bleiben ein getrenntes Material für den Ankauf durch GAS.',
      ],
    },
    'pet-preforms': {
      title: 'PET-Preforms aus österreichischer Abfüllung oder Produktion',
      paragraphs: [
        'Ein Angebot für ganze Preforms beginnt mit einer nachvollziehbaren Darstellung der Partie. Unterscheiden Sie bekannte Ausführungen und Farben und geben Sie Gewichte oder Typen an, soweit diese vorliegen. Fügen Sie Fotos der Preforms und ihrer Verpackung hinzu. Angaben zu Lagerzustand und möglichen Vermischungen gehören ebenfalls dazu. Eine optische Einschätzung ersetzt keine belegten Eigenschaften.',
        'Für die Bereitstellung in Österreich benötigen wir Adresse, Postleitzahl, Nettomenge und Angaben zur Verladung. Trennen Sie sofort verfügbares Material von künftig erwartetem Anfall und kennzeichnen Sie Mengenschätzungen. GAS Minerali prüft die Anfrage zum Ankauf; eine Formularübermittlung bestätigt weder Kauf noch Abholtermin. Ganze Preforms werden von uns angekauft. Wer PET für die Weiterverarbeitung beziehen möchte, kann Flakes oder Preform-Mahlgut anfragen.',
      ],
    },
  },
};

export function RegionalMaterialGuide({ locale, slug, href }: Pick<PageContentProps, 'href'> & { locale: string; slug: MaterialSlug }) {
  const guide = Object.hasOwn(guides, locale) ? guides[locale][slug] : undefined;
  if (!guide) return null;
  return <section className="pet-guide section-wrap" aria-labelledby="regional-material-heading">
    <h2 id="regional-material-heading">{guide.title}</h2>
    <div className="pet-guide-content">
      {guide.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {guide.links && <div className="pet-guide-links">
        {guide.links.map(link => <a key={link.path} href={href(link.path)}>{link.label}</a>)}
      </div>}
    </div>
  </section>;
}
