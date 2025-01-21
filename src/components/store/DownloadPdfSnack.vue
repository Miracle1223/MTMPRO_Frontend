<template>
  <v-snackbar
    :value="isOpen"
    transition="slide-y-reverse-transition"
    :timeout="timeout"
    class="d-flex"
    color="rgba(0, 0, 0, 0.75)"
  >
    <div class="d-flex align-center">
      <v-progress-circular
        class="d-flex mr-3"
        indeterminate
        color="green"
        size="18"
        width="2"
      ></v-progress-circular>
      <span class="d-flex">Generating PDF</span>
      <!-- <v-btn @click="close" elevation="0" class="d-flex ml-auto" style="background: rgba(0,0,0,.3); margin-right: -10px">
        Hide
      </v-btn> -->
    </div>
  </v-snackbar>
</template>

<script lang="ts">
  // import VSnackbars from "v-snackbars";
  export default {
    props: {
      timeout: {
        default: 10 * 7000, //7 seconds
      },
    },
    // components: { VSnackbars },
    data() {
      return {
        isOpen: false,
        currentTime: 0,
        obj: {
          message: 'download',
          color: 'success',
          timeout: 30000,
          isDownload: true,
        },
      };
    },
    methods: {
      open() {
        // this.isOpen = true;
        // this.syncPbar();
        this.$root.openSnackbar(this.obj);
      },
      close() {
        this.$root.removeSnackbar(this.obj);
      },
      syncPbar() {
        //Create a timeout every 100 miliseconds
        setTimeout(() => {
          //Increment the time counter by 100
          this.currentTime += 500;

          //If our current time is larger than the timeout
          if (this.timeout <= this.currentTime) {
            //Wait 500 miliseconds for the dom to catch up, then reset the snackbar
            setTimeout(() => {
              this.currentTime = 0; // reset the current time
            }, 500);
          } else {
            //Recursivly update the progress bar
            this.syncPbar();
          }
        }, 100);
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-progress-linear {
    border-top-left-radius: 3px;
    border-top-right-radius: 3px;
  }
</style>
