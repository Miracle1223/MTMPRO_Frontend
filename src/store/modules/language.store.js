import { http } from '@/plugins/http';

const state = {
  currentLanguage: 'en',
};

const getters = {
  currentLanguage: (state) => state.currentLanguage,
};

const mutations = {
  SET_LANGUAGE(state, languageCode) {
    state.currentLanguage = languageCode;
  },
};

const actions = {
  async updateUserLanguage({ commit }, payload) {
    try {
      const resp = await http.put('stores/user/update-language', {
        userId: payload.userId,
        language: payload.langCode,
      });
      return resp;
    } catch (error) {
      const obj = {
        message: 'Failed to update language preference',
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
      return error;
    }
  },
  async changeLanguage({ commit, dispatch }, langCode) {
    if (!langCode) return;
    // Update Vuex state
    commit('SET_LANGUAGE', langCode);

    // Set the googtrans cookie manually
    dispatch('setGoogleTranslateCookie', langCode);

    // Update Google Translate widget
    dispatch('updateGoogleTranslateWidget', langCode);
  },

  setGoogleTranslateCookie(_, langCode) {
    const cookieValue = `/auto/${langCode}`;
    document.cookie = `googtrans=${cookieValue}; path=/;`;
  },

  updateGoogleTranslateWidget(_, langCode) {
    // More robust implementation with polling
    const checkInterval = setInterval(() => {
      const translateSelect = document.querySelector('.goog-te-combo');
      if (translateSelect) {
        clearInterval(checkInterval);
        for (let i = 0; i < translateSelect.options.length; i++) {
          if (translateSelect.options[i].value === langCode) {
            translateSelect.selectedIndex = i;
            translateSelect.dispatchEvent(new Event('change'));
            break;
          }
        }
      }
    }, 100);

    // Stop checking after 5 seconds if Google Translate isn't loaded
    setTimeout(() => clearInterval(checkInterval), 10000);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
