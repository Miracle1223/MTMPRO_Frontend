import "@mdi/font/css/materialdesignicons.css";
import Vue from "vue";
import Vuetify from "vuetify/lib";

Vue.use(Vuetify);

export default new Vuetify({
  icons: {
    iconfont: "mdi" // default - only for display purposes
  },
  theme: {
    options: {
      customProperties: true
    },
    themes: {
      light: {
        primary: "#435982",
        secondary: "#272e3b",
        accent: "#eff8ff",
        error: "#8e2e30",
        info: "#000000",
        success: "#3cae7f",
        warning: "#FFC107"
      },
      dark: {}
    }
  }
});
