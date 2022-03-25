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
    setOngoingCustomer(context, customer) {
      context.commit("setOngoingCustomer", customer);
    },
    setParentGarInfo(context, item) {
      context.commit("setParentGarInfo", item);
    },
  },
  getters: {
    isLoading: (state) => state.loading,
    storeId: (state) => state.storeId,
    ongoingCustomer: (state) => state.ongoingCustomer,
    parentGarInfo: (state) => state.parentGarInfo,
  },
  modules: {
    customer,
    snackbar,
    measurement,
  },
  //   plugins: [logrocketPlugin]
});
