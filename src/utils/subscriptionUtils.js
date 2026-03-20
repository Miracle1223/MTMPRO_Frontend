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
  return `You currently have ${
    permittedUsers || 0
  } paid seats, but ${userCount} users. Please decrease ${diff} user(s), or add more paid seats from the billing screen.`;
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
  return `You currently have ${
    permittedLocations || 0
  } paid locations, but ${locationCount} locations assigned. Please remove ${diff} location(s), or add more paid locations from the billing screen.`;
};
