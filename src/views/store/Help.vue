<template>
  <v-container class="pt-0">
    <v-card flat>
      <v-row>
        <v-col cols="12" class="col-md-3">
          <v-card-title class="title headline pt-12">Help</v-card-title>
          <!-- Quick Start -->
          <div>
            <v-card-title class="title"> Quick Start </v-card-title>
            <v-card-text>
              <ul>
                <li class="video">
                  <router-link to="#">Customizing your order forms</router-link>
                </li>
                <li class="video"><a>How to create an order</a></li>
                <li class="doc"><a href="#">Add the MTMPRO mobile app</a></li>
                <li class="video">
                  <a href="#">Automatic CMT fabric ordering</a>
                </li>
              </ul>
            </v-card-text>
          </div>
          <!-- Settings -->
          <div>
            <v-card-title class="title"> Settings </v-card-title>
            <v-card-text>
              <ul>
                <li>Automatic order numbering</li>
                <li>Sending garment orders</li>
                <li>Sending fabric orders</li>
                <li></li>
                <li></li>
              </ul>
            </v-card-text>
          </div>
          <v-card-title class="title"> Features </v-card-title>
          <v-card-text>
            <ul>
              <li>Alterations</li>
              <li>Garment statuses</li>
            </ul>
          </v-card-text>
        </v-col>
        <v-divider vertical></v-divider>
        <v-col cols="12" class="col-md-6">
          <Landing v-if="selected == 'landing'"></Landing>
          <OrderForms v-if="selected == 'orderForms'"></OrderForms>
        </v-col>
        <v-divider vertical></v-divider>
        <v-col cols="12" class="col-md-3">
          <div class="pt-10">
            <v-card-title class="title headline"> What's New </v-card-title>
            <!-- Item -->
            <div>
              <v-card-subtitle class="caps pb-2">9/12/22</v-card-subtitle>
              <v-card-text class="pt-0">
                Released a new feature that allows you to add some things in the
                upper left corner for testing purposes
              </v-card-text>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts">
// import { openSupportSite } from "@/utils/supportSite";
// import iFrameResize from "iframe-resizer/js/iframeResizer";
import Landing from "@/components/store/help/Landing.vue";
import OrderForms from "@/components/store/help/OrderForms.vue";

export default {
  components: {
    Landing,
    OrderForms,
  },
  created() {},
  data() {
    return {
      selected: "landing",
    };
  },
  computed: {},
  methods: {},
};
</script>

<style scoped lang="scss">
a:not(:hover) {
  border-bottom: none !important;
}
li {
  padding: 0 0 0 10px;
  line-height: 1.7rem;
  position: relative;

  a {
    position: relative;
    top: -2px;
  }

  &.video::marker {
    content: "\F040D";
    display: list-item;
    font: normal normal normal 24px/1 "Material Design Icons";
    font-size: 19px;
    text-rendering: auto;
    line-height: inherit;
    -webkit-font-smoothing: antialiased;
  }
  &.doc::marker {
    content: "\F09ED";
    display: list-item;
    font: normal normal normal 24px/1 "Material Design Icons";
    font-size: 19px;
    text-rendering: auto;
    line-height: inherit;
    -webkit-font-smoothing: antialiased;
  }
}
</style>
