import '@mdi/font/css/materialdesignicons.css';
import Vue from 'vue';
import Vuetify from 'vuetify/lib';
import FabricIcon from '@/assets/FabricIcon.vue';
import FabricIconLight from '@/assets/FabricIcon_white.vue';

Vue.use(Vuetify);

export default new Vuetify({
  icons: {
    iconfont: 'mdi', // default - only for display purposes
    values: {
      fabricIcon: {
        // name of our custom icon
        component: FabricIcon, // our custom component
      },
      fabricIconLight: {
        // name of our custom icon
        component: FabricIconLight, // our custom component
      },
    },
  },
  theme: {
    options: {
      customProperties: true,
    },
    themes: {
      light: {
        // background: '#f9f9f7', //f9f9f9 - warmer
        background: '#fafaf9',
        anchor: '#455e90', //link color #56688c
        accent: '#333333', //#44607c
        primary: '#706d62', //706c62 //6e695f //7d7a70
        secondary: '#1C1A16', //1a1a1a //212736 dark headers
        error: '#954345', //aa4345 red
        info: '#000000',
        success: '#5B7357', //458a77 //60a58b //3cae7f
        warning: '#ca8a0a', //arange
        measurementBoundary: '#e8c663',
        section: '#517898',
        upgrade: '#4386a3',
        favorite: '#4A6FA5', //d6c072
        formBuilderSection: '#3c4d5a', //515b6c
        formBuilderTabs: '#52435a',
        draft: '#a43415',
      },
      dark: {},
    },
  },
});
