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
          <span v-if="showCountdown">
            MTMPRO will automatically update in {{ secondsLeft }} seconds.
          </span>
          <span v-else>
            MTMPRO has pending updates. Please update the application to prevent
            errors. MTMPRO will automatically update if no activity is detected.
          </span>
          <v-spacer></v-spacer>
          <!-- <router-link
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
          </router-link> -->
          <v-btn
            @touchstart="reload()"
            @click="reload()"
            color="warning"
            dark
            elevation="0"
          >
            <v-icon color="white" left size="16">mdi-refresh</v-icon>
            Update
          </v-btn>
        </v-card-text>
        <v-progress-linear
          v-if="showCountdown"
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
        showBanner: false,
        countdown: null,
        secondsLeft: 10,
        showCountdown: false,
        inactivityTimer: null,
        inactivityTime: 60000,
        userIsInactive: false,
        resetInactivityTimerFn: null,
      };
    },
    computed: {
      ...mapState(['swUpdateAvailable', 'swRegistration']),
      progressValue() {
        const totalSeconds = 10; // match your countdown duration
        return ((totalSeconds - this.secondsLeft) / totalSeconds) * 100;
      },
    },
    watch: {
      swUpdateAvailable(newVal) {
        if (newVal && !this.showBanner) {
          this.handleUpdate();
        }
      },
    },
    mounted() {
      if (this.swUpdateAvailable && this.swRegistration) {
        this.handleUpdate();
      }
    },
    beforeDestroy() {
      this.removeInactivityWatcher();
      this.cancelCountdown();
    },
    methods: {
      handleUpdate() {
        if (!this.showBanner) {
          this.showBanner = true;
          this.startInactivityWatcher();
        }
      },
      reload() {
        localStorage.setItem('isReloadRequired', 'false');
        // Use the logic from the mixin instead
        this.refreshApp(this.swRegistration);
        this.cancelCountdown();
      },
      resetInactivityWatcher() {
        clearTimeout(this.inactivityTimer);
        this.resetInactivityTimer();
      },
      startInactivityWatcher() {
        this.resetInactivityTimerFn = () => this.resetInactivityTimer();

        this.resetInactivityWatcher();
        window.addEventListener('mousemove', this.resetInactivityTimerFn);
        window.addEventListener('keydown', this.resetInactivityTimerFn);
        window.addEventListener('scroll', this.resetInactivityTimerFn);
      },
      removeInactivityWatcher() {
        window.removeEventListener('mousemove', this.resetInactivityTimerFn);
        window.removeEventListener('keydown', this.resetInactivityTimerFn);
        window.removeEventListener('scroll', this.resetInactivityTimerFn);
        clearTimeout(this.inactivityTimer);
        this.inactivityTimer = null;
      },
      resetInactivityTimer() {
        clearTimeout(this.inactivityTimer);
        this.cancelCountdown();
        this.userIsInactive = false;
        this.inactivityTimer = setTimeout(() => {
          this.userIsInactive = true;
          this.checkAutoUpdateConditions();
        }, this.inactivityTime);
      },
      checkAutoUpdateConditions() {
        const isModalOpen = !!document.querySelector('.v-dialog--active');
        try {
          var isFieldFocused = ['INPUT', 'TEXTAREA'].includes(
            document.activeElement?.tagName || ''
          );
        } catch (e) {
          console.error('Error checking active element:', e);
        }
        if (!isModalOpen && !isFieldFocused) {
          this.startCountdown();
        } else {
          this.resetInactivityTimer();
        }
      },
      startCountdown() {
        this.showCountdown = true;
        this.secondsLeft = 10;
        this.countdown = setInterval(() => {
          this.secondsLeft--;
          if (this.secondsLeft <= 0) {
            clearInterval(this.countdown);
            this.refreshApp();
          }
        }, 1000);
      },
      cancelCountdown() {
        if (this.countdown) {
          clearInterval(this.countdown);
          this.countdown = null;
        }
        this.showCountdown = false;
        this.secondsLeft = 10;
      },
    },
    // watch: {
    //   // Watch for changes to showBanner property
    //   showBanner(newValue) {
    //     if (newValue) {
    //       // Start countdown when update banner is shown
    //       this.startCountdown();
    //     }
    //   }
    // }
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
