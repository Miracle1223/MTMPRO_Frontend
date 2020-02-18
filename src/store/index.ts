import Vue from "vue";
import Vuex from "vuex";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loading: false
  },
  mutations: {
    setLoading(state, isLoading) {
      state.loading = isLoading;
    }
  },
  actions: {
    setLoading(context, isLoading) {
      context.commit("setLoading", isLoading);
    }
  },
  getters: {
    isLoading: state => state.loading
  },
  modules: {}
});
