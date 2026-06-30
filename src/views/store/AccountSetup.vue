<template>
  <v-container fluid class="pa-0 fill-height">
    <v-row no-gutters style="min-height: 100vh" class="background-color-grey">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        lg="3"
        class="onboarding-image pa-0"
      >
        <img class="onboarding-image-bg" src="/bg_basted.webp" alt="" />
      </v-col>

      <v-col
        cols="12"
        md="6"
        lg="6"
        class="d-flex align-center justify-center py-12"
      >
        <div
          class="account-setup-expansion"
          style="width: 100%; max-width: 480px"
        >
          <v-expansion-panels v-model="panel" readonly>
            <v-expansion-panel>
              <v-expansion-panel-header>
                <v-card-title class="pt-1 pb-0 px-0">
                  <span
                    class="step-number"
                    :class="{ 'step-number--complete': isStepComplete(0) }"
                  >
                    <v-icon
                      v-if="isStepComplete(0)"
                      size="14"
                      color="white"
                      class="step-number__check"
                    >
                      mdi-check
                    </v-icon>
                    <template v-else>1</template>
                  </span>
                  Create Your Free Account
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-card-text class="pt-0 px-0 pb-1">
                  <div class="explainer mb-8 grey--text text--darken-1">
                    Please sign up with a work email or a Google company
                    account.
                  </div>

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
                      Sign up with Google
                    </v-btn>
                    <v-expand-transition>
                      <v-card-text
                        v-if="showFreeEmailBanner"
                        class="notice-error error--text text--darken-1 explainer mt-4 mb-5 py-3 px-4"
                      >
                        Thanks for your interest! We currently only accept
                        registrations from company email domains.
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
                    :error="domainError || errors.email || emailFormatError"
                    class="mb-1 mt-3"
                    @input="clearEmailErrors"
                    @blur="validateEmailDomain"
                  ></v-text-field>

                  <v-expand-transition>
                    <v-card-text
                      v-if="domainError"
                      class="notice-error error--text text--darken-1 explainer mt-4 mb-8 py-3 px-4"
                    >
                      Thanks for your interest! We currently only accept
                      registrations from company email domains.
                    </v-card-text>
                  </v-expand-transition>

                  <v-expand-transition>
                    <v-card-text
                      v-if="emailFormatError"
                      class="notice-error error--text text--darken-1 explainer mt-4 mb-8 py-3 px-4"
                    >
                      Please enter a valid email address.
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
                        :class="{ 'mt-3': !domainError && !emailFormatError }"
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

                  <div class="mt-8 grey--text text--darken-3 explainer">
                    By continuing with Google or email, you agree to our
                    <!-- prettier-ignore -->
                    <span>
                      <a
                        href="https://www.mtmpro.com/legal/terms-of-service"
                        target="_blank"
                        class="underline"
                      >Terms of Service</a></span>
                    and
                    <!-- prettier-ignore -->
                    <span>
                      <a
                        href="https://www.mtmpro.com/legal/privacy-policy"
                        target="_blank"
                        class="underline"
                      >Privacy Policy</a>.</span>
                  </div>

                  <v-expand-transition>
                    <v-card-text
                      v-if="apiError"
                      class="notice-error error--text text--darken-1 explainer mt-2 py-3 px-4"
                    >
                      {{ apiError }}
                    </v-card-text>
                  </v-expand-transition>

                  <v-expand-transition>
                    <v-card-text
                      v-if="accountExists"
                      class="notice-error error--text text--darken-1 explainer mt-2 py-3 px-4"
                    >
                      Another account with this domain name already exists.
                      Please
                      <router-link to="/signin" class="underline">
                        sign in
                      </router-link>
                      or contact support for more information.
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
                  <span
                    class="step-number"
                    :class="{ 'step-number--complete': isStepComplete(1) }"
                  >
                    <v-icon
                      v-if="isStepComplete(1)"
                      size="14"
                      color="white"
                      class="step-number__check"
                    >
                      mdi-check
                    </v-icon>
                    <template v-else>2</template>
                  </span>
                  Business Details
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-text-field
                  v-model="business.name"
                  label="Business Name"
                  outlined
                  hide-details
                  :error="businessErrors.name"
                  @input="businessErrors.name = false"
                  autocomplete="off"
                  autofocus
                ></v-text-field>

                <v-text-field
                  v-model="business.website"
                  label="Website"
                  outlined
                  hide-details
                  prefix="https://"
                  class="mt-3"
                  :error="businessErrors.website"
                  :loading="isValidatingWebsite"
                  @input="onWebsiteInput"
                  @blur="validateWebsiteField"
                ></v-text-field>
                <v-expand-transition>
                  <v-card-text
                    v-if="websiteError"
                    class="notice-error error--text text--darken-1 explainer mt-2 py-3 px-4"
                  >
                    {{ websiteError }}
                  </v-card-text>
                </v-expand-transition>

                <v-card-subtitle class="caps mt-4 px-0 pb-3">
                  Business Address
                </v-card-subtitle>

                <div style="position: relative">
                  <v-text-field
                    v-model="business.street1"
                    label="Street Address Line 1"
                    outlined
                    hide-details
                    :error="businessErrors.street1"
                    :loading="isSearchingPlaces"
                    @input="onStreetAddressInput"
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
                  v-model="business.street2"
                  label="Street Address Line 2 (optional)"
                  outlined
                  hide-details
                  class="mt-3"
                  autocomplete="off"
                ></v-text-field>

                <v-row dense class="mt-2">
                  <v-col cols="12" sm="7">
                    <v-text-field
                      v-model="business.city"
                      :label="addressLabels.city"
                      outlined
                      hide-details
                      :error="businessErrors.city"
                      autocomplete="off"
                      @input="businessErrors.city = false"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="5">
                    <v-text-field
                      v-model="business.state"
                      :label="addressLabels.state"
                      outlined
                      hide-details
                      :error="businessErrors.state"
                      autocomplete="off"
                      @input="businessErrors.state = false"
                    ></v-text-field>
                  </v-col>
                </v-row>

                <v-row dense class="mt-2">
                  <v-col cols="12" sm="5">
                    <v-text-field
                      v-model="business.zipcode"
                      :label="addressLabels.zip"
                      outlined
                      hide-details
                      :error="businessErrors.zipcode"
                      autocomplete="off"
                      @input="businessErrors.zipcode = false"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="7">
                    <v-autocomplete
                      v-model="business.country"
                      :items="countryOptions"
                      item-text="name"
                      item-value="code"
                      label="Country"
                      outlined
                      hide-details
                      :error="businessErrors.country"
                      autocomplete="off"
                      @input="businessErrors.country = false"
                    ></v-autocomplete>
                  </v-col>
                </v-row>

                <v-expand-transition>
                  <v-card-text
                    v-if="businessError"
                    class="notice-error error--text text--darken-1 explainer mt-4 py-3 px-4"
                  >
                    {{ businessError }}
                  </v-card-text>
                </v-expand-transition>

                <div class="d-flex mt-8 mb-1">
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
                  <span
                    class="step-number"
                    :class="{ 'step-number--complete': isStepComplete(2) }"
                  >
                    <v-icon
                      v-if="isStepComplete(2)"
                      size="14"
                      color="white"
                      class="step-number__check"
                    >
                      mdi-check
                    </v-icon>
                    <template v-else>3</template>
                  </span>
                  Activate Your Workspace
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-card-text class="pt-0 px-0 pb-1">
                  <div class="font-weight-bold mb-2 success--text">
                    <v-icon color="success">mdi-check</v-icon>
                    Your workspace is ready
                  </div>

                  <div class="mb-4 explainer">
                    For security, a payment method is required to activate your
                    workspace. Your card will not be charged unless you choose
                    to upgrade.
                  </div>

                  <div v-if="!isStripeLoaded" class="text-center py-4">
                    <v-progress-circular
                      color="grey lighten-1"
                      indeterminate
                      :size="40"
                      :width="2"
                    />
                    <div class="mt-2 caption">Loading payment form...</div>
                  </div>
                  <div v-show="isStripeLoaded">
                    <div class="d-flex align-center mt-8 mb-2 grey--text">
                      <v-icon size="17" class="mr-1" color="grey ">
                        mdi-lock
                      </v-icon>
                      Powered by
                      <img
                        src="@/assets/imgs/stripe.png"
                        alt="Stripe"
                        height="16px"
                        class="ml-1"
                        style="filter: saturate(0.8)"
                      />
                    </div>
                    <div class="mb-2">
                      <label class="stripe-label">
                        Card Number
                        <span class="stripe-required">*</span>
                      </label>
                      <div
                        id="card-number-element"
                        class="stripe-field-input"
                        :class="{ 'stripe-field-error': cardNumberError }"
                      ></div>
                      <div
                        v-if="cardNumberError"
                        class="stripe-error-message mt-1"
                      >
                        {{ cardNumberError }}
                      </div>
                    </div>
                    <div class="expiry-cvc-row mb-4">
                      <div class="expiry-field">
                        <label class="stripe-label">
                          Expiry Date
                          <span class="stripe-required">*</span>
                        </label>
                        <div
                          id="card-expiry-element"
                          class="stripe-field-input small-field"
                          :class="{ 'stripe-field-error': cardExpiryError }"
                        ></div>
                        <div
                          v-if="cardExpiryError"
                          class="stripe-error-message mt-1"
                        >
                          {{ cardExpiryError }}
                        </div>
                      </div>
                      <div class="cvc-field">
                        <label class="stripe-label">
                          CVC
                          <span class="stripe-required">*</span>
                        </label>
                        <div
                          id="card-cvc-element"
                          class="stripe-field-input small-field"
                          :class="{ 'stripe-field-error': cardCvcError }"
                        ></div>
                        <div
                          v-if="cardCvcError"
                          class="stripe-error-message mt-1"
                        >
                          {{ cardCvcError }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <v-expand-transition>
                    <v-card-text
                      v-if="completionError"
                      class="notice-error error--text text--darken-1 explainer mt-2 mb-4 py-3 px-4"
                    >
                      {{ completionError }}
                    </v-card-text>
                  </v-expand-transition>
                </v-card-text>

                <div class="d-flex align-center mt-4 mb-1">
                  <v-btn
                    text
                    @click="panel = 1"
                    :disabled="isCompletingRegistration"
                  >
                    Previous
                  </v-btn>
                  <v-btn
                    color="success"
                    dark
                    :loading="isCompletingRegistration"
                    @click="completeRegistration"
                    class="ml-2"
                  >
                    <!-- :disabled="!allCardFieldsComplete" -->
                    Activate and Start Exploring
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
          <div v-if="mailProviderButton" class="d-flex justify-center mb-7">
            <v-btn :href="mailProviderButton.href" target="_blank" large>
              <img
                v-if="mailProviderButton.icon === 'gmail'"
                src="@/assets/imgs/gmail-icon.png"
                width="22"
                class="gmail-logo"
                alt="Gmail Logo"
              />
              <v-icon v-else left color="blue darken-2">
                mdi-microsoft-outlook
              </v-icon>
              {{ mailProviderButton.label }}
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
  import { stripePromise } from '@/plugins/stripe';
  import PasswordChecker from '@/components/utility/PasswordChecker.vue';

  const SPECIALS_REGEX = /[!@#$%^&*]/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const ADMIN_AREA_LABEL_INCLUSIVE = 'State / Province / Region';
  const POSTAL_LABEL_INCLUSIVE = 'Postal Code';
  const CITY_LABEL_INCLUSIVE = 'City / Town';

  const C = (code, name, stateLabel, zipLabel) => ({
    code,
    name,
    stateLabel,
    zipLabel,
  });

  const COUNTRIES = [
    C('US', 'United States', 'State', 'Postal Code'),
    C('CA', 'Canada', 'Province', 'Postal Code'),
    C('GB', 'United Kingdom', 'County', 'Postcode'),
    C('IE', 'Ireland', 'County', 'Eircode'),
    C('AU', 'Australia', 'State', 'Postcode'),
    C('NZ', 'New Zealand', 'Region', 'Postcode'),
    C('AT', 'Austria', 'State', 'Postal Code'),
    C('BE', 'Belgium', 'Province', 'Postal Code'),
    C('BR', 'Brazil', 'State', 'CEP'),
    C('CH', 'Switzerland', 'Canton', 'Postal Code'),
    C('CN', 'China', 'Province', 'Postal Code'),
    C('CZ', 'Czechia', 'Region', 'Postal Code'),
    C('DE', 'Germany', 'State', 'Postal Code'),
    C('DK', 'Denmark', 'Region', 'Postal Code'),
    C('ES', 'Spain', 'Province', 'Postal Code'),
    C('FI', 'Finland', 'Region', 'Postal Code'),
    C('FR', 'France', 'Region', 'Postal Code'),
    C('HK', 'Hong Kong', 'District', 'Postal Code'),
    C('IL', 'Israel', 'District', 'Postal Code'),
    C('IN', 'India', 'State', 'PIN Code'),
    C('IT', 'Italy', 'Province', 'Postal Code'),
    C('JP', 'Japan', 'Prefecture', 'Postal Code'),
    C('KR', 'South Korea', 'Province', 'Postal Code'),
    C('MX', 'Mexico', 'State', 'Postal Code'),
    C('NL', 'Netherlands', 'Province', 'Postal Code'),
    C('NO', 'Norway', 'County', 'Postal Code'),
    C('PH', 'Philippines', 'Province', 'Postal Code'),
    C('PL', 'Poland', 'Voivodeship', 'Postal Code'),
    C('PT', 'Portugal', 'District', 'Postal Code'),
    C('SE', 'Sweden', 'County', 'Postal Code'),
    C('SG', 'Singapore', 'Region', 'Postal Code'),
    C('TR', 'Turkey', 'Province', 'Postal Code'),
    C('UA', 'Ukraine', 'Oblast', 'Postal Code'),
    C('ZA', 'South Africa', 'Province', 'Postal Code'),
    C('AE', 'United Arab Emirates', 'Emirate', 'Postal Code'),
    C('AR', 'Argentina', 'Province', 'Postal Code'),
    C('CL', 'Chile', 'Region', 'Postal Code'),
    C('CO', 'Colombia', 'Department', 'Postal Code'),
    C('MY', 'Malaysia', 'State', 'Postal Code'),
    C('TH', 'Thailand', 'Province', 'Postal Code'),
    C('VN', 'Vietnam', 'Province', 'Postal Code'),
    C('ID', 'Indonesia', 'Province', 'Postal Code'),
    C('EG', 'Egypt', 'Governorate', 'Postal Code'),
    C('SA', 'Saudi Arabia', 'Region', 'Postal Code'),
  ];

  const COUNTRY_ALIASES = {
    USA: 'US',
    'U.S.A.': 'US',
    'U.S.': 'US',
    'UNITED STATES OF AMERICA': 'US',
    UK: 'GB',
    'U.K.': 'GB',
    'GREAT BRITAIN': 'GB',
    ENGLAND: 'GB',
    SCOTLAND: 'GB',
    WALES: 'GB',
    'NORTHERN IRELAND': 'GB',
    'UNITED ARAB EMIRATES': 'AE',
    UAE: 'AE',
    'HONG KONG SAR': 'HK',
    'SOUTH KOREA': 'KR',
    'REPUBLIC OF KOREA': 'KR',
    KOREA: 'KR',
  };

  function matchCountry(token) {
    if (!token) return null;
    const key = token.trim().toUpperCase();
    const aliased = COUNTRY_ALIASES[key];
    if (aliased) {
      return COUNTRIES.find((c) => c.code === aliased) || null;
    }
    return (
      COUNTRIES.find(
        (c) => c.name.toUpperCase() === key || c.code.toUpperCase() === key
      ) || null
    );
  }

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
        emailFormatError: false,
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
        mailProvider: null,
        otpCode: '',
        isVerifying: false,
        otpError: '',
        resendCooldown: 0,
        verificationToken: null,
        isSendingCode: false,
        showFreeEmailBanner: false,
        isGoogleLoading: false,
        isGoogleSignup: false,
        apiError: '',
        accountExists: false,

        business: {
          name: '',
          website: '',
          street1: '',
          street2: '',
          city: '',
          state: '',
          zipcode: '',
          country: 'US',
        },
        businessErrors: {
          name: false,
          website: false,
          street1: false,
          city: false,
          state: false,
          zipcode: false,
          country: false,
        },
        businessError: '',
        websiteError: '',
        isValidatingWebsite: false,
        isSavingBusiness: false,
        placesResults: [],
        showPlacesDropdown: false,
        isSearchingPlaces: false,
        placesDebounceTimer: null,

        stripe: null,
        cardNumberElement: null,
        cardExpiryElement: null,
        cardCvcElement: null,
        cardNumberComplete: false,
        cardExpiryComplete: false,
        cardCvcComplete: false,
        cardNumberError: null,
        cardExpiryError: null,
        cardCvcError: null,
        isStripeLoaded: false,
        isCompletingRegistration: false,
        completionError: '',
      };
    },
    watch: {
      panel(newVal) {
        if (
          newVal === 1 &&
          !this.business.website &&
          this.form.email.includes('@')
        ) {
          // Prefill website with the step-1 domain and validate it.
          this.business.website = this.form.email.split('@')[1] || '';
          this.validateWebsiteField();
        }
        if (newVal === 2 && !this.stripe) {
          this.$nextTick(() => {
            setTimeout(() => this.initializeStripeElements(), 300);
          });
        }
      },
      showOtpModal(isOpen) {
        if (isOpen) {
          this.otpError = '';
          this.otpCode = '';
          this.detectMailProvider();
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
      allCardFieldsComplete(): boolean {
        return (
          this.cardNumberComplete &&
          this.cardExpiryComplete &&
          this.cardCvcComplete
        );
      },
      passwordIsComplex(): boolean {
        return (
          this.contains_lowercase &&
          this.contains_uppercase &&
          this.contains_number &&
          this.contains_special &&
          this.contains_eight_characters
        );
      },
      mailProviderButton(): {
        label: string;
        href: string;
        icon: string;
      } | null {
        if (!this.form.email || !this.form.email.includes('@')) return null;

        if (this.mailProvider === 'google') {
          // authuser routes to the matching signed-in account (by email), then
          // the #search fragment pre-filters to recent mail from mtmpro.com.
          const authuser = encodeURIComponent(this.form.email);
          const search =
            '#search/from%3A%40mtmpro.com+in%3Aanywhere+newer_than%3A1d';
          return {
            label: 'Open Gmail',
            href: `https://mail.google.com/mail/?authuser=${authuser}${search}`,
            icon: 'gmail',
          };
        }

        if (this.mailProvider === 'microsoft') {
          // Outlook on the web has no reliable search deep-link, so just open
          // the inbox.
          return {
            label: 'Open Outlook',
            href: 'https://outlook.office.com/mail/',
            icon: 'outlook',
          };
        }

        return null;
      },
      countryOptions() {
        return COUNTRIES;
      },
      addressLabels(): {
        city: string;
        state: string;
        zip: string;
      } {
        const row = matchCountry(this.business.country);
        return {
          city: CITY_LABEL_INCLUSIVE,
          state: ADMIN_AREA_LABEL_INCLUSIVE,
          zip: row?.zipLabel || POSTAL_LABEL_INCLUSIVE,
        };
      },
    },
    beforeDestroy() {
      if (this.placesDebounceTimer) {
        clearTimeout(this.placesDebounceTimer);
      }
      if (this.cardNumberElement) this.cardNumberElement.unmount();
      if (this.cardExpiryElement) this.cardExpiryElement.unmount();
      if (this.cardCvcElement) this.cardCvcElement.unmount();
    },
    methods: {
      isStepComplete(stepIndex) {
        return this.panel > stepIndex;
      },
      signInWithGoogle() {
        this.showFreeEmailBanner = false;
        this.apiError = '';
        this.accountExists = false;
        this.isGoogleLoading = true;

        this.$auth.auth0Client.popup.authorize(
          {
            connection: 'google-oauth2',
            redirectUri: window.location.origin + '/create-account',
            responseType: 'token id_token',
            scope: 'openid profile email',
          },
          async (err, authResult) => {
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

            this.isGoogleLoading = true;
            try {
              const { data } = await this.$http.post(
                '/stores/user/self-register/validate-email-domain',
                { email }
              );
              if (!data.valid) {
                this.apiError =
                  data.reason ||
                  'This email domain is not eligible for registration.';
                this.isGoogleLoading = false;
                return;
              }
            } catch (e) {
              this.apiError =
                e.response?.data?.message ||
                'Unable to verify your email domain. Please try again.';
              this.isGoogleLoading = false;
              return;
            }
            // Establish a verified registration + token on the backend (Google
            // already proved email ownership, so this stands in for OTP).
            try {
              const { data: googleData } = await this.$http.post(
                '/stores/user/self-register/google',
                { accessToken: authResult.accessToken }
              );
              this.verificationToken = googleData.token;
              this.isGoogleSignup = true;
              this.form.firstName =
                googleData.firstName ||
                authResult.idTokenPayload.given_name ||
                '';
              this.form.lastName =
                googleData.lastName ||
                authResult.idTokenPayload.family_name ||
                '';
              this.form.email = email;
              this.panel = 1;
            } catch (e) {
              if (this.isAccountExistsError(e)) {
                this.accountExists = true;
              } else {
                this.apiError =
                  e.response?.data?.message ||
                  'Unable to start Google sign-up. Please try again.';
              }
            } finally {
              this.isGoogleLoading = false;
            }
          }
        );
      },

      clearEmailErrors() {
        this.domainError = false;
        this.errors.email = false;
        this.accountExists = false;
        this.emailFormatError = false;
      },
      // 409 / ACCOUNT_EXISTS -> show the "already exists, sign in" notice.
      isAccountExistsError(e) {
        return (
          e.response?.status === 409 ||
          e.response?.data?.code === 'ACCOUNT_EXISTS'
        );
      },
      validateEmailDomain() {
        const email = this.form.email.trim();
        this.form.email = email;
        if (!email) {
          return true;
        }

        if (!EMAIL_REGEX.test(email)) {
          this.emailFormatError = true;
          this.domainError = false;
          return false;
        }

        if (!isBusinessEmail(email)) {
          this.domainError = true;
          this.emailFormatError = false;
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
        this.accountExists = false;
        this.emailFormatError = false;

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

            if (status.businessName) {
              this.business.name = status.businessName;
              this.business.website = status.website || '';
              if (status.street1) {
                this.business.street1 = status.street1;
                this.business.street2 = status.street2 || '';
                this.business.city = status.city || '';
                this.business.state = status.state || '';
                this.business.zipcode = status.zipcode || '';
                if (status.country) {
                  const matched = matchCountry(status.country);
                  if (matched) this.business.country = matched.code;
                }
              } else if (status.businessAddress) {
                this.business.street1 = status.businessAddress;
              }
            }
            // Always advance to step 2, never skip to payment.
            this.panel = 1;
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
          if (this.isAccountExistsError(err)) {
            this.accountExists = true;
          } else {
            this.apiError =
              err.response?.data?.message ||
              'Failed to send verification code. Please try again.';
          }
        } finally {
          this.isSendingCode = false;
        }
      },

      async detectMailProvider() {
        this.mailProvider = null;
        if (!this.form.email || !this.form.email.includes('@')) return;
        try {
          const { data } = await this.$http.post(
            '/stores/user/self-register/detect-mail-provider',
            { email: this.form.email }
          );
          this.mailProvider = data.provider || 'other';
        } catch {
          this.mailProvider = 'other';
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

      onStreetAddressInput(val) {
        this.businessErrors.street1 = false;
        if (this.placesDebounceTimer) {
          clearTimeout(this.placesDebounceTimer);
        }
        if (!val || val.trim().length < 3) {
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
        // Address picker only: fill address fields, never name/website.
        if (place.street1) {
          this.business.street1 = place.street1;
          this.businessErrors.street1 = false;
        } else if (place.address) {
          this.business.street1 = place.address;
          this.businessErrors.street1 = false;
        }
        if (place.city) {
          this.business.city = place.city;
          this.businessErrors.city = false;
        }
        if (place.state) {
          this.business.state = place.state;
          this.businessErrors.state = false;
        }
        if (place.zipcode) {
          this.business.zipcode = place.zipcode;
          this.businessErrors.zipcode = false;
        }
        if (place.country) {
          const matched = matchCountry(place.country);
          if (matched) {
            this.business.country = matched.code;
            this.businessErrors.country = false;
          }
        }
        this.placesResults = [];
        this.showPlacesDropdown = false;
      },

      hidePlacesDelayed() {
        setTimeout(() => {
          this.showPlacesDropdown = false;
        }, 200);
      },

      onWebsiteInput() {
        this.businessErrors.website = false;
        this.websiteError = '';
      },

      // Validate website on blur (same AI check as the step-1 domain).
      async validateWebsiteField() {
        const url = this.business.website.trim();
        if (!url) {
          this.websiteError = '';
          return;
        }
        this.isValidatingWebsite = true;
        this.websiteError = '';
        try {
          const { data } = await this.$http.post(
            '/stores/user/self-register/validate-website',
            { url }
          );
          if (!data.valid) {
            this.businessErrors.website = true;
            this.websiteError =
              data.reason || 'Please enter a valid retail business website.';
          }
        } catch (e) {
          this.websiteError =
            e.response?.data?.message ||
            'Could not verify this website. Please try again.';
        } finally {
          this.isValidatingWebsite = false;
        }
      },

      async initializeStripeElements() {
        try {
          this.stripe = await stripePromise;
          if (!this.stripe) {
            throw new Error('Failed to load Stripe');
          }

          const elements = this.stripe.elements();
          const elementStyles = {
            style: {
              base: {
                fontSize: '16px',
                color: '#424242',
                fontFamily: 'Roboto, sans-serif',
                fontWeight: '400',
                fontSmoothing: 'antialiased',
                '::placeholder': {
                  color: '#9e9e9e',
                },
              },
              invalid: {
                color: '#f44336',
                iconColor: '#f44336',
              },
            },
          };

          this.cardNumberElement = elements.create('cardNumber', {
            ...elementStyles,
            showIcon: true,
          });
          this.cardExpiryElement = elements.create('cardExpiry', elementStyles);
          this.cardCvcElement = elements.create('cardCvc', elementStyles);

          await this.$nextTick();

          const cardNumberEl = document.getElementById('card-number-element');
          const cardExpiryEl = document.getElementById('card-expiry-element');
          const cardCvcEl = document.getElementById('card-cvc-element');

          if (cardNumberEl && cardExpiryEl && cardCvcEl) {
            this.cardNumberElement.mount('#card-number-element');
            this.cardExpiryElement.mount('#card-expiry-element');
            this.cardCvcElement.mount('#card-cvc-element');
            this.isStripeLoaded = true;

            setTimeout(() => {
              this.cardNumberElement.on('change', (event) => {
                this.cardNumberComplete = event.complete;
                this.cardNumberError = event.error ? event.error.message : null;
              });
              this.cardExpiryElement.on('change', (event) => {
                this.cardExpiryComplete = event.complete;
                this.cardExpiryError = event.error ? event.error.message : null;
              });
              this.cardCvcElement.on('change', (event) => {
                this.cardCvcComplete = event.complete;
                this.cardCvcError = event.error ? event.error.message : null;
              });
            }, 100);
          }
        } catch (error) {
          console.error('Error initializing Stripe:', error);
        }
      },

      async completeRegistration() {
        if (!this.allCardFieldsComplete) {
          this.completionError =
            'Please enter your complete card details to continue.';
          return;
        }

        this.isCompletingRegistration = true;
        this.completionError = '';

        try {
          const { error, paymentMethod } =
            await this.stripe.createPaymentMethod({
              type: 'card',
              card: this.cardNumberElement,
            });

          if (error) {
            this.completionError = error.message;
            this.isCompletingRegistration = false;
            return;
          }

          const { data } = await this.$http.post(
            '/stores/user/self-register/complete',
            {
              token: this.verificationToken,
              password: this.form.password,
              paymentMethodId: paymentMethod.id,
            }
          );

          if (data.success) {
            // Sign the brand-new user in and drop them straight into their
            // account. Keep the loading state on through the redirect.
            await this.signInAfterRegistration();
            return;
          }

          this.completionError =
            data.message || 'Registration failed. Please try again.';
          this.isCompletingRegistration = false;
        } catch (err) {
          this.completionError =
            err.response?.data?.message ||
            'Something went wrong. Please try again.';
          this.isCompletingRegistration = false;
        }
      },

      // After a successful registration, authenticate the new user and route
      // them into their account. Email users log in with the password they just
      // set; Google users use the SSO session from the signup popup. Either way,
      // if auto-login fails we fall back to the sign-in page so they're never
      // stranded on a finished registration.
      async signInAfterRegistration() {
        try {
          if (this.isGoogleSignup) {
            await this.$auth.loginSilently('/');
          } else {
            await this.$auth.loginWithCredentials(
              this.form.email,
              this.form.password
            );
          }
          // loginWithCredentials / loginSilently navigate into the app via the
          // plugin's onRedirectCallback, so nothing else to do here.
        } catch (e) {
          this.$router.push({
            path: '/signin',
            query: { registered: 'true' },
          });
        }
      },

      async validateAndSaveBusinessDetails() {
        this.businessError = '';
        this.websiteError = '';
        this.businessErrors = {
          name: false,
          website: false,
          street1: false,
          city: false,
          state: false,
          zipcode: false,
          country: false,
        };

        let isValid = true;
        if (!this.business.name.trim()) {
          this.businessErrors.name = true;
          isValid = false;
        }
        if (!this.business.website.trim()) {
          this.businessErrors.website = true;
          isValid = false;
        }
        if (!this.business.street1.trim()) {
          this.businessErrors.street1 = true;
          isValid = false;
        }
        if (!this.business.city.trim()) {
          this.businessErrors.city = true;
          isValid = false;
        }
        if (!this.business.state.trim()) {
          this.businessErrors.state = true;
          isValid = false;
        }
        if (!this.business.zipcode.trim()) {
          this.businessErrors.zipcode = true;
          isValid = false;
        }
        if (!this.business.country) {
          this.businessErrors.country = true;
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
              this.websiteError = data.reason;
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
              street1: this.business.street1.trim(),
              street2: this.business.street2.trim() || '',
              city: this.business.city.trim(),
              state: this.business.state.trim(),
              zipcode: this.business.zipcode.trim(),
              country: this.business.country,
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
    position: sticky;
    top: 0;
    height: 100vh;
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

  /* Flush inner corners where two collapsed panels meet (single outer outline) */
  .account-setup-expansion::v-deep {
    .v-expansion-panel:not(.v-expansion-panel--active):has(
        + .v-expansion-panel:not(.v-expansion-panel--active)
      ) {
      border-bottom-left-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
    }

    .v-expansion-panel:not(.v-expansion-panel--active)
      + .v-expansion-panel:not(.v-expansion-panel--active) {
      border-top-left-radius: 0 !important;
      border-top-right-radius: 0 !important;
    }

    .v-expansion-panel-header:not(.v-expansion-panel-header--active):has(
        .step-number--complete
      ):hover {
      background: #fff !important;
      background-color: #fff !important;

      &::before {
        opacity: 0 !important;
      }
    }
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

        &--complete {
          background-color: rgba(69, 138, 119, 0.35);

          .step-number__check.v-icon {
            color: #fff !important;
            caret-color: #fff !important;
            transform: none !important;
          }
        }
      }
      &.v-expansion-panel-header--active {
        background-color: white;
        color: black;

        .v-card__title {
          color: #000 !important;
          .step-number:not(.step-number--complete) {
            background-color: #465d6a;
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

  .stripe-label {
    font-size: 0.842rem;
    color: rgba(0, 0, 0, 0.75) !important;
    margin-bottom: -1px;
    display: block;
    font-weight: 500;
  }

  .stripe-required {
    color: #f44336;
    font-weight: bold;
    margin-left: 2px;
  }

  .stripe-error-message {
    color: #f44336;
    font-size: 12px;
  }

  .expiry-cvc-row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
  }

  .expiry-field,
  .cvc-field {
    flex: 0 0 auto;
    min-width: 140px;
  }

  .expiry-field {
    width: 160px;
  }

  .cvc-field {
    width: 120px;
  }

  @media (max-width: 600px) {
    .expiry-cvc-row {
      flex-direction: column;
      gap: 16px;
    }

    .expiry-field,
    .cvc-field {
      width: 100%;
      max-width: none;
    }
  }

  .stripe-field-input::v-deep {
    border: 1px solid rgba(0, 0, 0, 0.16);
    border-radius: $border-radius-root;
    padding: 10px 12px;
    height: 42px !important;
    background: white;
    transition: border-color 0.3s ease;
    width: 100%;
    position: relative;
    outline: solid 3px transparent;

    .StripeElement {
      width: 100%;
      height: 100%;
      padding: 0;
      border: none;
      background: transparent;
    }
    .StripeElement--focus {
      outline: solid 3px rgba(0, 0, 0, 0.08);
    }
    &.small-field {
      max-width: 200px;
    }
    &:hover {
      outline: solid 3px rgba(0, 0, 0, 0.08);
    }
    // Focus state: match the rest of the app's outlined fields
    // (see style.scss .v-text-field--outlined.v-input--is-focused).
    // :has() catches Stripe's own .StripeElement--focus on the inner element,
    // which the cross-origin iframe doesn't reliably surface to :focus-within.
    &:focus-within,
    &:has(.StripeElement--focus) {
      outline: solid 3px rgba(0, 0, 0, 0.08);
    }
    &.stripe-field-error {
      border-color: #f44336;
    }
  }
  .background-color-grey::v-deep {
    background-color: #fafafa;
  }
</style>
