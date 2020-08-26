import Vue from "vue";
import Vuex from "vuex";
import customer from "./modules/customer.store";
import snackbar from "./modules/snackbar.store";
import measurement from "./modules/measurement.store";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loading: false,

    storeId: parseInt(localStorage.getItem("storeIdLocal")) || null,

    ongoingCustomer: null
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
    }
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
    }
  },
  getters: {
    isLoading: state => state.loading,
    storeId: state => state.storeId,
    ongoingCustomer: state => state.ongoingCustomer
  },
  modules: {
    customer,
    snackbar,
    measurement
  }
});
