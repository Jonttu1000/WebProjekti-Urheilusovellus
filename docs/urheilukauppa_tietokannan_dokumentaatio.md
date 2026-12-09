# Urheilukaupan tietokannan dokumentaatio

**Projekti:** Web-projekti TX00EY24-3014  
**Skeeman versio:** 2.0  
**Tietokanta:** MariaDB 10.6, InnoDB

## 1. Yleiskuvaus

Tietokanta sisältää verkkokaupan käyttäjät, tuotteet, tuotevariantit ja tilaukset. Admin hallitsee tuotteita ja tilausten tilaa. Tilauksen voi tehdä kirjautuneena tai vierailijana.

## 2. Keskeiset periaatteet

- Tuotteen perustiedot ja myytävät variantit tallennetaan erikseen. Variantit luodaan kategorian sääntöjen perusteella.
- Hinnat tallennetaan sentteinä. Tilaushetken hinta säilyy tilausrivillä.
- Tuote on tilattavissa, kun sekä tuote että variantti ovat aktiivisia.
- Salasanat tallennetaan bcrypt-hasheina. Käyttäjäroolit ovat `CUSTOMER` ja `ADMIN`.
- Ostoskori on frontendissa. Noutopisteen OpenStreetMap-tunniste tallennetaan tilaukseen.

## 3. Tietokantataulut

PK = pääavain, FK = vierasavain, UNIQUE = yksilöllinen, NULL = valinnainen. Muut kentät ovat pakollisia. `CURRENT_TIMESTAMP` tarkoittaa nykyistä aikaleimaa. Tarkat indeksit ja rajoitteet löytyvät tiedostosta `database/urheilukauppa_schema.sql`.

### 3.1 `users` – käyttäjätilit

Rekisteröityneiden käyttäjien ja ylläpitäjien perustiedot.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Käyttäjän tunniste. |
| `first_name` | VARCHAR(100) | – | Etunimi. |
| `last_name` | VARCHAR(100) | – | Sukunimi. |
| `phone` | VARCHAR(30) | NULL | Valinnainen puhelinnumero. |
| `role` | VARCHAR(20) | Oletus: 'CUSTOMER' | Käyttöoikeusrooli: CUSTOMER tai ADMIN. |
| `is_active` | TINYINT(1) | Oletus: 1 | Tilin aktiivisuus (0 tai 1). |
| `created_at` | DATETIME | Oletus: CURRENT_TIMESTAMP | Tilin luontiaika. |
| `updated_at` | DATETIME | Oletus: CURRENT_TIMESTAMP, ON UPDATE | Viimeisin muokkausaika. |

Rooli on `CUSTOMER` tai `ADMIN`. `is_active` on 0 tai 1.

### 3.2 `user_credentials` – kirjautumistiedot

Kirjautumissähköposti ja salasanan hash.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `user_id` | BIGINT UNSIGNED | PK, FK | Käyttäjän tunniste. |
| `email` | VARCHAR(255) | UNIQUE | Yksilöllinen kirjautumissähköposti. |
| `password_hash` | VARCHAR(255) | – | Salasanan hash, ei selväkielinen salasana. |
| `password_changed_at` | DATETIME | Oletus: CURRENT_TIMESTAMP | Salasanan tallennus- tai vaihtoaika. |

`user_id` → `users.id`. Käyttäjän poistaminen poistaa myös kirjautumistiedot.

### 3.3 `brands` – tuotemerkit

Tuotemerkit.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Tuotemerkin tunniste. |
| `name` | VARCHAR(120) | UNIQUE | Tuotemerkin yksilöllinen nimi. |

### 3.4 `categories` – tuotekategoriat

Tuotekategoriat ja alakategoriat.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Kategorian tunniste. |
| `parent_id` | BIGINT UNSIGNED | FK, NULL | Yläkategoria; NULL tarkoittaa päätasoa. |
| `name` | VARCHAR(120) | – | Kategorian nimi. |
| `slug` | VARCHAR(140) | UNIQUE | Yksilöllinen koneellisesti käsiteltävä nimi. |
| `is_active` | TINYINT(1) | Oletus: 1 | Kategorian aktiivisuus (0 tai 1). |

`parent_id` → `categories.id`. `is_active` on 0 tai 1.

### 3.5 `products` – yleiset tuotteet

Tuotteen yhteiset perustiedot.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Tuotteen tunniste. |
| `category_id` | BIGINT UNSIGNED | FK | Tuotteen kategoria. |
| `brand_id` | BIGINT UNSIGNED | FK, NULL | Valinnainen tuotemerkki. |
| `name` | VARCHAR(200) | – | Tuotteen nimi. |
| `description` | TEXT | NULL | Valinnainen kuvaus. |
| `is_active` | TINYINT(1) | Oletus: 1 | Koko tuotteen aktiivisuus (0 tai 1). |
| `created_at` | DATETIME | Oletus: CURRENT_TIMESTAMP | Tuotteen luontiaika. |
| `updated_at` | DATETIME | Oletus: CURRENT_TIMESTAMP, ON UPDATE | Viimeisin muokkausaika. |

`category_id` → `categories.id`; `brand_id` → `brands.id`. `is_active` on 0 tai 1.

### 3.6 `product_variants` – myytävät tuotevariantit

Tuotteen myytävät vaihtoehdot, kuten eri koot.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Variantin tunniste. |
| `product_id` | BIGINT UNSIGNED | FK | Yleinen tuote, johon variantti kuuluu. |
| `sku` | VARCHAR(80) | UNIQUE | Yksilöllinen tuotetunnus. |
| `barcode` | VARCHAR(80) | NULL | Viivakoodi. |
| `shipping_weight_g` | INT UNSIGNED | NULL | Toimituspaino grammoina. |
| `is_active` | TINYINT(1) | Oletus: 1 | Variantin aktiivisuus (0 tai 1). |
| `created_at` | DATETIME | Oletus: CURRENT_TIMESTAMP | Variantin luontiaika. |

`product_id` → `products.id`. Yhdistelmä (`id`, `product_id`) on yksilöllinen. `is_active` on 0 tai 1.

### 3.7 `product_images` – tuotekuvat

Tuotekuvien osoitteet.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Kuvan tunniste. |
| `product_id` | BIGINT UNSIGNED | FK | Tuote, johon kuva kuuluu. |
| `variant_id` | BIGINT UNSIGNED | FK, NULL | Valinnainen variantti. |
| `image_url` | VARCHAR(500) | – | Kuvan URL tai tallennuspolku. |
| `alt_text` | VARCHAR(255) | NULL | Vaihtoehtoinen kuvateksti. |
| `sort_order` | INT UNSIGNED | Oletus: 0 | Kuvien järjestys. |

`product_id` → `products.id`; (`variant_id`, `product_id`) → `product_variants` (`id`, `product_id`). Tuotteen poistaminen poistaa sen kuvarivit.

### 3.8 `attributes` – ominaisuustyypit

Ominaisuustyypit, kuten koko, paino ja maku.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Ominaisuustyypin tunniste. |
| `name` | VARCHAR(100) | UNIQUE | Ominaisuuden yksilöllinen nimi. |
| `unit` | VARCHAR(20) | NULL | Valinnainen yksikkö, esimerkiksi kg. |

### 3.9 `attribute_values` – ominaisuuksien sallitut arvot

Ominaisuuksien mahdolliset arvot.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Ominaisuusarvon tunniste. |
| `attribute_id` | BIGINT UNSIGNED | FK | Ominaisuustyyppi. |
| `value` | VARCHAR(100) | – | Ominaisuuden arvo, esimerkiksi M. |
| `sort_order` | INT UNSIGNED | Oletus: 0 | Arvon järjestys. |

`attribute_id` → `attributes.id`. Yhdistelmät (`attribute_id`, `value`) ja (`attribute_id`, `id`) ovat yksilöllisiä.

### 3.10 `variant_attribute_values` – variantin ominaisuudet

Varianttien ja ominaisuusarvojen väliset liitokset.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `variant_id` | BIGINT UNSIGNED | PK, FK | Variantin tunniste. |
| `attribute_id` | BIGINT UNSIGNED | PK, FK | Ominaisuustyypin tunniste. |
| `attribute_value_id` | BIGINT UNSIGNED | FK | Valitun ominaisuusarvon tunniste. |

Yhdistelmäpääavain: (`variant_id`, `attribute_id`). `variant_id` → `product_variants.id`; (`attribute_id`, `attribute_value_id`) → `attribute_values` (`attribute_id`, `id`). Variantin poisto poistaa sen ominaisuusliitokset.

### 3.11 `variant_prices` – varianttien nykyiset hinnat

Varianttien nykyiset hinnat.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `variant_id` | BIGINT UNSIGNED | PK, FK | Variantin tunniste. |
| `price_cents` | BIGINT UNSIGNED | – | Nykyinen hinta sentteinä. |
| `currency` | CHAR(3) | Oletus: 'EUR' | Valuutan ISO-koodi. |
| `updated_at` | DATETIME | Oletus: CURRENT_TIMESTAMP, ON UPDATE | Viimeisin hinnan muokkausaika. |

`variant_id` → `product_variants.id`. Variantin poisto poistaa myös hinnan.

### 3.12 `orders` – tilaukset

Tilausten yhteystiedot, noutopiste, hinta ja tila.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Tilauksen tunniste. |
| `user_id` | BIGINT UNSIGNED | FK, NULL | Käyttäjä; NULL vierastilauksessa. |
| `first_name` | VARCHAR(100) | – | Tilauksen etunimi. |
| `last_name` | VARCHAR(100) | – | Tilauksen sukunimi. |
| `email` | VARCHAR(255) | – | Tilauksen sähköposti. |
| `phone` | VARCHAR(30) | – | Tilauksen puhelinnumero. |
| `street_address` | VARCHAR(255) | – | Asiakkaan katuosoite. |
| `postal_code` | VARCHAR(20) | – | Postinumero. |
| `city` | VARCHAR(100) | – | Paikkakunta. |
| `country_code` | CHAR(2) | Oletus: 'FI' | Maan ISO-koodi. |
| `currency` | CHAR(3) | Oletus: 'EUR' | Valuutan ISO-koodi. |
| `subtotal_cents` | BIGINT UNSIGNED | Oletus: 0 | Tuotteiden yhteishinta sentteinä. |
| `total_cents` | BIGINT UNSIGNED | Oletus: 0 | Lopullinen hinta sentteinä. |
| `status` | VARCHAR(30) | Oletus: 'CONFIRMED' | CONFIRMED tai IN_TRANSIT. |
| `created_at` | DATETIME | Oletus: CURRENT_TIMESTAMP | Tilauksen luontiaika. |
| `updated_at` | DATETIME | Oletus: CURRENT_TIMESTAMP, ON UPDATE | Tilauksen viimeisin muokkausaika. |
| `pickup_osm_id` | VARCHAR(40) | NULL | OSM-noutopisteen tunniste. |

`user_id` → `users.id` (käyttäjän poistuessa NULL). `status` on `CONFIRMED` tai `IN_TRANSIT`. `total_cents = subtotal_cents`. Yhdistelmä (`id`, `user_id`) on yksilöllinen.

### 3.13 `order_items` – tilausrivit

Tilatut variantit, määrät ja tilaushetken hinnat.

| Sarake | Tyyppi | Avain / oletus | Tarkoitus |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK,  AUTO_INCREMENT | Tilausrivin tunniste. |
| `order_id` | BIGINT UNSIGNED | FK | Tilauksen tunniste. |
| `variant_id` | BIGINT UNSIGNED | FK | Tilatun variantin tunniste. |
| `product_name` | VARCHAR(200) | – | Tuotteen nimi tilaushetkellä. |
| `variant_label` | VARCHAR(255) | – | Variantin nimike tilaushetkellä. |
| `sku_snapshot` | VARCHAR(80) | – | SKU tilaushetkellä. |
| `quantity` | INT UNSIGNED | – | Tilattu määrä, suurempi kuin nolla. |
| `unit_price_cents` | BIGINT UNSIGNED | – | Yksikköhinta sentteinä tilaushetkellä. |

`order_id` → `orders.id`; `variant_id` → `product_variants.id`. Yhdistelmät (`order_id`, `variant_id`) ja (`id`, `variant_id`) ovat yksilöllisiä. `quantity > 0`.

## 4. Sovelluksen toiminta lyhyesti

**Tuotteet:** Admin lisää tuotteita, joiden variantit ja hinnat tallennetaan tietokantaan. Hintaa ja aktiivisuutta voidaan muuttaa varianttikohtaisesti. Tilaukseen liittyvää tuotetta ei poisteta fyysisesti, vaan se deaktivoidaan.

**Tilaukset:** Backend tarkistaa variantit ja laskee hinnat tietokannasta. Tilaus ja tilausrivit tallennetaan samassa transaktiossa. Admin voi merkitä tilauksen lähetetyksi (`CONFIRMED` → `IN_TRANSIT`).

**Tietokannan alustus:** `database/urheilukauppa_schema.sql` luo taulut tyhjään tietokantaan. `database/seed_catalog.sql` alustaa kategoriat ja attribuutit.

## 5. Tietokannan rakenne

![Tietokannan taulut: käyttäjät ja autentikointi, tuotekatalogi sekä tilaukset.](tietokannan_rakenne.svg) 

![ER-kaavio tietokannasta](ER-kaavio.png)
