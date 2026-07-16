<template>
  <v-container class="pa-0">
    <v-row style="width: 100%; height: 100%" class="ma-0">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        lg="4"
        class="onboarding-image pa-0"
      >
        <img class="onboarding-image-bg" src="/bg_basted.webp" alt="" />
      </v-col>
      <v-col cols="12" md="6" lg="4" class="d-flex align-center">
        <v-card width="320" flat style="margin: 0 auto" class="mt-n4">
          <!-- <v-card-subtitle class="caps text-center pb-0 grey--text">
            MTMPRO
          </v-card-subtitle> -->

          <!-- <v-card-subtitle class="caps pt-0 pb-6 d-flex justify-center">
            Sign in
          </v-card-subtitle> -->
          <v-slide-y-transition appear>
            <div v-if="wasSessionExpired" class="px-4 mb-3">
              <v-card-text class="notice-warn d-flex align-start pb-5 px-5">
                <v-icon
                  color="warning darken-2"
                  class="mr-3"
                  style="margin-top: 3px"
                  size="19"
                >
                  mdi-timer-outline
                </v-icon>
                <div>
                  <div class="font-weight-bold warning--text text--darken-2">
                    Your session has expired
                  </div>
                  <div class="warning--text text--darken-2">
                    For your security you've been signed out. Please sign in
                    again to continue where you left off.
                  </div>
                </div>
              </v-card-text>
            </div>
          </v-slide-y-transition>
          <v-slide-y-transition appear>
            <div v-if="wasGoogleNoAccount" class="px-4 mb-3">
              <v-card-text class="notice-warn d-flex align-start pb-5 px-5">
                <v-icon
                  color="warning darken-2"
                  class="mr-3"
                  style="margin-top: 3px"
                  size="19"
                >
                  mdi-account-alert-outline
                </v-icon>
                <div>
                  <div class="font-weight-bold warning--text text--darken-2">
                    No linked MTMPRO account
                  </div>
                  <div class="warning--text text--darken-2">
                    We couldn't find an MTMPRO account linked to this Google
                    login. Sign in with your email and password, or
                    <a href="/create-account" class="underline">
                      create an account
                    </a>
                    .
                  </div>
                </div>
              </v-card-text>
            </div>
          </v-slide-y-transition>
          <v-slide-y-transition appear>
            <div v-if="wasLinkFailed" class="px-4 mb-3">
              <v-card-text class="notice-warn d-flex align-start pb-5 px-5">
                <v-icon
                  color="warning darken-2"
                  class="mr-3"
                  style="margin-top: 3px"
                  size="19"
                >
                  mdi-link-variant-off
                </v-icon>
                <div>
                  <div class="font-weight-bold warning--text text--darken-2">
                    Couldn't connect your Google account
                  </div>
                  <div class="warning--text text--darken-2">
                    We couldn't link your Google sign-in to your existing
                    account. Please sign in with your email and password and try
                    again.
                  </div>
                </div>
              </v-card-text>
            </div>
          </v-slide-y-transition>
          <v-slide-y-transition appear>
            <div v-if="wasSigninUnavailable" class="px-4 mb-3">
              <v-card-text class="notice-warn d-flex align-start pb-5 px-5">
                <v-icon
                  color="warning darken-2"
                  class="mr-3"
                  style="margin-top: 3px"
                  size="19"
                >
                  mdi-alert-circle-outline
                </v-icon>
                <div>
                  <div class="font-weight-bold warning--text text--darken-2">
                    We couldn't sign you in with Google
                  </div>
                  <div class="warning--text text--darken-2">
                    If your account was deactivated, contact your administrator.
                    Otherwise, sign in with your email and password.
                  </div>
                </div>
              </v-card-text>
            </div>
          </v-slide-y-transition>
          <v-slide-y-transition appear>
            <div v-if="wasBooted" class="px-4 mb-3">
              <v-card-text class="notice-warn d-flex align-start pb-5 px-5">
                <!--  -->
                <v-icon
                  color="warning darken-2"
                  class="mr-3"
                  style="margin-top: 3px"
                  size="19"
                >
                  mdi-laptop-account
                </v-icon>
                <div>
                  <div class="font-weight-bold warning--text text--darken-2">
                    You're signed in on another device
                  </div>
                  <div class="warning--text text--darken-2">
                    For security, your account can only be signed in on one
                    device at a time.
                    <!-- prettier-ignore -->
                    <!-- <span>
                    <a
                      href="https://www.mtmpro.com/legal/terms-of-service#4"
                      class="underline"
                      target="_blank"
                    >Terms of Service</a><v-icon
                      size="13"
                      color="grey"
                      class="ml-1"
                      :class="theme === 'ad' ? 'ad-icon-color' : ''"
                    >
                      mdi-open-in-new
                    </v-icon>
                  </span> -->
                  </div>
                </div>
              </v-card-text>
            </div>
          </v-slide-y-transition>
          <v-card-text>
            <div class="d-flex justify-center mb-6">
              <div class="d-flex align-center">
                <img
                  src="/favico.png"
                  width="54"
                  style="
                    image-rendering: -webkit-optimize-contrast;
                    width: 44px;
                    margin-right: 15px;
                  "
                />
                <div class="d-flex">
                  <div
                    style="
                      font-family: 'Montserrat';
                      color: #000000;
                      font-size: 24px;
                      letter-spacing: 0.12rem;
                      font-weight: 400;
                    "
                  >
                    MTM
                  </div>
                  <div
                    style="
                      font-family: 'Montserrat';
                      color: #000000;
                      font-size: 24px;
                      letter-spacing: 0.12rem;
                      font-weight: 300;
                    "
                  >
                    PRO
                  </div>
                </div>
              </div>
            </div>

            <div>
              <v-btn
                block
                depressed
                large
                :loading="googleLoading"
                :disabled="loading"
                @click="signInWithGoogle"
              >
                <img
                  src="@/assets/imgs/google-icon.png"
                  width="18"
                  class="google-logo"
                  alt="Google Logo"
                />
                Sign in with Google
              </v-btn>
            </div>

            <div class="d-flex align-center mt-4 mb-2">
              <v-divider></v-divider>
              <div class="mx-2 grey--text">or</div>
              <v-divider></v-divider>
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
                  :rules="[rules.required, rules.email]"
                  @keyup.enter="handleSignIn"
                  autocomplete="username"
                  validate-on-blur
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
                  validate-on-blur
                />
              </v-form>
            </div>

            <v-btn
              :loading="loading"
              :disabled="loading"
              @click="handleSignIn()"
              tabindex="5"
              class="mt-4 sign-in"
              color="primary"
              block
              large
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
        googleLoading: false,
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
      wasSessionExpired(): boolean {
        return this.$route.query.reason === 'session_expired';
      },
      wasGoogleNoAccount(): boolean {
        return this.$route.query.reason === 'google_no_account';
      },
      wasLinkFailed(): boolean {
        return this.$route.query.reason === 'account_link_failed';
      },
      wasSigninUnavailable(): boolean {
        return this.$route.query.reason === 'signin_unavailable';
      },
      returnTo(): string {
        const q = this.$route.query.returnTo;
        if (!q || typeof q !== 'string') return '/';
        // Only allow same-origin paths to prevent open redirects.
        if (!q.startsWith('/') || q.startsWith('//')) return '/';
        if (q.startsWith('/signin')) return '/';
        return q;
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
      signInWithGoogle() {
        this.googleLoading = true;
        this.$auth.auth0Client.authorize({
          connection: 'google-oauth2',
          responseType: 'token id_token',
          scope:
            'openid profile email address phone read:users read:user_idp_tokens update:users read:users_app_metadata',
          // Comes back as authResult.appState (never in the URL), so
          // onRedirectCallback gets a real target instead of guessing one.
          appState: { targetUrl: this.returnTo },
        });
      },
      async handleSignIn() {
        // 1. Validates ALL rules (required AND email format)
        if (!this.$refs.form.validate()) {
          return;
        }

        // 2. We DELETED the old manual email check here!

        this.loading = true;
        try {
          await this.$auth.loginWithCredentials(
            this.email,
            this.password,
            this.returnTo
          );
        } catch (error) {
          console.log(error);

          let displayMessage =
            'An unexpected error occurred. Please try again.';

          if (error.description === 'Wrong email or password.') {
            displayMessage = 'The email or password you entered is incorrect.';
          } else if (
            error.description &&
            error.description.includes('Invalid request body')
          ) {
            displayMessage =
              'Please ensure all fields are filled out properly.';
          } else if (error.description) {
            displayMessage = error.description;
          }

          this.openSnackbar({
            message: displayMessage,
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
  .sign-in {
    text-transform: uppercase;
    letter-spacing: 0.08rem !important;
    font-weight: 300;
    &:not(.v-btn--disabled) {
      background-color: #706d62 !important;
      border-color: var(--v-primary-base) !important;
      border-width: 2px;
      border-style: solid;
      background: linear-gradient(0deg, #847f71, #5f5d52);
      &:hover::before {
        opacity: 0.08 !important;
      }
    }
  }
  .bg-image {
    background-size: cover;
    background-position: center center;
  }

  .container::v-deep {
    max-width: -webkit-fill-available;
    height: -webkit-fill-available;
  }

  .onboarding-image {
    position: relative;
    overflow: hidden;
    background-color: #1a1a1a;
  }

  .onboarding-image-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
  }

  .google-logo {
    margin-right: 8px;
    image-rendering: -webkit-optimize-contrast;
  }
</style>
