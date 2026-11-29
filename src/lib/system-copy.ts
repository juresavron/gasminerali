type SystemCopy = { skip: string; missing: string; missingDescription: string; failed: string; failedDescription: string; home: string; retry: string };

const copies: Record<string, SystemCopy> = {
  sl: { skip: 'Preskoči na vsebino', missing: 'Stran ni na voljo.', missingDescription: 'Preverite naslov ali se vrnite na začetno stran.', failed: 'Strani ni bilo mogoče naložiti.', failedDescription: 'Poskusite znova čez trenutek.', home: 'Na začetno stran', retry: 'Poskusi znova' },
  en: { skip: 'Skip to content', missing: 'Page not found.', missingDescription: 'Check the address or return to the home page.', failed: 'The page could not be loaded.', failedDescription: 'Please try again in a moment.', home: 'Back to home', retry: 'Try again' },
  it: { skip: 'Vai al contenuto', missing: 'Pagina non trovata.', missingDescription: 'Controlla l’indirizzo o torna alla pagina iniziale.', failed: 'Impossibile caricare la pagina.', failedDescription: 'Riprova tra un momento.', home: 'Torna alla pagina iniziale', retry: 'Riprova' },
  hu: { skip: 'Ugrás a tartalomra', missing: 'Az oldal nem található.', missingDescription: 'Ellenőrizze a címet, vagy térjen vissza a kezdőlapra.', failed: 'Az oldalt nem sikerült betölteni.', failedDescription: 'Kérjük, próbálja újra egy kis idő múlva.', home: 'Vissza a kezdőlapra', retry: 'Újra' },
  hr: { skip: 'Preskoči na sadržaj', missing: 'Stranica nije pronađena.', missingDescription: 'Provjerite adresu ili se vratite na početnu stranicu.', failed: 'Stranicu nije moguće učitati.', failedDescription: 'Pokušajte ponovno za trenutak.', home: 'Na početnu stranicu', retry: 'Pokušaj ponovno' },
  cs: { skip: 'Přejít na obsah', missing: 'Stránka nebyla nalezena.', missingDescription: 'Zkontrolujte adresu nebo se vraťte na úvodní stránku.', failed: 'Stránku se nepodařilo načíst.', failedDescription: 'Zkuste to prosím za chvíli znovu.', home: 'Na úvodní stránku', retry: 'Zkusit znovu' },
  sk: { skip: 'Prejsť na obsah', missing: 'Stránka sa nenašla.', missingDescription: 'Skontrolujte adresu alebo sa vráťte na úvodnú stránku.', failed: 'Stránku sa nepodarilo načítať.', failedDescription: 'Skúste to prosím o chvíľu znova.', home: 'Na úvodnú stránku', retry: 'Skúsiť znova' },
  sr: { skip: 'Pređi na sadržaj', missing: 'Stranica nije pronađena.', missingDescription: 'Proverite adresu ili se vratite na početnu stranicu.', failed: 'Stranica nije mogla da se učita.', failedDescription: 'Pokušajte ponovo za trenutak.', home: 'Na početnu stranicu', retry: 'Pokušaj ponovo' },
  de: { skip: 'Zum Inhalt springen', missing: 'Seite nicht gefunden.', missingDescription: 'Prüfen Sie die Adresse oder kehren Sie zur Startseite zurück.', failed: 'Die Seite konnte nicht geladen werden.', failedDescription: 'Bitte versuchen Sie es gleich noch einmal.', home: 'Zur Startseite', retry: 'Erneut versuchen' },
};

export function getSystemCopy(language: string): SystemCopy { return copies[language] ?? copies.en; }
