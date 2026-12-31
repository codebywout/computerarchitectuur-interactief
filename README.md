# Computerarchitectuur · interactief

Interactieve uitleg bij het vak *Computerarchitectuur*, module per module, met simulators voor RISC-V, pipelines en caches.

Online: https://codebywout.github.io/computerarchitectuur-interactief/

## Lokaal bekijken

```
node serve.js
```

Open daarna http://localhost:8767. Stoppen met Ctrl+C.

## Een nieuwe versie online zetten

```
git add -A
git commit -m "Korte beschrijving van de wijziging"
git push
```

GitHub Actions bouwt de site dan automatisch en zet ze op GitHub Pages. De voortgang zie je in het tabblad **Actions**.

## Opbouw

| Pad | Inhoud |
|---|---|
| `src/m1/` … `src/m6/` | de zes modules, in leesvolgorde; modules 1 en 2 zijn doorlopende hoofdstukken uit les, slides en boek; `*-boek.js` en `m4/30-gids.js` zijn aanvullingen uit het boek en de SystemVerilog-gids |
| `src/examen/` | opbouw van het examen, voorbeeldvragen, extra vragen per onderwerp, theorievragen, begrippenlijst en vijf proefexamens |
| `src/sim/` | simulators voor RISC-V, de pipeline en caches |
| `src/core.js` | lijst van modules (`COURSE`), menu, navigatie, stappenbediening (`speler`) en keuzeknoppen (`keuze`) |
| `src/les.js` | bouwstenen: `deel` (één pagina), `tekst`, `kader`, `demo`, `check`, `waarOnwaar` |
| `src/hulp.js` | tabellen, vragen, quiz en schuifregelaars |
| `src/riscv.js` | assembler en machine voor RV32IM en RV64IM |
| `src/programma.js` | code tonen, registers en geheugen, en een programma stap voor stap uitvoeren |
| `src/figuren.js` | golfvormen, poorten en schakelingen |
| `src/datapath.js`, `src/pipeline.js`, `src/cache.js` | stuursignalen van de processor, pipeline-diagrammen en caches |
| `src/vast.js` | houdt blokken even hoog bij elke stap, zodat niets verspringt |
| `src/zoekbalk.js` | zoekbalk rechtsboven |
| `src/ontwerp.css`, `src/styles.css`, `src/vak.css` | design system, opmaak van de site, en opmaak voor dit vak |
| `build.js` | voegt alles samen tot `dist/index.html` |
| `test/paginas.js` | opent elke pagina op vier schermgroottes, klikt alles aan en meldt fouten |

## Testen

```
npm install --no-save playwright-core
node build.js
node test/paginas.js
```

De test gebruikt Chrome. De site zelf heeft geen afhankelijkheden.

## Een deel toevoegen

Zet `deel(module, id, titel, { lead, bron, bouw(root) { … } })` in een bestand in `src/mN/`. De nummering volgt vanzelf uit de volgorde. De pagina krijgt het adres `#mN-id`.

Welke delen je als klaar markeert, blijft in je eigen browser (`localStorage`). Er wordt niets doorgestuurd.

Afdrukken (Ctrl+P) toont de hele pagina in de brede indeling, zonder menu en zoekveld. De regels staan in `src/print.css`.
