<template>
  <div class="home">
    <v-parallax src="../assets/imgs/clothier_bg2.jpg">
      <v-container fluid>
        <v-row>
          <v-col cols="12" sm="9" md="7" class=" pa-0">
            <div
              class="parallax-overlay  font-weight-thin"
              :class="responsiveOverlayStyles"
            >
              Digitally capture measurements and create garment orders for
              multiple made-to-measure manufacturers with a single, intuitive
              application
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-parallax>
    <v-container class="py-10">
      <v-row>
        <v-col cols="10" offset="1" sm="6" offset-sm="3" md="4" offset-md="0">
          <v-img src="../assets/imgs/time.png" height="100" contain></v-img>
          <div
            class="text-center text-uppercase mt-8 mb-4 "
            :style="serifStyle"
          >
            Save time & money
          </div>
          <div class="title font-weight-light sub-color">
            Never type another order into a computer again. Reduce
            administrative burden by eliminating the need to import photos, scan
            documents, and transpose order forms.
          </div>
        </v-col>
        <v-col cols="10" offset="1" sm="6" offset-sm="3" md="4" offset-md="0">
          <v-img
            src="../assets/imgs/organized.png"
            height="100"
            contain
          ></v-img>
          <div
            class="text-center text-uppercase mt-8 mb-4 "
            :style="serifStyle"
          >
            Get Organized
          </div>
          <div class="title font-weight-light sub-color">
            Manage your customers’ measurements and garment orders for all of
            your manufacturers in one place, accessible from any device.
          </div>
        </v-col>
        <v-col cols="10" offset="1" sm="6" offset-sm="3" md="4" offset-md="0">
          <v-img
            src="../assets/imgs/paperless.png"
            height="100"
            contain
          ></v-img>
          <div
            class="text-center text-uppercase mt-8 mb-4 "
            :style="serifStyle"
          >
            Go Paperless
          </div>
          <div class="title font-weight-light sub-color">
            Completely eliminate paper forms. No more filing cabinets, printing
            costs, or paper cuts.
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
// @ is an alias to /src

export default {
  name: "home",
  computed: {
    responsiveOverlayStyles() {
      return {
        "display-1": this.$vuetify.breakpoint.mdAndUp,
        "pa-10": this.$vuetify.breakpoint.mdAndUp,
        headline: this.$vuetify.breakpoint.smOnly,
        "pa-8": this.$vuetify.breakpoint.smOnly,
        title: this.$vuetify.breakpoint.xsOnly,
        "pa-5": this.$vuetify.breakpoint.xsOnly
      };
    },
    serifStyle() {
      return {
        "font-size": "30px !important",
        "font-family": "'Playfair Display SC', serif !important"
      };
    }
  }
};
</script>

<style scoped lang="scss">
.parallax-overlay {
  color: white;

  background-color: rgb(20, 58, 100, 0.8);
  line-height: 130%;
}

.sub-color {
  color: grey;
}
</style>
<style scoped lang="scss">
.v-parallax__content {
  padding: 0 !important;
}
</style>
