import Vue from "vue";
import Vuex from "vuex";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loading: false,

    storeId: null
  },
  mutations: {
    setLoading(state, isLoading) {
      state.loading = isLoading;
    },
    setStoreId(state, storeId) {
      state.storeId = storeId;
    }
  },
  actions: {
    setLoading(context, isLoading) {
      context.commit("setLoading", isLoading);
    },
    setStoreId(context, storeId) {
      context.commit("setStoreId", storeId);
    }
  },
  getters: {
    isLoading: state => state.loading,
    storeId: state => state.storeId
  },
  modules: {}
});
