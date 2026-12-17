type Check = { name: string; instruction: string };
export type LotChecklistCopy = {
  title: string;
  intro: string;
  download: string;
  material: string;
  buy: string;
  columns: [checkpoint: string, instruction: string, evidence: string, owner: string];
  checks: [Check, Check, Check, Check, Check];
};

const copy: Record<string, LotChecklistCopy> = {
  en: {
    title: 'PET flakes lot acceptance worksheet',
    intro: 'Make a copy for each lot. Before ordering, fill in the acceptance limits and test methods with the supplier. At receipt, record the evidence and the release decision.',
    download: 'Download the blank worksheet (CSV)',
    material: 'See recycled PET flakes',
    buy: 'Request a PET flakes quote',
    columns: ['Checkpoint', 'What to record', 'Evidence, agreed limit or result', 'Owner and date'],
    checks: [
      { name: 'Lot identity', instruction: 'Record supplier, order reference, grade, colour, lot code and net quantity. Check that the quote, sample label and shipping documents refer to the same lot.' },
      { name: 'Sampling record', instruction: 'Record sample ID, date, sampler and bag or pallet IDs. Agree how the units are selected and how any retained sample is labelled.' },
      { name: 'Tests and acceptance limits', instruction: 'For each required test, enter the method, unit, agreed limit and result. Include the relevant checks for moisture, flake size, contamination and intrinsic viscosity (IV).' },
      { name: 'Goods receipt', instruction: 'Check the number of packages, net weight, labels, condition and batch documents. Record any mismatch with a photo or document reference.' },
      { name: 'Release or hold', instruction: 'Record the decision, approver and date. If the lot is held, identify the affected units and agree any further sample or test before it is released.' },
    ],
  },
  sl: {
    title: 'Kontrolni list za prevzem serije PET kosmičev',
    intro: 'Za vsako serijo uporabite svoj list. Pred naročilom z dobaviteljem dogovorite prevzemne meje in metode. Ob prevzemu vpišite ugotovitve in odločitev.',
    download: 'Prenesite prazen kontrolni list (CSV)',
    material: 'Reciklirani PET kosmiči',
    buy: 'Povprašajte za nakup PET kosmičev',
    columns: ['Kontrolna točka', 'Kaj zabeležiti', 'Dokazilo, dogovorjena meja ali rezultat', 'Odgovorna oseba in datum'],
    checks: [
      { name: 'Identifikacija serije', instruction: 'Vpišite dobavitelja, številko naročila, kakovost, barvo, oznako serije in neto maso. Preverite ujemanje ponudbe, etikete vzorca in odpremnih listin.' },
      { name: 'Zapis o vzorčenju', instruction: 'Zabeležite oznako vzorca, datum, izvajalca ter oznake vreč ali palet. Dogovorite izbiro enot in označitev morebitnega kontrolnega vzorca.' },
      { name: 'Preizkusi in prevzemne meje', instruction: 'Za vsak zahtevani preizkus zapišite metodo, enoto, dogovorjeno mejo in rezultat. Vključite potrebne kontrole vlage, velikosti kosmičev, nečistoč in intrinzične viskoznosti (IV).' },
      { name: 'Prevzem blaga', instruction: 'Preglejte število enot, neto maso, etikete, stanje embalaže in listine serije. Odstopanje zabeležite s fotografijo ali sklicem na listino.' },
      { name: 'Sprostitev ali zadržanje', instruction: 'Vpišite odločitev, odgovorno osebo in datum. Če serijo zadržite, označite prizadete enote in pred sprostitvijo dogovorite ponovni odvzem ali preizkus.' },
    ],
  },
  de: {
    title: 'Checkliste zur Wareneingangsprüfung von PET-Flakes',
    intro: 'Verwenden Sie je Charge eine Kopie. Vereinbaren Sie vor der Bestellung Prüfverfahren und Annahmegrenzen. Dokumentieren Sie beim Wareneingang die Nachweise und die Freigabeentscheidung.',
    download: 'Leere Checkliste herunterladen (CSV)',
    material: 'Recycelte PET-Flakes ansehen',
    buy: 'Angebot für PET-Flakes anfragen',
    columns: ['Prüfpunkt', 'Was festzuhalten ist', 'Nachweis, vereinbarter Grenzwert oder Ergebnis', 'Verantwortlich und Datum'],
    checks: [
      { name: 'Chargenidentität', instruction: 'Lieferant, Bestellnummer, Qualität, Farbe, Chargencode und Nettomenge erfassen. Angebot, Musteretikett und Versandpapiere derselben Charge zuordnen.' },
      { name: 'Probenahme dokumentieren', instruction: 'Proben-ID, Datum, Probenehmer und Gebinde- oder Palettennummern notieren. Auswahl der Gebinde und Kennzeichnung einer Rückstellprobe vereinbaren.' },
      { name: 'Prüfungen und Annahmegrenzen', instruction: 'Je Prüfung Verfahren, Einheit, vereinbarten Grenzwert und Ergebnis eintragen. Relevante Prüfungen für Feuchte, Flakegröße, Fremdstoffe und intrinsische Viskosität (IV) aufnehmen.' },
      { name: 'Wareneingang', instruction: 'Gebindezahl, Nettogewicht, Etiketten, Zustand und Chargenunterlagen prüfen. Abweichungen mit Foto oder Dokumentverweis festhalten.' },
      { name: 'Freigabe oder Sperre', instruction: 'Entscheidung, zuständige Person und Datum dokumentieren. Gesperrte Gebinde eindeutig kennzeichnen und weitere Probe oder Prüfung vor der Freigabe abstimmen.' },
    ],
  },
  it: {
    title: 'Scheda di accettazione del lotto di scaglie PET',
    intro: 'Usate una copia per ogni lotto. Prima dell’ordine concordate con il fornitore i limiti di accettazione e i metodi di prova. Al ricevimento registrate i riscontri e l’esito.',
    download: 'Scaricate la scheda da compilare (CSV)',
    material: 'Scaglie di PET riciclato',
    buy: 'Richiedete un’offerta per scaglie PET',
    columns: ['Controllo', 'Dati da registrare', 'Riscontro, limite concordato o risultato', 'Responsabile e data'],
    checks: [
      { name: 'Identità del lotto', instruction: 'Annotate fornitore, ordine, qualità, colore, codice del lotto e massa netta. Verificate che offerta, etichetta del campione e documenti di spedizione si riferiscano allo stesso lotto.' },
      { name: 'Verbale di campionamento', instruction: 'Registrate codice del campione, data, incaricato e identificativi dei colli o pallet. Concordate la selezione delle unità e l’etichetta dell’eventuale controcampione.' },
      { name: 'Prove e limiti di accettazione', instruction: 'Per ogni prova registrate metodo, unità, limite concordato e risultato. Includete le verifiche pertinenti su umidità, granulometria, impurità e viscosità intrinseca (IV).' },
      { name: 'Ricevimento', instruction: 'Controllate numero dei colli, peso netto, etichette, stato degli imballi e documenti del lotto. Registrate eventuali difformità con foto o riferimento al documento.' },
      { name: 'Accettazione o sospensione', instruction: 'Registrate decisione, responsabile e data. Se il lotto viene sospeso, identificate i colli interessati e concordate un nuovo campione o una prova prima dello sblocco.' },
    ],
  },
  hr: {
    title: 'Kontrolni list za prihvat serije PET pahuljica',
    intro: 'Za svaku seriju koristite zaseban list. Prije narudžbe dogovorite granice prihvata i metode ispitivanja. Pri zaprimanju zabilježite dokaze i odluku o prihvatu.',
    download: 'Preuzmite prazan kontrolni list (CSV)',
    material: 'Reciklirane PET pahuljice',
    buy: 'Zatražite ponudu za kupnju PET pahuljica',
    columns: ['Kontrolna točka', 'Što zabilježiti', 'Dokaz, ugovorena granica ili rezultat', 'Odgovorna osoba i datum'],
    checks: [
      { name: 'Identitet serije', instruction: 'Upišite dobavljača, broj narudžbe, kvalitetu, boju, oznaku serije i neto masu. Provjerite odnose li se ponuda, oznaka uzorka i otpremni dokumenti na istu seriju.' },
      { name: 'Zapis o uzorkovanju', instruction: 'Zabilježite oznaku uzorka, datum, osobu koja je uzela uzorak te oznake vreća ili paleta. Dogovorite odabir jedinica i označavanje kontrolnog uzorka.' },
      { name: 'Ispitivanja i granice prihvata', instruction: 'Za svako ispitivanje upišite metodu, jedinicu, ugovorenu granicu i rezultat. Uključite potrebne provjere vlage, granulacije, nečistoća i intrinzične viskoznosti (IV).' },
      { name: 'Zaprimanje robe', instruction: 'Provjerite broj pakiranja, neto masu, oznake, stanje pakiranja i dokumentaciju serije. Odstupanje zabilježite fotografijom ili referencom na dokument.' },
      { name: 'Prihvat ili zadržavanje', instruction: 'Zabilježite odluku, odgovornu osobu i datum. Pri zadržavanju označite zahvaćene jedinice te dogovorite novi uzorak ili provjeru prije puštanja serije.' },
    ],
  },
  sr: {
    title: 'Kontrolni list za prijem serije PET pahuljica',
    intro: 'Za svaku seriju koristite poseban list. Pre narudžbine dogovorite granice prihvatanja i metode ispitivanja. Pri prijemu zabeležite nalaze i odluku.',
    download: 'Preuzmite prazan kontrolni list (CSV)',
    material: 'Reciklirane PET pahuljice',
    buy: 'Zatražite ponudu za kupovinu PET pahuljica',
    columns: ['Kontrolna tačka', 'Šta zabeležiti', 'Dokaz, dogovorena granica ili rezultat', 'Odgovorna osoba i datum'],
    checks: [
      { name: 'Identitet serije', instruction: 'Upišite dobavljača, broj narudžbine, kvalitet, boju, oznaku serije i neto masu. Proverite da li se ponuda, etiketa uzorka i dokumenta otpreme odnose na istu seriju.' },
      { name: 'Zapis o uzorkovanju', instruction: 'Zabeležite oznaku uzorka, datum, osobu koja je uzela uzorak i oznake vreća ili paleta. Dogovorite izbor jedinica i obeležavanje kontrolnog uzorka.' },
      { name: 'Ispitivanja i granice prihvatanja', instruction: 'Za svako ispitivanje navedite metodu, jedinicu, dogovorenu granicu i rezultat. Uključite potrebne provere vlage, granulacije, nečistoća i intrinzične viskoznosti (IV).' },
      { name: 'Prijem robe', instruction: 'Proverite broj pakovanja, neto masu, oznake, stanje pakovanja i dokumentaciju serije. Odstupanja zabeležite fotografijom ili pozivom na dokument.' },
      { name: 'Prihvatanje ili zadržavanje', instruction: 'Zabeležite odluku, odgovornu osobu i datum. Ako je serija zadržana, označite jedinice i dogovorite dodatni uzorak ili proveru pre puštanja.' },
    ],
  },
  cs: {
    title: 'Kontrolní list pro přejímku šarže PET vloček',
    intro: 'Pro každou šarži použijte samostatný list. Před objednávkou s dodavatelem dohodněte přejímací limity a zkušební metody. Při příjmu zapište výsledky a rozhodnutí.',
    download: 'Stáhnout prázdný kontrolní list (CSV)',
    material: 'Recyklované PET vločky',
    buy: 'Poptat PET vločky',
    columns: ['Kontrolní bod', 'Co zaznamenat', 'Doklad, dohodnutý limit nebo výsledek', 'Odpovědná osoba a datum'],
    checks: [
      { name: 'Identifikace šarže', instruction: 'Zapište dodavatele, číslo objednávky, jakost, barvu, kód šarže a čistou hmotnost. Nabídku, štítek vzorku a přepravní doklady přiřaďte ke stejné šarži.' },
      { name: 'Záznam o vzorkování', instruction: 'Zaznamenejte kód vzorku, datum, osobu provádějící odběr a označení pytlů či palet. Dohodněte výběr jednotek a označení případného kontrolního vzorku.' },
      { name: 'Zkoušky a přejímací limity', instruction: 'U každé zkoušky zapište metodu, jednotku, dohodnutý limit a výsledek. Zahrňte potřebné kontroly vlhkosti, velikosti vloček, nečistot a vnitřní viskozity (IV).' },
      { name: 'Příjem zboží', instruction: 'Zkontrolujte počet obalů, čistou hmotnost, označení, stav obalů a doklady šarže. Odchylku doložte fotografií nebo odkazem na dokument.' },
      { name: 'Uvolnění nebo zadržení', instruction: 'Zaznamenejte rozhodnutí, odpovědnou osobu a datum. Při zadržení označte dotčené jednotky a dohodněte další odběr nebo zkoušku před uvolněním.' },
    ],
  },
  sk: {
    title: 'Kontrolný list na prevzatie šarže PET vločiek',
    intro: 'Pre každú šaržu použite samostatný list. Pred objednaním dohodnite s dodávateľom limity a metódy skúšania. Pri prevzatí zaznamenajte výsledky a rozhodnutie.',
    download: 'Stiahnuť prázdny kontrolný list (CSV)',
    material: 'Recyklované PET vločky',
    buy: 'Vyžiadať ponuku na PET vločky',
    columns: ['Kontrolný bod', 'Čo zaznamenať', 'Doklad, dohodnutý limit alebo výsledok', 'Zodpovedná osoba a dátum'],
    checks: [
      { name: 'Identifikácia šarže', instruction: 'Uveďte dodávateľa, číslo objednávky, kvalitu, farbu, kód šarže a čistú hmotnosť. Priraďte ponuku, štítok vzorky a prepravné doklady k rovnakej šarži.' },
      { name: 'Záznam o vzorkovaní', instruction: 'Zapíšte kód vzorky, dátum, osobu vykonávajúcu odber a označenie vriec či paliet. Dohodnite výber jednotiek a označenie kontrolnej vzorky.' },
      { name: 'Skúšky a limity prevzatia', instruction: 'Pri každej skúške uveďte metódu, jednotku, dohodnutý limit a výsledok. Podľa potreby zahrňte vlhkosť, veľkosť vločiek, nečistoty a vnútornú viskozitu (IV).' },
      { name: 'Príjem tovaru', instruction: 'Skontrolujte počet obalov, čistú hmotnosť, označenie, stav balenia a doklady šarže. Odchýlku zaznamenajte fotografiou alebo odkazom na dokument.' },
      { name: 'Uvoľnenie alebo zadržanie', instruction: 'Uveďte rozhodnutie, zodpovednú osobu a dátum. Pri zadržaní označte dotknuté jednotky a dohodnite ďalší odber alebo skúšku pred uvoľnením.' },
    ],
  },
  hu: {
    title: 'PET-pehely tételátvételi ellenőrzőlap',
    intro: 'Minden tételhez külön lapot használjon. A megrendelés előtt egyeztesse az átvételi határértékeket és vizsgálati módszereket. Átvételkor rögzítse az eredményeket és a döntést.',
    download: 'Az üres ellenőrzőlap letöltése (CSV)',
    material: 'Újrahasznosított PET-pehely',
    buy: 'Ajánlatkérés PET-pehely beszerzésére',
    columns: ['Ellenőrzési pont', 'Rögzítendő adatok', 'Bizonylat, egyeztetett határérték vagy eredmény', 'Felelős és dátum'],
    checks: [
      { name: 'Tételazonosítás', instruction: 'Rögzítse a beszállítót, a rendelési számot, a minőséget, a színt, a tételkódot és a nettó tömeget. Ellenőrizze, hogy az ajánlat, a minta címkéje és a szállítási okmány ugyanarra a tételre vonatkozik.' },
      { name: 'Mintavételi jegyzőkönyv', instruction: 'Rögzítse a mintaazonosítót, a dátumot, a mintavevő nevét és a zsák- vagy raklapazonosítókat. Egyeztesse a csomagok kiválasztását és az ellenminta jelölését.' },
      { name: 'Vizsgálatok és átvételi határértékek', instruction: 'Minden vizsgálathoz adja meg a módszert, a mértékegységet, az egyeztetett határértéket és az eredményt. Szükség szerint ellenőrizze a nedvességtartalmat, a szemcseméretet, a szennyeződéseket és az IV-értéket.' },
      { name: 'Áruátvétel', instruction: 'Ellenőrizze a csomagszámot, a nettó tömeget, a címkéket, a csomagolás állapotát és a tétel dokumentumait. Az eltérést fotóval vagy dokumentumhivatkozással rögzítse.' },
      { name: 'Felszabadítás vagy zárolás', instruction: 'Rögzítse a döntést, a felelőst és a dátumot. Zároláskor jelölje az érintett csomagokat, és a felszabadítás előtt egyeztesse az új mintát vagy vizsgálatot.' },
    ],
  },
};

export function getLotChecklist(language: string) {
  return Object.hasOwn(copy, language) ? copy[language] : copy.en;
}

export function lotChecklistCsv({ columns, checks }: LotChecklistCopy) {
  const rows = [columns, ...checks.map(({ name, instruction }) => [name, instruction, '', ''])];
  return '\uFEFF' + rows.map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
}
