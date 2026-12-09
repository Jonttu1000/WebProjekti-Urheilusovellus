const LOCAL_USERS_KEY = 'aktiivi_demo_users';
const CURRENT_USER_KEY = 'aktiivi_current_user';

const getDemoUsers = () => {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch {
        return [];
    }
};

export const getSavedUser = () => {
    try {
        return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
    } catch {
        return null;
    }
};

export const logoutUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem(CURRENT_USER_KEY);
};

const isBackendOfflineError = (response, err) => {
    if (response && (response.status === 502 || response.status === 503 || response.status === 504)) {
        return true;
    }
    if (err && (err instanceof TypeError || /fetch|network|refused/i.test(err.message || ''))) {
        return true;
    }
    return false;
};

export const registerUser = async ({ fullName, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: cleanName,
                fullName: cleanName,
                email: cleanEmail,
                password,
            }),
        });

        if (isBackendOfflineError(response, null)) {
            throw new TypeError('Backend offline');
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json') && response.status >= 500) {
            throw new TypeError('Backend offline');
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || 'Rekisteröityminen epäonnistui');
        }

        const userObj = data.user || {
            id: data.id || Date.now(),
            fullName: data.name || data.fullName || cleanName,
            email: cleanEmail,
            role: data.role || 'customer',
        };

        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));
        return { user: userObj, demo: false };
    } catch (err) {
        if (!isBackendOfflineError(null, err)) {
            throw err;
        }

        const users = getDemoUsers();
        if (users.some((u) => u.email === cleanEmail)) {
            throw new Error('Tällä sähköpostilla on jo luotu demotili.');
        }

        const newUser = {
            id: `demo-${Date.now()}`,
            fullName: cleanName,
            email: cleanEmail,
            password,
            role: 'customer',
        };
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([...users, newUser]));

        const publicUser = {
            id: newUser.id,
            fullName: newUser.fullName,
            email: newUser.email,
            role: newUser.role,
        };
        localStorage.setItem('token', `demo-token-${newUser.id}`);
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
        return { user: publicUser, demo: true };
    }
};

export const loginUser = async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cleanEmail, password }),
        });

        if (isBackendOfflineError(response, null)) {
            throw new TypeError('Backend offline');
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json') && response.status >= 500) {
            throw new TypeError('Backend offline');
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || 'Virheellinen sähköposti tai salasana');
        }

        const userObj = data.user || {
            id: data.id || Date.now(),
            fullName: data.name || data.fullName || cleanEmail.split('@')[0],
            email: cleanEmail,
            role: data.role || 'customer',
        };

        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));
        return { user: userObj, demo: false };
    } catch (err) {
        if (!isBackendOfflineError(null, err)) {
            throw err;
        }

        const users = getDemoUsers();
        const found = users.find((u) => u.email === cleanEmail && u.password === password);
        if (!found) {
            throw new Error(
                'Demotiliä ei löytynyt tai salasana on väärä. Luo ensin tili "Luo tili" -välilehdeltä.'
            );
        }

        const publicUser = {
            id: found.id,
            fullName: found.fullName,
            email: found.email,
            role: found.role,
        };
        localStorage.setItem('token', `demo-token-${found.id}`);
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
        return { user: publicUser, demo: true };
    }
};
