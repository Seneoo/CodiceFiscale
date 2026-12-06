# Calcolo Codice Fiscale

Sito indipendente per calcolare il codice fiscale italiano e analizzare un codice fiscale esistente.

## Funzioni

- Calcolo del codice fiscale dai dati anagrafici.
- Analisi inversa con lettura di sesso, data e luogo codificati.
- Due selettori distinti per esplorare i possibili nomi e cognomi compatibili con gli archivi disponibili.
- Suggerimenti separati durante la digitazione di nome, cognome e comune/Stato.
- Controlli di formato, data, caratteri e lunghezza massima dei campi.
- Cambio tema chiaro/scuro con selettore animato.
- Interfaccia rifinita con superfici effetto carta/quaderno: righe leggere, margine laterale, bordi disegnati e ombre morbide su moduli, risultati, cronologia, popup e footer.
- Testi dei risultati e dell’analisi inversa con contrasto dedicato in entrambi i temi; tema scuro monocromatico con righe rosse da quaderno.
- Transizioni animate tra Calcolo e Analisi inversa e cambio tema; effetti hover discreti su desktop e comportamento ridotto sui dispositivi touch.
- Suggerimenti rapidi con nomi e cognomi italiani comuni, affiancati alle corrispondenze dell’archivio.
- Cronologia mostrata solo dopo una ricerca e posizionata sotto il risultato; popup con chiusura in alto a destra.
- Suono breve e discreto durante l'avvio di un'elaborazione (se il browser consente la riproduzione audio).
- Cronologia temporanea della sessione.
- Stampa PDF con marchio, nome del sito, URL della pagina e note informative.
- Collegamento fisso a Revolut per offrire un caffè.

La mappa dei cognomi e le relative funzioni sono state rimosse.

## Avvio in locale

Apri un terminale nella cartella del progetto ed esegui:

```bash
python -m http.server 8000
```

Apri poi `http://localhost:8000` nel browser. È consigliato usare un server web locale perché gli archivi JavaScript vengono caricati in modo differito.

## Dati e limiti

I dati inseriti per calcolo e analisi inversa vengono elaborati nel browser. La preferenza del tema può essere memorizzata localmente; la cronologia resta in memoria durante la sessione.

L'analisi inversa può ricavare i dati codificati ma non identificare con certezza nome e cognome: il codice fiscale ne contiene soltanto tre caratteri per parte. I menu di nomi e cognomi mostrano corrispondenze indicative basate sugli archivi inclusi, non probabilità ufficiali.

Per il duplicato del tesserino di codice fiscale o della Tessera Sanitaria, il collegamento nel footer apre il servizio dell'Agenzia delle Entrate. Il sito non è affiliato né approvato dall'Agenzia delle Entrate.
