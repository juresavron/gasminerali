const en = {
  section: 'Photos & technical data', photos: 'Material photos', tds: 'Technical data sheet (TDS)',
  photoHelp: 'Up to 4 photos · JPG, PNG or WebP · 5 MB each',
  tdsHelp: '1 PDF or photo · up to 5 MB', remove: 'Remove',
  invalid: 'Please use JPG, PNG or WebP photos, or a PDF for the TDS. Each file must be under 5 MB; up to 4 material photos and 1 TDS, 20 MB in total.',
  failed: 'Your offer was received, but we couldn’t confirm all attachments. Keep this form open and try again to finish the upload.',
};
type Copy = typeof en;
const copy: Record<string, Copy> = {
  en,
  sl: { section: 'Fotografije in tehnični podatki', photos: 'Fotografije materiala', tds: 'Tehnični list (TDS)', photoHelp: 'Do 4 fotografije · JPG, PNG ali WebP · do 5 MB na datoteko', tdsHelp: '1 PDF ali fotografija · do 5 MB', remove: 'Odstrani', invalid: 'Izberite fotografije JPG, PNG ali WebP oziroma PDF za TDS. Največ 5 MB na datoteko, do 4 fotografije in 1 TDS, skupaj do 20 MB.', failed: 'Ponudba je prejeta, nalaganja vseh prilog pa ni bilo mogoče potrditi. Pustite obrazec odprt in poskusite znova, da dokončate nalaganje.' },
  it: { section: 'Foto e dati tecnici', photos: 'Foto del materiale', tds: 'Scheda tecnica (TDS)', photoHelp: 'Fino a 4 foto · JPG, PNG o WebP · 5 MB ciascuna', tdsHelp: '1 PDF o foto · fino a 5 MB', remove: 'Rimuovi', invalid: 'Usate foto JPG, PNG o WebP, oppure un PDF per la scheda tecnica. Massimo 5 MB per file, 4 foto e 1 TDS, 20 MB in totale.', failed: 'L’offerta è stata ricevuta, ma non è stato possibile confermare tutti gli allegati. Lasciate aperto il modulo e riprovate per completare il caricamento.' },
  hu: { section: 'Fotók és műszaki adatok', photos: 'Fotók az anyagról', tds: 'Műszaki adatlap (TDS)', photoHelp: 'Legfeljebb 4 fotó · JPG, PNG vagy WebP · egyenként 5 MB', tdsHelp: '1 PDF vagy fotó · legfeljebb 5 MB', remove: 'Eltávolítás', invalid: 'JPG, PNG vagy WebP fotót, illetve PDF-adatlapot válasszon. Fájlonként legfeljebb 5 MB, 4 fotó és 1 TDS, összesen 20 MB.', failed: 'Az ajánlatot megkaptuk, de nem sikerült minden mellékletet megerősíteni. Hagyja nyitva az űrlapot, és próbálja újra a feltöltést.' },
  hr: { section: 'Fotografije i tehnički podaci', photos: 'Fotografije materijala', tds: 'Tehnički list (TDS)', photoHelp: 'Do 4 fotografije · JPG, PNG ili WebP · do 5 MB po datoteci', tdsHelp: '1 PDF ili fotografija · do 5 MB', remove: 'Ukloni', invalid: 'Odaberite fotografije JPG, PNG ili WebP ili PDF za TDS. Najviše 5 MB po datoteci, 4 fotografije i 1 TDS, ukupno 20 MB.', failed: 'Ponuda je zaprimljena, ali nije moguće potvrditi sve priloge. Ostavite obrazac otvoren i pokušajte ponovno dovršiti prijenos.' },
  cs: { section: 'Fotografie a technické údaje', photos: 'Fotografie materiálu', tds: 'Technický list (TDS)', photoHelp: 'Až 4 fotografie · JPG, PNG nebo WebP · každá do 5 MB', tdsHelp: '1 PDF nebo fotografie · do 5 MB', remove: 'Odebrat', invalid: 'Vyberte fotografie JPG, PNG nebo WebP či PDF pro TDS. Nejvýše 5 MB na soubor, 4 fotografie a 1 TDS, celkem 20 MB.', failed: 'Nabídka byla přijata, ale všechny přílohy se nepodařilo potvrdit. Nechte formulář otevřený a zkuste nahrávání dokončit znovu.' },
  sk: { section: 'Fotografie a technické údaje', photos: 'Fotografie materiálu', tds: 'Technický list (TDS)', photoHelp: 'Do 4 fotografií · JPG, PNG alebo WebP · každá do 5 MB', tdsHelp: '1 PDF alebo fotografia · do 5 MB', remove: 'Odstrániť', invalid: 'Vyberte fotografie JPG, PNG alebo WebP či PDF pre TDS. Najviac 5 MB na súbor, 4 fotografie a 1 TDS, spolu 20 MB.', failed: 'Ponuka bola prijatá, ale všetky prílohy sa nepodarilo potvrdiť. Nechajte formulár otvorený a skúste nahrávanie dokončiť znova.' },
  sr: { section: 'Fotografije i tehnički podaci', photos: 'Fotografije materijala', tds: 'Tehnički list (TDS)', photoHelp: 'Do 4 fotografije · JPG, PNG ili WebP · do 5 MB po datoteci', tdsHelp: '1 PDF ili fotografija · do 5 MB', remove: 'Ukloni', invalid: 'Izaberite fotografije JPG, PNG ili WebP ili PDF za TDS. Najviše 5 MB po datoteci, 4 fotografije i 1 TDS, ukupno 20 MB.', failed: 'Ponuda je primljena, ali nije moguće potvrditi sve priloge. Ostavite obrazac otvoren i pokušajte ponovo da dovršite otpremanje.' },
  de: { section: 'Fotos und technische Daten', photos: 'Materialfotos', tds: 'Technisches Datenblatt (TDS)', photoHelp: 'Bis zu 4 Fotos · JPG, PNG oder WebP · je 5 MB', tdsHelp: '1 PDF oder Foto · bis zu 5 MB', remove: 'Entfernen', invalid: 'Bitte JPG-, PNG- oder WebP-Fotos bzw. ein PDF für das TDS wählen. Höchstens 5 MB pro Datei, 4 Fotos und 1 TDS, insgesamt 20 MB.', failed: 'Ihr Angebot ist eingegangen, aber nicht alle Anhänge konnten bestätigt werden. Lassen Sie das Formular geöffnet und versuchen Sie den Upload erneut.' },
};
export const getAttachmentCopy = (language: string) => copy[language] ?? en;

const privacy: Record<string, string> = {
  en: 'If you attach material photos or a technical data sheet (TDS), we store these files privately with your offer for review by authorised staff.',
  sl: 'Če priložite fotografije materiala ali tehnični list (TDS), te datoteke zasebno shranimo ob ponudbi za pregled pooblaščenih sodelavcev.',
  it: 'Se allegate foto del materiale o una scheda tecnica (TDS), conserviamo i file privatamente insieme all’offerta per la verifica da parte del personale autorizzato.',
  hu: 'Ha anyagfotókat vagy műszaki adatlapot (TDS) csatol, a fájlokat az ajánlattal együtt, nem nyilvánosan tároljuk a jogosult munkatársak számára.',
  hr: 'Ako priložite fotografije materijala ili tehnički list (TDS), datoteke privatno pohranjujemo uz ponudu radi pregleda ovlaštenih suradnika.',
  cs: 'Pokud přiložíte fotografie materiálu nebo technický list (TDS), soubory uchováme neveřejně u nabídky pro kontrolu oprávněnými pracovníky.',
  sk: 'Ak priložíte fotografie materiálu alebo technický list (TDS), súbory uchováme neverejne pri ponuke na kontrolu oprávnenými pracovníkmi.',
  sr: 'Ako priložite fotografije materijala ili tehnički list (TDS), datoteke privatno čuvamo uz ponudu radi pregleda ovlašćenih saradnika.',
  de: 'Wenn Sie Materialfotos oder ein technisches Datenblatt (TDS) anhängen, speichern wir diese Dateien privat zusammen mit Ihrem Angebot zur Prüfung durch befugte Mitarbeitende.',
};
export const getAttachmentPrivacy = (language: string) => privacy[language] ?? privacy.en;
