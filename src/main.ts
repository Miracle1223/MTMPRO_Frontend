import Vue from 'vue';
import App from './App.vue';
import './registerServiceWorker';
import router from './router';
import store from './store';
import vuetify from './plugins/vuetify';
import { http } from './plugins/http';
import { TiptapVuetifyPlugin } from 'tiptap-vuetify';
import VoerroTagsInput from '@voerro/vue-tagsinput';
import 'tiptap-vuetify/dist/main.css';
// import "vuetify/dist/vuetify.min.css";
import './scss/custom-reset.css';
import 'material-design-icons-iconfont/dist/material-design-icons.css';
import '@voerro/vue-tagsinput/dist/style.css';
import VueHtmlToPaper from 'vue-html-to-paper';
import './scss/style.scss';
import jwtDecode from 'jwt-decode';
import VueApexCharts from 'vue-apexcharts';
import DateSpan from '@/components/utility/DateSpan.vue';
import helpLink from '@/components/help/HelpLink.vue';

// Register DateSpan as a global component
Vue.component('DateSpan', DateSpan);

// Help Link component
Vue.component('HelpLink', helpLink);

Vue.use(VueHtmlToPaper);
Vue.component('tags-input', VoerroTagsInput);
Vue.use(TiptapVuetifyPlugin, {
  vuetify,
  iconsGroup: 'md',
});

import { Auth0Plugin } from './auth';
Vue.prototype.$http = http;

Vue.use(Auth0Plugin, {
  domain: process.env.VUE_APP_DOMAIN,
  clientId: process.env.VUE_APP_CLIENT_ID,
  audience: process.env.VUE_APP_AUDIENCE,
  onRedirectCallback: (authResult: any, $auth: any) => {
    const appState = authResult.appState;
    // Fall back to the full current location (path + query + hash), not just the
    // pathname, so deep links like /account?tab=billing&manageplan=true survive
    // the auth session-restore navigation. Skip an auth callback hash: it is not
    // a destination, and pushing it back skips the role routing below.
    const hash = window.location.hash;
    const isAuthCallbackHash =
      hash.includes('access_token=') ||
      hash.includes('id_token=') ||
      hash.includes('code=') ||
      hash.includes('error=');
    const targetUrl =
      (appState && appState.targetUrl) ||
      window.location.pathname +
        window.location.search +
        (isAuthCallbackHash ? '' : hash);
    // if trying to nav to support site route, nav to route

    if (targetUrl.includes('support-site')) {
      return router.push(targetUrl);
    }
    // if authed & not going to support site, determine whether user
    // should be routed to global dash or store customers
    else if ($auth.isAuthenticated) {
      // Explicit returnTo (from session-expired redirect), so honor it.
      if (
        targetUrl &&
        targetUrl !== '/' &&
        targetUrl.startsWith('/') &&
        !targetUrl.startsWith('//') &&
        !targetUrl.startsWith('/signin')
      ) {
        return router.push(targetUrl);
      }
      if ($auth.isGlobalAdmin) {
        if (targetUrl === '/') {
          return router.push({ name: 'manage-stores' });
        }
      } else if ($auth.isStoreOwner || $auth.isStoreAdmin) {
        if (targetUrl === '/') {
          return router.push({ name: 'home-store' });
        }
      } else if ($auth.isStoreUser) {
        // Store associates don't have access to the beta dashboard; land on
        // /customers (the dashboard route is guarded for admins/owners only).
        if (targetUrl === '/') {
          return router.push({ name: 'Customers' });
        }
      } else if ($auth.isManufAdmin || $auth.isManufRep) {
        if (targetUrl === '/') {
          return router.push({ name: 'dashboard-manufacturer' });
        }
      }
    }
    // if no appstate, do nothing
  },
});
Vue.use(VueApexCharts);
Vue.component('apexchart', VueApexCharts);
Vue.config.productionTip = false;
function goToSigninExpired() {
  const current = router.currentRoute.fullPath;
  if (current.startsWith('/signin')) return;
  const safeReturn =
    current && current.startsWith('/') && !current.startsWith('//')
      ? current
      : '/';
  router.push({
    path: '/signin',
    query: { reason: 'session_expired', returnTo: safeReturn },
  });
}

new Vue({
  router,
  store,
  vuetify,
  render: (h) => h(App),
  data() {
    return {
      failureCount: 0,
      isRedirectingToSignin: false,
    };
  },
  created() {
    document.title = 'MTMPRO';

    router.afterEach((to) => {
      if (!to.path.startsWith('/signin')) {
        this.isRedirectingToSignin = false;
      }
    });

    this.$http.interceptors.request.use((config) => {
      config.headers['Authorization'] = 'Bearer ' + this.$auth.accessToken;
      config.headers['X-Device-ID'] = localStorage.getItem('deviceId') || '';
      return config;
    });
    this.$http.interceptors.response.use(
      (response) => {
        this.failureCount = 0;
        return response;
      },
      async (error) => {
        const status = error.response ? error.response.status : null;
        if (status === 401 && this.$auth.isAuthenticated) {
          if (error.response?.data?.error_code === 'CONCURRENT_SESSION') {
            if (!error.config._concurrentRetry) {
              // Only retry if BroadcastChannel has already given us a newer token
              // (i.e. another tab on this same browser logged in and updated our token).
              // Do NOT call getTokenSilently() — that would mint a brand-new token with a
              // newer IAT and overwrite the other device's session, causing it to be evicted.
              try {
                const failedIat = (
                  jwtDecode(
                    error.config.headers['Authorization'].replace('Bearer ', '')
                  ) as any
                ).iat;
                const currentIat = this.$auth.accessToken
                  ? (jwtDecode(this.$auth.accessToken) as any).iat
                  : 0;
                if (currentIat > failedIat) {
                  error.config.headers['Authorization'] =
                    'Bearer ' + this.$auth.accessToken;
                  error.config._concurrentRetry = true;
                  error.config.baseURL = undefined;
                  return this.$http.request(error.config);
                }
              } catch (_) {
                // token decode failed — fall through to logout
              }
            }
            localStorage.removeItem('storeIdLocal');
            localStorage.removeItem('portalIdLocal');
            localStorage.removeItem('storeName');
            this.$auth.logout({
              returnTo: `${window.location.origin}/signin?reason=device_limit`,
            });
            return new Promise(() => {});
          }
          if (this.failureCount >= 3) {
            this.expireSession();
            return new Promise(() => {});
          }
          let refreshedToken: string;
          try {
            refreshedToken = await this.$auth.getTokenSilently();
          } catch (_refreshError) {
            // Cannot obtain a valid token — session has expired.
            // Clear all auth state and send the user back to sign-in.
            this.expireSession();
            return new Promise(() => {});
          }
          this.$auth.accessToken = refreshedToken;
          this.$auth.accessTokenClaims = jwtDecode(this.$auth.accessToken);
          this.$auth._scheduleRefresh();
          this.$auth._tokenChannel.postMessage({
            type: 'TOKEN_UPDATE',
            token: this.$auth.accessToken,
          });
          error.config.headers['Authorization'] =
            'Bearer ' + this.$auth.accessToken;
          error.config.baseURL = undefined;
          this.failureCount += 1;
          return Promise.resolve(this.$http.request(error.config));
        }
        this.failureCount = 0;
        if (status === 403 && this.$auth.isAuthenticated) {
          return this.$auth.logout();
        }
        return Promise.reject(error);
      }
    );
    // this.http.interceptors.push((request, next)  => {
    //   request.headers['Authorization'] = "Bearer " + this.$auth.accessToken;
    //   next(response => response,
    //     async error => {
    //       const status = error.response ? error.response.status : null;
    //       // if unauth response but user is authenticated, refresh token and retry call
    //       if (status === 401 && this.$auth.isAuthenticated) {
    //         // refresh token
    //         this.$auth.accessToken = await this.$auth.getTokenSilently();
    //         this.$auth.accessTokenClaims = jwtDecode(this.$auth.accessToken);
    //         error.config.headers["Authorization"] =
    //           "Bearer " + this.$auth.accessToken;
    //         error.config.baseURL = undefined;
    //         return Promise.resolve(this.$http.request(error.config));
    //       }
    //       return Promise.reject(error);
    //     })
    // });
  },
  methods: {
    expireSession() {
      if (this.isRedirectingToSignin) return;
      this.isRedirectingToSignin = true;
      this.$auth._clearPersistedTokens();
      this.$auth._tokenChannel.postMessage({ type: 'LOGOUT' });
      this.$auth.sessionExpired = true;
      this.$auth.clearData(null);
      goToSigninExpired();
    },
    openSnackbar(obj) {
      this.$children[0].$children[0].$children[0].openSnackbar(obj);
    },
    removeSnackbar(obj) {
      this.$children[0].$children[0].$children[0].removeSnackbar(obj);
    },
    openPrompt(obj) {
      this.$children[0].$children[0].$children[0].openPrompt(obj);
    },
  },
}).$mount('#app');
