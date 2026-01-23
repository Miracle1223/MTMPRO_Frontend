// src/plugins/statusService.js

/**
 * Status Management API Service
 * Reusable across the app (e.g., GarmentDetail, Calendar, etc.)
 */

/**
 * Fetch all statuses for a store
 * @param {number} storeId
 * @returns {Promise<Array>}
 */
export async function fetchStatuses(storeId) {
  try {
    const response = await this.$http.get(`/stores/statuses/${storeId}`);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch statuses:', error);
    throw error;
  }
}

/**
 * Create a new custom status
 * @param {number} storeId
 * @param {Object} statusData - { name, isVisible, isTimer, isGlobalTimer, timer, color, description, timers }
 * @returns {Promise<Object>}
 */
export async function createStatus(storeId, statusData) {
  try {
    const payload = {
      storeId,
      name: statusData.name,
      isVisible: statusData.isVisible,
      isTimer: statusData.isTimer,
      isGlobalTimer: statusData.isGlobalTimer || false,
      timer: statusData.timer,
      color: statusData.color,
      description: statusData.description,
      isSystemDefined: false,
      displayOrder: statusData.displayOrder || 0,
      isDivider: statusData.isDivider || false,
    };

    // Add timers array if not a global timer
    if (
      !statusData.isGlobalTimer &&
      statusData.timers &&
      statusData.timers.length > 0
    ) {
      payload.timers = statusData.timers.map((timer) => ({
        manufacturerId: timer.manufacturerId,
        garmentTypeId: timer.garmentTypeId,
        timer: timer.timer, // Include individual timer duration
      }));
    }

    const response = await this.$http.post(
      `/stores/statuses/${storeId}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Failed to create status:', error);
    throw error;
  }
}

/**
 * Update an existing status
 * @param {number} storeId
 * @param {Object} statusData - Must include `id`, supports isGlobalTimer, timers
 * @returns {Promise<Object>}
 */
export async function updateStatus(storeId, statusData) {
  try {
    const payload = {
      storeId,
      id: statusData.id,
      name: statusData.name,
      isVisible: statusData.isVisible,
      isTimer: statusData.isTimer,
      isGlobalTimer: statusData.isGlobalTimer || false,
      timer: statusData.timer,
      color: statusData.color,
      description: statusData.description,
      isSystemDefined: statusData.isSystemDefined,
      displayOrder: statusData.displayOrder,
      isDivider: statusData.isDivider || false,
    };

    // Add timers array if not a global timer
    if (
      !statusData.isGlobalTimer &&
      statusData.timers &&
      statusData.timers.length > 0
    ) {
      payload.timers = statusData.timers.map((timer) => ({
        manufacturerId: timer.manufacturerId,
        garmentTypeId: timer.garmentTypeId,
        timer: timer.timer, // Include individual timer duration
      }));
    }

    const response = await this.$http.put(
      `/stores/statuses/${storeId}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Failed to update status:', error);
    throw error;
  }
}

/**
 * Update display order for custom statuses
 * @param {number} storeId
 * @param {Array} orderedStatuses - Array of { id, displayOrder }
 * @returns {Promise<void>}
 */
export async function updateStatusOrder(storeId, statusData) {
  try {
    const payload = {
      storeId,
      id: statusData.id,
      name: statusData.name,
      isVisible: statusData.isVisible,
      isTimer: statusData.isTimer,
      isGlobalTimer: statusData.isGlobalTimer || false,
      timer: statusData.timer,
      color: statusData.color,
      description: statusData.description,
      isSystemDefined: statusData.isSystemDefined,
      displayOrder: statusData.displayOrder,
      isDivider: statusData.isDivider || false,
    };

    // Add timers array if not a global timer
    if (
      !statusData.isGlobalTimer &&
      statusData.timers &&
      statusData.timers.length > 0
    ) {
      payload.timers = statusData.timers.map((timer) => ({
        manufacturerId: timer.manufacturerId,
        garmentTypeId: timer.garmentTypeId,
      }));
    }

    await this.$http.patch(`/stores/statuses/${storeId}`, payload);
  } catch (error) {
    console.error('Failed to update status order:', error);
    throw error;
  }
}

/**
 * Batch update display order for multiple statuses - OPTIMIZED
 * Sends only id and displayOrder to minimize payload size
 * @param {number} storeId
 * @param {Array} orderUpdates - Array of { id, displayOrder }
 * @returns {Promise<void>}
 */
export async function updateStatusOrderBatch(storeId, orderUpdates) {
  try {
    const payload = {
      storeId,
      updates: orderUpdates,
    };

    await this.$http.patch(`/stores/statuses/${storeId}/batch-order`, payload);
  } catch (error) {
    console.error('Failed to batch update status order:', error);
    throw error;
  }
}
