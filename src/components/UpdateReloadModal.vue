<template>
  <div>
    <v-container>
      <v-card flat class="mx-6 mt-2 mb-4" color="#fbf8e9">
        <v-card-text
          class="notice-text d-flex flex-row align-center py-3 warning--text text--darken-1"
        >
          MTMPRO has pending updates. Please update the application to prevent
          errors. The page will refresh when updating.
          <v-spacer></v-spacer>
          <router-link
            to="/help/1"
            class="ml-2 mr-6"
            style="border-bottom: none"
            target="_blank"
          >
            <v-btn text color="primary">
              See what's new
              <v-icon right size="16" color="grey" class="ml-1">
                mdi-open-in-new
              </v-icon>
            </v-btn>
          </router-link>
          <v-btn
            large
            dark
            color="warning"
            @touchstart="reload()"
            @click="reload()"
            class="reload-btn"
          >
            <v-icon color="white" left>mdi-refresh</v-icon>
            Update
          </v-btn>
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
        localStorage.setItem('isReloadRequired', 'false');
        location.reload(true);
      },
    },
  };
</script>
<style lang="scss" scoped>
  .reload-btn {
    box-shadow:
      rgba(50, 50, 93, 0.16) 0px 2px 5px -1px,
      rgba(0, 0, 0, 0.5) 0px 1px 3px -2px;
    animation: pulse-animation 2s infinite;
  }
  .pulse {
  }

  @keyframes pulse-animation {
    0% {
      box-shadow: 0 0 0 0px rgba(202, 138, 10, 0.8);
    }
    100% {
      box-shadow: 0 0 0 20px rgba(202, 138, 10, 0);
      border-radius: 6px !important;
    }
  }
</style>
