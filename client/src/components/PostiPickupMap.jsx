import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const WAREHOUSE_ADDRESS = 'Postimiehenkuja 1, 01530 Vantaa, Finland';
const FALLBACK_WAREHOUSE_COORDS = {
    lat: 60.2896,
    lon: 24.9598,
    label: `Aktiivi Keskusvarasto (${WAREHOUSE_ADDRESS})`,
};

function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function PostiPickupMap({
                                           streetAddress,
                                           postalCode,
                                           city,
                                           selectedPickup,
                                           onSelectPickup,
                                       }) {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersLayerRef = useRef(null);

    const [warehouseCoords, setWarehouseCoords] = useState(FALLBACK_WAREHOUSE_COORDS);
    const [addressCoords, setAddressCoords] = useState(null);
    const [pickupPoints, setPickupPoints] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');


    useEffect(() => {
        if (!mapContainerRef.current || mapInstanceRef.current) return;

        const map = L.map(mapContainerRef.current).setView(
            [FALLBACK_WAREHOUSE_COORDS.lat, FALLBACK_WAREHOUSE_COORDS.lon],
            13
        );

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;

        return () => {
            map.remove();
            mapInstanceRef.current = null;
            markersLayerRef.current = null;
        };
    }, []);

    // Keskusvaraston tarkka sijainti
    useEffect(() => {
        let cancelled = false;
        const fetchWarehouseCoords = async () => {
            try {
                const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fi&q=${encodeURIComponent(
                    WAREHOUSE_ADDRESS
                )}`;
                const res = await fetch(url, { headers: { Accept: 'application/json' } });
                const data = await res.json();
                if (!cancelled && Array.isArray(data) && data.length > 0) {
                    setWarehouseCoords({
                        lat: parseFloat(data[0].lat),
                        lon: parseFloat(data[0].lon),
                        label: `Aktiivi Keskusvarasto (${WAREHOUSE_ADDRESS})`,
                    });
                }
            } catch {

            }
        };
        fetchWarehouseCoords();
        return () => {
            cancelled = true;
        };
    }, []);

    // Hae osoitteen koordinaatit ja lähimmät Posti-pisteet
    const searchPickups = async () => {
        const query = [streetAddress, postalCode, city, 'Finland']
            .map((s) => (s || '').trim())
            .filter(Boolean)
            .join(', ');

        if (!query || query === 'Finland') {
            setErrorMsg('Syötä ensin katuosoite, postinumero tai kaupunki.');
            return;
        }

        setLoading(true);
        setErrorMsg('');

        try {
            // 1. Nominatim geocoding
            const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fi&q=${encodeURIComponent(
                query
            )}`;
            const geoRes = await fetch(geoUrl, {
                headers: { Accept: 'application/json' },
            });
            const geoData = await geoRes.json();

            if (!Array.isArray(geoData) || geoData.length === 0) {
                setPickupPoints([]);
                setErrorMsg('Osoitetta ei löytynyt kartalta. Tarkista kirjoitusasu.');
                return;
            }

            const userLat = parseFloat(geoData[0].lat);
            const userLon = parseFloat(geoData[0].lon);
            setAddressCoords({ lat: userLat, lon: userLon, label: query });

            // 2. Overpass API: hae Posti-pisteitä / pakettiautomaatteja 5 km säteellä
            const radiusMeters = 5000;
            const overpassQuery = `
        [out:json][timeout:15];
        (
          node["brand"~"Posti",i](around:${radiusMeters},${userLat},${userLon});
          node["operator"~"Posti",i](around:${radiusMeters},${userLat},${userLon});
          node["amenity"="parcel_locker"]["name"~"Posti",i](around:${radiusMeters},${userLat},${userLon});
          way["brand"~"Posti",i](around:${radiusMeters},${userLat},${userLon});
          way["operator"~"Posti",i](around:${radiusMeters},${userLat},${userLon});
        );
        out center;
      `;

            const overpassRes = await fetch('https://overpass-api.de/api/interpreter', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                body: overpassQuery,
            });
            const overpassData = await overpassRes.json();

            const rawElements = Array.isArray(overpassData?.elements)
                ? overpassData.elements
                : [];

            const mapped = rawElements
                .map((el) => {
                    const lat = el.lat ?? el.center?.lat;
                    const lon = el.lon ?? el.center?.lon;
                    if (typeof lat !== 'number' || typeof lon !== 'number') return null;

                    const tags = el.tags || {};
                    const name = tags.name || tags.brand || tags.operator || 'Posti-noutopiste';
                    const addrStreet = tags['addr:street'] || '';
                    const addrNumber = tags['addr:housenumber'] || '';
                    const addrCity = tags['addr:city'] || '';
                    const addressLine = [addrStreet && `${addrStreet} ${addrNumber}`.trim(), addrCity]
                        .filter(Boolean)
                        .join(', ');

                    const distKm = haversineKm(userLat, userLon, lat, lon);

                    return {
                        id: `${el.type}-${el.id}`,
                        name,
                        address: addressLine || 'Osoitetieto OpenStreetMapista',
                        lat,
                        lon,
                        distanceKm: Number(distKm.toFixed(2)),
                    };
                })
                .filter(Boolean)
                .sort((a, b) => a.distanceKm - b.distanceKm)
                .slice(0, 6);

            setPickupPoints(mapped);

            if (mapped.length === 0) {
                setErrorMsg(
                    '5 km säteeltä ei löytynyt Posti-pisteitä OpenStreetMapista. Kokeile toista osoitetta tai kaupunkia.'
                );
            } else {
                onSelectPickup(mapped[0]);
            }
        } catch {
            setErrorMsg('Noutopisteiden haku epäonnistui. Yritä hetken kuluttua uudelleen.');
        } finally {
            setLoading(false);
        }
    };

    // Päivitä kartan markerit ja näkymä
    useEffect(() => {
        const map = mapInstanceRef.current;
        const layer = markersLayerRef.current;
        if (!map || !layer) return;

        layer.clearLayers();

        // Keskusvarasto
        L.circleMarker([warehouseCoords.lat, warehouseCoords.lon], {
            radius: 8,
            color: '#121417',
            fillColor: '#f59e0b',
            fillOpacity: 1,
            weight: 2,
        })
            .bindPopup(`<strong>Keskusvarasto</strong><br/>${warehouseCoords.label}`)
            .addTo(layer);

        const boundsPoints = [[warehouseCoords.lat, warehouseCoords.lon]];

        // Asiakkaan osoite
        if (addressCoords) {
            L.circleMarker([addressCoords.lat, addressCoords.lon], {
                radius: 8,
                color: '#121417',
                fillColor: '#2563eb',
                fillOpacity: 1,
                weight: 2,
            })
                .bindPopup(`<strong>Toimitusosoite</strong><br/>${addressCoords.label}`)
                .addTo(layer);

            boundsPoints.push([addressCoords.lat, addressCoords.lon]);
        }

        // Posti-noutopisteet
        pickupPoints.forEach((pt) => {
            const isSelected = selectedPickup?.id === pt.id;
            const marker = L.circleMarker([pt.lat, pt.lon], {
                radius: isSelected ? 10 : 7,
                color: '#121417',
                fillColor: isSelected ? '#dc2626' : '#16a34a',
                fillOpacity: 0.95,
                weight: 2,
            })
                .bindPopup(
                    `<strong>${pt.name}</strong><br/>${pt.address}<br/>Etäisyys: ${pt.distanceKm} km`
                )
                .on('click', () => {
                    onSelectPickup(pt);
                })
                .addTo(layer);

            if (isSelected) {
                marker.openPopup();
            }
            boundsPoints.push([pt.lat, pt.lon]);
        });

        if (boundsPoints.length > 1) {
            map.fitBounds(boundsPoints, { padding: [32, 32], maxZoom: 15 });
        } else {
            map.setView([warehouseCoords.lat, warehouseCoords.lon], 14);
        }
    }, [warehouseCoords, addressCoords, pickupPoints, selectedPickup, onSelectPickup]);

    return (
        <div className="pickup-box">
            <div className="pickup-header">
                <div>
                    <h4>Posti-noutopisteen valinta (OpenStreetMap + Leaflet)</h4>
                    <p className="muted-subtitle">
                        Keltaisella keskusvarasto, sinisellä osoitteesi ja vihreällä/punaisella lähimmät Posti-pisteet.
                    </p>
                </div>
                <button
                    type="button"
                    className="secondary-btn"
                    onClick={searchPickups}
                    disabled={loading}
                >
                    {loading ? 'Haetaan pisteitä...' : 'Hae lähimmät Posti-pisteet'}
                </button>
            </div>

            {errorMsg && <p className="pickup-error">{errorMsg}</p>}

            <div className="pickup-map-wrap" ref={mapContainerRef} />

            {pickupPoints.length > 0 && (
                <div className="pickup-list">
                    {pickupPoints.map((pt) => {
                        const active = selectedPickup?.id === pt.id;
                        return (
                            <button
                                key={pt.id}
                                type="button"
                                className={`pickup-option ${active ? 'is-selected' : ''}`}
                                onClick={() => onSelectPickup(pt)}
                            >
                                <div>
                                    <strong>{pt.name}</strong>
                                    <small>{pt.address}</small>
                                </div>
                                <span className="pickup-dist">{pt.distanceKm} km</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {selectedPickup && (
                <div className="pickup-selected-summary">
                    Valittu noutopiste: <strong>{selectedPickup.name}</strong> ({selectedPickup.address} —{' '}
                    {selectedPickup.distanceKm} km)
                </div>
            )}
        </div>
    );
}
