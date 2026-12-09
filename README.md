# Aktiivi — Sports & Nutrition

**Kurssi:** Web-projekti TX00EY24-3014  
**Teknologiat:** React (Vite), Node.js, Express, MariaDB, JWT, Leaflet

## Mikä sovellus on ja kenelle? (What & Why)
**Aktiivi** on verkkokauppasovellus urheiluravinteille, lisäravinteille ja treenivarusteille (esim. kreatiini, heraproteiini, pre-workout, shakerit ja patukat).
* **Kohderyhmä:** Kuntoilijat ja salitreenaajat (asiakkaat) sekä kaupan ylläpitäjät (`ADMIN`).
* **Hyöty:** Yhdistää sujuvan tuoteselauksen, monikielisen/synonyymituetun haun, noutopistekartan ja relaatiotietokantapohjaisen admin-hallinnan.

## Keskeiset toiminnallisuudet
* **Verkkokauppa (React):** Etusivu kampanjanostoineen, monitasoinen kategorianavigaatio pudotusvalikoineen (*Kampanjat, Lihaskasvu, Energia, Lisäravinteet, Shakerit & Varusteet, Patukat & Välipalat*), reaaliaikainen haku suomen- ja englanninkielisillä synonyymeillä (`SEARCH_ALIASES`), ostoskori sekä kassa.
* **Toimitus ja noutopisteet:** Lähetys keskusvarastolta (*Postimiehenkuja 1, 01530 Vantaa, Finland*) sekä interaktiivinen Posti-noutopistekartta (`PostiPickupMap` / Leaflet).
* **Käyttäjätilit ja tilaukset:** Rekisteröityminen ja kirjautuminen (JWT), tietojen esitäyttö kassalle, vierastilaukset sekä API-fallback (`localStorage`), jos palvelin ei ole tavoitettavissa.
* **Admin-hallinta:** Tuotemerkkien ja kauppadatan hallinta (`DataList` / `DataModal`) suoraan MariaDB-tietokantaan.

## Suunnittelu ja Wireframe / Mockup -kuvat
* [Projektin ulkoasu: Wireframe / Mockup (PDF)](./docs/wireframe-mockup-ryhma-8.pdf)

Projektin tekninen suunnittelu, tietokantakuvaus ja rajapintaesimerkit löytyvät myös `docs/`-kansiosta:
* [Authentication API](./docs/AuthenticationAPI.md)
* [Datan kulku ohjelmassa](./docs/DatanKulkuOhjelmassa.md)
* [Tilauspyyntömalli](./docs/TilauspyyntöMalli.js)
* [Tietokannan dokumentaatio](./docs/urheilukaupan_tietokannan_dokumentaatio.md)

## Asennus ja käynnistys (Getting Started)

1. **Kloonaa repositorio ja siirry projektikansioon:**
   ```bash
   # Kloonaa repositorio koneellesi
   git clone https://github.com/Jonttu1000/WebProjekti-Urheilusovellus.git

   # Siirry projektikansioon
   cd WebProjekti-Urheilusovellus
   ```
2. **Asenna sekä front-endin että back-endin riippuvuudet:**
   ```bash
   cd client && npm install
   cd ../server && npm install
   ```

## Testitunnukset (Admin)

* **Sähköposti:** `admin@example.com`
* **Salasana:** `12345`
  
## Tekijät
* **`Ivari Hakkarainen (ivarih)`** — Front-end
* **`Jonatan Gomes Martins (Jonttu1000)`** — Back-end ja tietokanta
