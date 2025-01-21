<template>
  <v-container style="width: 100%; height: 100vh" class="pa-0">
    <v-row style="width: 100%; height: 100%" class="ma-0">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        lg="4"
        class="onboarding-image"
      ></v-col>
      <v-col cols="12" md="6" lg="4" class="d-flex align-center">
        <v-card width="320" flat style="margin: 0 auto" class="mt-lg-n4">
          <v-card-title class="pt-0 pb-2 d-flex justify-center">
            Forgot Password
          </v-card-title>
          <v-card-text class="mt-0">
            <div class="text-center">
              Please enter your account email address to receive password reset
              instructions.
            </div>
            <div class="mt-4">
              <v-form autoComplete="nope" ref="form" v-model="isValid">
                <v-text-field
                  data-private
                  tabindex="1"
                  v-model="email"
                  label="Email"
                  :rules="[rules.required, rules.email]"
                  class="mt-0"
                />
              </v-form>
            </div>
            <v-btn
              :loading="loading"
              :disabled="loading || !isValid || isSent"
              @click="handleForgotPassword()"
              tabindex="5"
              class="mt-4"
              color="primary"
              block
            >
              Continue
            </v-btn>
            <div class="mt-4">
              <router-link class="mt-4 underline" to="/signin">
                Back to Sign In
              </router-link>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbars
      :messages.sync="messages"
      color="rgba(0, 0, 0, 0.75)"
      :timeout="2800"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:action="{ close, index, message, id }">
        <v-btn text @click="close()" class="d-none">Close</v-btn>
      </template>
    </v-snackbars>
  </v-container>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';
  import VSnackbars from 'v-snackbars';

  export default {
    components: {
      VSnackbars,
    },
    data() {
      return {
        isValid: false,
        rules: formInputRules,
        messages: [],
        snackbarMessage: null,
        snackbarColor: null,
        timeout: null,
        email: '',
        loading: false,
        isSent: false,
      };
    },
    methods: {
      openSnackbar(obj) {
        const vm = this;
        vm.snackbarMessage = obj.message;
        vm.snackbarColor = obj.color;
        if (obj.timeout) {
          vm.timeout = obj.timeout;
        }
        // vm.snackbarVisible = true;
        this.messages.push(obj.message);
        setTimeout(() => {
          vm.resetSnackbar();
        }, vm.timeout);
      },
      resetSnackbar() {
        this.snackbarMessage = null;
        this.snackbarColor = null;
        this.timeout = 4000;
      },
      async handleForgotPassword() {
        const vm = this;
        this.loading = true;
        try {
          await vm.$http.post(`stores/user/forgot-password`, {
            email: vm.email,
          });
          this.openSnackbar({
            message: 'Password reset link sent to your email',
            color: 'success',
            timeout: 4000,
          });
          this.isSent = true;
        } catch (error) {
          console.log(error);
          this.openSnackbar({
            message: error.description,
            color: 'error',
            timeout: 4000,
          });
        }
        this.loading = false;
      },
    },
  };
</script>

<style scoped lang="scss">
  .bg-image {
    background-size: cover;
    background-position: center center;
  }

  .container::v-deep {
    max-width: -webkit-fill-available;
    height: -webkit-fill-available;
  }

  .onboarding-image {
    background-size: cover;
    background-position: center center;
    background-image: url('/public/bg_basted.webp');
  }
</style>
