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
                />
              </v-form>
            </div>

            <v-btn
              :loading="loading"
              :disabled="loading || !email || !password"
              @click="handleSignIn()"
              tabindex="5"
              class="mt-4"
              color="primary"
              block
            >
              Sign In
            </v-btn>
            <div class="mt-4">
              <a href="/forgot-password" class="underline">
                Forgot password?
              </a>
            </div>
          </v-card-text>
          <!-- Place v-if on card-text below, remove snackbar, and remove this comment. -->
          <!-- <v-card-text class="notice-error error--text">
            This account is suspended. Please contact support or your MTMPRO
            administrator for more information.
          </v-card-text> -->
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
import { formInputRules } from "@/utils/utils";
import VSnackbars from "v-snackbars";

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
      email: "",
      password: "",
      showPassword: false,
      valid_password: false,
      loading: false,
    };
  },
  mounted() {
    if (this.$auth.isDisabled) {
      const obj = {
        message: "Your account is disabled",
        color: "error",
      };
      this.$root.openSnackbar(obj);
    }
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
    async handleSignIn() {
      if (this.rules.email(this.email) !== true) {
        this.openSnackbar({
          message: this.rules.email(this.email),
          color: "error",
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
          color: "error",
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
  background-image: url("/public/bg_basted.webp");
}
</style>
