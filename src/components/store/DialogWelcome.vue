<template>
  <v-dialog v-model="isOpen" persistent max-width="400">
    <v-card>
      <v-card-title>
        Welcome {{ this.$auth.user['https://api.mtmpro.com/firstName'] }}!
      </v-card-title>
      <v-card-text class="pt-0 pb-7">
        <div class="pb-3">
          <p>Your life just got a little easier.</p>
          <p>
            With MTMPRO, you can rapidly digitize orders, place orders for
            garments and fabrics, as well as track garments through the entire
            MTM or bespoke lifecycle.
          </p>
        </div>
        <!-- <div class="mb-5 d-flex">
          <div class="pr-4">
            <img
              :src="require('../../assets/imgs/slack.png')"
              height="50"
              class="mt-1"
            />
          </div>
          <div>
            Join the MTMPRO Slack community for updates and support
            <div>
              <v-btn class="mt-3" color="primary" depressed @click="joinSlack()"
                >Join the Community
                <v-icon right size="16">mdi-open-in-new</v-icon></v-btn
              >
            </div>
          </div>
        </div> -->
        <!-- <div class="mt-10"> -->
        <div>
          <v-hover v-slot:default="{ hover }">
            <v-btn
              v-if="
                $auth.isStoreOwner || $auth.isStoreAdmin || $auth.isGlobalAdmin
              "
              large
              block
              depressed
              class="mt-3 d-flex justify-start"
              @click="goSettings()"
            >
              <v-icon left>mdi-cog</v-icon>
              Go to setup
              <v-slide-x-transition>
                <v-icon v-if="hover" class="ml-auto">mdi-arrow-right</v-icon>
              </v-slide-x-transition>
            </v-btn>
          </v-hover>
          <v-hover v-slot:default="{ hover }">
            <v-btn
              large
              block
              depressed
              class="mt-3 d-flex justify-start"
              @click="goProfile()"
            >
              <v-icon left size="20">mdi-account-edit</v-icon>
              Update your profile
              <v-slide-x-transition>
                <v-icon v-if="hover" class="ml-auto">mdi-arrow-right</v-icon>
              </v-slide-x-transition>
            </v-btn>
          </v-hover>

          <v-hover v-slot:default="{ hover }">
            <v-btn
              large
              block
              depressed
              @click="goHome()"
              class="d-flex justify-start mt-3"
            >
              <v-icon left>mdi-home</v-icon>
              Go to the dashboard
              <v-slide-x-transition>
                <v-icon v-if="hover" class="ml-auto">mdi-arrow-right</v-icon>
              </v-slide-x-transition>
            </v-btn>
          </v-hover>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    data() {
      return {
        isOpen: false,
      };
    },
    methods: {
      joinSlack() {
        window.open(
          'https://join.slack.com/t/mtmpro/shared_invite/zt-12kx8c31x-F0QAUq6kRBW6g89gMDLyhA'
        );
      },
      goHome() {
        this.$router.push('home');
        this.isOpen = false;
      },
      goSettings() {
        this.$router.push('settings?tab=manufacturers');
      },
      goProfile() {
        this.$router.push('profile');
      },
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
