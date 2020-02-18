import Vue from "vue";
import App from "./App.vue";
import "./registerServiceWorker";
import router from "./router";
import store from "./store";
import vuetify from "./plugins/vuetify";
import { http } from "./plugins/http";

import { domain, clientId, audience } from "../auth_config.json";
import { Auth0Plugin } from "./auth";
Vue.prototype.$http = http;

Vue.use(Auth0Plugin, {
  domain,
  clientId,
  audience,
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
    this.$http.interceptors.request.use(async config => {
      config.headers["Authorization"] = "Bearer " + this.$auth.accessToken;
      return config;
    });
  },
  methods: {
    openSnackbar(obj) {
      this.$children[0].openSnackbar(obj);
    }
  }
}).$mount("#app");
