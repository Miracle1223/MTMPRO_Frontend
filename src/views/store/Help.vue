<template>
  <v-container class="pt-0">
    <v-card flat>
      <v-row
        no-gutters
        :style="$vuetify.breakpoint.smAndUp ? 'height: calc(100vh - 46px)' : ''"
      >
        <v-col cols="12" class="col-md-3 col-sm-5">
          <v-card-title class="title headline pt-10">Help</v-card-title>
          <v-card-text>
            <!-- <router-link to="/help/landing">
                    What's New
            </router-link> -->
          </v-card-text>

          <!-- Quick Start -->
          <div>
            <v-card-title class="title"> Quick Start </v-card-title>
            <v-card-text>
              <ul>
                <li class="doc">
                  <router-link to="/help/new"> What's New </router-link>
                </li>
                <li class="video">
                  <router-link to="/help/1">
                    Customizing your order forms
                  </router-link>
                  <br />
                  <div class="desc">Navigating the form builder</div>
                </li>
                <!-- <li class="video">
                  <router-link to="/help/2">
                    How to create an order
                  </router-link>
                </li>
                <li class="doc">
                  <router-link to="/help/3">
                    Add the MTMPRO mobile app
                  </router-link>
                </li>
                <li class="video">
                  <router-link to="/help/4">
                    Automatic CMT fabric ordering
                  </router-link>
                </li> -->
              </ul>
            </v-card-text>
          </div>
          <!-- Settings -->
          <div class="pt-3">
            <v-card-title class="title"> Settings </v-card-title>
            <v-card-text>
              <ul>
                <li class="video">
                  <router-link to="/help/2">
                    Form Builder: Field Templates
                  </router-link>
                  <br />
                  <div class="desc">
                    Copying fields across garments and manufacturers
                  </div>
                </li>
                <!-- <li>Automatic order numbering</li>
                <li>Sending garment orders</li>
                <li>Sending fabric orders</li> -->
              </ul>
            </v-card-text>
          </div>
          <!-- Features -->
          <!-- <div>
          <v-card-title class="title"> Features </v-card-title>
          <v-card-text>
            <ul>
              <li>Alterations</li>
              <li>Garment statuses</li>
            </ul>
          </v-card-text>
          </div> -->
        </v-col>
        <v-divider vertical></v-divider>
        <v-col cols="12" class="col-md-9 col-sm-7">
          <!-- Child Component -->
          <div class="pt-6 article">
            <router-view></router-view>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts">
export default {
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
.article::v-deep {
  .v-card__title.headline {
    font-size: 1.6rem !important;
    font-weight: 300;
    text-transform: none;
    font-family: "Montserrat" !important;
    letter-spacing: inherit !important;
  }
}
a:not(:hover) {
  border-bottom: none !important;
}
a.router-link-active {
  font-weight: 600 !important;
}
li {
  padding: 0 0 0 6px;
  line-height: 1.2rem;
  position: relative;
  margin-left: -4px;
  margin-bottom: 12px;

  a {
    position: relative;
    top: -2px;
  }

  .desc {
    line-height: 1.2rem;
    margin-top: -2px;
    color: rgba(0, 0, 0, 0.5);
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
