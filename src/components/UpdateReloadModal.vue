<template>
  <div style="margin-top: 46px; margin-bottom: -46px">
    <v-card flat tile class="d-flex flex-row notice-info">
      <v-card-text class="notice-text"
        >MTMPRO has recently been updated. Please click the update button to
        reload the application and ensure proper functionality.</v-card-text
      >
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn elevation="0" dark color="blue darken-3" @click="reload()"
          >Click to Update</v-btn
        >
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  // data() {},
  methods: {
    reload() {
      localStorage.setItem("isReloadRequired", "false");
      location.reload(true);
    },
  },
};
</script>
<style lang="scss" scoped></style>
