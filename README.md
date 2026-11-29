# CONTRA VIETNAM

Fanowski projekt retro inspirowany klasyczną Contrą. Gra działa w przeglądarce i jest tworzona w HTML, CSS oraz JavaScript — bez silnika i bez procesu kompilacji.

## Uruchomienie

- Wersja online: https://jjakjamnik.github.io/contra-vietnam/
- Lokalnie: otwórz repozytorium przez prosty serwer HTTP (np. rozszerzenie Live Server w VS Code). Moduły JavaScript i zasoby najlepiej testować przez HTTP, nie przez `file://`.

## Struktura projektu

```text
.
├── index.html                 # ekran tytułowy i menu
├── style.css                  # wygląd menu, HUD i gry
├── js/
│   ├── game.js                # nawigacja menu i uruchamianie gry
│   └── scenes/
│       └── movement-test.js   # aktualna scena testowa: ruch, strzały, kamera
├── assets/
│   ├── title/                 # grafiki ekranu tytułowego
│   ├── stages/                # panoramy poziomów, referencje i kolizje
│   └── sprites/
│       ├── *.gif              # oryginalne arkusze sprite'ów
│       ├── extracted/         # wycięte sprite'y, katalogi i manifesty
│       └── raw/               # dodatkowe surowe sprite'y
└── tools/
    └── extract_contra_sheet.py
```

## Zasoby graficzne

Oryginalne arkusze sprite'ów są przechowywane w `assets/sprites/`. Wyodrębnione klatki znajdują się w `assets/sprites/extracted/`. Skrypt `tools/extract_contra_sheet.py` odtwarza je z arkuszy GIF; uruchamia go również workflow GitHub Actions po zmianie źródeł.

Pliki referencyjne poziomów zostają w repozytorium — nie wszystkie są jeszcze podłączone do gry. Aktywna scena i aktualna mapa kolizji są opisane w `js/scenes/movement-test.js` oraz `assets/stages/stage-0/collision.js`.

## Sterowanie — aktualna scena testowa

| Akcja | Klawisz |
|---|---|
| Ruch | A / D lub strzałki |
| Skok | Spacja |
| Kucanie | Strzałka w dół |
| Celowanie w górę | Strzałka w górę |
| Strzał | Z |
| Linie kolizji (debug) | U |
| Wyjście do menu | ESC |

Projekt jest rozwijany etapami. Aktualna scena służy do dopracowania fizyki, sterowania, kamery i kolizji przed budową właściwych poziomów.
