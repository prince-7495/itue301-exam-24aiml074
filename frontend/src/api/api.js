// Central API configuration — all requests go through this helper.
// The base URL is read from the Vite environment variable so it is never
// hardcoded inside components.

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * Wrapper around fetch that:
 *  - Prepends BASE_URL automatically
 *  - Attaches Authorization header when a token is provided
 *  - Sets Content-Type to application/json for non-GET requests
 *  - Returns the parsed JSON body on success
 *  - Throws an object { status, message } on HTTP or network errors
 *
 * @param {string} endpoint   e.g. "/parcels/my"
 * @param {object} options    standard fetch options (method, body, signal …)
 * @param {string|null} token JWT access token from AuthContext
 */
export const apiRequest = async (endpoint, options = {}, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Try to parse JSON regardless of status so we can surface server messages
  let data;
  try {
    data = await response.json();
  } catch {
    data = { message: response.statusText };
  }

  if (!response.ok) {
    // Throw a structured error so callers can inspect the HTTP status
    throw { status: response.status, message: data.message || 'Request failed' };
  }

  return data;
};

// ─── Auth endpoints ──────────────────────────────────────────────────────────

/** POST /auth/register — register a new customer */
export const registerCustomer = (payload) =>
  apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });

/** POST /auth/login — authenticate and receive JWT */
export const loginCustomer = (payload) =>
  apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });

// ─── Hub endpoints ───────────────────────────────────────────────────────────

/** GET /hubs — fetch all hubs (public) */
export const fetchHubs = () =>
  apiRequest('/hubs', { method: 'GET' });

// ─── Parcel endpoints ────────────────────────────────────────────────────────

/** GET /parcels/my — fetch the logged-in customer's parcels */
export const fetchMyParcels = (token, signal) =>
  apiRequest('/parcels/my', { signal }, token);

/** POST /parcels — book a new parcel */
export const bookParcel = (payload, token) =>
  apiRequest('/parcels', { method: 'POST', body: JSON.stringify(payload) }, token);

/** PATCH /parcels/:id/cancel — cancel a single parcel */
export const cancelParcel = (parcelId, token) =>
  apiRequest(`/parcels/${parcelId}/cancel`, { method: 'PATCH' }, token);
