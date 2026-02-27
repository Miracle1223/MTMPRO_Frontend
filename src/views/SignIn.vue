<template>
  <v-container class="pa-0">
    <v-row style="width: 100%; height: 100%" class="ma-0">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        lg="4"
        class="onboarding-image"
      ></v-col>
      <v-col cols="12" md="6" lg="4" class="d-flex align-center">
        <v-card width="320" flat style="margin: 0 auto" class="mt-n4">
          <!-- <v-card-subtitle class="caps text-center pb-0 grey--text">
            MTMPRO
          </v-card-subtitle> -->

          <!-- <v-card-subtitle class="caps pt-0 pb-6 d-flex justify-center">
            Sign in
          </v-card-subtitle> -->
          <v-card-text>
            <div class="text-center mb-4">
              <img
                src="/favico.png"
                width="54"
                style="image-rendering: -webkit-optimize-contrast"
              />
            </div>
            <!-- data fields -->
            <div>
              <v-form autoComplete="nope" ref="form">
                <v-text-field
                  data-private
                  tabindex="1"
                  v-model="email"
                  label="Email"
                  class="mt-0"
                  :rules="[rules.required]"
                  @keyup.enter="handleSignIn"
                  autocomplete="username"
                />
                <v-text-field
                  data-private
                  tabindex="2"
                  v-model="password"
                  :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="showPassword ? 'text' : 'password'"
                  label="Password"
                  :rules="[rules.required]"
                  class="mt-0"
                  @click:append="showPassword = !showPassword"
                  @keyup.enter="handleSignIn"
                  autocomplete="current-password"
                />
              </v-form>
            </div>

            <v-btn
              :loading="loading"
              :disabled="
                loading ||
                (!autofilled && (!email || !password)) ||
                (autofilled && (emailChanged || passwordChanged))
              "
              @click="handleSignIn()"
              tabindex="5"
              class="mt-4"
              color="primary"
              block
            >
              Sign In
            </v-btn>
            <div class="mt-4">
              <a href="/forgot-password" class="underline">Forgot password?</a>
            </div>
          </v-card-text>
          <v-card-text v-if="$auth.isDisabled" class="notice-error error--text">
            This account is suspended. Please contact support or your MTMPRO
            administrator for more information.
          </v-card-text>
          <v-card-text v-if="wasBooted" class="pa-0 px-4 pb-4">
            <v-alert type="warning" border="left" dense class="mb-0">
              <strong>Session ended.</strong>
              Your account was signed in on another device. Seats are limited to
              one active device at a time.
            </v-alert>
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
  import { mapActions } from 'vuex';

  export default {
    components: {
      VSnackbars,
    },
    data() {
      return {
        rules: formInputRules,
        messages: [],
        snackbarMessage: null,
        snackbarColor: null,
        timeout: null,
        email: '',
        password: '',
        showPassword: false,
        valid_password: false,
        loading: false,
        autofilled: false,
        emailChanged: false,
        passwordChanged: false,
      };
    },
    mounted() {
      this.clearGoogleTranslateCookies();

      // Function to detect iOS devices
      const isIOS = () => {
        return (
          /iPad|iPhone|iPod/.test(navigator.userAgent) &&
          typeof (window as any).MSStream === 'undefined'
        );
      };

      // Allow Safari on iOS to handle autofill without interference
      if (!isIOS()) {
        setTimeout(() => {
          const els = document.querySelectorAll('input:-webkit-autofill');
          els.forEach((el) => {
            const label = el.parentElement.querySelector('label');
            if (label) {
              label.classList.add('v-label--active');
            }
          });
          this.autofilled = true;
        }, 1000); // Adjust the delay if necessary
      }
    },
    watch: {
      email(newVal) {
        if (this.autofilled && newVal === '') {
          this.emailChanged = true;
        } else {
          this.emailChanged = false;
        }
      },
      password(newVal) {
        if (this.autofilled && newVal === '') {
          this.passwordChanged = true;
        } else {
          this.passwordChanged = false;
        }
      },
    },
    computed: {
      wasBooted(): boolean {
        return this.$route.query.reason === 'device_limit';
      },
    },
    methods: {
      ...mapActions({
        clearGoogleTranslateCookies:
          'internationalUserSettings/clearGoogleTranslateCookies',
      }),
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
      async handleSignIn() {
        if (this.rules.email(this.email) !== true) {
          this.openSnackbar({
            message: this.rules.email(this.email),
            color: 'error',
            timeout: 4000,
          });
          return;
        }

        this.loading = true;
        try {
          await this.$auth.loginWithCredentials(this.email, this.password);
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
