const BASE_URL = '/api/orders';
const LOCAL_ORDERS_KEY = 'aktiivi_demo_orders';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const saveDemoOrderLocally = (orderPayload) => {
    const existing = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    const demoOrder = {
        id: `DEMO-${Date.now().toString().slice(-6)}`,
        ...orderPayload,
        createdAt: new Date().toISOString(),
        savedLocally: true,
    };
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([demoOrder, ...existing]));
    return demoOrder;
};

export const createOrder = async (orderPayload) => {
    try {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify(orderPayload),
        });

        // Jos Vite-proxy palauttaa 502/503/504 tai tyhjän virheen koska back-end ei ole päällä
        if (response.status === 502 || response.status === 503 || response.status === 504) {
            return saveDemoOrderLocally(orderPayload);
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json') && response.status >= 500) {
            return saveDemoOrderLocally(orderPayload);
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.error || 'Tilauksen lähettäminen epäonnistui');
        }

        return data;
    } catch (err) {
        // Jos verkkoyhteys back-endiin ei vastaa lainkaan (ECONNREFUSED / Failed to fetch)
        if (err instanceof TypeError || /fetch|network|refused/i.test(err?.message || '')) {
            return saveDemoOrderLocally(orderPayload);
        }
        throw err;
    }
};
