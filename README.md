# Di Maschi — redesign

**Live site: [terryjansen.github.io/dimaschi-redesign](https://terryjansen.github.io/dimaschi-redesign/)**

Statische site (HTML, CSS, JavaScript), zonder build-stap en zonder externe diensten: de lettertypen (Cardo en DM Sans, OFL) staan in `fonts/`, er worden geen Google Fonts of andere Amerikaanse CDN's geladen.

- `index.html` — de pagina
- `css/style.css` — opmaak en beweging
- `js/main.js` — kleurkeuze, de polsmaat-tool en de scrollbewegingen
- `img/` — productbeelden, berekend met `tools/make2.py` (Python, numpy en scipy). Het zijn renders, geen foto's: vervang ze door echte productfoto's op een donkere ondergrond zodra die er zijn.

Lokaal bekijken: open `index.html`, of `python3 -m http.server` in deze map.

Bestellen loopt voorlopig via de bestaande webwinkel op dimaschi.nl (Mijnwebwinkel); de knoppen linken daarheen.
