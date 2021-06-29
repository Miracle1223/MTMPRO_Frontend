<template>
  <v-snackbar
    :value="value"
    transition="slide-y-reverse-transition"
    :timeout="timeout"
    class="d-flex"
  >
    <v-progress-linear
      absolute
      top
      size="30"
      height="5"
      color="success"
      :value="Math.floor(100 * (currentTime / timeout))"
    />
    <div class="d-flex justify-space-between">
      <span class="d-flex align-center">Generating PDF</span>
      <v-btn depressed class="d-flex align-center">
        Hide
      </v-btn>
    </div>
  </v-snackbar>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    timeout: {
      default: 10 * 1000 //10 seconds
    },
    value: {
      default: false
    }
  },
  data() {
    return {
      currentTime: 0
    };
  },
  methods: {
    syncPbar() {
      //Create a timeout every 100 miliseconds
      setTimeout(() => {
        //Increment the time counter by 100
        this.currentTime += 500;

        //If our current time is larger than the timeout
        if (this.timeout <= this.currentTime) {
          //Wait 500 miliseconds for the dom to catch up, then reset the snackbar
          setTimeout(() => {
            this.$emit("input", false); //Update the v-model to false
            this.currentTime = 0; // reset the current time
          }, 500);
        } else {
          //Recursivly update the progress bar
          this.syncPbar();
        }
      }, 100);
    }
  },
  watch: {
    value(v) {
      if (v) this.syncPbar();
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
