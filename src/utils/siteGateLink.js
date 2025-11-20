// siteGateLink.js
import { http } from '@/plugins/http';

/**
 * Fetches a security token and opens the support site link,
 * falling back gracefully if the token API fails.
 *
 * @param {string} path - The path fragment to append to the base support site URL.
 * @param {boolean} newTab - If true, opens the link in a new tab; otherwise, navigates the current window.
 * @param {string} baseUrl - The base URL of the support site.
 */
export async function navigateToSupportSite(
  path,
  newTab = true,
  baseUrl = 'https://support.mtmpro.com/'
) {
  let url = baseUrl;

  // Clean the path to ensure proper URL structure
  const cleanPath = path.startsWith('http') ? path : path.replace(/^\//, '');

  if (cleanPath) {
    // Only append path if it's not the base URL itself
    url = path.startsWith('http') ? cleanPath : `${baseUrl}${cleanPath}`;
  }

  try {
    // 1. Attempt to fetch the security token
    const resp = await http.get(
      `${process.env.VUE_APP_BASE_API_URL}/app/help-site-key`
    );
    const token = resp.data;

    // 2. Append the token to the URL
    // Use the existing path, adding the token as a query parameter
    const finalUrl = `${url}${url.includes('?') ? '&' : '?'}token=${token}`;

    // 3. Open the link
    if (newTab) {
      window.open(finalUrl, '_blank', 'noopener');
    } else {
      window.location.assign(finalUrl);
    }
  } catch (error) {
    // CRITICAL: Handle the failure if the token API call fails (network error, 500 status, etc.)
    console.error(
      'Error fetching site gate key. Opening link without token.',
      error
    );

    // Fallback: Open the link without the token (it may still work or prompt for login)
    if (newTab) {
      window.open(url, '_blank', 'noopener');
    } else {
      window.location.assign(url);
    }
  }
}

/**
 * Vue Router Guard to redirect hash-based routes to the external support site.
 * This guard runs before Vue Router handles the route.
 *
 * @param {object} to - The target Route Object.
 * @param {object} from - The current Route Object.
 * @param {function} next - The function to resolve the hook.
 */
export const HashToSupportSiteGuard = async (to, from, next) => {
  const hashPath = to.hash.slice(1);

  // Construct the full external URL
  const url = `https://support.mtmpro.com/${hashPath}`;

  // Use the utility to open the link in the same window (newTab=false)
  await navigateToSupportSite(url, false);

  // Stop the Vue Router navigation, since we handled the redirect externally
  return;
};
