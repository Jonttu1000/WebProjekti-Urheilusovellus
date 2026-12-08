import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "../..");
const databaseDirectory = path.join(projectRoot, "database");
const sourcePath = path.join(databaseDirectory, "location_seed_source.json");
const sqlPath = path.join(databaseDirectory, "seed_locations.sql");

dotenv.config({ path: path.join(projectRoot, "server", ".env") });

export const TARGET_DISTRIBUTION = {
  Helsinki: 14,
  Espoo: 8,
  Vantaa: 7,
  Kauniainen: 1,
  Kerava: 2,
  "Järvenpää": 2,
  "Hyvinkää": 1,
  Porvoo: 2,
  Lohja: 1,
  Kirkkonummi: 1,
  Tuusula: 1,
};

const MUNICIPALITY_ALIASES = new Map([
  ["helsingfors", "Helsinki"],
  ["esbo", "Espoo"],
  ["vanda", "Vantaa"],
  ["grankulla", "Kauniainen"],
  ["kervo", "Kerava"],
  ["traskanda", "Järvenpää"],
  ["jarvenpaa", "Järvenpää"],
  ["hyvinkaa", "Hyvinkää"],
  ["borga", "Porvoo"],
  ["lojo", "Lohja"],
  ["kyrkslatt", "Kirkkonummi"],
]);

const PLACEHOLDER_PATTERN = /\b(?:test|placeholder|unknown|tbd|todo|example|sample)\b/i;
const DEFAULT_USER_AGENT =
  "UusimaaLocationSeed/1.0 (https://github.com/Jonttu1000/WebProjekti-Urheilusovellus)";

function normalizedText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeMunicipality(value) {
  const normalized = normalizedText(value);
  return MUNICIPALITY_ALIASES.get(normalized) ?? value;
}

function normalizeAddress(value) {
  return normalizedText(value).replace(/\b(street|st|road|rd|katu|tie)\b/g, "");
}

function escapeSql(value) {
  return String(value).replace(/'/g, "''");
}

function numberSql(value) {
  return Number(value).toFixed(6);
}

function countByMunicipality(locations) {
  return locations.reduce((counts, location) => {
    counts[location.municipality] = (counts[location.municipality] ?? 0) + 1;
    return counts;
  }, {});
}

export function validateLocations(data) {
  const errors = [];
  const warnings = [];
  const locations = data?.locations;

  if (!Array.isArray(locations)) {
    return { errors: ["Source JSON must contain a locations array."], warnings, counts: {} };
  }

  if (locations.length !== 40) {
    errors.push(`Expected exactly 40 locations; found ${locations.length}.`);
  }

  const addressKeys = new Set();
  const coordinateKeys = new Set();
  const sourceKeys = new Set();
  const counts = countByMunicipality(locations);

  for (const [municipality, expected] of Object.entries(TARGET_DISTRIBUTION)) {
    const actual = counts[municipality] ?? 0;
    if (actual !== expected) {
      errors.push(`${municipality}: expected ${expected} locations; found ${actual}.`);
    }
  }

  for (const municipality of Object.keys(counts)) {
    if (!Object.hasOwn(TARGET_DISTRIBUTION, municipality)) {
      errors.push(`Unexpected municipality: ${municipality}.`);
    }
  }

  locations.forEach((location, index) => {
    const label = `Location ${index + 1}`;
    const requiredTextFields = [
      ["name", 150],
      ["street_address", 255],
      ["postal_code", 20],
      ["city", 100],
      ["municipality", 100],
    ];

    for (const [field, maxLength] of requiredTextFields) {
      const value = location[field];
      if (typeof value !== "string" || !value.trim()) {
        errors.push(`${label}: ${field} is missing.`);
      } else {
        if (value.length > maxLength) {
          errors.push(`${label}: ${field} exceeds ${maxLength} characters.`);
        }
        if (PLACEHOLDER_PATTERN.test(value)) {
          errors.push(`${label}: ${field} contains a placeholder value.`);
        }
      }
    }

    if (!/^\d{5}$/.test(location.postal_code ?? "")) {
      errors.push(`${label}: postal_code must contain exactly five digits.`);
    }

    if (!/\d/.test(location.street_address ?? "")) {
      errors.push(`${label}: street_address must include a street number.`);
    }

    if (location.location_type !== "PICKUP_POINT") {
      errors.push(`${label}: location_type must be PICKUP_POINT.`);
    }
    if (location.default_pickup_days !== 14) {
      errors.push(`${label}: default_pickup_days must be 14.`);
    }
    if (location.is_active !== 1) {
      errors.push(`${label}: is_active must be 1.`);
    }
    if (location.city !== location.municipality) {
      errors.push(`${label}: city and municipality do not match.`);
    }

    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);
    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      errors.push(`${label}: coordinates are not valid WGS84 values.`);
    } else if (
      Math.abs(latitude - Number(latitude.toFixed(6))) > 1e-10 ||
      Math.abs(longitude - Number(longitude.toFixed(6))) > 1e-10
    ) {
      errors.push(`${label}: coordinates must be rounded to at most six decimals.`);
    }

    const addressKey = [
      location.municipality,
      location.postal_code,
      normalizeAddress(location.street_address),
    ].join("|");
    if (addressKeys.has(addressKey)) {
      errors.push(`${label}: duplicate municipality/postal-code/street address.`);
    }
    addressKeys.add(addressKey);

    const coordinateKey = `${latitude.toFixed(6)},${longitude.toFixed(6)}`;
    if (coordinateKeys.has(coordinateKey)) {
      errors.push(`${label}: duplicate coordinate pair.`);
    }
    coordinateKeys.add(coordinateKey);

    const sourceId = location.source?.posti_id
      ? `Posti/${location.source.posti_id}`
      : location.source?.osm_id && location.source?.osm_type
        ? `${location.source.osm_type}/${location.source.osm_id}`
        : null;
    if (!sourceId) {
      errors.push(`${label}: source identifier is missing.`);
    } else {
      if (sourceKeys.has(sourceId)) {
        errors.push(`${label}: duplicate source identifier ${sourceId}.`);
      }
      sourceKeys.add(sourceId);
    }

    let postiPageVerified = false;
    if (location.source?.posti_page_url) {
      const postiPage = location.verification?.posti_page;
      if (!postiPage) {
        errors.push(`${label}: Posti page URL has no recorded page verification.`);
      } else {
        const pageAddressMatches =
          normalizeAddress(postiPage.street_address) ===
            normalizeAddress(location.street_address) &&
          postiPage.postal_code === location.postal_code &&
          normalizedText(postiPage.city) === normalizedText(location.city);
        const pageCoordinatesValid =
          Number.isFinite(postiPage.latitude) &&
          Number.isFinite(postiPage.longitude) &&
          postiPage.latitude >= -90 &&
          postiPage.latitude <= 90 &&
          postiPage.longitude >= -180 &&
          postiPage.longitude <= 180;
        const pageDistance = pageCoordinatesValid
          ? haversineDistance(
              latitude,
              longitude,
              postiPage.latitude,
              postiPage.longitude,
            )
          : Number.POSITIVE_INFINITY;

        if (!location.source.posti_page_url.startsWith("https://www.posti.fi/")) {
          errors.push(`${label}: Posti verification URL is not an official Posti page.`);
        }
        if (
          !postiPage.pickup_available ||
          !pageAddressMatches
        ) {
          errors.push(`${label}: recorded Posti page data does not match the seed address.`);
        }
        if (!pageCoordinatesValid || pageDistance > 150) {
          errors.push(`${label}: pickup coordinates are over 150 m from the Posti page location.`);
        }
        postiPageVerified =
          location.source.posti_page_url.startsWith("https://www.posti.fi/") &&
          postiPage.pickup_available === true &&
          pageAddressMatches &&
          pageCoordinatesValid &&
          pageDistance <= 150;
      }
    }

    const reverse = location.verification?.nominatim;
    if (!reverse) {
      warnings.push(`${label}: Nominatim address/geography check has not been recorded.`);
      return;
    }

    const reverseAddress = reverse.address ?? {};
    const reverseLocality =
      reverseAddress.city ??
      reverseAddress.town ??
      reverseAddress.village ??
      reverseAddress.municipality;
    if (
      reverseAddress.state &&
      normalizedText(reverseAddress.state) !== normalizedText("Uusimaa")
    ) {
      errors.push(`${label}: reverse geocoder places the point outside Uusimaa.`);
    }
    if (
      reverseLocality &&
      normalizeMunicipality(reverseLocality) !== location.municipality
    ) {
      errors.push(
        `${label}: reverse geocoder locality "${reverseLocality}" does not match ${location.municipality}.`,
      );
    } else if (!reverseLocality) {
      warnings.push(`${label}: reverse geocoder did not identify a municipality/locality.`);
    }

    if (
      reverse.distance_meters != null &&
      (!Number.isFinite(reverse.distance_meters) || reverse.distance_meters > 150)
    ) {
      errors.push(`${label}: reverse geocoder result is over 150 m from the pickup point.`);
    }

    const reverseRoad = reverseAddress.road;
    if (
      !postiPageVerified &&
      reverseRoad &&
      !normalizeAddress(location.street_address).includes(normalizeAddress(reverseRoad)) &&
      !normalizeAddress(reverseRoad).includes(normalizeAddress(location.street_address))
    ) {
      warnings.push(
        `${label}: reverse geocoder road "${reverseRoad}" differs from the stored street address.`,
      );
    }

    const reverseHouseNumber = reverseAddress.house_number;
    const storedHouseNumber = location.street_address.match(/\d[\w/-]*/u)?.[0];
    if (
      !postiPageVerified &&
      reverseHouseNumber &&
      storedHouseNumber &&
      normalizedText(reverseHouseNumber) !== normalizedText(storedHouseNumber)
    ) {
      warnings.push(
        `${label}: reverse geocoder house number "${reverseHouseNumber}" differs from ${storedHouseNumber}.`,
      );
    }

    if (reverseAddress.postcode && reverseAddress.postcode !== location.postal_code) {
      if (location.source?.postcode_note) {
        warnings.push(
          `${label}: Posti publishes postcode ${location.postal_code}; Nominatim reports ${reverseAddress.postcode}.`,
        );
      } else {
        errors.push(
          `${label}: postcode ${location.postal_code} differs from Nominatim (${reverseAddress.postcode}).`,
        );
      }
    }
  });

  return { errors, warnings, counts };
}

export function generateSql(data) {
  const columns = [
    "name",
    "location_type",
    "street_address",
    "postal_code",
    "city",
    "latitude",
    "longitude",
    "default_pickup_days",
    "is_active",
  ];
  const values = data.locations.map((location, index) => {
    const row = [
      `'${escapeSql(location.name)}'`,
      `'${escapeSql(location.location_type)}'`,
      `'${escapeSql(location.street_address)}'`,
      `'${escapeSql(location.postal_code)}'`,
      `'${escapeSql(location.city)}'`,
      numberSql(location.latitude),
      numberSql(location.longitude),
      String(location.default_pickup_days),
      String(location.is_active),
    ];
    const prefix = index === 0 ? "    SELECT " : "    UNION ALL SELECT ";
    const selectValues =
      index === 0
        ? row.map((value, columnIndex) => `${value} AS ${columns[columnIndex]}`)
        : row;
    return `${prefix}${selectValues.join(", ")}`;
  });

  return [
    "-- Source data and provenance: database/location_seed_source.json",
    "-- OSM attribution: © OpenStreetMap contributors, ODbL 1.0.",
    "-- Safe to re-run: existing pickup points with the same name and address are left unchanged.",
    "START TRANSACTION;",
    "",
    `INSERT INTO locations (${columns.join(", ")})`,
    "SELECT seed.*",
    "FROM (",
    ...values,
    ") AS seed",
    "WHERE NOT EXISTS (",
    "    SELECT 1",
    "    FROM locations AS existing",
    "    WHERE existing.location_type = 'PICKUP_POINT'",
    "      AND existing.name = seed.name",
    "      AND existing.street_address = seed.street_address",
    "      AND existing.postal_code = seed.postal_code",
    "      AND existing.city = seed.city",
    ");",
    "",
    "COMMIT;",
    "",
  ].join("\n");
}

async function postJson(url, body, headers = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
    body,
  });
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with HTTP ${response.status}.`);
  }
  return response.json();
}

async function fetchPostiLocations() {
  const clientId = process.env.POSTI_CLIENT_ID;
  const clientSecret = process.env.POSTI_CLIENT_SECRET;
  const tokenUrl = process.env.POSTI_TOKEN_URL;
  const apiBaseUrl = process.env.POSTI_API_BASE_URL?.replace(/\/+$/, "");

  if (!clientId || !clientSecret || !tokenUrl || !apiBaseUrl) {
    throw new Error(
      "Posti acquisition needs POSTI_CLIENT_ID, POSTI_CLIENT_SECRET, POSTI_TOKEN_URL, and POSTI_API_BASE_URL.",
    );
  }

  const token = await postJson(
    tokenUrl,
    new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  );
  if (!token.access_token) {
    throw new Error("Posti OAuth response did not contain an access_token.");
  }

  const points = [];
  let continuationToken;
  do {
    const url = new URL(`${apiBaseUrl}/pickuppoints/FI`);
    if (continuationToken) {
      url.searchParams.set("pagingContinuationToken", continuationToken);
    }
    const response = await fetch(url, {
      headers: {
        authorization: `Bearer ${token.access_token}`,
        "accept-language": "fi",
      },
    });
    if (!response.ok) {
      throw new Error(`Posti pickup point request failed with HTTP ${response.status}.`);
    }
    const page = await response.json();
    if (!Array.isArray(page.pickupPoints)) {
      throw new Error("Posti pickup point response did not contain pickupPoints.");
    }
    points.push(...page.pickupPoints);
    continuationToken = page.pagingContinuationToken || undefined;
  } while (continuationToken);

  return points;
}

function mapPostiPoint(point) {
  const location = point.location ?? {};
  const coordinates = location.coordinates ?? {};
  const municipality = normalizeMunicipality(location.municipality);
  if (!Object.hasOwn(TARGET_DISTRIBUTION, municipality)) {
    return null;
  }

  return {
    name: point.publicName,
    location_type: "PICKUP_POINT",
    street_address: location.street,
    postal_code: location.postcode,
    city: location.city,
    municipality,
    latitude: Number(Number(coordinates.latitude).toFixed(6)),
    longitude: Number(Number(coordinates.longitude).toFixed(6)),
    default_pickup_days: 14,
    is_active: 1,
    source: {
      provider: "Posti Pickup Point API 2026-04",
      posti_id: String(point.id),
    },
  };
}

function haversineMeters(first, second) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(first.latitude)) *
      Math.cos(radians(second.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function selectDistributedPostiPoints(points) {
  const unique = new Map();
  for (const rawPoint of points) {
    const point = mapPostiPoint(rawPoint);
    if (point && point.source.posti_id && !unique.has(point.source.posti_id)) {
      unique.set(point.source.posti_id, point);
    }
  }

  const selected = [];
  for (const [municipality, targetCount] of Object.entries(TARGET_DISTRIBUTION)) {
    const candidates = [...unique.values()]
      .filter((point) => point.municipality === municipality)
      .sort((a, b) => a.source.posti_id.localeCompare(b.source.posti_id));
    if (candidates.length < targetCount) {
      throw new Error(
        `Posti returned ${candidates.length} points for ${municipality}; ${targetCount} are required.`,
      );
    }

    const municipalitySelection = [candidates.shift()];
    while (municipalitySelection.length < targetCount) {
      let bestIndex = -1;
      let bestDistance = -1;
      candidates.forEach((candidate, index) => {
        const nearest = Math.min(
          ...municipalitySelection.map((chosen) => haversineMeters(candidate, chosen)),
        );
        if (nearest > bestDistance) {
          bestDistance = nearest;
          bestIndex = index;
        }
      });
      municipalitySelection.push(candidates.splice(bestIndex, 1)[0]);
    }
    selected.push(...municipalitySelection);
  }
  return selected;
}

async function refreshOsmCoordinates(data) {
  const osmLocations = data.locations.filter((location) => location.source?.osm_id);
  const ids = [...new Set(osmLocations.map((location) => location.source.osm_id))];
  const query = `[out:json][timeout:60];nwr(id:${ids.join(",")});out center tags;`;
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "content-type": "text/plain",
      "user-agent": DEFAULT_USER_AGENT,
    },
    body: query,
  });
  if (!response.ok) {
    throw new Error(`Overpass refresh failed with HTTP ${response.status}.`);
  }
  const result = await response.json();
  const elements = new Map(
    (result.elements ?? []).map((element) => [`${element.type}/${element.id}`, element]),
  );

  for (const location of osmLocations) {
    const element = elements.get(`${location.source.osm_type}/${location.source.osm_id}`);
    if (!element) {
      throw new Error(`OSM element ${location.source.osm_id} was not found.`);
    }
    const tags = element.tags ?? {};
    if (tags.disused || tags.abandoned || tags.demolished || tags.closed === "yes") {
      throw new Error(`OSM element ${location.source.osm_id} is marked closed or disused.`);
    }
    if (location.source.pickup_tag) {
      const [tagKey, tagValue] = location.source.pickup_tag.split("=");
      if (tags[tagKey] !== tagValue) {
        throw new Error(
          `OSM element ${location.source.osm_id} no longer has ${location.source.pickup_tag}.`,
        );
      }
    }
    const latitude = element.lat ?? element.center?.lat;
    const longitude = element.lon ?? element.center?.lon;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new Error(`OSM element ${location.source.osm_id} has no point coordinates.`);
    }
    location.latitude = Number(latitude.toFixed(6));
    location.longitude = Number(longitude.toFixed(6));
  }

  data.metadata.osm_refreshed_at = new Date().toISOString();
}

function extractHouseNumber(streetAddress) {
  const match = String(streetAddress).match(/\d[\w/-]*/u);
  return match?.[0] ?? "";
}

function haversineDistance(firstLatitude, firstLongitude, secondLatitude, secondLongitude) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(secondLatitude - firstLatitude);
  const longitudeDelta = toRadians(secondLongitude - firstLongitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(firstLatitude)) *
      Math.cos(toRadians(secondLatitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function verifyAddresses(data, force = false) {
  for (const location of data.locations) {
    if (
      location.verification?.nominatim &&
      !force &&
      !location.source?.needs_address_check
    ) {
      continue;
    }

    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("lat", String(location.latitude));
    url.searchParams.set("lon", String(location.longitude));
    url.searchParams.set("zoom", "18");

    const response = await fetch(url, {
      headers: { "user-agent": DEFAULT_USER_AGENT },
    });
    if (!response.ok) {
      throw new Error(`Nominatim request failed with HTTP ${response.status}.`);
    }
    const result = await response.json();
    if (!result.address) {
      throw new Error(`Nominatim returned no address for ${location.name}.`);
    }
    location.verification = {
      ...(location.verification ?? {}),
      nominatim: {
        osm_type: result.osm_type,
        osm_id: String(result.osm_id),
        latitude: Number(result.lat),
        longitude: Number(result.lon),
        distance_meters: Number(
          haversineDistance(
            Number(location.latitude),
            Number(location.longitude),
            Number(result.lat),
            Number(result.lon),
          ).toFixed(1),
        ),
        address: result.address,
        checked_at: new Date().toISOString(),
      },
    };
    delete location.source.needs_address_check;
    await fs.writeFile(sourcePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const data = JSON.parse(await fs.readFile(sourcePath, "utf8"));

  if (args.has("--refresh-posti")) {
    const freshPoints = await fetchPostiLocations();
    data.locations = selectDistributedPostiPoints(freshPoints);
    data.metadata.primary_source = "Posti Pickup Point API 2026-04";
    data.metadata.retrieved_at = new Date().toISOString();
    await fs.writeFile(sourcePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  } else if (args.has("--refresh-osm")) {
    await refreshOsmCoordinates(data);
    await fs.writeFile(sourcePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }

  if (args.has("--verify-addresses") || args.has("--force-address-check")) {
    await verifyAddresses(data, args.has("--force-address-check"));
  }

  const result = validateLocations(data);
  for (const warning of result.warnings) {
    console.warn(`WARN: ${warning}`);
  }
  if (result.errors.length) {
    throw new Error(`Seed validation failed:\n- ${result.errors.join("\n- ")}`);
  }

  await fs.writeFile(sqlPath, generateSql(data), "utf8");
  console.log(`Generated ${sqlPath}`);
  console.log(
    Object.entries(result.counts)
      .sort(([a], [b]) => a.localeCompare(b, "fi"))
      .map(([municipality, count]) => `${municipality}: ${count}`)
      .join("\n"),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
