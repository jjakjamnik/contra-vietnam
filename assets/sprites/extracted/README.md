# Katalog grafik Contra

Wszystkie źródłowe GIF-y pozostają bez zmian. Wycięte elementy są w osobnych katalogach, a pliki `catalog.png` pokazują ich numery.

## Bohater — ContraSheet1

- Źródło: `ContraSheet1.gif` (280 × 288 px)
- 61 wykrytych elementów.
- Podgląd: [catalog.png](./catalog.png)
- Dane i współrzędne: [manifest.json](./manifest.json)

Wstępny podział po wyglądzie miniatur (numery odnoszą się do plików `sprite_NNN.png`):

| Numery | Wstępna grupa | Status |
|---|---|---|
| 001–008 | stojące pozy z bronią / kierunki celowania | do sprawdzenia w teście |
| 009–030 | stojące pozy strzeleckie i przejścia między nimi | do rozpoznania klatka po klatce |
| 031–034 | małe, zwarte pozy | sprawdzić kontekst |
| 035–050 | pozycje w powietrzu / przewroty i leżenie | nie przypisywać jeszcze do skoku |
| 051–055 | drobne elementy lub bardzo małe pozy | sprawdzić oryginał |
| 056–060 | pełne sylwetki w innych ustawieniach | do sprawdzenia |
| 061 | osobny element | do identyfikacji |

**Ważne:** to jest katalog komponentów wykrytych po kolorze tła, a nie zatwierdzona mapa animacji. Nie podmieniaj na tej podstawie jeszcze sprite'ów w grze.

## Przeciwnicy i obiekty — ContraSheet3

- Źródło: `ContraSheet3.gif` (306 × 522 px)
- 103 wykryte elementy.
- [Podgląd](./ContraSheet3/catalog.png) · [Manifest](./ContraSheet3/manifest.json)

Widoczne grupy obejmują żołnierzy w kilku pozach i kolorach, niskie/przyziemne pozycje, większe postacie oraz elementy bossów i ich animacji. Część większych obiektów jest rozdzielona na kilka komponentów — przed użyciem należy sprawdzić, czy elementy nie powinny być połączone.

## Elementy planszy — ContraSheet4

- Źródło: `ContraSheet4.gif` (314 × 472 px)
- 118 wykrytych elementów.
- [Podgląd](./ContraSheet4/catalog.png) · [Manifest](./ContraSheet4/manifest.json)

Arkusz zawiera głównie kafle i warianty elementów otoczenia, obiekty interaktywne oraz drobne fragmenty. Powtarzające się numery/wyglądy mogą być wariantami animacji lub uszkodzeniami/fragmentami po automatycznym wycinaniu — nie traktować każdego jako osobnego obiektu gry.

## Pociski i efekty — ContraSheet8

- Źródło: `ContraSheet8.gif` (444 × 751 px)
- 140 wykrytych elementów.
- [Podgląd](./ContraSheet8/catalog.png) · [Manifest](./ContraSheet8/manifest.json)

Widać pociski o różnych kierunkach i długościach, smugi, wybuchy, pierścienie oraz drobne iskry. Przed animowaniem warto pogrupować warianty w sekwencje i odróżnić pociski od pojedynczych klatek efektów.

## Zasady dalszej pracy

1. Zachować oryginalne GIF-y jako źródła.
2. Nie zmieniać obecnych mapowań w `movement-test.js` bez obejrzenia pełnowymiarowych PNG.
3. Najpierw zatwierdzić animację bohatera na małym teście.
4. Następnie poskładać grupy przeciwników, pocisków i efektów w sekwencje.
5. Małe lub rozdzielone komponenty traktować jako wymagające ręcznej kontroli.
