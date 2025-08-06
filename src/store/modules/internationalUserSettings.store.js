import { http } from '@/plugins/http';

const state = {
  currentLanguage: 'en',
  datePreference: '',
};

const getters = {
  currentLanguage: (state) => state.currentLanguage,
  datePreference: (state) => state.datePreference,
};

const mutations = {
  SET_LANGUAGE(state, languageCode) {
    state.currentLanguage = languageCode;
  },
  SET_DATE_PREFERNCE(state, datePreference) {
    state.datePreference = datePreference;
  },
};

const actions = {
  async updateInternationalSettings({ commit }, payload) {
    try {
      const resp = await http.put('stores/user/update-international-settings', {
        userId: payload.userId,
        language: payload.langCode,
        datePreference: payload.datePreference,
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
    if (!langCode) {
      console.warn('No language code provided for changeLanguage');
      return;
    }

    // Update Vuex state
    commit('SET_LANGUAGE', langCode);

    // Set the googtrans cookie manually
    dispatch('setGoogleTranslateCookie', langCode);

    // Update Google Translate widget
    dispatch('updateGoogleTranslateWidget', langCode);
  },
  async changeDatePreference({ commit, dispatch }, datePreference) {
    commit('SET_DATE_PREFERNCE', datePreference);
  },

  setGoogleTranslateCookie(_, langCode) {
    const cookieValue = `/auto/${langCode}`;
    const expires = new Date(
      Date.now() + 365 * 24 * 60 * 60 * 1000
    ).toUTCString();
    document.cookie = `googtrans=${cookieValue}; expires=${expires}; path=/; domain=${window.location.hostname};`;
  },

  updateGoogleTranslateWidget(_, langCode) {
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

    setTimeout(() => clearInterval(checkInterval), 10000);
  },

  clearGoogleTranslateCookies() {
    const cookies = document.cookie.split(';');
    const hostname = window.location.hostname;

    cookies.forEach((cookie) => {
      const eqPos = cookie.indexOf('=');
      const rawName = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
      const name = rawName.trim();

      const shouldClear = ['googtrans', 'goog_dr', 'goog_pwg'].includes(name);

      if (shouldClear) {
        const expires = 'expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        document.cookie = `${name}=; ${expires} path=/; domain=${hostname};`;
        document.cookie = `${name}=; ${expires} path=/;`;
      }
    });
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
