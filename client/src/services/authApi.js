const BASE_URL = "/api/auth";
const CURRENT_USER_KEY = "aktiivi_current_user";

export const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem(CURRENT_USER_KEY);
};

const isBackendOfflineError = (response, err) => {
  if (
    response &&
    (response.status === 502 ||
      response.status === 503 ||
      response.status === 504)
  ) {
    return true;
  }
  if (
    err &&
    (err instanceof TypeError ||
      /fetch|network|refused/i.test(err.message || ""))
  ) {
    return true;
  }
  return false;
};

export const loginUser = async ({ email, password }) => {
  const response = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || data.errors?.[0]?.msg || "Kirjautuminen epäonnistui",
    );
  }

  const user = {
    ...data.user,
    fullName: `${data.user.firstName} ${data.user.lastName}`,
  };

  localStorage.setItem("token", data.token);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

  return { user };
};

export const registerUser = async ({
  firstName,
  lastName,
  email,
  password,
}) => {
  const response = await fetch(`${BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      firstName,
      lastName,
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || data.errors?.[0]?.msg || "Rekisteröityminen epäonnistui",
    );
  }

  return await loginUser({ email, password });
};
