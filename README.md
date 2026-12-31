# InfoNat v0.2

Modularna statička stranica bez baze i bez korisničkih računa. Arhiva je JSON indeks lokalnih PDF-ova, a ne poslužiteljska baza.

## Pokretanje

https://tomislav258.github.io/inf_natjecanje

## Dodavanje PDF-ova

1. U mapu `pdf/` kopiraj PDF datoteke. Možeš ih držati sve u toj mapi ili u podmapama, npr. `pdf/2025/`.
2. Preimenuj svaku datoteku prema obrascu: `GODINA_RAZINA_RAZRED.pdf`.
3. U terminalu iz korijena projekta pokreni `python3 tools/update_archive.py` (Windows: `py tools/update_archive.py`).
4. Skripta pronalazi PDF-ove, generira `data/archive.json` i označava dostupne dokumente. Osvježi stranicu. Klik na plavi link preuzima PDF.
5. Pri objavi na GitHub Pages prenesi i PDF-ove i ažurirani `data/archive.json`.

### Dopuštene oznake

- Godina: 2019 do 2026.
- Razina: `skolsko`, `zupanijsko`, `drzavno` (bez dijakritika).
- Razred: `5`, `6`, `7`, `8` za OŠ ili `ss` za jedinstvenu kategoriju srednjih škola.
- Primjeri: `2025_zupanijsko_7.pdf`, `2024_drzavno_ss.pdf`, `2019_skolsko_5.pdf`.
- Za školsku razinu 2026. predviđena su dva izdanja: `2026_skolsko_5_prvi.pdf` i `2026_skolsko_5_ponovljeno.pdf` (isto za 6, 7, 8 i ss). To su samo mjesta u sučelju, a ne tvrdnja da oba službena dokumenta postoje.
- Za ostale godine i razine ne dodaj oznaku izdanja.


## Kvizovi i testovi

Pitanja su u `data/questions.json`. Primjeri su autorski, ne službeni. Kviz prikazuje rješenje nakon svakog pitanja; probni test tek nakon završetka. Bodovanje je 1 bod po točnom odgovoru. Podaci i rješenja u JSON-u su javno vidljivi; ovo nije sigurno službeno testiranje. Rezultat ostaje samo u memoriji otvorene stranice.

## Provjera nakon promjena

1. Arhiva: otvori 2025, provjeri školsku/županijsku/državnu i 5-8 + SŠ; preuzmi jedan stvarno dodani PDF.
2. Školsko 2026: provjeri da je početno odabrano Ponovljeno, zatim prebaci na 1. ispit i provjeri ispravan dokument.
3. Kviz: nakon pitanja mora se prikazati odgovor.
4. Test: odgovor se ne smije prikazati prije završetka.
