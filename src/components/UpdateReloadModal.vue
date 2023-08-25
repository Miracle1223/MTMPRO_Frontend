<template>
  <div style="">
    <v-container>
      <v-card flat class="notice-info mt-4 mx-6">
        <v-card-text class="notice-text d-flex flex-row align-center"
          >MTMPRO has recently been updated. Please click the "Update" button to
          reload the application and ensure proper functionality.
          <v-spacer></v-spacer>
          <v-btn elevation="3" dark color="blue darken-3" @click="reload()"
            ><v-icon color="white" left>mdi-refresh</v-icon>Update</v-btn
          >
        </v-card-text>
      </v-card>
    </v-container>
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
