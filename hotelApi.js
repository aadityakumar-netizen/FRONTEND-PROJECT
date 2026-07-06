/**
 * hotelApi.js
 * Thin wrapper around the Hotel Search API.
 * Docs: https://demohotelsapi.pythonanywhere.com/
 */

const BASE_URL = "https://demohotelsapi.pythonanywhere.com/hotels/";

/** Build a query string from a params object, skipping empty values. */
function buildQuery(params = {}) {
  const usable = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  if (usable.length === 0) return "";
  const search = new URLSearchParams();
  usable.forEach(([key, value]) => search.append(key, value));
  return `?${search.toString()}`;
}

/**
 * Fetch a list of hotels, optionally filtered / sorted / paginated.
 *
 * Supported keys (all optional): location, search, min_price, max_price,
 * min_rating, max_rating, order_by, limit, skip.
 *
 * @param {Object} params
 * @returns {Promise<{count:number, data:Array}>}
 */
export async function listHotels(params = {}) {
  const url = `${BASE_URL}${buildQuery(params)}`;
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Could not reach the Hotel Search API. Check your connection and try again.");
  }
  if (!response.ok) {
    throw new Error(`Hotel Search API returned an error (status ${response.status}).`);
  }
  return response.json();
}

/**
 * Fetch a single hotel by its numeric id.
 * @param {number|string} id
 * @returns {Promise<Object>} the hotel record
 */
export async function getHotel(id) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${id}/`);
  } catch {
    throw new Error("Could not reach the Hotel Search API. Check your connection and try again.");
  }
  if (!response.ok) {
    throw new Error(`Hotel #${id} could not be loaded (status ${response.status}).`);
  }
  const body = await response.json();
  // Some deployments wrap single records in the list envelope — handle both shapes.
  return body.data && !Array.isArray(body.data) ? body.data : body.data?.[0] ?? body;
}
