-- Source data and provenance: database/location_seed_source.json
-- OSM attribution: © OpenStreetMap contributors, ODbL 1.0.
-- Safe to re-run: existing pickup points with the same name and address are left unchanged.
START TRANSACTION;

INSERT INTO locations (name, location_type, street_address, postal_code, city, latitude, longitude, default_pickup_days, is_active)
SELECT seed.*
FROM (
    SELECT 'Postin automaatti, S-market Vallila' AS name, 'PICKUP_POINT' AS location_type, 'Aleksis Kiven katu 11' AS street_address, '00510' AS postal_code, 'Helsinki' AS city, 60.189889 AS latitude, 24.952591 AS longitude, 14 AS default_pickup_days, 1 AS is_active
    UNION ALL SELECT 'Postin automaatti', 'PICKUP_POINT', 'Annankatu 8', '00120', 'Helsinki', 60.163843, 24.940933, 14, 1
    UNION ALL SELECT 'Posti, POSTI Helsinki 10', 'PICKUP_POINT', 'Elielinaukio 2 F', '00100', 'Helsinki', 60.171809, 24.938427, 14, 1
    UNION ALL SELECT 'Posti, K-Citymarket Helsinki Easton', 'PICKUP_POINT', 'Gotlanninkatu 13', '00930', 'Helsinki', 60.209420, 25.086636, 14, 1
    UNION ALL SELECT 'OmaPosti-kioski', 'PICKUP_POINT', 'Hämeentie 19', '00500', 'Helsinki', 60.185551, 24.961468, 14, 1
    UNION ALL SELECT 'Posti, K-Supermarket Redi', 'PICKUP_POINT', 'Hermannin rantatie 5', '00580', 'Helsinki', 60.187056, 24.977637, 14, 1
    UNION ALL SELECT 'Posti Smartpost, Alepa Paloheinä', 'PICKUP_POINT', 'Pakilantie 95', '00675', 'Helsinki', 60.247848, 24.923288, 14, 1
    UNION ALL SELECT 'Posti, K-Citymarket Malmi', 'PICKUP_POINT', 'Malminkaari 19', '00700', 'Helsinki', 60.251946, 25.014665, 14, 1
    UNION ALL SELECT 'Posti Pakettiautomaatti', 'PICKUP_POINT', 'Kantelettarentie 1', '00420', 'Helsinki', 60.236901, 24.891606, 14, 1
    UNION ALL SELECT 'Postipiste, R-kioski Konala', 'PICKUP_POINT', 'Konalantie 47', '00390', 'Helsinki', 60.239495, 24.846026, 14, 1
    UNION ALL SELECT 'Postin automaatti, K-market Aurinkolahti', 'PICKUP_POINT', 'Leikosaarentie 48', '00995', 'Helsinki', 60.205225, 25.155674, 14, 1
    UNION ALL SELECT 'Posti', 'PICKUP_POINT', 'Tyynenmerenkatu 11', '00220', 'Helsinki', 60.156158, 24.921172, 14, 1
    UNION ALL SELECT 'Postin automaatti, S-market Torpparinmäki', 'PICKUP_POINT', 'Torpparinmäentie 1a', '00690', 'Helsinki', 60.256983, 24.946021, 14, 1
    UNION ALL SELECT 'Postin automaatti, S-market Columbus', 'PICKUP_POINT', 'Vuotie 45', '00980', 'Helsinki', 60.206781, 25.145860, 14, 1
    UNION ALL SELECT 'Posti, Shell Haukilahti', 'PICKUP_POINT', 'Ahventie 2', '02170', 'Espoo', 60.166317, 24.773089, 14, 1
    UNION ALL SELECT 'Posti, Asian & African Food Shop', 'PICKUP_POINT', 'Kalastajankuja 10', '02230', 'Espoo', 60.153902, 24.734623, 14, 1
    UNION ALL SELECT 'OmaPosti-kioski Leppävaara', 'PICKUP_POINT', 'Kivenhakkaajankuja 1', '02650', 'Espoo', 60.222883, 24.810402, 14, 1
    UNION ALL SELECT 'Posti', 'PICKUP_POINT', 'Klippinkitie 9', '02780', 'Espoo', 60.193350, 24.600975, 14, 1
    UNION ALL SELECT 'Posti Noutopiste', 'PICKUP_POINT', 'Kynäkatu 6', '02250', 'Espoo', 60.186545, 24.746718, 14, 1
    UNION ALL SELECT 'Postin automaatti Iso Omena -1. krs.', 'PICKUP_POINT', 'Piispansilta 11', '02230', 'Espoo', 60.161932, 24.737997, 14, 1
    UNION ALL SELECT 'Postin automaatti, Kauppakeskus Niitty', 'PICKUP_POINT', 'Merituulentie 36', '02200', 'Espoo', 60.170227, 24.763721, 14, 1
    UNION ALL SELECT 'Postin automaatti, S-market Nöykkiö', 'PICKUP_POINT', 'Nöykkiönniitty 2', '02330', 'Espoo', 60.168317, 24.661846, 14, 1
    UNION ALL SELECT 'Posti, St1 Kaivoksela', 'PICKUP_POINT', 'Kaivokselantie 1', '01610', 'Vantaa', 60.263978, 24.873902, 14, 1
    UNION ALL SELECT 'Posti', 'PICKUP_POINT', 'Kivivuorentie 4', '01620', 'Vantaa', 60.278666, 24.854181, 14, 1
    UNION ALL SELECT 'Posti K-Citymarket Vantaa Tammisto', 'PICKUP_POINT', 'Tammiston kauppatie 9', '01510', 'Vantaa', 60.273104, 24.973551, 14, 1
    UNION ALL SELECT 'Posti, St1 Mikkola', 'PICKUP_POINT', 'Venuksenkuja 4', '01480', 'Vantaa', 60.344128, 25.099420, 14, 1
    UNION ALL SELECT 'Posti, K-Supermarket Korso', 'PICKUP_POINT', 'Minkkikuja 4', '01450', 'Vantaa', 60.350255, 25.079314, 14, 1
    UNION ALL SELECT 'Postin automaatti, K-Market Kivi', 'PICKUP_POINT', 'Ruusukvartsinkatu 6', '01705', 'Vantaa', 60.317492, 24.849572, 14, 1
    UNION ALL SELECT 'Posti', 'PICKUP_POINT', 'Ojalehdonkuja 1', '01400', 'Vantaa', 60.324161, 25.057148, 14, 1
    UNION ALL SELECT 'Posti', 'PICKUP_POINT', 'Asematie 1', '02700', 'Kauniainen', 60.212655, 24.727485, 14, 1
    UNION ALL SELECT 'Posti, K-Citymarket Kerava', 'PICKUP_POINT', 'Nikonkatu 1', '04200', 'Kerava', 60.400475, 25.100490, 14, 1
    UNION ALL SELECT 'R-Kioski', 'PICKUP_POINT', 'Koivikontie 2', '04260', 'Kerava', 60.380404, 25.095731, 14, 1
    UNION ALL SELECT 'K-Market', 'PICKUP_POINT', 'Raitakatu 1', '04480', 'Järvenpää', 60.497801, 25.143785, 14, 1
    UNION ALL SELECT 'K-Market', 'PICKUP_POINT', 'Wärtsilänkatu 54', '04400', 'Järvenpää', 60.487355, 25.067531, 14, 1
    UNION ALL SELECT 'Postin automaatti, Lidl Sveitsinportti', 'PICKUP_POINT', 'Mäkikuumolantie 3', '05804', 'Hyvinkää', 60.621698, 24.804154, 14, 1
    UNION ALL SELECT 'Postin ulkoautomaatti, Porvoon Taidetehdas', 'PICKUP_POINT', 'Läntinen Aleksanterinkatu 1', '06104', 'Porvoo', 60.388225, 25.657475, 14, 1
    UNION ALL SELECT 'Postin ulkoautomaatti, Jussin Jättikirppis Porvoo', 'PICKUP_POINT', 'Mestarintie 17', '06154', 'Porvoo', 60.405118, 25.685315, 14, 1
    UNION ALL SELECT 'R-Kioski', 'PICKUP_POINT', 'Lohjanharjuntie 758', '08500', 'Lohja', 60.272367, 24.121188, 14, 1
    UNION ALL SELECT 'Posti, K-Citymarket Kirkkonummi', 'PICKUP_POINT', 'Asemankulma 2', '02400', 'Kirkkonummi', 60.120483, 24.443709, 14, 1
    UNION ALL SELECT 'Matkahuolto', 'PICKUP_POINT', 'Autoasemankatu 2', '04300', 'Tuusula', 60.401649, 25.027969, 14, 1
) AS seed
WHERE NOT EXISTS (
    SELECT 1
    FROM locations AS existing
    WHERE existing.location_type = 'PICKUP_POINT'
      AND existing.name = seed.name
      AND existing.street_address = seed.street_address
      AND existing.postal_code = seed.postal_code
      AND existing.city = seed.city
);

COMMIT;
