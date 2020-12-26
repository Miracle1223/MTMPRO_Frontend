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
    this.$http.interceptors.request.use(async config => {
      config.headers["Authorization"] = "Bearer " + this.$auth.accessToken;
      return config;
    });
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
