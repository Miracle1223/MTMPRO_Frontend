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
        background: "#f5f5f5",
        anchor: "#56688c", //link color
        accent: "#56688c",
        primary: "#3f516c", //#3f516c //#806f57 //#969280 //#8c8774 //#8c8472 //#806f57 //#87775B
        secondary: "#292f38", //#272e3b //dark headers
        error: "#8e2e30",
        info: "#000000",
        success: "#3cae7f",
        warning: "#FFC107"
      },
      dark: {}
    }
  }
});
