![Banner](banner.png)
> *Independent client-side web app to calculate Italian tax codes (Codice Fiscale) and run reverse analysis.*

[![Status](https://img.shields.io/badge/STATUS-ACTIVE-success?style=for-the-badge&logo=none)](https://github.com/Seneoo)
[![Platform](https://img.shields.io/badge/PLATFORM-WEB_APP-blue?style=for-the-badge&logo=html5&logoColor=white)](https://github.com/Seneoo)
[![Languages](https://img.shields.io/badge/LANGUAGES-VANILLA_JS-orange?style=for-the-badge)](https://github.com/Seneoo)
[![License](https://img.shields.io/badge/LICENSE-PROPRIETARY-red?style=for-the-badge)](https://github.com/Seneoo)

---

## 🌐 About This Project / Informazioni sul Progetto
- **[EN]:** Calcolo Codice Fiscale (CF-Lab) is an independent, privacy-first client-side web application developed by Giuseppe Caldarola (Seneoo) to calculate Italian tax codes from personal details and perform reverse analysis on existing 16-character codes, directly in the browser without external servers.

- **[IT]:** Calcolo Codice Fiscale (CF-Lab) è una web app client-side indipendente sviluppata da Giuseppe Caldarola (Seneoo) per calcolare il codice fiscale italiano dai dati anagrafici ed eseguire l'analisi inversa su codici da 16 caratteri, elaborando tutto localmente nel browser senza server esterni.

---

## ⚡ Main Features / Funzionalità Principali
- **Direct Calculation & Validation / Calcolo Diretto e Validazione:**

- *[EN]:* Generates the 16-character tax code with real-time format/date checks, character counters, one-click clipboard copy, and separate autocomplete for first names, last names, Italian municipalities, foreign states, and cadastral codes.
- *[IT]:* Genera il codice fiscale a 16 caratteri con controlli in tempo reale su formato e date, contatori di caratteri, copia rapida negli appunti e suggerimenti separati per nome, cognome, comuni italiani, Stati esteri e codici catastali.

- **Reverse Analysis & Sharded Archives / Analisi Inversa e Archivi Differiti:**

- *[EN]:* Validates syntax, omocodia substitutions, and control characters to decode gender, birth date, and birthplace, dynamically lazy-loading sharded name and surname datasets with a manual input fallback.
- *[IT]:* Verifica sintassi, sostituzioni per omocodia e carattere di controllo per ricavare sesso, data e luogo di nascita, caricando in modo differito gli archivi frammentati di nomi e cognomi con inserimento manuale alternativo.

- **Ruled-Paper UI & Theme Switcher / Interfaccia Quaderno e Cambio Tema:**

- *[EN]:* Custom notebook/paper surfaces with ruled lines and margin borders, animated skyline backdrop, circular animated day/night theme switcher (View Transitions API + local storage), canvas-drawn brand mark/favicon, and a subtle Web Audio cue.
- *[IT]:* Superfici effetto carta/quaderno con righe e margine laterale, sfondo animato, selettore giorno/notte con transizione circolare e salvataggio in local storage, marchio/favicon su canvas e breve suono discreto di caricamento.

- **Session History & PDF Print / Cronologia di Sessione e Stampa PDF:**

- *[EN]:* Temporary in-session history placed below results, informational modals for privacy and official duplicate services, and a clean PDF print layout with brand mark, site URL, and disclaimers.
- *[IT]:* Cronologia temporanea della sessione posizionata sotto i risultati, modali informative per privacy e servizi ufficiali di duplicato, e stampa PDF impaginata con marchio, URL del sito e note informative.

- **Responsive Design & Local Setup / Design Responsive e Avvio in Locale:**

- *[EN]:* Fluid layout optimized for desktop and touch devices. Run locally with `python -m http.server 8000` (`http://localhost:8000`) to allow deferred JavaScript dataset loading.
- *[IT]:* Layout fluido ottimizzato per desktop e dispositivi touch. Per l'avvio in locale con caricamento differito dei dataset JavaScript, esegui `python -m http.server 8000` e apri `http://localhost:8000`.

---

## 🛠️ Tech Stack / Tecnologie Utilizzate
- **HTML5 & CSS3:** Semantic markup, CSS grid/flexbox, custom properties, `@property` animations, ruled-paper gradients, View Transitions API, and dedicated `@media print` styling.
- **JavaScript (ES6+):** Vanilla JS (`script.js`) handling tax code encoding/decoding, dynamic script/shard loading (`data/comuni.js`, `data/nomi.js`, `data/n/*.js`), Canvas API, Web Audio API, and `localStorage` without external frameworks.

---

## 🔗 Links & Contacts
[![Linktree](https://img.shields.io/badge/Linktree-38BDF8?style=for-the-badge&logo=linktree&logoColor=white)](https://linktr.ee/giuscald)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/gius.cald)
[![Revolut](https://img.shields.io/badge/Revolut-Donations-%230075EB?style=for-the-badge&logo=revolut&logoColor=white)](https://revolut.me/caldarola08)
