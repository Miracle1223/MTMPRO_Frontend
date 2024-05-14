<template>
  <v-container style="width: 100%; height: 100vh" class="pa-0">
    <v-row style="width: 100%; height: 100%" class="ma-0">
      <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="6"
        class="onboarding-image"
      ></v-col>
      <v-col cols="12" md="6" class="d-flex align-center">
        <v-card width="300" flat style="margin: 0 auto">
          <v-card-subtitle class="caps text-center pb-0 grey--text">
            MTMPRO
          </v-card-subtitle>
          <v-card-title class="pt-0 pb-6 d-flex justify-center">
            Login to your account
          </v-card-title>
          <v-card-text>
            <v-form autoComplete="nope" ref="form">
              <v-row class="pt-4 pb-0">
                <v-col class="col-md-12 py-0">
                  <v-text-field
                    data-private
                    tabindex="1"
                    v-model="email"
                    label="Email"
                    :rules="[rules.required, rules.email]"
                    class="mt-0"
                  />
                  <v-text-field
                    @input="checkPassword"
                    data-private
                    tabindex="2"
                    v-model="password"
                    :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="showPassword ? 'text' : 'password'"
                    label="Password"
                    @click:append="showPassword = !showPassword"
                    :rules="[rules.required, rules.minpwd]"
                    hint="Must be at least 6 characters"
                    class="mt-0"
                  />
                </v-col>
              </v-row>
            </v-form>
            <v-btn
              :loading="loading"
              :disabled="loading || !email || !password"
              @click="handleSignIn()"
              tabindex="5"
              class="mt-8"
              color="primary"
              block
              large
            >
              Sign In
            </v-btn>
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
import { formInputRules } from "@/utils/utils";
import VSnackbars from "v-snackbars";
import { mapActions } from "vuex";
import heic2any from "heic2any";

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
      contains_six_characters: false,
      valid_password: false,
      loading: false,
    };
  },
  methods: {
    login() {
      this.$auth.loginWithCredentials(this.email, this.password);
    },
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
    checkPassword() {
      if (this.password.length >= 6) {
        this.contains_six_characters = true;
      } else {
        this.contains_six_characters = false;
      }

      if (this.contains_six_characters === true) {
        this.valid_password = true;
      } else {
        this.valid_password = false;
      }
    },
    async handleSignIn() {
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
