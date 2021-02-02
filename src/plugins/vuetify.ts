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
        background: "#f5f5f5", //link color
        anchor: "#56688c", //link color
        accent: "#56688c",
        // primary: "#38507e", // blue
        // primary: "#887255",73624b, -->#846f52 (brown), #81725e (cooler)
        primary: "#806f57", //38507e, 4c6180, 3e526a (Deep blue)
        secondary: "#272e3b", //dark headers
        error: "#8e2e30",
        info: "#000000",
        success: "#3cae7f",
        warning: "#FFC107"
      },
      dark: {}
    }
  }
});
