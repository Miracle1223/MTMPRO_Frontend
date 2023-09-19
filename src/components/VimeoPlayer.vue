<template>
  <div ref="vimeoPlayer"></div>
</template>

<script>
import Vimeo from "@vimeo/player";

export default {
  props: {
    videoId: {
      type: Number,
      required: true,
    },
    currentTime: {
      type: Number,
      default: 0, // Default value for currentTime
    },
  },

  data() {
    return {
      vimeoPlayer: null,
    };
  },

  watch: {
    currentTime(newTime) {
      // Calculate the total seconds from the formatted currentTime
      const parts = this.currentTime.toString().split(".");
      let minutes = parseInt(parts[0]) || 0;
      let seconds = parseFloat(`0.${parts[1] || "0"}`) * 100 || 0; // Convert decimal part to seconds
      const totalSeconds = minutes * 60 + seconds;

      if (this.vimeoPlayer) {
        // Update the Vimeo player's currentTime
        this.vimeoPlayer.setCurrentTime(totalSeconds);
      }
    },
  },

  mounted() {
    const player = new Vimeo(this.$refs.vimeoPlayer, {
      id: this.videoId,
    });

    this.vimeoPlayer = player;

    // Set the initial currentTime when the component is mounted
    if (this.currentTime > 0) {
      this.currentTime = this.currentTime; // Trigger the watch handler
    }
  },
};
</script>
