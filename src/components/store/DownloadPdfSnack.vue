<template>
  <v-snackbar
    :value="isOpen"
    transition="slide-y-reverse-transition"
    :timeout="timeout"
    class="d-flex"
  >
    <v-progress-linear
      stream
      buffer-value="75"
      absolute
      top
      size="30"
      height="5"
      color="success"
      :value="Math.ceil(100 * (currentTime / timeout))"
    />
    <div class="d-flex justify-space-between">
      <span class="d-flex align-center">Generating PDF</span>
      <v-btn @click="close" depressed class="d-flex align-center">
        Hide
      </v-btn>
    </div>
  </v-snackbar>
</template>

<script lang="ts">
export default {
  props: {
    timeout: {
      default: 100 * 1000 //10 seconds
    }
  },
  data() {
    return {
      isOpen: false,
      currentTime: 0
    };
  },
  methods: {
    open() {
      this.isOpen = true;
      this.syncPbar();
    },
    close() {
      this.isOpen = false;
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
    }
  }
};
</script>
<style scoped lang="scss">
.v-progress-linear {
  border-top-left-radius: 3px;
  border-top-right-radius: 3px;
}
</style>
