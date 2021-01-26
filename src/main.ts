import Vue from "vue";
import App from "./App.vue";
import "./registerServiceWorker";
import router from "./router";
import store from "./store";
import vuetify from "./plugins/vuetify";
import { http } from "./plugins/http";
import { TiptapVuetifyPlugin } from "tiptap-vuetify";
import "tiptap-vuetify/dist/main.css";
// import "vuetify/dist/vuetify.min.css";
import "./scss/custom-reset.css";
import "material-design-icons-iconfont/dist/material-design-icons.css";
import VueHtmlToPaper from "vue-html-to-paper";
import "./scss/style.scss";
import jwtDecode from "jwt-decode";

Vue.use(VueHtmlToPaper);

Vue.use(TiptapVuetifyPlugin, {
  vuetify,
  iconsGroup: "md"
});

import { Auth0Plugin } from "./auth";
Vue.prototype.$http = http;

Vue.use(Auth0Plugin, {
  domain: process.env.VUE_APP_DOMAIN,
  clientId: process.env.VUE_APP_CLIENT_ID,
  audience: process.env.VUE_APP_AUDIENCE,
  onRedirectCallback: (appState: any) => {
    router.push(
      appState && appState.targetUrl
        ? appState.targetUrl
        : window.location.pathname
    );
  }
});

Vue.config.productionTip = false;

new Vue({
  router,
  store,
  vuetify,
  render: h => h(App),
  created() {
    // let refresh =   await createAuth0Client({
    //   domain: 'mtmpro.auth0.com',
    //   client_id: '7lvL97ZHJk917XzQSqLphitnsHcvYjFu',
    //   useRefreshTokens: true,
    // });
    // console.log(this.$auth)
    // console.log(this.$auth.auth0Client)
    // console.log(this.$auth.isAuthenticated)
    // console.log(this.$auth.data)
    this.$http.interceptors.request.use(async config => {
      config.headers["Authorization"] = "Bearer " + this.$auth.accessToken;
      return config;
    });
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

    // in main.ts, create a response interceptor to check if error is 401 and if user is authenticated already
    // if yes, we'll assume the token has expired and we need to fetch a new one

    // in main.ts created hook, do something like this
    this.$http.interceptors.response.use(
      response => response,
      async error => {
        const status = error.response ? error.response.status : null;
        // if unauth response but user is authenticated, refresh token and retry call
        if (status === 401 && this.$auth.isAuthenticated) {
          // refresh token
          this.$auth.accessToken = await this.$auth.getTokenSilently();
          this.$auth.accessTokenClaims = jwtDecode(this.$auth.accessToken);
          error.config.headers["Authorization"] =
            "Bearer " + this.$auth.accessToken;
          error.config.baseURL = undefined;
          return Promise.resolve(this.$http.request(error.config));
        }
        return Promise.reject(error);
      }
    );
  },
  methods: {
    openSnackbar(obj) {
      this.$children[0].$children[0].$children[0].openSnackbar(obj);
    },
    openPrompt(obj) {
      this.$children[0].$children[0].$children[0].openPrompt(obj);
    }
  }
}).$mount("#app");
