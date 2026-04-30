import axios from 'axios';
import { http } from '@/plugins/http';

const SUPPORT_SITE_BASE = 'https://support.mtmpro.com';

const state = {
  lastSeenPostId: null,
  unreadCount: 0,
  posts: [],
  loading: false,
  loadingMore: false,
  error: false,
  currentPage: 0,
  totalPages: 0,
  allLoaded: false,
  siteGateToken: null,
  userId: null,
  newestKnownPostId: null,
};

const getters = {
  unreadCount: (state) => state.unreadCount,
  posts: (state) => state.posts,
  hasMore: (state) => !state.allLoaded,
  loading: (state) => state.loading,
  loadingMore: (state) => state.loadingMore,
  error: (state) => state.error,
};

const mutations = {
  setLastSeenPostId(state, id) {
    state.lastSeenPostId = id;
  },
  setUnreadCount(state, count) {
    state.unreadCount = count;
  },
  setUserId(state, id) {
    state.userId = id;
  },
  appendPosts(state, posts) {
    state.posts = state.posts.concat(posts);
  },
  setPaginationMeta(state, { currentPage, totalPages }) {
    state.currentPage = currentPage;
    state.totalPages = totalPages;
    if (currentPage >= totalPages) {
      state.allLoaded = true;
    }
  },
  setLoading(state, val) {
    state.loading = val;
  },
  setLoadingMore(state, val) {
    state.loadingMore = val;
  },
  setError(state, val) {
    state.error = val;
  },
  setNewestKnownPostId(state, id) {
    state.newestKnownPostId = id;
  },
  setSiteGateToken(state, token) {
    state.siteGateToken = token;
  },
};

async function ensureToken({ state, commit }) {
  if (state.siteGateToken) return state.siteGateToken;
  try {
    const resp = await http.get('/app/help-site-key');
    const token = resp.data;
    commit('setSiteGateToken', token);
    return token;
  } catch (err) {
    console.warn('Unable to fetch help-site security token', err);
    return null;
  }
}

const actions = {
  async checkUnreadCount({ state, commit }, userId) {
    if (!userId) return;
    commit('setUserId', userId);

    try {
      const settingsResp = await http.get(
        `/stores/changelog-last-seen/${userId}`
      );
      const lastSeenId = settingsResp.data.lastSeenChangelogPostId || 0;
      commit('setLastSeenPostId', lastSeenId);

      const token = await ensureToken({ state, commit });
      const resp = await axios.get(
        `${SUPPORT_SITE_BASE}/wp-json/wp/v2/changelog`,
        {
          params: {
            per_page: 100,
            _fields: 'id',
            orderby: 'date',
            order: 'desc',
            ...(token ? { token } : {}),
          },
        }
      );
      const ids = Array.isArray(resp.data) ? resp.data.map((p) => p.id) : [];

      if (ids.length === 0) return;

      commit('setNewestKnownPostId', ids[0]);
      const unread = ids.filter((id) => id > lastSeenId).length;
      commit('setUnreadCount', unread);
    } catch (err) {
      console.warn('Failed to check changelog unread count', err);
    }
  },

  async fetchPosts({ state, commit }, { page = 1, perPage = 3 } = {}) {
    if (page === 1) {
      commit('setLoading', true);
    } else {
      commit('setLoadingMore', true);
    }
    commit('setError', false);

    try {
      const token = await ensureToken({ state, commit });
      const resp = await axios.get(
        `${SUPPORT_SITE_BASE}/wp-json/wp/v2/changelog`,
        {
          params: {
            per_page: perPage,
            page,
            orderby: 'date',
            order: 'desc',
            ...(token ? { token } : {}),
          },
        }
      );

      const posts = Array.isArray(resp.data) ? resp.data : [];
      const totalPages = parseInt(resp.headers['x-wp-totalpages']) || 1;

      commit('appendPosts', posts);
      commit('setPaginationMeta', { currentPage: page, totalPages });
    } catch (err) {
      console.error('Failed to fetch changelog posts', err);
      if (page === 1) {
        commit('setError', true);
      }
    } finally {
      commit('setLoading', false);
      commit('setLoadingMore', false);
    }
  },

  async markAsRead({ state, commit }) {
    const newestId =
      state.posts.length > 0
        ? state.posts[0].id
        : state.newestKnownPostId || state.lastSeenPostId;
    if (newestId && newestId !== state.lastSeenPostId) {
      commit('setLastSeenPostId', newestId);
      if (state.userId) {
        http
          .post(`/stores/changelog-last-seen/${state.userId}`, {
            value: newestId,
          })
          .catch(() => {});
      }
    }
    commit('setUnreadCount', 0);
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
