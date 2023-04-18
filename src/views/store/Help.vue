<template>
  <v-container class="pt-0">
    <v-card flat>
      <v-row
        no-gutters
        :style="$vuetify.breakpoint.smAndUp ? 'height: calc(100vh - 46px)' : ''"
      >
        <v-col cols="12" class="col-md-3 col-sm-5">
          <!-- <v-card-title class=" headline pt-10">Help</v-card-title>
          <v-card-text>
            <router-link to="/help/landing">
                    What's New
            </router-link>
          </v-card-text> -->

          <!-- Quick Start -->
          <div class="pt-12">
            <v-card-text class="py-0">
              <ul>
                <li class="doc">
                  <router-link to="/help/new"> What's New </router-link>
                </li>
                <li class="tour">
                  <a @click="addHashToLocation">Quick Start Tour</a>
                </li>
              </ul>
            </v-card-text>
            <v-card-title class="pt-0"> Order Forms </v-card-title>
            <v-card-text>
              <ul>
                <li class="video">
                  <router-link to="/help/1">
                    Customize order forms
                  </router-link>
                  <br />
                  <div class="desc">Navigating the form builder</div>
                </li>
                <li class="video">
                  <router-link to="/help/2">
                    Copy fields across garments
                  </router-link>
                  <br />
                  <div class="desc">
                    Using 'Field Templates' to copy a field to any garment
                  </div>
                </li>
                <li class="video">
                  <router-link to="/help/3"> Order form logic </router-link>
                  <br />
                  <div class="desc">
                    Conditionally display fields and options
                  </div>
                </li>
              </ul>
            </v-card-text>
            <v-card-title class="pt-0"> Workflow</v-card-title>
            <v-card-text>
              <ul>
                <li class="video">
                  <router-link to="/help/5">Review Process </router-link>
                  <br />
                  <div class="desc">
                    Notify teammates when orders are ready for review and
                    processsing
                  </div>
                </li>
              </ul>
            </v-card-text>
          </div>
          <!-- Settings -->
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
  methods: {
    addHashToLocation() {
      history.replaceState({}, null, "tour");
    },
  },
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
  // font-weight: 600 !important;
  border-bottom: 1px solid !important;
  border-bottom-color: var(--v-link-base);
}
li {
  padding: 0 0 0 6px;
  line-height: 1.2rem;
  position: relative;
  margin-left: -4px;
  margin-bottom: 20px;

  a {
    position: relative;
    top: -2px;
  }

  .desc {
    line-height: 1.2rem;
    // margin-top: -2px;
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
  &.tour::marker {
    content: "\F0984";
    display: list-item;
    font: normal normal normal 24px/1 "Material Design Icons";
    font-size: 19px;
    text-rendering: auto;
    line-height: inherit;
    -webkit-font-smoothing: antialiased;
  }
}
</style>
