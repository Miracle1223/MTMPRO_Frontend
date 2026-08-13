import Vue from 'vue';
import Vuex from 'vuex';
import customer from './modules/customer.store';
import snackbar from './modules/snackbar.store';
import measurement from './modules/measurement.store';
import { http } from '@/plugins/http';
import { commitErrorSnackbar } from '@/utils/utils';
import internationalUserSettings from './modules/internationalUserSettings.store';
import changelog from './modules/changelog.store';
import supportTickets from './modules/supportTickets.store';
import { set } from 'vue/types/umd';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loading: false,
    scrollPosition: {
      x: 0,
      y: 0,
    },
    storeId: parseInt(localStorage.getItem('storeIdLocal')) || null,
    store: null,

    portalId: parseInt(localStorage.getItem('portalIdLocal')) || null,
    portal: null,

    ongoingCustomer: null,
    updateTrigger: 0,
    curTab: '',

    parentGarInfo: null,
    notifications: [],
    pinnedOrders: [],
    recentOrders: [],
    recentCustomers: [],
    recentSettings: [],
    savedFilters: [],
    columnSetting: [],
    draftsColumnSetting: [],
    appVersion: localStorage.getItem('appVersion') || '',
    isReloadRequired: localStorage.getItem('isReloadRequired') === 'true',
    pinNavDrawer: false,
    defaultCamera: '',
    defaultCameraForMobile: '',
    isOpenMeasurement: false,
    isOpenMasterMeasurement: false,
    isOpenModalInSettings: false,
    isApplying: false, // deprecated — no longer used to disable form UI
    isGlobal: false,
    garmentsCount: 0,
    swUpdateAvailable: false,
    swRegistration: null,
    storeStatuses: [],
    userCount: 0,
    locationCount: 0,
    currentSubscription: null,
  },
  mutations: {
    setSWUpdate(state, registration) {
      state.swUpdateAvailable = true;
      state.swRegistration = registration;
    },
    clearSWUpdate(state) {
      state.swUpdateAvailable = false;
      state.swRegistration = null;
    },
    setGarmentsCount(state, count) {
      state.garmentsCount = count;
    },
    setScrollPosition(state, position) {
      state.scrollPosition = position;
    },
    setLoading(state, isLoading) {
      state.loading = isLoading;
    },
    setStoreId(state, storeId) {
      state.storeId = storeId;
    },
    setStore(state, store) {
      state.store = store;
      if (!localStorage.getItem('storeName')) {
        localStorage.setItem('storeName', store.name);
      }
    },
    setPortalId(state, portalId) {
      state.portalId = portalId;
    },
    setPortal(state, portal) {
      state.portal = portal;
    },
    setOngoingCustomer(state, customer) {
      state.ongoingCustomer = customer;
    },
    setParentGarInfo(state, info) {
      state.parentGarInfo = info;
    },
    clearNotifications(state) {
      state.notifications = [];
    },
    setNotifications(state, notifications) {
      state.notifications = notifications.map((el) => ({
        ...el,
        readHover: false,
        promptDelete: false,
      }));
    },
    addNotification(state, newNotification) {
      const notification = state.notifications.find(
        (el) => el.id == newNotification.id
      );
      if (notification) {
        notification.type = newNotification.type;
        notification.other = newNotification.other;
        notification.fromUserId = newNotification.fromUserId;
        notification.toUserId = newNotification.toUserId;
        notification.isRead = newNotification.isRead;
        notification.createdDate = newNotification.createdDate;
        notification.updatedDate = newNotification.updatedDate;
        notification.fromUserName = newNotification.fromUserName;
        notification.readHover = false;
        notification.promptDelete = false;
      } else {
        state.notifications.unshift({
          ...newNotification,
          readHover: false,
          promptDelete: false,
        });
      }
    },
    removeNotification(state, notificationId) {
      const index = state.notifications.findIndex(
        (el) => el.id == notificationId
      );
      if (index != -1) {
        state.notifications.splice(index, 1);
      }
    },
    setNotificationHover(state, { notificationId, hover }) {
      const notification = state.notifications.find(
        (el) => el.id == notificationId
      );
      if (notification) {
        notification.readHover = hover;
      }
    },
    setNotificationRead(state, { notificationId, isRead }) {
      const notification = state.notifications.find(
        (el) => el.id == notificationId
      );
      if (notification) {
        notification.isRead = isRead;
        notification.readHover = false;
      }
    },
    setPinnedOrders(state, pinnedOrders) {
      state.pinnedOrders = pinnedOrders;
    },
    setRecentOrders(state, recentOrders) {
      state.recentOrders = Array.isArray(recentOrders) ? recentOrders : [];
    },
    setRecentCustomers(state, recentCustomers) {
      state.recentCustomers = Array.isArray(recentCustomers)
        ? recentCustomers
        : [];
    },
    setRecentSettings(state, recentSettings) {
      state.recentSettings = Array.isArray(recentSettings)
        ? recentSettings
        : [];
    },
    setSavedFilters(state, savedFilters) {
      state.savedFilters = savedFilters;
    },
    setColumnSetting(state, columnSetting) {
      state.columnSetting = columnSetting;
    },
    setDraftsColumnSetting(state, draftsColumnSetting) {
      state.draftsColumnSetting = draftsColumnSetting;
    },
    setAutoUpdatePO(state, isAutoUpdateFabricPO) {
      state.store.isAutoUpdateFabricPO = isAutoUpdateFabricPO;
    },
    setAppVersion(state, appVersion) {
      const previousVersion = localStorage.getItem('appVersion');
      if (previousVersion && appVersion !== previousVersion) {
        state.isReloadRequired = true;
        localStorage.setItem('isReloadRequired', 'true');
      } else {
        state.isReloadRequired = false;
        localStorage.setItem('isReloadRequired', 'false');
      }
      state.appVersion = appVersion;
      localStorage.setItem('appVersion', appVersion);
    },
    setCurTab(state, curTab) {
      state.curTab = curTab;
      state.updateTrigger++;
    },
    setPinNavDrawer(state, pinNavDrawer) {
      state.pinNavDrawer = pinNavDrawer;
    },
    setDefaultCamera(state, defaultCamera) {
      state.defaultCamera = defaultCamera;
    },
    setDefaultCameraForMobile(state, defaultCameraForMobile) {
      state.defaultCamera = defaultCameraForMobile;
    },
    setOpenMeasurement(state, isOpenMeasurement) {
      state.isOpenMeasurement = isOpenMeasurement;
    },
    setOpenMasterMeasurement(state, isOpenMasterMeasurement) {
      state.isOpenMasterMeasurement = isOpenMasterMeasurement;
    },
    setOpenModalInSettings(state, isOpenModalInSettings) {
      state.isOpenModalInSettings = isOpenModalInSettings;
    },
    setIsApplying(state, isApplying) {
      // deprecated
      state.isApplying = isApplying;
    },
    setMMForEnabledOptionForStore(
      state,
      isMasterMeasurementFormEnabledForStore
    ) {
      state.store.isMasterMeasurementFormEnabledForStore =
        isMasterMeasurementFormEnabledForStore;
    },
    setIsGlobal(state, isGlobal) {
      state.isGlobal = isGlobal;
    },
    setStoreStatuses(state, storeStatuses) {
      state.storeStatuses = storeStatuses;
    },
    setUserCount(state, count) {
      state.userCount = count;
    },
    setLocationCount(state, count) {
      state.locationCount = count;
    },
    setCurrentSubscription(state, subscription) {
      state.currentSubscription = subscription;
    },
  },
  actions: {
    setLoading(context, isLoading) {
      context.commit('setLoading', isLoading);
    },
    setScrollPosition(context, position) {
      context.commit('setScrollPosition', position);
    },
    setStoreId(context, storeId) {
      context.commit('setStoreId', storeId);
    },
    setStore(context, store) {
      context.commit('setStore', store);
    },
    setOngoingCustomer(context, customer) {
      context.commit('setOngoingCustomer', customer);
    },
    setParentGarInfo(context, item) {
      context.commit('setParentGarInfo', item);
    },
    setPortalId(context, portalId) {
      context.commit('setPortalId', portalId);
    },
    setPortal(context, portal) {
      context.commit('setPortal', portal);
    },
    addNotification(context, newNotification) {
      context.commit('addNotification', newNotification);
    },
    setNotifications(context, notifications) {
      context.commit('setNotifications', notifications);
    },
    setNotificationHover(context, data) {
      context.commit('setNotificationHover', data);
    },
    setNotificationRead(context, data) {
      context.commit('setNotificationRead', data);
    },
    removeNotification(context, notificationId) {
      context.commit('removeNotification', notificationId);
    },
    setAutoUpdatePO(context, isAutoUpdateFabricPO) {
      context.commit('setAutoUpdatePO', isAutoUpdateFabricPO);
    },
    setUpdateTrigger(context) {
      context.commit('setUpdateTrigger');
    },
    setCurTab(context, curTab) {
      context.commit('setCurTab', curTab);
    },
    setPinNavDrawer(context, pinNavDrawer) {
      context.commit('setPinNavDrawer', pinNavDrawer);
    },
    setDefaultCamera(context, defaultCamera) {
      context.commit('setDefaultCamera', defaultCamera);
    },
    setDefaultCameraForMobile(context, defaultCameraForMobile) {
      context.commit('setDefaultCameraForMobile', defaultCameraForMobile);
    },
    setOpenMeasurement(context, isOpenMeasurement) {
      context.commit('setOpenMeasurement', isOpenMeasurement);
    },
    setOpenMasterMeasurement(context, isOpenMasterMeasurement) {
      context.commit('setOpenMasterMeasurement', isOpenMasterMeasurement);
    },
    setIsApplying(context, isApplying) {
      // deprecated
      context.commit('setIsApplying', isApplying);
    },
    setMMForEnabledOptionForStore(
      context,
      isMasterMeasurementFormEnabledForStore
    ) {
      context.commit(
        'setMMForEnabledOptionForStore',
        isMasterMeasurementFormEnabledForStore
      );
    },
    async getPinnedOrders(context, userId) {
      const { commit } = context;
      try {
        const resp = await http.get(`/orders/pin-order/${userId}`);
        commit('setPinnedOrders', resp.data);
        return resp;
      } catch (error) {
        const obj = {
          message: 'Favorites not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async pinOrder(context, { userId, orderId, isPinned }) {
      const { commit } = context;
      try {
        const resp = await http.put(`/orders/pin-order/${orderId}`, {
          userId,
          isPinned,
        });

        const obj = {
          message: isPinned ? 'Order bookmarked' : 'Bookmark removed',
          color: 'info',
        };
        commit('snackbar/showMessage', obj, { root: true });
      } catch (error) {
        commitErrorSnackbar(commit, error);
        return error;
      }
    },
    /**
     * Recents
     * --------
     * We persist a per-user list of recently visited orders in localStorage.
     * Key shape: `recentOrders:<storeId>:<userSub>` — scoped by store so the
     * list resets when the user switches stores, matching how the favorites
     * (pinnedOrders) menu behaves.
     *
     * The most recent visit floats to the top; duplicates collapse to the
     * top entry. Capped at RECENT_ORDERS_LIMIT to keep the menu tidy.
     */
    loadRecentOrders(context, { userId, storeId }) {
      const { commit } = context;
      if (!userId || !storeId) {
        commit('setRecentOrders', []);
        return [];
      }
      try {
        const raw = localStorage.getItem(`recentOrders:${storeId}:${userId}`);
        const recents = raw ? JSON.parse(raw) : [];
        commit('setRecentOrders', Array.isArray(recents) ? recents : []);
        return recents;
      } catch (e) {
        commit('setRecentOrders', []);
        return [];
      }
    },
    addRecentOrder(context, { userId, storeId, order }) {
      const { commit, state } = context;
      if (!userId || !storeId || !order || !order.id) return;
      const RECENT_ORDERS_LIMIT = 7;
      const entry = {
        // Mirrors the shape PinnedOrders.vue expects (`pinnedOrder.order.*`)
        // so the recents component can reuse the same row template.
        id: order.id,
        visitedAt: new Date().toISOString(),
        order: {
          id: order.id,
          aliasId: order.aliasId,
          createdDate: order.createdDate,
          customer: order.customer
            ? {
                id: order.customer.id,
                firstName: order.customer.firstName,
                lastName: order.customer.lastName,
              }
            : null,
          garments: { length: order.garmentsCount || 0 },
        },
      };
      const filtered = (state.recentOrders || []).filter(
        (r) => r && r.order && r.order.id !== order.id
      );
      const next = [entry, ...filtered].slice(0, RECENT_ORDERS_LIMIT);
      commit('setRecentOrders', next);
      try {
        localStorage.setItem(
          `recentOrders:${storeId}:${userId}`,
          JSON.stringify(next)
        );
      } catch (e) {
        // Quota exceeded or storage disabled — non-fatal; the in-memory list
        // still updates so the menu reflects this visit in the current session.
      }
    },
    async getRecentOrders(context, { userId, storeId }) {
      const { commit, dispatch } = context;
      const recents = await dispatch('loadRecentOrders', { userId, storeId });
      if (!recents.length || !storeId) {
        return recents;
      }
      try {
        // Re-check permissions on every open so an Associate who lost access
        // to a customer (via assignment changes or hasFullAccess toggle)
        // doesn't see those orders sitting in their recents list.
        const orderIds = recents
          .map((r) => r.order && r.order.id)
          .filter(Boolean);
        const resp = await http.post(`/orders/recents/filter/${storeId}`, {
          orderIds,
        });
        const allowed = new Set(resp.data?.viewableOrderIds || []);
        const filtered = recents.filter(
          (r) => r.order && allowed.has(r.order.id)
        );
        commit('setRecentOrders', filtered);
        // Persist the trimmed list back so we don't keep re-asking about
        // ids the user can no longer see.
        try {
          localStorage.setItem(
            `recentOrders:${storeId}:${userId}`,
            JSON.stringify(filtered)
          );
        } catch (e) {
          /* non-fatal */
        }
        return filtered;
      } catch (error) {
        // If the permission-check call fails, fall back to the localStorage
        // list — clicking through still hits the backend's order endpoint,
        // which independently enforces access.
        return recents;
      }
    },
    /**
     * Recent customer profiles — same shape as recentOrders, but capped at
     * 7 entries (per design). Stored under `recentCustomers:<storeId>:<sub>`.
     */
    loadRecentCustomers(context, { userId, storeId }) {
      const { commit } = context;
      if (!userId || !storeId) {
        commit('setRecentCustomers', []);
        return [];
      }
      try {
        const raw = localStorage.getItem(
          `recentCustomers:${storeId}:${userId}`
        );
        const recents = raw ? JSON.parse(raw) : [];
        commit('setRecentCustomers', Array.isArray(recents) ? recents : []);
        return recents;
      } catch (e) {
        commit('setRecentCustomers', []);
        return [];
      }
    },
    addRecentCustomer(context, { userId, storeId, customer }) {
      const { commit, state } = context;
      if (!userId || !storeId || !customer || !customer.id) return;
      const RECENT_CUSTOMERS_LIMIT = 7;
      const entry = {
        id: customer.id,
        visitedAt: new Date().toISOString(),
        customer: {
          id: customer.id,
          firstName: customer.firstName,
          lastName: customer.lastName,
        },
      };
      const filtered = (state.recentCustomers || []).filter(
        (r) => r && r.customer && r.customer.id !== customer.id
      );
      const next = [entry, ...filtered].slice(0, RECENT_CUSTOMERS_LIMIT);
      commit('setRecentCustomers', next);
      try {
        localStorage.setItem(
          `recentCustomers:${storeId}:${userId}`,
          JSON.stringify(next)
        );
      } catch (e) {
        /* non-fatal */
      }
    },
    async getRecentCustomers(context, { userId, storeId }) {
      const { commit, dispatch } = context;
      const recents = await dispatch('loadRecentCustomers', {
        userId,
        storeId,
      });
      if (!recents.length || !storeId) {
        return recents;
      }
      try {
        const customerIds = recents
          .map((r) => r.customer && r.customer.id)
          .filter(Boolean);
        const resp = await http.post(`/customers/recents/filter/${storeId}`, {
          customerIds,
        });
        const allowed = new Set(resp.data?.viewableCustomerIds || []);
        const filtered = recents.filter(
          (r) => r.customer && allowed.has(r.customer.id)
        );
        commit('setRecentCustomers', filtered);
        try {
          localStorage.setItem(
            `recentCustomers:${storeId}:${userId}`,
            JSON.stringify(filtered)
          );
        } catch (e) {
          /* non-fatal */
        }
        return filtered;
      } catch (error) {
        return recents;
      }
    },
    /**
     * Recent settings locations — a per-user list of deep links into Admin
     * Settings (e.g. a specific manufacturer's "Order Sending" tab). Unlike
     * orders/customers these carry their own route + display label, so the
     * recents menu can render and navigate them without re-fetching. No
     * backend permission filter: the /settings route is already gated by the
     * store-admin guard. Stored under `recentSettings:<storeId>:<userSub>`.
     */
    loadRecentSettings(context, { userId, storeId }) {
      const { commit } = context;
      if (!userId || !storeId) {
        commit('setRecentSettings', []);
        return [];
      }
      try {
        const raw = localStorage.getItem(`recentSettings:${storeId}:${userId}`);
        const recents = raw ? JSON.parse(raw) : [];
        commit('setRecentSettings', Array.isArray(recents) ? recents : []);
        return recents;
      } catch (e) {
        commit('setRecentSettings', []);
        return [];
      }
    },
    addRecentSetting(context, { userId, storeId, setting }) {
      const { commit, state } = context;
      if (!userId || !storeId || !setting || !setting.key) return;
      const RECENT_SETTINGS_LIMIT = 3;
      const entry = {
        id: setting.key,
        visitedAt: new Date().toISOString(),
        setting: {
          key: setting.key,
          label: setting.label,
          route: setting.route,
          icon: setting.icon,
        },
      };
      // Dedup by key so revisiting the same location floats it to the top
      // rather than stacking duplicates.
      const filtered = (state.recentSettings || []).filter(
        (r) => r && r.setting && r.setting.key !== setting.key
      );
      const next = [entry, ...filtered].slice(0, RECENT_SETTINGS_LIMIT);
      commit('setRecentSettings', next);
      try {
        localStorage.setItem(
          `recentSettings:${storeId}:${userId}`,
          JSON.stringify(next)
        );
      } catch (e) {
        /* non-fatal */
      }
    },
    async updateOrder(context, pinnedOrderIds) {
      const { commit } = context;
      try {
        await http.put(`/orders/pin-order/update-order`, {
          pinnedOrderIds,
        });
      } catch (error) {
        commitErrorSnackbar(commit, error);
        return error;
      }
    },
    async getSavedFilters(context, userId) {
      const { commit } = context;
      try {
        const resp = await http.get(`/garment/saved-filter/${userId}`);
        commit('setSavedFilters', resp.data);
        return resp;
      } catch (error) {
        const obj = {
          message: 'Saved filters not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async createSavedFilter(context, { userId, name, filter }) {
      const { commit } = context;
      try {
        const resp = await http.post(`/garment/saved-filter/${userId}`, {
          name,
          filter,
        });
        return resp;
      } catch (error) {
        const obj = {
          message: 'Saved filters not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async removeSavedFilter(context, filterId) {
      const { commit } = context;
      try {
        const resp = await http.delete(`/garment/saved-filter/${filterId}`);
        return resp;
      } catch (error) {
        const obj = {
          message: 'Failed to remove saved filter',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async updateSavedFilter(context, { filterId, name }) {
      const { commit } = context;
      try {
        const resp = await http.put(`/garment/saved-filter/${filterId}`, {
          name,
        });
        return resp;
      } catch (error) {
        const obj = {
          message: 'Failed to update saved filter',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async updateSavedFilterOrder(context, filterOrderIds) {
      const { commit } = context;
      try {
        await http.put(`/garment/saved-filter/update-order`, {
          filterOrderIds,
        });
      } catch (error) {
        commitErrorSnackbar(commit, error);
        return error;
      }
    },
    async getColumnSetting(context, userId) {
      const { commit } = context;
      try {
        const resp = await http.get(`/garment/column-setting/${userId}`);
        const data = resp.data.content || '';
        if (data) {
          const columnSetting = data.split(',').map((el) => +el);
          commit('setColumnSetting', columnSetting);
        }
        return resp;
      } catch (error) {
        const obj = {
          message: 'Column Setting not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async saveColumnSetting(context, { userId, colIds }) {
      const { commit } = context;
      try {
        await http.put(`/garment/column-setting/${userId}`, {
          colIds,
        });
        const obj = {
          message: 'Column setting updated',
          color: 'info',
        };
        commit('snackbar/showMessage', obj, { root: true });
      } catch (error) {
        const obj = {
          message: 'Column Setting not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async getDraftsColumnSetting(context, userId) {
      const { commit } = context;
      try {
        const resp = await http.get(`/orders/drafts-column-setting/${userId}`);
        const data = (resp.data && resp.data.content) || '';
        if (data) {
          const draftsColumnSetting = data.split(',').map((el) => +el);
          commit('setDraftsColumnSetting', draftsColumnSetting);
        }
        return resp;
      } catch (error) {
        return error;
      }
    },
    async saveDraftsColumnSetting(context, { userId, colIds }) {
      const { commit } = context;
      try {
        await http.put(`/orders/drafts-column-setting/${userId}`, {
          colIds,
        });
        const obj = {
          message: 'Column setting updated',
          color: 'info',
        };
        commit('snackbar/showMessage', obj, { root: true });
      } catch (error) {
        const obj = {
          message: 'Column Setting not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    async getLatestAppVersion(context) {
      const { commit } = context;
      try {
        const resp = await http.get(`/deploy-history/latest`);
        const deployHistory = resp.data;
        if (!deployHistory) {
          return;
        }
        commit('setAppVersion', deployHistory.name);
      } catch (error) {
        const obj = {
          message: 'Column Setting not found',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return error;
      }
    },
    setOpenModalInSettings(context, isOpenModalInSettings) {
      context.commit('setOpenModalInSettings', isOpenModalInSettings);
    },
    setIsGlobal(context, isGlobal) {
      context.commit('setIsGlobal', isGlobal);
    },
    async fetchGarmentsCount({ commit }, storeId) {
      try {
        const resp = await http.get(`/stores/${storeId}`);
        const response = resp.data;
        commit('setGarmentsCount', response.garmentsCount);
      } catch (error) {
        console.error('Error', error);
      }
    },

    async fetchStoreStatuses({ commit }, storeId) {
      try {
        const resp = await http.get(`/stores/statuses/${storeId}`);
        const response = resp.data;
        // Filter out hidden statuses and sort by isSystemDefined (desc) then displayOrder (asc)
        const filteredAndSorted = response
          .filter((status) => status.isVisible !== false)
          .sort((a, b) => {
            return a.displayOrder - b.displayOrder;
          });
        commit('setStoreStatuses', filteredAndSorted);
      } catch (error) {
        console.error('Error', error);
      }
    },
  },
  getters: {
    scrollPosition: (state) => state.scrollPosition,
    isLoading: (state) => state.loading,
    garmentsCount: (state) => state.garmentsCount,

    // store
    storeId: (state) => state.storeId,
    store: (state) => state.store,
    storeName: (state) => (state.store ? state.store.name : ''),
    storeDateFormat: (state) => state.store?.dateFormat || 'MM/DD/YY',
    storeLogo: (state) => (state.store ? state.store.logo : ''),
    isPOEnabled: (state) => state.store && state.store.isPOEnabled,
    isGalleryEnabled: (state) => state.store && state.store.isGalleryEnabled,
    isLinkedEnabled: (state) => state.store && state.store.isLinkedEnabled,
    isGarmentShortcutEnabled: (state) => state.store?.isGarmentShortcutEnabled,
    isCustomStatusEnabled: (state) => state.store?.isCustomStatusEnabled,
    isFreeTier: (state) => state.store?.isFreeTier,
    isOnPremierTrial: (state) => state.store?.isOnPremierTrial || false,
    premiumTrialEndsAt: (state) => state.store?.premiumTrialEndsAt || null,
    premiumTrialDaysRemaining: (state) =>
      state.store?.premiumTrialDaysRemaining || 0,
    isReplicateCustomerGarment: (state) =>
      state.store?.isReplicateCustomerGarment,
    isAltsEnabled: (state) => state.store && state.store.isAltsEnabled,
    isCalendarEnabled: (state) => state.store && state.store.isCalendarEnabled,
    isLogicField: (state) =>
      (state.store && state.store.isLogicField) || !state.store,
    isMfrLimited: (state) => state.store && state.store.isMfrLimited,
    isMultiStoreEnabled: (state) =>
      state.store && state.store.isMultiStoreEnabled,
    isReviewProcess: (state) => state.store && state.store.isReviewProcess,
    isUseReviewProcess: (state) =>
      state.store && state.store.isUseReviewProcess,
    isAutoUpdateFabricPO: (state) =>
      state.store &&
      state.store.isPOEnabled &&
      state.store.isAutoUpdateFabricPO,
    curStoreName: (state) => (state.store ? state.store.name : 'Global'),
    portalName: (state) => (state.portal ? state.portal.name : 'Global'),
    ongoingCustomer: (state) => state.ongoingCustomer,
    parentGarInfo: (state) => state.parentGarInfo,

    // manufacturer
    portalId: (state) => state.portalId,
    portal: (state) => state.portal,

    // notifications
    notifications: (state) => state.notifications,
    hasUnreadNotifications: (state) =>
      state.notifications.some((el) => !el.isRead),
    numberOfUnreadNotifications: (state) =>
      state.notifications.filter((el) => !el.isRead).length,

    pinnedOrders: (state) => state.pinnedOrders,
    recentOrders: (state) => state.recentOrders,
    recentCustomers: (state) => state.recentCustomers,
    recentSettings: (state) => state.recentSettings,
    savedFilters: (state) => state.savedFilters,
    columnSetting: (state) => state.columnSetting,
    draftsColumnSetting: (state) => state.draftsColumnSetting,
    isReloadRequired: (state) => state.isReloadRequired,
    updateTrigger: (state) => state.updateTrigger,
    pinNavDrawer: (state) => state.pinNavDrawer,
    isOpenMeasurement: (state) => state.isOpenMeasurement,
    isOpenMasterMeasurement: (state) => state.isOpenMasterMeasurement,
    isMeasurementBoundary: (state) =>
      state.store && state.store.isMeasurementBoundary,
    hasAllStatuses: (state) => state.store && state.store.hasAllStatuses,
    isMeasurementProfileEnabled: (state) =>
      state.store && state.store.isMeasurementProfileEnabled,
    isMasterMeasurementFormEnabled: (state) =>
      state.store && state.store.isMasterMeasurementFormEnabled,
    isMasterMeasurementFormEnabledForStore: (state) =>
      state.store && state.store.isMasterMeasurementFormEnabledForStore,
    mmUnit: (state) => state.store && state.store.mmUnit,
    userCount: (state) => state.userCount,
    locationCount: (state) => state.locationCount,
    currentSubscription: (state) => state.currentSubscription,

    isOpenModalInSettings: (state) => state.isOpenModalInSettings,
    defaultCamera: (state) => state.defaultCamera,
    defaultCameraForMobile: (state) => state.defaultCameraForMobile,
    isApplying: (state) => state.isApplying, // deprecated
    isGlobal: (state) => state.isGlobal,
    storeStatuses: (state) => state.storeStatuses,
  },
  modules: {
    customer,
    snackbar,
    measurement,
    internationalUserSettings,
    changelog,
    supportTickets,
  },
});
