
const BASE_URL = "/api/admin/data";

const getAdminAuthHeaders = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error(
      'No authentication token found. Store the login token in localStorage as "token".',
    );
  }

  return { Authorization: `Bearer ${token}` };
};

const request = async (url, options = {}) => {
  const headers = { ...options.headers };
  
  if (options.method !== "GET") {
    Object.assign(headers, getAdminAuthHeaders());
  }

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok) {
    const status = `${response.status}${response.statusText ? ` ${response.statusText}` : ""}`;
    throw new Error(data?.error || `Request failed (${status})`);
  }

  return data;
};

export const getAdminData = (entity) => {
    const fetchOptions = {
        method: "GET",
    };

  return request(`${BASE_URL}/${entity}`, fetchOptions);
};

export const createAdminData = (entity, values) => {
    const fetchOptions = {
    method: "POST",
    body: JSON.stringify(values),
  };

  return request(`${BASE_URL}/${entity}`, fetchOptions);
};

export const updateAdminData = (entity, id, values) => {
    const fetchOptions = {
    method: "PATCH",
    body: JSON.stringify(values),
    };

  return request(`${BASE_URL}/${entity}/${id}`, fetchOptions);
};
