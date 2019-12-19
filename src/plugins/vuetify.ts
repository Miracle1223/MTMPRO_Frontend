import Vue from "vue";
import Vuetify from "vuetify/lib";

Vue.use(Vuetify);

export default new Vuetify({
  theme: {
    options: {
      customProperties: true
    },
    themes: {
      light: {
        primary: "#193655",
        secondary: "#317BB8",
        accent: "#eff8ff",
        error: "#8e2e30",
        info: "#eff8ff",
        success: "#4CAF50",
        warning: "#FFC107"
      },
      dark: {}
    }
  }
});
