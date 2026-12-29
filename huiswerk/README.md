# Huiswerk Computerarchitectuur

De opgaven komen uit de [oefeningenrepository van het vak](https://gitlab.kuleuven.be/distrinet/education/computer-architecture/computer-architecture-exercises) (KU Leuven, 2026-2027) en zijn van de docenten van het vak. Deze map is een kopie zonder de modeloplossingen. Elke map `01` tot `06` heeft een eigen `README.md` met de opgave.

## In de browser, op GitHub

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/codebywout/computerarchitectuur-interactief)

Klik op de knop en dan op *Create codespace*. De eerste keer duurt het enkele minuten. Je krijgt VS Code in je browser, meteen in deze map. Stop de codespace als je klaar bent (op <https://github.com/codespaces>), want je hebt per maand een beperkt aantal gratis uren.

## Op je eigen computer

1. Start Docker Desktop.
2. Open in VS Code **deze map** (`huiswerk`), niet de map erboven. De extensie *Dev Containers* is nodig.
3. Kies `Dev Containers: Reopen in Container`. De eerste keer wordt het image van het vak gedownload (ongeveer 1 GB).

Daarna werkt alles zoals in de online omgeving: `F5` om te debuggen, de taak `Simulate HDL` voor SystemVerilog, en de tests met

```
/opt/ca-venv/bin/pytest TESTS/01-riscv64-programming
```

De tests van een oefening falen tot je ze gemaakt hebt.

**Let op:** deze repository is openbaar. Wat je hier commit en pusht, kan iedereen lezen, ook je oplossingen.
