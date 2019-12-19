<template>
  <div class="home">
    <v-parallax src="../assets/imgs/clothier_bg2.jpg">
      <v-container fluid>
        <v-row>
          <v-col cols="7" class="display-1 font-weight-thin pa-0">
            <div class="parallax-overlay pa-10">
              Digitally capture measurements and create garment orders for
              multiple made-to-measure manufacturers with a single, intuitive
              application
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-parallax>
  </div>
</template>

<script>
// @ is an alias to /src

export default {
  name: "home"
};
</script>

<style scoped lang="scss">
.parallax-overlay {
  color: white;

  background-color: rgb(20, 58, 100, 0.8);
  line-height: 130%;
}
</style>
<style lang="scss">
.v-parallax__content {
  padding: 0 !important;
}
</style>
