import { http } from '@/plugins/http';
import { commitErrorSnackbar } from '@/utils/utils';

const state = {
  tickets: [],
  loadingTickets: false,
  // Last realtime (Pusher) event: { event, data, ts }. Views/dialogs watch this.
  realtimeEvent: null,
  // Email copy keyed `${status}|${category}`, fetched once. See fetchStatusCopy.
  statusCopy: null,
};

const getters = {
  supportTickets(state) {
    return state.tickets;
  },
  loadingSupportTickets(state) {
    return state.loadingTickets;
  },
  ticketRealtimeEvent(state) {
    return state.realtimeEvent;
  },
  ticketStatusCopy(state) {
    return state.statusCopy;
  },
};

const actions = {
  // Retailer: all tickets for the current store.
  async fetchStoreTickets({ rootState, commit }) {
    commit('SET_LOADING', true);
    try {
      const resp = await http.get(
        `/support-tickets/store/${rootState.storeId}`
      );
      commit('SET_TICKETS', resp.data);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return [];
    } finally {
      commit('SET_LOADING', false);
    }
  },

  // Admin: board or archived list across all stores.
  async fetchAllTickets(
    { commit },
    { view = 'board', status = '', search = '' } = {}
  ) {
    commit('SET_LOADING', true);
    try {
      const params = { view };
      if (status) params.status = status;
      if (search) params.search = search;
      const resp = await http.get('/support-tickets/admin', { params });
      commit('SET_TICKETS', resp.data);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return [];
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async fetchStoreTicket({ rootState, commit }, id) {
    try {
      const resp = await http.get(
        `/support-tickets/store/${rootState.storeId}/${id}`
      );
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  async fetchAdminTicket({ commit }, id) {
    try {
      const resp = await http.get(`/support-tickets/admin/${id}`);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  async createTicket({ rootState, commit }, payload) {
    try {
      const resp = await http.post('/support-tickets', {
        ...payload,
        storeId: rootState.storeId,
      });
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  async updateTicket({ commit }, { id, changes }) {
    try {
      const resp = await http.patch(`/support-tickets/admin/${id}`, changes);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  async sendMessage({ rootState, commit }, { id, text, attachments }) {
    try {
      const resp = await http.post(`/support-tickets/${id}/messages`, {
        text,
        attachments: attachments || [],
        storeId: rootState.storeId,
      });
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Edit a support reply. The backend allows this only for the author, and
  // only while the reply hasn't been emailed to the retailer yet.
  async editMessage({ commit }, { ticketId, messageId, text }) {
    try {
      const resp = await http.patch(
        `/support-tickets/${ticketId}/messages/${messageId}`,
        { text }
      );
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Jira: issues in Ready for Dev, for the append-as-comment picker.
  async fetchJiraReadyIssues({ commit }) {
    try {
      const resp = await http.get('/support-tickets/jira/ready-issues');
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Jira: append this ticket to an existing issue as an @mentioned comment.
  async appendJiraComment({ commit }, { id, payload }) {
    try {
      const resp = await http.post(
        `/support-tickets/admin/${id}/jira/comment`,
        payload
      );
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Jira: modal options (issue types, priorities, assignees).
  async fetchJiraMeta({ commit }) {
    try {
      const resp = await http.get('/support-tickets/jira/meta');
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  // Jira: create an issue from a ticket; returns { key, url, status, assignee, priority }.
  async createJiraIssue({ commit }, { id, payload }) {
    try {
      const resp = await http.post(
        `/support-tickets/admin/${id}/jira`,
        payload
      );
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Jira: live status/assignee/priority for a ticket's linked issue.
  async fetchJiraInfo({ commit }, id) {
    try {
      const resp = await http.get(`/support-tickets/admin/${id}/jira`);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  // The status-update paragraph the retailer gets, per status/category. The
  // backend owns this copy; it never changes at runtime, so fetch it once.
  async fetchStatusCopy({ state, commit }) {
    if (state.statusCopy) return state.statusCopy;
    try {
      const resp = await http.get('/support-tickets/status-copy');
      commit('SET_STATUS_COPY', resp.data);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  // Support profile (per global admin): { firstName, avatarUrl } or null.
  async fetchSupportProfile({ commit }) {
    try {
      const resp = await http.get('/support-tickets/profile/me');
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      return null;
    }
  },

  async saveSupportProfile({ commit }, payload) {
    try {
      const resp = await http.put('/support-tickets/profile/me', payload);
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },

  // Uploads one image to Cloudinary via the backend; returns { url, name }.
  async uploadAttachment({ commit }, file) {
    try {
      const form = new FormData();
      form.append('image', file);
      const resp = await http.post('/support-tickets/attachments', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return resp.data;
    } catch (error) {
      commitErrorSnackbar(commit, error);
      throw error;
    }
  },
};

const mutations = {
  SET_TICKETS(state, data) {
    state.tickets = data || [];
  },
  // Patch one ticket in place (e.g. a countdown update) without refetching.
  PATCH_TICKET(state, { id, changes }) {
    const ticket = state.tickets.find((t) => t.id === id);
    if (ticket) Object.assign(ticket, changes);
  },
  SET_LOADING(state, value) {
    state.loadingTickets = value;
  },
  SET_STATUS_COPY(state, data) {
    state.statusCopy = data || null;
  },
  // ts makes the object identity change so watchers fire on repeat event types.
  PUSH_EVENT(state, payload) {
    state.realtimeEvent = { ...payload, ts: Date.now() };
  },
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
};
