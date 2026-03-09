<template>
  <div>
    <v-container>
      <v-card
        flat
        class="mx-6 mt-2 mb-4"
        color="#fbf8e9"
        style="border: 1px solid rgb(230 223 188)"
      >
        <v-card-text
          class="notice-text d-flex flex-row align-center py-3 warning--text text--darken-1 caption"
        >
          <span>MTMPRO has pending updates. {{ statusMessage }}</span>
          <v-spacer></v-spacer>
          <v-btn
            @touchstart="reload()"
            @click.stop="reload()"
            color="warning"
            dark
            elevation="0"
          >
            <v-icon color="white" left size="16">mdi-refresh</v-icon>
            Update now
          </v-btn>
        </v-card-text>
        <v-progress-linear
          :value="progressValue"
          height="4"
          color="warning"
          absolute
          bottom
          rounded
        />
      </v-card>
    </v-container>
  </div>
</template>

<script>
  import serviceWorkerMixin from '@/serviceWorkerMixin';
  import { mapState } from 'vuex';

  export default {
    mixins: [serviceWorkerMixin],
    data() {
      return {
        secondsLeft: 6,
        countdown: null,
        clickHandler: null,
      };
    },
    computed: {
      ...mapState(['swRegistration']),
      progressValue() {
        return ((6 - this.secondsLeft) / 6) * 100;
      },
      statusMessage() {
        if (this.secondsLeft > 0) {
          return `Updating in ${this.secondsLeft}s when no windows are open.`;
        }
        return 'Waiting for open windows to close...';
      },
    },
    mounted() {
      this.startCountdown();
      this.attachClickListener();
    },
    beforeDestroy() {
      this.cleanup();
    },
    methods: {
      startCountdown() {
        this.countdown = setInterval(() => {
          if (this.secondsLeft > 0) {
            this.secondsLeft--;
          }
          if (this.secondsLeft <= 0) {
            clearInterval(this.countdown);
            this.countdown = null;
            this.tryReload();
          }
        }, 1000);
      },
      attachClickListener() {
        this.clickHandler = (e) => {
          // ignore clicks on the Update button itself (handled by @click.stop)
          this.tryReload();
        };
        document.addEventListener('click', this.clickHandler);
      },
      tryReload() {
        const isModalOpen = !!document.querySelector('.v-dialog--active');
        if (!isModalOpen) {
          this.reload();
        }
        // if a modal is open, do nothing — wait for the user's next click
        // so we never interrupt an in-flight API call after modal close
      },
      reload() {
        this.cleanup();
        localStorage.setItem('isReloadRequired', 'false');
        localStorage.setItem('justUpdated', 'true');
        this.refreshApp(this.swRegistration);
      },
      cleanup() {
        if (this.countdown) {
          clearInterval(this.countdown);
          this.countdown = null;
        }
        if (this.clickHandler) {
          document.removeEventListener('click', this.clickHandler);
          this.clickHandler = null;
        }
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
