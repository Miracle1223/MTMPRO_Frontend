import { http } from "@/plugins/http";

const state = {
  customer: {},
  garmentTypes: []
};

const getters = {
  getCustomer(state) {
    return state.customer;
  },
  getGarmentTypes(state) {
    return state.garmentTypes;
  }
};

const actions = {
  async fetchCustomer({ dispatch, commit }, payload) {
    const { customerId } = payload;
    dispatch("setLoading", true, { root: true });
    try {
      const resp = await http.get("/customers/" + customerId);
      commit("SET_CUSTOMER", resp.data);
      dispatch("setOngoingCustomer", resp.data, { root: true });
      dispatch("setLoading", false, { root: true });
      return resp;
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      commit("snackbar/showMessage", obj, { root: true });
      return error;
    }
  },
  async fetchGarmentType({ rootState, dispatch, commit }) {
    dispatch("setLoading", true, { root: true });
    try {
      const resp = await http.get(`/forms?storeId=${rootState.storeId}`);
      commit("SET_GARMENT_TYPES", resp.data);
      dispatch("setLoading", false, { root: true });
      return resp;
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      commit("snackbar/showMessage", obj, { root: true });
      return error;
    }
  }
};

const mutations = {
  SET_CUSTOMER(state, data) {
    state.customer = data;
  },
  SET_GARMENT_TYPES(state, data) {
    state.garmentTypes = data;
  }
};
export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
