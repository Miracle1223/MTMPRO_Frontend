<template>
  <div>
    <v-container>
      <v-card flat class="mt-4 mx-6" color="#fbf8e9">
        <v-card-text class="notice-text d-flex flex-row align-center"
          >MTMPRO has recently been updated. Please update the application and
          ensure proper functionality. The page will refresh when updating.
          <v-spacer></v-spacer>
          <v-btn elevation="3" dark color="warning" @click="reload()"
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
