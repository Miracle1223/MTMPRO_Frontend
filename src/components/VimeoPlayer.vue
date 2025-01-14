<template>
  <div ref="vimeoPlayer" class="custom-player d-flex"></div>
</template>

<script>
  import Vimeo from '@vimeo/player';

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
      playVid: Boolean,
    },

    data() {
      return {
        vimeoPlayer: null,
      };
    },

    watch: {
      currentTime(newTime) {
        // Calculate the total seconds from the formatted currentTime
        const parts = this.currentTime.toString().split('.');
        let minutes = parseInt(parts[0]) || 0;
        let seconds = parseFloat(`0.${parts[1] || '0'}`) * 100 || 0; // Convert decimal part to seconds
        const totalSeconds = minutes * 60 + seconds;

        if (this.vimeoPlayer) {
          // Update the Vimeo player's currentTime
          this.vimeoPlayer.setCurrentTime(totalSeconds);
        }
        if (this.vimeoPlayer && this.playVid) {
          // Update the Vimeo player's currentTime
          this.vimeoPlayer.play();
        }
      },
    },

    mounted() {
      const player = new Vimeo(this.$refs.vimeoPlayer, {
        id: this.videoId,
        width: '600px', // Set the width to 100%
        height: '340px',
      });

      this.vimeoPlayer = player;

      // Set up the timeupdate event listener and emit it
      this.vimeoPlayer.on('timeupdate', ({ duration, percent, seconds }) => {
        // Emit the timeupdate event to the parent component
        this.$emit('timeupdate', { duration, percent, seconds });
      });

      // Set the initial currentTime when the component is mounted
      if (this.currentTime > 0) {
        this.currentTime = this.currentTime; // Trigger the watch handler
      }
    },
    methods: {
      play() {
        // Access the player and play the video
        const player = this.$refs.vimeoPlayer;
        if (player) {
          player.play();
        }
      },
    },
  };
</script>
<style lang="scss" scoped>
  .custom-player {
    max-width: fit-content;
    max-height: fit-content;
    box-shadow:
      rgba(50, 50, 93, 0.25) 0px 6px 12px -2px,
      rgba(0, 0, 0, 0.3) 0px 3px 7px -3px;
    border-radius: 6px;
    overflow: hidden;
  }
</style>
