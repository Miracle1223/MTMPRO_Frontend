/**
 * Utility functions for subscription and billing warning checks
 */

/**
 * Check if the store has no active subscription
 * @param {Object} currentSubscription - The current subscription object
 * @returns {boolean} True if no subscription exists
 */
export const hasNoSubscription = (currentSubscription) => {
  return !currentSubscription?.subscription;
};

/**
 * Check if the number of users exceeds paid seats
 * @param {number} permittedUsers - The number of paid seats
 * @param {number} userCount - The current number of active users
 * @returns {boolean} True if users exceed permitted seats
 */
export const hasPaidSeatsMismatch = (permittedUsers, userCount) => {
  return permittedUsers > (userCount || 0);
};

/**
 * Check if the number of locations exceeds paid locations
 * @param {number} permittedLocations - The number of paid locations
 * @param {number} locationCount - The current number of assigned locations
 * @returns {boolean} True if locations exceed permitted
 */
export const hasPaidLocationsMismatch = (permittedLocations, locationCount) => {
  return permittedLocations > (locationCount || 0);
};

/**
 * Build the seats mismatch warning message
 * @param {number} permittedUsers - The number of paid seats
 * @param {number} userCount - The current number of active users
 * @returns {string} Warning message with actual values
 */
export const getSeatsMismatchMessage = (permittedUsers, userCount) => {
  const diff = permittedUsers - (userCount || 0);
  return `You currently have ${userCount} users, but are paying for ${
    permittedUsers || 0
  } seat(s) in your subscription. Adjust your subscription by removing ${diff} unnecessary seats to lower your monthly subscription cost.`;
};

/**
 * Build the locations mismatch warning message
 * @param {number} permittedLocations - The number of paid locations
 * @param {number} locationCount - The current number of assigned locations
 * @returns {string} Warning message with actual values
 */
export const getLocationsMismatchMessage = (
  permittedLocations,
  locationCount
) => {
  const diff = permittedLocations - (locationCount || 0);
  return `You currently have ${locationCount} location(s), but are paying for ${
    permittedLocations || 0
  } in your subscription. Adjust your subscription by removing ${diff} locations to lower your monthly subscription cost.`;
};
