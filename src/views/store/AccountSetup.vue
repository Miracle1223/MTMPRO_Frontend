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
                    <v-btn block depressed large>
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

                  <div class="mt-6">
                    <v-btn
                      color="primary"
                      depressed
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
                <v-text-field label="Business Name" outlined></v-text-field>
                <v-text-field label="Business Address" outlined></v-text-field>
                <v-text-field
                  label="Website"
                  outlined
                  prefix="https://"
                ></v-text-field>
                <v-card-text
                  class="notice-info notice-info-text explainer mb-8 py-3 px-4"
                >
                  MTM and Bespoke Retail businesses only. Please sign up with a
                  work email or company account. Personal or non-business
                  domains may be subject to account restrictions.
                </v-card-text>

                <div class="pb-1">
                  <v-switch
                    label="Email Notifications"
                    color="primary"
                    dense
                  ></v-switch>
                  <v-switch
                    label="Desktop Alerts"
                    color="primary"
                    dense
                  ></v-switch>

                  <div class="d-flex mt-4">
                    <v-btn text class="mr-2" @click="panel = 0">Previous</v-btn>
                    <v-btn color="primary" depressed @click="panel = 2">
                      Continue
                    </v-btn>
                  </div>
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

        <v-card-actions class="px-6 pb-6 pt-2">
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
            @click="showOtpModal = false"
            :disabled="isVerifying"
          >
            Cancel
          </v-btn>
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
      };
    },
    watch: {
      showOtpModal(isOpen) {
        if (isOpen) {
          setTimeout(() => {
            if (this.$refs.otp) {
              this.$refs.otp.focus();
            }
          }, 150);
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
    methods: {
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

      validateAndContinue() {
        let isValid = true;

        this.errors = {
          firstName: false,
          lastName: false,
          email: false,
          password: false,
        };
        this.domainError = false;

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

        this.showOtpModal = true;
      },

      async verifyOtp() {
        if (this.otpCode.length !== 6) return;

        this.isVerifying = true;

        try {
          await new Promise((resolve) => setTimeout(resolve, 1000));

          this.showOtpModal = false;
          this.otpCode = '';
          this.panel = 1;
        } catch (error) {
          console.error('Invalid OTP', error);
        } finally {
          this.isVerifying = false;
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
</style>
