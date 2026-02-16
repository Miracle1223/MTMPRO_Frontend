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
        class="d-flex align-center justify-center white"
      >
        <div style="width: 100%; max-width: 550px; padding: 40px">
          <div class="text-center mb-10">
            <img
              src="/favico.png"
              width="54"
              style="image-rendering: -webkit-optimize-contrast"
              alt="Logo"
            />
            <v-card-text>Complete Your Profile</v-card-text>
          </div>

          <v-expansion-panels v-model="panel" readonly>
            <v-expansion-panel>
              <v-expansion-panel-header>
                <v-card-title class="pt-1 pb-0 px-0">
                  <span class="step-number">1</span>
                  Create Your Account
                </v-card-title>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-card-text class="pt-2 px-0 pb-1">
                  <v-card-text
                    class="notice-info notice-info-text explainer mb-8 py-3 px-4"
                  >
                    Please sign up with a work email or company account.
                    Personal domains and non-business URLs may be subject to
                    account restriction.
                  </v-card-text>
                  <!-- SSO -->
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
                  </div>

                  <div class="d-flex align-center mt-2 mb-4">
                    <v-divider></v-divider>
                    <div class="mx-2 grey--text">or</div>
                    <v-divider></v-divider>
                  </div>

                  <v-row>
                    <v-col>
                      <v-text-field label="First Name" outlined></v-text-field>
                    </v-col>
                    <v-col>
                      <v-text-field label="Last Name" outlined></v-text-field>
                    </v-col>
                  </v-row>
                  <v-text-field label="Email" outlined></v-text-field>
                  <v-text-field
                    label="Password"
                    outlined
                    type="password"
                  ></v-text-field>
                  <div class="explainer">
                    By signing up with Google or email, you agree to our
                    <a
                      href="/terms-of-service"
                      target="_blank"
                      class="underline"
                    >
                      Terms of Service
                    </a>
                    and
                    <!-- prettier-ignore -->
                    <a href="/privacy-policy" target="_blank" class="underline">
                          Privacy Policy
                        </a>
                    .
                  </div>

                  <div class="mt-6">
                    <v-btn color="primary" depressed @click="panel = 1">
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
                <v-card-text class="caption py-2 px-0">
                  To ensure account security and organization verification, we
                  require a valid business website. Non-functional or
                  non-business URLs may result in account restriction.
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
  </v-container>
</template>

<script lang="ts">
  export default {
    name: 'AccountSetup',
    data() {
      return {
        panel: 0,
      };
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
  ::v-deep .v-text-field.v-text-field--enclosed .v-text-field__details {
    // padding-top: 0px;
    margin-bottom: 0px !important;
  }
</style>
