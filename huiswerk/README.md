# Huiswerk Computerarchitectuur

De opgaven komen uit de [oefeningenrepository van het vak](https://gitlab.kuleuven.be/distrinet/education/computer-architecture/computer-architecture-exercises) (KU Leuven, 2026-2027) en zijn van de docenten van het vak. Deze map is een kopie zonder de modeloplossingen. Elke map `01` tot `06` heeft een eigen `README.md` met de opgave.

## Starten

1. Start Docker Desktop.
2. Open in VS Code **deze map** (`huiswerk`), niet de map erboven. De extensie *Dev Containers* is nodig.
3. Kies `Dev Containers: Reopen in Container`. De eerste keer wordt het image van het vak gedownload (ongeveer 1 GB).

Daarna werkt alles zoals in de online omgeving: `F5` om te debuggen, de taak `Simulate HDL` voor SystemVerilog, en de tests met

```
/opt/ca-venv/bin/pytest TESTS/01-riscv64-programming
```

De tests van een oefening falen tot je ze gemaakt hebt.

**Let op:** deze repository is openbaar. Wat je hier commit en pusht, kan iedereen lezen, ook je oplossingen.
