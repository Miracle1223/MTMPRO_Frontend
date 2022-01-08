import "@mdi/font/css/materialdesignicons.css";
import Vue from "vue";
import Vuetify from "vuetify/lib";

Vue.use(Vuetify);

export default new Vuetify({
  icons: {
    iconfont: "mdi", // default - only for display purposes
  },
  theme: {
    options: {
      customProperties: true,
    },
    themes: {
      light: {
        background: "#f9f9f9",
        anchor: "#56688c", //link color
        accent: "#4a7db0", //645083 purple //786e8d
        primary: "#928f88", //435875
        secondary: "#292f38", //#272e3b //dark headers
        error: "#8e2e30",
        info: "#000000",
        success: "#60a58b", //3cae7f
        warning: "#a59a7c",
      },
      dark: {},
    },
  },
});
