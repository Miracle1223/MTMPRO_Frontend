import Vue from "vue";
import Vuex from "vuex";
import customer from "./modules/customer.store";
import snackbar from "./modules/snackbar.store";
import measurement from "./modules/measurement.store";
// import createPlugin from "logrocket-vuex";

Vue.use(Vuex);

// const logrocketPlugin = createPlugin(LogRocket);
export default new Vuex.Store({
  state: {
    loading: false,

    storeId: parseInt(localStorage.getItem("storeIdLocal")) || null,
    store: null,

    portalId: parseInt(localStorage.getItem("portalIdLocal")) || null,
    portal: null,

    ongoingCustomer: null,

    parentGarInfo: null,
  },
  mutations: {
    setLoading(state, isLoading) {
      state.loading = isLoading;
    },
    setStoreId(state, storeId) {
      state.storeId = storeId;
    },
    setStore(state, store) {
      state.store = store;
      if (!localStorage.getItem("storeName")) {
        localStorage.setItem("storeName", store.name);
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
  },
  actions: {
    setLoading(context, isLoading) {
      context.commit("setLoading", isLoading);
    },
    setStoreId(context, storeId) {
      context.commit("setStoreId", storeId);
    },
    setStore(context, store) {
      context.commit("setStore", store);
    },
    setOngoingCustomer(context, customer) {
      context.commit("setOngoingCustomer", customer);
    },
    setParentGarInfo(context, item) {
      context.commit("setParentGarInfo", item);
    },
    setPortalId(context, portalId) {
      context.commit("setPortalId", portalId);
    },
    setPortal(context, portal) {
      context.commit("setPortal", portal);
    },
  },
  getters: {
    isLoading: (state) => state.loading,

    // store
    storeId: (state) => state.storeId,
    store: (state) => state.store,
    storeName: (state) => (state.store ? state.store.name : ""),
    storeLogo: (state) => (state.store ? state.store.logo : ""),
    isPOEnabled: (state) => state.store && state.store.isPOEnabled,
    isGalleryEnabled: (state) => state.store && state.store.isGalleryEnabled,
    isLinkedEnabled: (state) => state.store && state.store.isLinkedEnabled,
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
    curStoreName: (state) => (state.store ? state.store.name : "Global"),
    curPortalName: (state) =>
      state.portal && state.portal.manufacturer
        ? state.portal.manufacturer.name
        : "Global",
    portalName: (state) =>
      state.portal && state.portal.manufacturer
        ? state.portal.manufacturer.name
        : "",
    ongoingCustomer: (state) => state.ongoingCustomer,
    parentGarInfo: (state) => state.parentGarInfo,

    // manufacturer
    portalId: (state) => state.portalId,
    portal: (state) => state.portal,
  },
  modules: {
    customer,
    snackbar,
    measurement,
  },
  //   plugins: [logrocketPlugin]
});
