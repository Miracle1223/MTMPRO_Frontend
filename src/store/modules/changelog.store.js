import axios from 'axios';
import { http } from '@/plugins/http';

const SUPPORT_SITE_BASE = 'https://support.mtmpro.com';
const LS_KEY = 'mtmpro_changelog_lastSeenPostId';

const state = {
  lastSeenPostId: parseInt(localStorage.getItem(LS_KEY)) || null,
  unreadCount: 0,
  posts: [],
  loading: false,
  loadingMore: false,
  error: false,
  currentPage: 0,
  totalPages: 0,
  allLoaded: false,
  siteGateToken: null,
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
    if (id != null) {
      localStorage.setItem(LS_KEY, String(id));
    }
  },
  setUnreadCount(state, count) {
    state.unreadCount = count;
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
  async checkUnreadCount({ state, commit }) {
    try {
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

      if (state.lastSeenPostId === null) {
        commit('setLastSeenPostId', ids[0]);
        commit('setUnreadCount', 0);
        return;
      }

      const unread = ids.filter((id) => id > state.lastSeenPostId).length;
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

  markAsRead({ state, commit }) {
    if (state.posts.length > 0) {
      commit('setLastSeenPostId', state.posts[0].id);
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
