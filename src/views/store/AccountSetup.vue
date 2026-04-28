<template>
  <v-container fluid class="pa-0 fill-height">
    <v-row no-gutters style="min-height: 100vh">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        lg="4"
        class="onboarding-image"
      ></v-col>

      <v-col
        cols="12"
        md="6"
        lg="8"
        class="d-flex align-center justify-center white py-12"
      >
        <div style="width: 100%; max-width: 480px">
          <v-expansion-panels v-model="panel" readonly>
            <v-expansion-panel>
              <v-expansion-panel-header>
                <v-card-title class="pt-1 pb-0 px-0">
                  <span class="step-number">1</span>
                  Create Your Free Account
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-card-text class="pt-2 px-0 pb-1">
                  <v-card-text
                    class="notice-info notice-info-text explainer mb-8 py-3 px-4"
                  >
                    MTMPRO is for MTM and bespoke retail businesses only. Please
                    sign up with a work email or company account.
                  </v-card-text>

                  <div>
                    <v-btn
                      block
                      depressed
                      large
                      :loading="isGoogleLoading"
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
                    <v-expand-transition>
                      <v-card-text
                        v-if="showFreeEmailBanner"
                        class="notice-error error--text text--darken-1 explainer mt-4 mb-5 py-3 px-4"
                      >
                        Thanks for your interest! To protect our community and
                        product, we currently only accept registrations from
                        company email domains.
                      </v-card-text>
                    </v-expand-transition>
                  </div>

                  <div class="d-flex align-center mt-4 mb-5">
                    <v-divider></v-divider>
                    <div class="mx-2 grey--text">or</div>
                    <v-divider></v-divider>
                  </div>

                  <v-row>
                    <v-col>
                      <v-text-field
                        v-model="form.firstName"
                        label="First Name"
                        outlined
                        hide-details
                        :error="errors.firstName"
                        @input="errors.firstName = false"
                      ></v-text-field>
                    </v-col>
                    <v-col>
                      <v-text-field
                        v-model="form.lastName"
                        label="Last Name"
                        outlined
                        hide-details
                        :error="errors.lastName"
                        @input="errors.lastName = false"
                      ></v-text-field>
                    </v-col>
                  </v-row>

                  <v-text-field
                    v-model="form.email"
                    label="Email"
                    outlined
                    hide-details
                    :error="domainError || errors.email"
                    class="mb-1 mt-6"
                    @input="clearEmailErrors"
                    @blur="validateEmailDomain"
                  ></v-text-field>

                  <v-expand-transition>
                    <v-card-text
                      v-if="domainError"
                      class="notice-error error--text text--darken-1 explainer mt-4 mb-8 py-3 px-4"
                    >
                      Thanks for your interest! To protect our community and
                      product, we currently only accept registrations from
                      company email domains.
                    </v-card-text>
                  </v-expand-transition>

                  <v-menu
                    v-model="showPasswordChecker"
                    transition="slide-y-transition"
                    bottom
                    right
                    offset-x
                    offset-y
                    nudge-bottom="2"
                    nudge-left="250px"
                    :close-on-content-click="false"
                    :open-on-click="false"
                    :close-on-click="false"
                    :close-on-focus="false"
                    max-width="250"
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-text-field
                        v-bind="attrs"
                        v-on="on"
                        v-model="form.password"
                        label="Password"
                        outlined
                        hide-details
                        data-private
                        autocomplete="new-password"
                        :type="showPassword ? 'text' : 'password'"
                        :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                        :error="errors.password"
                        :class="{ 'mt-6': !domainError }"
                        @click:append="toggleShowPassword"
                        @input="handlePasswordInput"
                        @focus="showPasswordChecker = true"
                        @blur="handlePasswordBlur"
                      ></v-text-field>
                    </template>

                    <PasswordChecker
                      :contains_lowercase="contains_lowercase"
                      :contains_uppercase="contains_uppercase"
                      :contains_number="contains_number"
                      :contains_eight_characters="contains_eight_characters"
                      :contains_special="contains_special"
                    />
                  </v-menu>

                  <div class="mt-6 grey--text text--darken-3 explainer">
                    By continuing with Google or email, you agree to our
                    <!-- prettier-ignore -->
                    <span>
                      <a
                        href="https://www.mtmpro.com/legal/terms-of-service"
                        target="_blank"
                        class="underline"
                      >
                        Terms of Service
                      </a>
                    </span>
                    and
                    <!-- prettier-ignore -->
                    <span>
                      <a
                        href="https://www.mtmpro.com/legal/privacy-policy"
                        target="_blank"
                        class="underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </div>

                  <v-expand-transition>
                    <v-card-text
                      v-if="apiError"
                      class="notice-error error--text text--darken-1 explainer mt-4 py-3 px-4"
                    >
                      {{ apiError }}
                    </v-card-text>
                  </v-expand-transition>

                  <div class="mt-6">
                    <v-btn
                      color="primary"
                      depressed
                      :loading="isSendingCode"
                      @click="validateAndContinue"
                    >
                      Continue
                    </v-btn>
                  </div>
                </v-card-text>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel :disabled="panel < 1">
              <v-expansion-panel-header>
                <v-card-title class="py-1 px-0">
                  <span class="step-number">2</span>
                  Business Details
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <div style="position: relative">
                  <v-text-field
                    v-model="business.name"
                    label="Business Name"
                    outlined
                    hide-details
                    :error="businessErrors.name"
                    :loading="isSearchingPlaces"
                    @input="onBusinessNameInput"
                    @blur="hidePlacesDelayed"
                    autocomplete="off"
                  ></v-text-field>
                  <v-card
                    v-if="placesResults.length > 0 && showPlacesDropdown"
                    class="places-dropdown"
                    elevation="4"
                  >
                    <v-list dense>
                      <v-list-item
                        v-for="(place, i) in placesResults"
                        :key="i"
                        @mousedown.prevent="selectPlace(place)"
                      >
                        <v-list-item-content>
                          <v-list-item-title>
                            {{ place.name }}
                          </v-list-item-title>
                          <v-list-item-subtitle class="caption">
                            {{ place.address }}
                          </v-list-item-subtitle>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </v-card>
                </div>
                <v-text-field
                  v-model="business.address"
                  label="Business Address"
                  outlined
                  hide-details
                  class="mt-6"
                  :error="businessErrors.address"
                  @input="businessErrors.address = false"
                ></v-text-field>
                <v-text-field
                  v-model="business.website"
                  label="Website"
                  outlined
                  hide-details
                  prefix="https://"
                  class="mt-6"
                  :error="businessErrors.website"
                  @input="businessErrors.website = false"
                ></v-text-field>

                <v-expand-transition>
                  <v-card-text
                    v-if="businessError"
                    class="notice-error error--text text--darken-1 explainer mt-4 py-3 px-4"
                  >
                    {{ businessError }}
                  </v-card-text>
                </v-expand-transition>

                <v-card-text
                  class="notice-info notice-info-text explainer mt-6 mb-4 py-3 px-4"
                >
                  MTM and Bespoke Retail businesses only. Please sign up with a
                  work email or company account. Personal or non-business
                  domains may be subject to account restrictions.
                </v-card-text>

                <div class="d-flex mt-4">
                  <v-btn text class="mr-2" @click="panel = 0">Previous</v-btn>
                  <v-btn
                    color="primary"
                    depressed
                    :loading="isSavingBusiness"
                    @click="validateAndSaveBusinessDetails"
                  >
                    Continue
                  </v-btn>
                </div>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel :disabled="panel < 2">
              <v-expansion-panel-header class="font-weight-bold">
                <v-card-title class="py-1 px-0">
                  <span class="step-number">3</span>
                  Finalize
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <div>
                  All set! Click the button below to finish the setup and enter
                  your dashboard.
                </div>

                <div class="d-flex align-center mt-4">
                  <v-btn text @click="panel = 1">Previous</v-btn>
                  <v-spacer></v-spacer>
                  <v-btn color="success" depressed large>
                    Finish Onboarding
                  </v-btn>
                </div>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>
      </v-col>
    </v-row>

    <v-dialog v-model="showOtpModal" max-width="450" persistent>
      <v-card class="pa-2">
        <v-card-title>Verify Your Email</v-card-title>
        <v-card-text class="pt-0">
          <p class="mb-5">
            We sent a 6-digit code to
            <strong>{{ form.email }}</strong>
            . Please enter it below to confirm your account.
          </p>
          <div class="d-flex justify-center mb-7">
            <v-btn :href="gmailSniperLink" target="_blank" large>
              <img
                src="@/assets/imgs/gmail-icon.png"
                width="22"
                class="gmail-logo"
                alt="Gmail Logo"
              />
              Open Gmail
              <v-icon right size="16" color="grey lighten-1">
                mdi-open-in-new
              </v-icon>
            </v-btn>
          </div>

          <div class="d-flex justify-center px-4">
            <v-otp-input
              v-model="otpCode"
              ref="otp"
              length="6"
              type="number"
              @finish="verifyOtp"
            ></v-otp-input>
          </div>
        </v-card-text>

        <v-card-actions class="px-6 pb-4 pt-0 d-block">
          <v-alert v-if="otpError" type="error" dense text class="mb-4">
            {{ otpError }}
          </v-alert>

          <div class="text-center mb-4">
            <span class="grey--text text--darken-1 caption">
              Didn't receive it?
            </span>
            <v-btn
              text
              small
              color="primary"
              :disabled="resendCooldown > 0 || isVerifying"
              @click="resendOtp"
            >
              {{
                resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : 'Resend code'
              }}
            </v-btn>
          </div>

          <div class="d-flex">
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              depressed
              :loading="isVerifying"
              :disabled="otpCode.length !== 6"
              @click="verifyOtp"
            >
              Verify Email
            </v-btn>
            <v-btn
              text
              color="grey darken-1"
              class="ml-2"
              @click="showOtpModal = false"
              :disabled="isVerifying"
            >
              Cancel
            </v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts">
  import { isBusinessEmail } from '@/utils/emailValidation';
  import PasswordChecker from '@/components/utility/PasswordChecker.vue';

  const SPECIALS_REGEX = /[!@#$%^&*]/;

  export default {
    name: 'AccountSetup',
    components: {
      PasswordChecker,
    },
    data() {
      return {
        panel: 0,
        form: {
          firstName: '',
          lastName: '',
          email: '',
          password: '',
        },
        domainError: false,
        errors: {
          firstName: false,
          lastName: false,
          email: false,
          password: false,
        },

        showPasswordChecker: false,
        showPassword: false,
        contains_eight_characters: false,
        contains_number: false,
        contains_uppercase: false,
        contains_lowercase: false,
        contains_special: false,

        showOtpModal: false,
        otpCode: '',
        isVerifying: false,
        otpError: '',
        resendCooldown: 0,
        verificationToken: null,
        isSendingCode: false,
        showFreeEmailBanner: false,
        isGoogleLoading: false,
        apiError: '',

        business: {
          name: '',
          address: '',
          website: '',
        },
        businessErrors: {
          name: false,
          address: false,
          website: false,
        },
        businessError: '',
        isSavingBusiness: false,
        placesResults: [],
        showPlacesDropdown: false,
        isSearchingPlaces: false,
        placesDebounceTimer: null,
      };
    },
    watch: {
      showOtpModal(isOpen) {
        if (isOpen) {
          this.otpError = '';
          this.otpCode = '';
          setTimeout(() => {
            if (this.$refs.otp) {
              this.$refs.otp.focus();
            }
          }, 150);
        } else {
          this.stopResendTimer();
        }
      },
    },
    computed: {
      passwordIsComplex(): boolean {
        return (
          this.contains_lowercase &&
          this.contains_uppercase &&
          this.contains_number &&
          this.contains_special &&
          this.contains_eight_characters
        );
      },
      gmailSniperLink(): string {
        if (!this.form.email) return 'https://mail.google.com';
        const safeEmail = encodeURIComponent(this.form.email);
        return `https://mail.google.com/mail/u/${safeEmail}/#search/from%3A%40mtmpro.com+in%3Aanywhere+newer_than%3A1d`;
      },
    },
    beforeDestroy() {
      if (this.placesDebounceTimer) {
        clearTimeout(this.placesDebounceTimer);
      }
    },
    methods: {
      signInWithGoogle() {
        this.showFreeEmailBanner = false;
        this.apiError = '';
        this.isGoogleLoading = true;

        this.$auth.auth0Client.popup.authorize(
          {
            connection: 'google-oauth2',
            redirectUri: window.location.origin + '/create-account',
            responseType: 'token id_token',
            scope: 'openid profile email',
          },
          (err, authResult) => {
            this.isGoogleLoading = false;
            if (err) {
              if (err.error !== 'access_denied') {
                this.apiError = 'Google sign-in failed. Please try again.';
              }
              return;
            }
            const email = authResult.idTokenPayload?.email || '';
            if (!isBusinessEmail(email)) {
              this.showFreeEmailBanner = true;
              return;
            }
            this.form.firstName = authResult.idTokenPayload.given_name || '';
            this.form.lastName = authResult.idTokenPayload.family_name || '';
            this.form.email = email;
            this.panel = 1;
          }
        );
      },

      clearEmailErrors() {
        this.domainError = false;
        this.errors.email = false;
      },
      validateEmailDomain() {
        if (!this.form.email) {
          return true;
        }

        if (!isBusinessEmail(this.form.email)) {
          this.domainError = true;
          return false;
        }

        return true;
      },

      toggleShowPassword() {
        this.showPassword = !this.showPassword;
        this.showPasswordChecker = true;
      },
      handlePasswordInput() {
        this.errors.password = false;
        const pw = this.form.password || '';
        this.contains_lowercase = /[a-z]/.test(pw);
        this.contains_uppercase = /[A-Z]/.test(pw);
        this.contains_number = /\d/.test(pw);
        this.contains_special = SPECIALS_REGEX.test(pw);
        this.contains_eight_characters = pw.length >= 8;
      },
      handlePasswordBlur() {
        requestAnimationFrame(() => {
          const menuEl = document.querySelector(
            '.v-menu__content.menuable__content__active'
          );
          if (menuEl && menuEl.contains(document.activeElement)) return;
          this.showPasswordChecker = false;
        });
      },

      async validateAndContinue() {
        let isValid = true;

        this.errors = {
          firstName: false,
          lastName: false,
          email: false,
          password: false,
        };
        this.domainError = false;
        this.apiError = '';

        if (!this.form.firstName.trim()) {
          this.errors.firstName = true;
          isValid = false;
        }
        if (!this.form.lastName.trim()) {
          this.errors.lastName = true;
          isValid = false;
        }

        if (!this.form.password || !this.passwordIsComplex) {
          this.errors.password = true;
          isValid = false;
        }

        if (!this.form.email.trim()) {
          this.errors.email = true;
          isValid = false;
        }

        let isDomainValid = true;
        if (this.form.email.trim()) {
          isDomainValid = this.validateEmailDomain();
        }

        if (!isValid || !isDomainValid) {
          return;
        }

        this.isSendingCode = true;
        this.apiError = '';

        try {
          const { data: status } = await this.$http.post(
            '/stores/user/self-register/check-status',
            { email: this.form.email }
          );

          if (status.emailVerified) {
            this.verificationToken = status.token;
            this.form.firstName = status.firstName || this.form.firstName;
            this.form.lastName = status.lastName || this.form.lastName;

            if (status.businessName && status.businessAddress) {
              this.business.name = status.businessName;
              this.business.address = status.businessAddress;
              this.business.website = status.website || '';
              this.panel = 2;
            } else {
              this.panel = 1;
            }
            this.isSendingCode = false;
            return;
          }
        } catch {
          // No existing registration — proceed with initiate
        }

        await this.sendVerificationCode();
      },

      async sendVerificationCode() {
        this.isSendingCode = true;
        this.apiError = '';
        try {
          await this.$http.post('/stores/user/self-register/initiate', {
            firstName: this.form.firstName,
            lastName: this.form.lastName,
            email: this.form.email,
          });
          this.showOtpModal = true;
          this.startResendTimer();
        } catch (err) {
          this.apiError =
            err.response?.data?.message ||
            'Failed to send verification code. Please try again.';
        } finally {
          this.isSendingCode = false;
        }
      },

      startResendTimer() {
        this.resendCooldown = 60;
        this._resendInterval = setInterval(() => {
          this.resendCooldown -= 1;
          if (this.resendCooldown <= 0) {
            this.stopResendTimer();
          }
        }, 1000);
      },

      stopResendTimer() {
        if (this._resendInterval) {
          clearInterval(this._resendInterval);
          this._resendInterval = null;
        }
        this.resendCooldown = 0;
      },

      async verifyOtp() {
        if (this.otpCode.length !== 6) return;

        this.isVerifying = true;
        this.otpError = '';

        try {
          const res = await this.$http.post(
            '/stores/user/self-register/verify-otp',
            {
              email: this.form.email,
              code: this.otpCode,
            }
          );
          this.verificationToken = res.data.token;
          this.showOtpModal = false;
          this.panel = 1;
        } catch (err) {
          const status = err.response?.status;
          if (status === 410) {
            this.otpError = 'Code expired. Please request a new one.';
          } else {
            this.otpError =
              err.response?.data?.message || 'Invalid code. Please try again.';
          }
          this.otpCode = '';
          this.$nextTick(() => {
            if (this.$refs.otp) this.$refs.otp.focus();
          });
        } finally {
          this.isVerifying = false;
        }
      },

      async resendOtp() {
        try {
          await this.$http.post('/stores/user/self-register/resend-otp', {
            email: this.form.email,
          });
          this.otpError = '';
          this.otpCode = '';
          this.startResendTimer();
          this.$store.commit('snackbar/showMessage', {
            content: 'Verification code resent.',
            color: 'success',
          });
        } catch (err) {
          this.otpError =
            err.response?.data?.message ||
            'Failed to resend code. Please try again.';
        }
      },

      onBusinessNameInput(val) {
        this.businessErrors.name = false;
        if (this.placesDebounceTimer) {
          clearTimeout(this.placesDebounceTimer);
        }
        if (!val || val.trim().length < 2) {
          this.placesResults = [];
          this.showPlacesDropdown = false;
          return;
        }
        this.placesDebounceTimer = setTimeout(() => {
          this.fetchPlaces(val.trim());
        }, 350);
      },

      async fetchPlaces(query) {
        this.isSearchingPlaces = true;
        try {
          const { data } = await this.$http.post(
            '/stores/user/self-register/search-places',
            { query }
          );
          this.placesResults = data.results || [];
          this.showPlacesDropdown = this.placesResults.length > 0;
        } catch {
          this.placesResults = [];
          this.showPlacesDropdown = false;
        } finally {
          this.isSearchingPlaces = false;
        }
      },

      selectPlace(place) {
        this.business.name = place.name;
        if (place.address) {
          this.business.address = place.address;
          this.businessErrors.address = false;
        }
        if (place.website) {
          this.business.website = place.website;
          this.businessErrors.website = false;
        }
        this.placesResults = [];
        this.showPlacesDropdown = false;
      },

      hidePlacesDelayed() {
        setTimeout(() => {
          this.showPlacesDropdown = false;
        }, 200);
      },

      async validateAndSaveBusinessDetails() {
        this.businessError = '';
        this.businessErrors = { name: false, address: false, website: false };

        let isValid = true;
        if (!this.business.name.trim()) {
          this.businessErrors.name = true;
          isValid = false;
        }
        if (!this.business.address.trim()) {
          this.businessErrors.address = true;
          isValid = false;
        }
        if (!isValid) return;

        this.isSavingBusiness = true;

        try {
          if (this.business.website.trim()) {
            const { data } = await this.$http.post(
              '/stores/user/self-register/validate-website',
              { url: this.business.website.trim() }
            );
            if (!data.valid) {
              this.businessError = data.reason;
              this.businessErrors.website = true;
              this.isSavingBusiness = false;
              return;
            }
          }

          await this.$http.post(
            '/stores/user/self-register/save-business-details',
            {
              token: this.verificationToken,
              businessName: this.business.name.trim(),
              businessAddress: this.business.address.trim(),
              website: this.business.website.trim() || '',
            }
          );

          this.panel = 2;
        } catch (err) {
          this.businessError =
            err.response?.data?.message ||
            'Failed to save business details. Please try again.';
        } finally {
          this.isSavingBusiness = false;
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .fill-height {
    min-height: 100vh;
  }

  .onboarding-image {
    background-size: cover;
    background-position: center center;
    background-image: url('/public/bg_basted.webp');
    height: 100vh;
    position: sticky;
    top: 0;
  }

  .v-expansion-panel::v-deep {
    border-radius: $card-border-radius !important;
    .v-expansion-panel-header {
      cursor: default;
      .v-card__title {
        color: #a2a1a1 !important;
      }
      .step-number {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background-color: #f5f5f5;
        color: #b3b3b3;
        font-size: 16px;
        font-weight: 500;
        margin-right: 12px;
      }
      &.v-expansion-panel-header--active {
        background-color: white;
        color: black;

        .v-card__title {
          color: #000 !important;
          .step-number {
            background-color: #1976d2;
            color: white;
          }
        }
      }
    }

    .v-expansion-panel--disabled .v-expansion-panel-content__wrap {
      padding: 16px 24px;
    }

    &.v-expansion-panel--active:not(:first-child),
    &.v-expansion-panel--active + .v-expansion-panel {
      margin-top: 32px;
    }
    &.v-expansion-panel--active {
      -webkit-box-shadow: rgba(0, 0, 0, 0.15) 0px 5px 15px 0px !important;
      box-shadow: rgba(0, 0, 0, 0.15) 0px 5px 15px 0px !important;
    }
  }
  .google-logo {
    margin-right: 8px;
    image-rendering: -webkit-optimize-contrast;
  }
  .gmail-logo {
    margin-right: 8px;
    image-rendering: -webkit-optimize-contrast;
  }
  ::v-deep .v-text-field.v-text-field--enclosed .v-text-field__details {
    margin-bottom: 0px !important;
  }
  .places-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 10;
    max-height: 260px;
    overflow-y: auto;
  }
</style>
