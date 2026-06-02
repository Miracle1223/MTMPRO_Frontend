<template>
  <v-row justify="center">
    <v-dialog
      v-model="dialog"
      max-width="400"
      style="z-index: 20001"
      close-delay="pa-1"
    >
      <v-card class="pa-1">
        <div class="text-center pt-6">
          <img src="@/assets/imgs/sewing-machine.png" width="225" alt="" />
        </div>
        <v-card-title class="d-flex justify-center pb-0">
          Welcome{{ firstName ? `, ${firstName}` : '' }}!
        </v-card-title>
        <v-card-text class="text-center pt-2">
          Your account is all set up. You're signed in and ready to go — let's
          get started.
        </v-card-text>
        <v-card-actions>
          <v-btn color="primary" block @click="close()">Get Started</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
  import { launchConfetti } from '@/utils/confetti';

  // Key used to hand off the new user's name from the onboarding flow
  // (set just before the auto sign-in) to the app shell after redirect.
  export const WELCOME_FLAG_KEY = 'mtmpro_welcome';

  // Success greens + primary/gold brand tones for the welcome celebration.
  const WELCOME_CONFETTI_COLORS = [
    '#43aa8b', // success green
    '#847f71', // primary light
    '#5f5d52', // primary
  ];

  export default {
    name: 'WelcomeModal',
    data() {
      return {
        dialog: false,
        firstName: '',
      };
    },
    methods: {
      // Open programmatically. Pass the first name to personalize the greeting.
      open(firstName = '') {
        this.firstName = firstName || '';
        this.dialog = true;
        // A small celebratory toss as the modal appears.
        this.$nextTick(() => {
          launchConfetti({
            particleCount: 150,
            colors: WELCOME_CONFETTI_COLORS,
          });
        });
      },
      close() {
        this.dialog = false;
        this.$emit('close');
      },
      // Checks the one-shot session flag set during onboarding. If present,
      // shows the modal and clears the flag so it only appears once.
      maybeShowFromFlag() {
        try {
          const name = sessionStorage.getItem(WELCOME_FLAG_KEY);
          if (name !== null) {
            sessionStorage.removeItem(WELCOME_FLAG_KEY);
            this.open(name);
          }
        } catch (_) {
          /* sessionStorage unavailable — silently skip */
        }
      },
    },
  };
</script>
