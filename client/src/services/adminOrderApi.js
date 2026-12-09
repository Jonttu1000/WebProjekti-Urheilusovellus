const BASE_URL = "/api/admin/orders";

const request = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error(
      'No authentication token found. Store the login token in localStorage as "token".',
    );
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(url, { ...options, headers });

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
    throw new Error(
      data?.error || `An error occurred while processing the request (${status}).`,
    );
  }

  return data;
};

export const getOrders = async () => {
    return request(BASE_URL, { method: "GET" });
};

export const shipOrder = async (orderId) => {
    return request(`${BASE_URL}/${orderId}/ship`, { method: "PATCH" });
}