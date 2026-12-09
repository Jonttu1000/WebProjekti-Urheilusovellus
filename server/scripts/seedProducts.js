import "dotenv/config";
import pool from "../src/config/database.js";
import { createProduct } from "../src/models/productModel.js";
import { getCategoryVariantOptions } from "../src/models/categoryVariantModel.js";
import { resolveVariantRule } from "../src/utils/variantRules.js";

const catalog = [
  {
    slug: "t-shirts",
    skuPrefix: "URH-TS",
    rows: [
      ["Tekninen treenipaita", "Kevyt tekninen paita siirtää kosteutta iholta ja tuntuu mukavalta kovassakin harjoituksessa.", "Nike", "29.90"],
      ["Hengittävä urheilupaita", "Ilmava urheilupaita sopii kuntosalille ja monipuoliseen liikuntaan. Joustava kangas antaa tilaa liikkua.", "GymBeam", "24.90"],
      ["Kevyt juoksupaita", "Kevyestä materiaalista valmistettu paita pitää olon miellyttävänä lenkillä. Nopeasti kuivuva kangas sopii aktiiviseen käyttöön.", "Nike", "34.90"],
      ["Saumaton harjoituspaita", "Saumaton rakenne vähentää hiertymistä pitkässä harjoituksessa. Pehmeä ja joustava kangas mukautuu liikkeeseen.", "GymBeam", "32.90"],
      ["Kuivuva salipaita", "Nopeasti kuivuva salipaita tuntuu kevyeltä toistuvissa harjoituksissa. Selkeä leikkaus sopii päivittäiseen käyttöön.", "Nike", "27.90"],
      ["Pitkähihainen treenipaita", "Kevyt pitkähihainen paita sopii viileisiin harjoitusolosuhteisiin. Hengittävä materiaali pitää olon tasaisena.", "Nike", "39.90"],
      ["Verkkomainen urheilupaita", "Ilmavat verkkokankaiset osat parantavat paidan hengittävyyttä. Sopii tehokkaisiin kuntosaliharjoituksiin.", "GymBeam", "26.90"],
      ["Joustava harjoituspaita", "Joustava kangas seuraa liikettä ja palautuu hyvin käytön jälkeen. Monikäyttöinen valinta salille ja ulkotreeniin.", "Nike", "31.90"],
      ["Kevyt voimaharjoittelupaita", "Väljästi istuva paita antaa liikkumavaraa painoharjoitteluun. Pehmeä materiaali tuntuu mukavalta myös levossa.", "GymBeam", "24.90"],
      ["Heijastava juoksupaita", "Kevyet heijastavat yksityiskohdat parantavat näkyvyyttä hämärässä. Hengittävä kangas sopii ympärivuotiseen lenkkeilyyn.", "Nike", "36.90"],
      ["Raglanhihainen treenipaita", "Raglanhihat antavat hartioille hyvin liikkumatilaa. Kosteutta siirtävä kangas sopii monenlaiseen harjoitteluun.", "Nike", "33.90"],
      ["Pehmeä treenipaita", "Pehmeä puuvillasekoite tuntuu miellyttävältä iholla. Sopii kevyisiin harjoituksiin ja vapaa-aikaan.", "GymBeam", "19.90"],
      ["Väljä harjoituspaita", "Väljä malli tarjoaa mukavuutta liikkuvaan harjoitteluun. Kevyt kangas kuivuu nopeasti käytön jälkeen.", "Nike", "29.90"],
      ["Kosteutta siirtävä t-paita", "Tekninen kangas siirtää kosteutta ja auttaa pysymään kuivana. Paita sopii kuntosalille ja juoksulenkeille.", "GymBeam", "22.90"],
      ["Pitkänmallinen treenipaita", "Hieman pidempi helma pysyy hyvin paikallaan harjoittelussa. Joustava materiaali tuntuu kevyeltä päällä.", "Nike", "31.90"],
    ],
  },
  {
    slug: "hoodies",
    skuPrefix: "URH-HO",
    rows: [
      ["Vetoketjullinen treenihuppari", "Koko vetoketjun ansiosta huppari on helppo pukea ennen harjoitusta ja sen jälkeen. Pehmeä sisäpinta tuo lisälämpöä.", "Nike", "64.90"],
      ["Kevyt harjoitushuppari", "Kevyt huppari sopii lämmittelyyn ja viileisiin päiviin. Joustavat hihansuut pitävät istuvuuden mukavana.", "GymBeam", "49.90"],
      ["Hengittävä treenihuppari", "Hengittävä kangas tuntuu miellyttävältä aktiivisessa käytössä. Tilava huppu suojaa ulkoharjoittelussa.", "Nike", "59.90"],
      ["Puuvillainen salihuppari", "Pehmeä puuvillasekoite sopii salille ja palautumiseen. Väljä leikkaus antaa liikkumavaraa.", "GymBeam", "39.90"],
      ["Lämmin vetoketjuhuppari", "Harjattu sisäpinta tuo lämpöä viileisiin harjoituspäiviin. Käytännölliset etutaskut pitävät pienet tavarat mukana.", "Nike", "69.90"],
      ["Urheilullinen huppari", "Urheilullinen leikkaus ja joustava materiaali tekevät hupparista monikäyttöisen. Sopii lämmittelyyn ja vapaa-aikaan.", "Nike", "54.90"],
      ["Kevyt hupullinen verkkatakki", "Kevyt takkimainen huppari on helppo kerrostaa treenivaatteiden päälle. Vetoketjulliset taskut pitävät tavarat tallessa.", "GymBeam", "44.90"],
      ["Joustava treenihuppari", "Joustava kangas mukautuu liikkeeseen harjoittelun aikana. Pehmeä huppu lisää käyttömukavuutta ulkona.", "Nike", "59.90"],
      ["Klassinen salihuppari", "Ajaton huppari sopii salimatkoille ja lämmittelyyn. Napakka resori auttaa pitämään hihat paikoillaan.", "GymBeam", "34.90"],
      ["Kevyt juoksuhuppari", "Ohut huppari suojaa viileältä tuulelta lenkin alussa. Hengittävä materiaali tuntuu kevyeltä liikkeessä.", "Nike", "64.90"],
    ],
  },
  {
    slug: "pants",
    skuPrefix: "URH-PA",
    rows: [
      ["Joustavat treenihousut", "Joustava kangas ja säädettävä vyötärö tekevät housuista mukavat harjoitteluun. Kapenevat lahkeet pysyvät poissa tieltä.", "Nike", "49.90"],
      ["Kevyet salihousut", "Kevyet housut sopivat kuntosalille ja palautumiseen. Hengittävä materiaali kuivuu nopeasti.", "GymBeam", "39.90"],
      ["Kapealahkeiset verkkahousut", "Kapeat lahkeet antavat hyvän liikkumavapauden harjoituksissa. Käytännölliset taskut sopivat pientavaroille.", "Nike", "54.90"],
      ["Kosteutta siirtävät treenihousut", "Tekninen kangas siirtää kosteutta harjoittelun aikana. Joustava vyötärö tuntuu mukavalta eri liikkeissä.", "GymBeam", "44.90"],
      ["Lämpimät verkkahousut", "Pehmeä sisäpinta tuo lämpöä ulkotreeniin ja lämmittelyyn. Housut tuntuvat mukavilta myös palautumispäivinä.", "Nike", "59.90"],
      ["Joustavat juoksuhousut", "Kevyt ja joustava materiaali sopii lenkille viileällä säällä. Heijastavat yksityiskohdat lisäävät näkyvyyttä.", "Nike", "49.90"],
      ["Suorat harjoitushousut", "Suora leikkaus tarjoaa rennon istuvuuden monipuoliseen harjoitteluun. Säädettävä kiristysnauha auttaa löytämään sopivan istuvuuden.", "GymBeam", "34.90"],
      ["Kestävät voimailuhousut", "Kestävä kangas soveltuu säännölliseen voimaharjoitteluun. Joustavat paneelit helpottavat kyykkyjä ja askelluksia.", "Nike", "59.90"],
      ["Ohut sisäharjoitteluhousu", "Ohut materiaali tuntuu kevyeltä sisäharjoituksissa. Housut pakkautuvat pieneen tilaan treenikassissa.", "GymBeam", "29.90"],
      ["Mukavat palautumishousut", "Pehmeä ja joustava kangas sopii rauhalliseen palautumiseen. Tilava leikkaus ei rajoita liikkumista.", "Nike", "44.90"],
      ["Kevyet juoksushortsit", "Kevyt ja nopeasti kuivuva materiaali sopii lämpimille lenkeille. Joustava vyötärö ja sisäkiristys pitävät shortsit hyvin paikallaan.", "Nike", "29.90"],
      ["Hengittävät salishortsit", "Ilmava kangas auttaa pysymään mukavana intensiivisessä harjoituksessa. Sivuhalkiot antavat lisää liikkumatilaa.", "GymBeam", "24.90"],
      ["Joustavat voimailushortsit", "Joustava materiaali mukautuu kyykkyihin ja askelluksiin. Syvät taskut pitävät pienet tavarat mukana.", "Nike", "34.90"],
      ["Nopeasti kuivuvat treenishortsit", "Nopeasti kuivuva kangas sopii hikisiin harjoituksiin ja ulkoliikuntaan. Kevyt vuori lisää käyttömukavuutta.", "GymBeam", "27.90"],
      ["Kevyet ulkoliikuntashortsit", "Kevyt kudottu materiaali tuntuu ilmavalta ulkoliikunnassa. Säädettävä vyötärö auttaa löytämään hyvän istuvuuden.", "Nike", "32.90"],
      ["Taskulliset juoksushortsit", "Vetoketjullinen takatasku tarjoaa turvallisen paikan avaimille. Joustava kangas kuivuu nopeasti lenkin jälkeen.", "Nike", "39.90"],
      ["Kaksikerroksiset harjoitusshortsit", "Kevyt ulkokerros ja pehmeä sisäkerros tukevat mukavaa harjoittelua. Shortsit pysyvät hyvin paikoillaan liikkeessä.", "GymBeam", "34.90"],
      ["Väljän malliset salishortsit", "Väljä leikkaus tarjoaa tilaa liikkua kuntosalilla. Pehmeä materiaali sopii myös lämmittelyyn.", "GymBeam", "22.90"],
      ["Heijastavat juoksushortsit", "Heijastavat yksityiskohdat parantavat näkyvyyttä hämärässä. Kevyt kangas ja kiristysnauha sopivat säännölliseen lenkkeilyyn.", "Nike", "36.90"],
      ["Joustavat pyöräilyshortsit", "Napakka joustava kangas tukee liikkumista harjoittelun aikana. Leveä vyötärö tuntuu mukavalta myös pidemmässä käytössä.", "GymBeam", "29.90"],
    ],
  },
  {
    slug: "dumbbells",
    skuPrefix: "URH-KP",
    rows: [
      ["Kumipäällysteinen käsipaino", "Kestävä kumipinta suojaa lattiaa ja vaimentaa kolahduksia. Muotoiltu kahva tarjoaa varman otteen.", "Rogue Fitness", "39.90"],
      ["Kuusikulmainen käsipaino", "Kuusikulmainen muoto estää käsipainoa vierimästä lattialla. Kromattu kahva tuntuu pitävältä harjoittelussa.", "GymBeam", "29.90"],
      ["Teräksinen käsipaino", "Kompakti teräsrakenne sopii monipuoliseen voimaharjoitteluun. Karhennettu kahva auttaa pitämään otteen vakaana.", "Rogue Fitness", "49.90"],
      ["Vinyylipintainen käsipaino", "Helposti puhdistettava vinyylipinta sopii kotiharjoitteluun. Kompakti muotoilu vie vähän säilytystilaa.", "GymBeam", "19.90"],
      ["Valurautainen käsipaino", "Valurautainen rakenne kestää aktiivista käyttöä. Tasapainoinen muoto soveltuu moniin ylävartaloliikkeisiin.", "Rogue Fitness", "59.90"],
      ["Pehmeäpäällysteinen käsipaino", "Pehmeä pinta suojaa käsiä ja vähentää melua. Ergonominen kahva tuntuu mukavalta sarjojen aikana.", "GymBeam", "24.90"],
      ["Kromikahvainen käsipaino", "Kromattu kahva ja kestävä runko sopivat säännölliseen harjoitteluun. Karhennettu ote parantaa hallittavuutta.", "Rogue Fitness", "44.90"],
      ["Kompakti harjoituskäsipaino", "Tilaa säästävä käsipaino sopii kotisalille ja kuntopiiriin. Kestävä pinnoite helpottaa puhdistamista.", "GymBeam", "17.90"],
      ["Kestopintainen käsipaino", "Kulutusta kestävä pinta soveltuu usein toistuvaan käyttöön. Tasainen rakenne tekee käsipainosta vakaan harjoitteluvälineen.", "Rogue Fitness", "69.90"],
      ["Aloittelijan harjoituskäsipaino", "Helposti käsiteltävä malli sopii voimaharjoittelun aloittamiseen. Pitkä kahva mahdollistaa monipuoliset otteet.", "GymBeam", "14.90"],
    ],
  },
  {
    slug: "jump-ropes",
    skuPrefix: "URH-HN",
    rows: [
      ["Säädettävä nopeushyppynaru", "Säädettävä pituus helpottaa narun sovittamista käyttäjälle. Kevyet kahvat sopivat nopeaan hyppelyyn.", "Nike", "19.90"],
      ["Teräsvaijerinen hyppynaru", "Päällystetty teräsvaijeri pyörii kevyesti vauhdikkaassa harjoittelussa. Laakeroidut kahvat tukevat tasaista liikettä.", "GymBeam", "14.90"],
      ["Pehmeäkahvainen hyppynaru", "Pehmustetut kahvat tuntuvat mukavilta pidemmässä harjoituksessa. Naru sopii lämmittelyyn ja peruskunnon kehittämiseen.", "GymBeam", "9.90"],
      ["Kestävärakenteinen harjoitusnaru", "Kestävä naru soveltuu säännölliseen sisä- ja ulkokäyttöön. Kahvojen pitävä pinta auttaa säilyttämään otteen.", "Nike", "12.90"],
      ["Kevyt nopeushyppynaru", "Kevyt rakenne sopii ketteryyttä ja rytmiä kehittäviin harjoituksiin. Pituutta voi säätää sopivaksi.", "GymBeam", "17.90"],
    ],
  },
  {
    slug: "protein-powders",
    skuPrefix: "URH-PP",
    rows: [
      ["Heraproteiinijauhe palautumiseen", "Heraproteiinista valmistettu jauhe on helppo sekoittaa palautusjuomaan. Sopii käytettäväksi osana monipuolista ruokavaliota.", "Optimum Nutrition", "39.90"],
      ["Pehmeä heraproteiinijauhe", "Hienojakoinen jauhe sekoittuu tasaisesti veteen tai maitoon. Miellyttävä vaihtoehto välipalaksi harjoituksen jälkeen.", "Myprotein", "34.90"],
      ["Laktoositon proteiinijauhe", "Laktoositon proteiinijauhe sopii laktoosia välttäville. Käytä osana vaihtelevaa ja tasapainoista ruokavaliota.", "GymBeam", "44.90"],
      ["Kasvipohjainen proteiinijauhe", "Kasviproteiinien yhdistelmä tarjoaa vaihtoehdon maitopohjaisille tuotteille. Jauhe sopii juomiin ja puuroon.", "Myprotein", "29.90"],
      ["Runsasproteiininen herajauhe", "Korkean proteiinipitoisuuden herajauhe sopii harjoittelun tueksi. Sekoita annos juomaksi pakkauksen ohjeen mukaan.", "Optimum Nutrition", "49.90"],
      ["Kevyt proteiinijauhe välipalaksi", "Helposti sekoittuva jauhe tekee proteiinipitoisen välipalan valmistamisesta vaivatonta. Sopii kotiin ja treenikassiin.", "GymBeam", "24.90"],
      ["Hienojakoinen heraproteiini", "Hienojakoinen koostumus sekoittuu helposti shakerissa. Monikäyttöinen jauhe sopii myös smoothieen.", "Myprotein", "32.90"],
      ["Proteiinijauhe kaurajuomaan", "Maitopohjainen proteiinijauhe sopii nautittavaksi veden tai kaurajuoman kanssa. Pehmeä koostumus tekee siitä helpon välipalan.", "Optimum Nutrition", "39.90"],
      ["Suklaanmakuinen heraproteiini", "Heraproteiinijauhe tuo vaihtelua harjoituksen jälkeiseen välipalaan. Sekoittuu nopeasti kylmään nesteeseen.", "GymBeam", "27.90"],
      ["Vaniljanmakuinen proteiinijauhe", "Miedon makuinen jauhe sopii juomiin ja aamupuuron joukkoon. Kätevä tapa täydentää päivän proteiininsaantia.", "Myprotein", "36.90"],
      ["Monipuolinen proteiinisekoitus", "Tasapainoinen proteiinisekoitus sopii aktiiviseen arkeen ja välipalaksi. Jauhe valmistuu nopeasti shakerissa.", "GymBeam", "29.90"],
      ["Heraproteiini aktiiviseen arkeen", "Helppokäyttöinen heraproteiini kulkee mukana treenipäivän välipalana. Noudata pakkauksen annosteluohjetta.", "Optimum Nutrition", "54.90"],
      ["Kasviproteiinijauhe kaakaoon", "Kasvipohjainen jauhe sekoittuu juomaan tai puuroon. Sopii osaksi kasvispainotteista ruokavaliota.", "Myprotein", "31.90"],
      ["Proteiinijauhe smoothieen", "Jauhe tuo smoothieen täyteläistä rakennetta ja proteiinia. Hienojakoinen koostumus sekoittuu myös tehosekoittimessa.", "GymBeam", "22.90"],
      ["Päivittäinen heraproteiinijauhe", "Monikäyttöinen heraproteiini sopii päivittäiseksi välipalaksi liikunnan yhteydessä. Sekoita nesteeseen tai lisää puuroon.", "Optimum Nutrition", "59.90"],
    ],
  },
  {
    slug: "creatine",
    skuPrefix: "URH-KR",
    rows: [
      ["Mikronisoitu kreatiinimonohydraatti", "Hienojakoinen kreatiinimonohydraatti sekoittuu helposti juomaan. Käytä pakkauksen ohjeen mukaisesti.", "Myprotein", "19.90"],
      ["Puhdas kreatiinijauhe", "Yksinkertainen kreatiinimonohydraatti sopii osaksi säännöllistä harjoittelua. Jauheessa ei ole lisättyä makua.", "Optimum Nutrition", "24.90"],
      ["Hienojakoinen kreatiinimonohydraatti", "Mikronisoitu koostumus helpottaa jauheen sekoittamista nesteeseen. Säilytä tuote kuivassa paikassa.", "GymBeam", "17.90"],
      ["Maustamaton kreatiinijauhe", "Maustamaton kreatiini on helppo lisätä omaan juomaan. Noudata pakkauksen käyttö- ja annosteluohjetta.", "Myprotein", "14.90"],
      ["Kreatiinimonohydraatti päivittäiseen käyttöön", "Puhdas jauhe sopii päivittäiseen käyttöön osana tasapainoista ruokavaliota. Sekoita huolellisesti nesteeseen.", "Optimum Nutrition", "29.90"],
      ["Helposti sekoittuva kreatiini", "Hienojakoinen jauhe liukenee vaivattomasti shakerissa. Makuun vaikuttamaton koostumus sopii eri juomien kanssa.", "GymBeam", "12.90"],
      ["Kreatiinijauhe harjoittelun tueksi", "Kreatiinimonohydraatti kulkee kätevästi mukana treenikassissa. Käytä tuotetta etiketin ohjeiden mukaisesti.", "Myprotein", "22.90"],
      ["Puhdas mikronisoitu kreatiini", "Mikronisoitu jauhe on helppo annostella ja sekoittaa. Tuote sopii aktiivisesti harjoittelevalle.", "Optimum Nutrition", "34.90"],
      ["Maustamaton monohydraattijauhe", "Maustamaton jauhe sopii veteen tai muuhun valitsemaasi juomaan. Pakkauksessa on selkeät käyttöohjeet.", "GymBeam", "16.90"],
      ["Kreatiini päivittäiseen palautumisrutiiniin", "Kreatiinimonohydraatti on helppo lisätä osaksi päivittäistä rutiinia. Säilytä pakkaus tiiviisti suljettuna.", "Myprotein", "27.90"],
    ],
  },
  {
    slug: "protein-bars",
    skuPrefix: "URH-PT",
    rows: [
      ["Suklaapäällysteinen proteiinipatukka", "Pehmeä patukka sopii mukaan otettavaksi välipalaksi. Suklaakuorrutus viimeistelee täyteläisen maun.", "Barebells", "2.79"],
      ["Rapeapintainen proteiinipatukka", "Rapea rakenne tekee patukasta mukavan välipalan kiireiseen päivään. Yksittäispakattu tuote kulkee helposti mukana.", "Barebells", "2.49"],
      ["Pehmeä proteiinipatukka", "Pehmeä patukka on kätevä vaihtoehto liikkeellä ollessa. Sopii nautittavaksi osana monipuolista ruokavaliota.", "Myprotein", "2.29"],
      ["Kuitupitoinen proteiinipatukka", "Täyteläinen patukka yhdistää proteiinin ja kuidun käteväksi välipalaksi. Pakattu yksittäin treenikassiin.", "GymBeam", "1.99"],
      ["Karamellitäytteinen proteiinipatukka", "Pehmeä täyte ja makea kuorrutus tekevät patukasta herkullisen välipalan. Nauti osana tasapainoista ruokavaliota.", "Barebells", "2.99"],
      ["Viljaisa proteiinipatukka", "Viljaisa koostumus tuo patukkaan miellyttävää purutuntumaa. Kätevä pakkaus kulkee mukana päivän menoissa.", "Myprotein", "1.79"],
      ["Suklaarouheinen proteiinipatukka", "Suklaarouhe antaa patukalle täyteläisen rakenteen. Sopii mukaan otettavaksi välipalaksi harjoituksen jälkeen.", "GymBeam", "2.19"],
      ["Pähkinäinen proteiinipatukka", "Pähkinäinen maku ja pehmeä rakenne tekevät patukasta täyttävän välipalan. Yksittäispakkaus on helppo ottaa mukaan.", "Barebells", "3.19"],
      ["Karamellimakuinen välipalapatukka", "Makea karamellimaku sopii pieneen välipalahetkeen. Säilytä patukka viileässä ja kuivassa.", "Myprotein", "1.49"],
      ["Täyteläinen proteiinipatukka", "Täyteläinen patukka tarjoaa kätevän vaihtoehdon mukaan otettavaksi välipalaksi. Yksittäispakattu annos säilyy helposti treenikassissa.", "GymBeam", "2.59"],
    ],
  },
  {
    slug: "drinks",
    skuPrefix: "URH-UR",
    rows: [
      ["Maitopohjainen proteiinijuoma", "Valmis proteiinijuoma on helppo ottaa mukaan treenin jälkeen. Nauti kylmänä ja säilytä avattuna jääkaapissa.", "Barebells", "3.49"],
      ["Palautumiseen sopiva proteiinijuoma", "Kätevä juoma kulkee mukana kiireisen päivän välipalana. Ravista ennen nauttimista.", "GymBeam", "2.99"],
      ["Raikas urheilujuoma", "Raikas juoma sopii nautittavaksi liikunnan yhteydessä. Kätevä pullo kulkee mukana harjoituksiin.", "Nike", "2.49"],
      ["Elektrolyyttejä sisältävä urheilujuoma", "Valmis juoma tarjoaa virkistävän vaihtoehdon liikunnan aikana. Nauti osana riittävää nesteensaantia.", "GymBeam", "2.99"],
      ["Suklaanmakuisen proteiinijuoman annos", "Valmis juoma on nopea välipala silloin, kun sekoittamiseen ei ole aikaa. Säilytä avaamaton tuote pakkauksen ohjeiden mukaisesti.", "Barebells", "3.99"],
    ],
  },
];

const expectedProductCount = 100;
const expectedGroupCounts = {
  "t-shirts": 15,
  hoodies: 10,
  pants: 20,
  dumbbells: 10,
  "jump-ropes": 5,
  "protein-powders": 15,
  creatine: 10,
  "protein-bars": 10,
  drinks: 5,
};

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const getBaseSku = (group, index) =>
  `${group.skuPrefix}-${String(index + 1).padStart(3, "0")}`;

const toPriceCents = (price) => {
  if (!/^\d+\.\d{2}$/.test(price)) {
    throw new Error(`Invalid catalog price: ${price}`);
  }
  const [euros, cents] = price.split(".");
  return Number(euros) * 100 + Number(cents);
};

const validateCatalog = () => {
  const rows = catalog.flatMap((group) => group.rows);
  assert(rows.length === expectedProductCount, `Catalog must contain exactly ${expectedProductCount} products; found ${rows.length}.`);
  assert(catalog.every((group) => group.rows.length === expectedGroupCounts[group.slug]), "Catalog group counts do not match the expected distribution.");

  const names = rows.map(([name]) => name);
  assert(new Set(names).size === names.length, "Catalog contains duplicate product names.");

  for (const [name, description, brand, price] of rows) {
    assert(name && name.trim() === name && description && description.trim() === description, "Every product needs a Finnish name and description.");
    assert(brand && price, `Product data is incomplete: ${name}`);
    toPriceCents(price);
  }
};

const buildSeedEntries = async (categories, brands) => {
  const entries = [];
  for (const group of catalog) {
    const category = categories.get(group.slug);
    assert(category, `Required category slug not found: ${group.slug}`);

    const variantConfig = await getCategoryVariantOptions(category.id);
    group.rows.forEach(([name, description, brandName, price], index) => {
      const baseSku = getBaseSku(group, index);
      entries.push({
        name,
        description,
        categoryId: Number(category.id),
        categorySlug: group.slug,
        brandId: Number(brands.get(brandName)),
        priceCents: toPriceCents(price),
        isActive: true,
        sku: baseSku,
        imageUrl: null,
        variantConfig,
      });
    });
  }

  const allVariantSkus = entries.flatMap((product) =>
    product.variantConfig.options.map((option) => {
      const suffix = product.variantConfig.attribute
        ? option.label.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "")
        : null;
      return suffix ? `${product.sku}-${suffix}` : product.sku;
    }),
  );
  assert(new Set(allVariantSkus).size === allVariantSkus.length, "Catalog generates duplicate variant SKUs.");

  return entries;
};

const loadExistingSeedProducts = async (entries) => {
  const [rows] = await pool.query(`
    SELECT p.id AS productId, p.name, v.sku
    FROM products p
    LEFT JOIN product_variants v ON v.product_id = p.id
    ORDER BY p.id, v.id
  `);

  if (!rows.length) {
    console.log("products-taulu on tyhjä; aloitetaan tuotteiden lisäys.");
    return new Set();
  }

  const expectedSkus = new Map();
  for (const product of entries) {
    const skus = product.variantConfig.options.map((option) => {
      if (!product.variantConfig.attribute) {
        return product.sku;
      }
      const suffix = option.label.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return `${product.sku}-${suffix}`;
    });
    expectedSkus.set(product.sku, new Set(skus));
  }

  const productsById = new Map();
  for (const row of rows) {
    if (!productsById.has(row.productId)) {
      productsById.set(row.productId, { name: row.name, skus: [] });
    }
    if (row.sku) {
      productsById.get(row.productId).skus.push(row.sku);
    }
  }

  const existingBaseSkus = new Set();
  for (const product of productsById.values()) {
    const matched = [...expectedSkus.entries()].find(([, skus]) =>
      product.skus.length === skus.size && product.skus.every((sku) => skus.has(sku)),
    );
    if (!matched) {
      throw new Error(
        `products-taulussa on ${rows.length ? productsById.size : 0} ennestään tuotetta, jotka eivät kuulu tähän siemenajoon. Mitään ei poistettu eikä lisätty.`,
      );
    }
    const [baseSku] = matched;
    if (existingBaseSkus.has(baseSku)) {
      throw new Error(`Seed SKU ${baseSku} already belongs to more than one product.`);
    }
    existingBaseSkus.add(baseSku);
  }

  console.log(`Löytyi ${existingBaseSkus.size} tämän siemenajon aiempaa tuotetta; ne ohitetaan.`);
  return existingBaseSkus;
};

const verifySeedResult = async (entries, categoryRows) => {
  const [productCountRows, [variantRows], [groupRows], [invalidRows]] = await Promise.all([
    pool.query("SELECT COUNT(*) AS productCount FROM products"),
    pool.query(`
      SELECT v.id, v.sku, v.is_active AS variantIsActive,
             p.is_active AS productIsActive, p.category_id AS categoryId,
             c.slug AS categorySlug, vp.variant_id AS pricedVariantId,
             a.name AS attributeName, av.value AS attributeValue
      FROM product_variants v
      JOIN products p ON p.id = v.product_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN variant_prices vp ON vp.variant_id = v.id
      LEFT JOIN variant_attribute_values vav ON vav.variant_id = v.id
      LEFT JOIN attributes a ON a.id = vav.attribute_id
      LEFT JOIN attribute_values av ON av.id = vav.attribute_value_id
      WHERE p.name IN (${entries.map(() => "?").join(",")})
    `, entries.map((product) => product.name)),
    pool.query(`
      SELECT c.slug, COUNT(*) AS productCount
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.name IN (${entries.map(() => "?").join(",")})
      GROUP BY c.slug
    `, entries.map((product) => product.name)),
    pool.query(`
      SELECT p.id, p.name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.name IN (${entries.map(() => "?").join(",")})
        AND (p.is_active <> 1 OR c.id IS NULL)
    `, entries.map((product) => product.name)),
  ]);

  const [{ productCount }] = productCountRows[0];
  assert(Number(productCount) === expectedProductCount, `Expected exactly ${expectedProductCount} products in products; found ${productCount}.`);
  assert(variantRows.length > 0, "No variants were created.");
  assert(variantRows.every((row) => row.pricedVariantId !== null), "A variant is missing its price record.");
  assert(variantRows.every((row) => Number(row.variantIsActive) === 1 && Number(row.productIsActive) === 1), "A product or variant is inactive.");
  assert(invalidRows.length === 0, "A seeded product is inactive or has no valid category.");

  const variantsById = new Map();
  for (const row of variantRows) {
    if (!variantsById.has(row.id)) {
      variantsById.set(row.id, { categoryId: row.categoryId, attributes: [] });
    }
    if (row.attributeName !== null) {
      variantsById.get(row.id).attributes.push({
        name: row.attributeName,
        value: row.attributeValue,
      });
    }
  }
  for (const [variantId, variant] of variantsById) {
    const rule = resolveVariantRule(variant.categoryId, categoryRows);
    assert(
      variant.attributes.length === (rule ? 1 : 0),
      `Variant ${variantId} has the wrong number of attributes for category ${variant.categoryId}.`,
    );
    if (rule) {
      const [attribute] = variant.attributes;
      assert(attribute.name === rule.attributeName, `Variant ${variantId} has attribute ${attribute.name}, expected ${rule.attributeName}.`);
      assert(!rule.allowedValues || rule.allowedValues.includes(attribute.value), `Variant ${variantId} has a disallowed ${rule.attributeName} value: ${attribute.value}.`);
    }
  }

  const [totals] = await pool.query(`
    SELECT
      COUNT(DISTINCT p.id) AS productCount,
      COUNT(DISTINCT v.id) AS variantCount,
      COUNT(DISTINCT vp.variant_id) AS priceCount,
      COUNT(DISTINCT vav.variant_id, vav.attribute_id) AS attributeCount,
      COUNT(DISTINCT v.sku) AS uniqueSkuCount,
      COUNT(DISTINCT pi.id) AS imageCount
    FROM products p
    JOIN product_variants v ON v.product_id = p.id
    LEFT JOIN variant_prices vp ON vp.variant_id = v.id
    LEFT JOIN variant_attribute_values vav ON vav.variant_id = v.id
    LEFT JOIN product_images pi ON pi.product_id = p.id
    WHERE p.name IN (${entries.map(() => "?").join(",")})
  `, entries.map((product) => product.name));

  const result = totals[0];
  assert(Number(result.productCount) === expectedProductCount, "Seeded product count verification failed.");
  assert(Number(result.variantCount) === Number(result.priceCount), "Some variants do not have exactly one price record.");
  assert(Number(result.variantCount) === Number(result.uniqueSkuCount), "Variant SKUs are not unique.");
  assert(Number(result.attributeCount) === Number(result.variantCount) - 5, "Variant attribute count does not match the category rules.");
  assert(Number(result.imageCount) === 0, "Product images were unexpectedly created.");

  const actualGroups = Object.fromEntries(groupRows.map((row) => [row.slug, Number(row.productCount)]));
  for (const [slug, count] of Object.entries(expectedGroupCounts)) {
    assert(actualGroups[slug] === count, `Expected ${count} products in category ${slug}; found ${actualGroups[slug] ?? 0}.`);
  }

  console.log("Tietokantatarkistus onnistui:", JSON.stringify({
    products: Number(result.productCount),
    variants: Number(result.variantCount),
    priceRecords: Number(result.priceCount),
    variantAttributes: Number(result.attributeCount),
    uniqueVariantSkus: Number(result.uniqueSkuCount),
    productImages: Number(result.imageCount),
    productsByCategory: actualGroups,
  }, null, 2));
};

const main = async () => {
  validateCatalog();

  const [[categoryRows], [brandRows]] = await Promise.all([
    pool.query("SELECT id, slug, parent_id FROM categories WHERE is_active = 1"),
    pool.query("SELECT id, name FROM brands"),
  ]);
  const categories = new Map(categoryRows.map((row) => [row.slug, row]));
  const brands = new Map(brandRows.map((row) => [row.name, row.id]));

  for (const group of catalog) {
    for (const [, , brandName] of group.rows) {
      assert(brands.has(brandName), `Required brand not found: ${brandName}`);
    }
  }

  const entries = await buildSeedEntries(categories, brands);
  const existingBaseSkus = await loadExistingSeedProducts(entries);

  for (const product of entries) {
    if (existingBaseSkus.has(product.sku)) {
      continue;
    }

    try {
      await createProduct(product);
      console.log(`Lisätty: ${product.name} (${product.sku})`);
    } catch (error) {
      throw new Error(`Tuotteen "${product.name}" (${product.sku}) lisäys epäonnistui: ${error.message}`, { cause: error });
    }
  }

  await verifySeedResult(entries, categoryRows);
};

try {
  await main();
} catch (error) {
  console.error("Tuotetietokannan siemenajo epäonnistui:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
