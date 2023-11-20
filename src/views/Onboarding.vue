<template>
  <v-container class="grey darken-4">
    <v-row>
      <v-col class="mt-10 d-flex justify-center">
        <v-card
          v-if="!expired"
          max-width="620"
          class="pt-7 pb-6 mb-10 text-center"
          elevation="12"
        >
          <!-- <v-icon size="76" color="success">mdi-check-circle-outline</v-icon> -->
          <v-card-text
            class="text-center pb-1 pt-2 font-weight-bold"
            style="font-size: 1.5rem !important; line-height: 2rem"
          >
            Create Account
          </v-card-text>
          <v-card-text class="text-h6">
            You are invited with {{ storeName }}.
          </v-card-text>
          <v-card-text>
            <v-form autoComplete="nope" ref="form" v-model="valid">
              <v-row class="pt-4 pb-0">
                <div
                  class="d-flex flex-column justify-center align-center w-100 pb-4"
                >
                  <v-hover v-slot:default="{ hover }">
                    <v-avatar size="120" class="elevation-5">
                      <v-card
                        height="100%"
                        width="100%"
                        v-show="hover"
                        style="
                          position: absolute;
                          background-color: rgba(0, 0, 0, 0.3);
                        "
                        @click="$refs.file.click()"
                      >
                        <v-icon left color="white" size="24" class="d-flex"
                          >mdi-pencil</v-icon
                        ></v-card
                      >
                      <input
                        type="file"
                        ref="file"
                        name="profileImage"
                        @change="
                          onFileChange($event.target.name, $event.target.files)
                        "
                        accept="image/x-png,image/jpeg"
                        style="display: none"
                      />
                      <img :src="uploadedImg" />
                    </v-avatar>
                  </v-hover>
                  <div v-if="!uploadedImg" class="mt-2 mb-4">
                    <v-btn
                      text
                      class="primary--text"
                      @click="$refs.file.click()"
                      ><v-icon left>mdi-tray-arrow-up</v-icon>Upload Profile
                      Photo</v-btn
                    >
                  </div>
                </div>
                <!--Name-->
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    autoComplete="nope"
                    autoCorrect="off"
                    dense
                    v-model="firstName"
                    label="First Name*"
                    :rules="[rules.required]"
                    class="mb-4"
                    tabindex="1"
                  ></v-text-field>
                </v-col>
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    class="mb-4"
                    dense
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="lastName"
                    label="Last Name*"
                    :rules="[rules.required]"
                    tabindex="3"
                  ></v-text-field>
                </v-col>

                <v-col class="py-0" cols="12" sm="12" md="12">
                  <v-text-field
                    hide-details
                    class="mb-4"
                    dense
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="email"
                    disabled
                    label="Email*"
                    :rules="[rules.required, rules.email]"
                    tabindex="3"
                  ></v-text-field>
                </v-col>

                <v-col class="col-md-6 py-0">
                  <!--New Password-->
                  <!-- :rules="[rules.required, rules.minpwd]" -->
                  <v-text-field
                    outlined
                    @input="checkPassword"
                    data-private
                    tabindex="6"
                    v-model="password"
                    :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show1 ? 'text' : 'password'"
                    label="New Password"
                    counter
                    @click:append="show1 = !show1"
                  ></v-text-field>
                  <div
                    class="d-flex flex-column align-start mt-n2 mb-5 password-checker"
                  >
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="
                          contains_lowercase ? 'success' : 'grey lighten-2'
                        "
                        >mdi-check-circle</v-icon
                      >
                      1 Lowercase Letter
                    </div>
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="
                          contains_uppercase ? 'success' : 'grey lighten-2'
                        "
                        >mdi-check-circle</v-icon
                      >
                      1 Uppercase Letter
                    </div>
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="contains_number ? 'success' : 'grey lighten-2'"
                        >mdi-check-circle</v-icon
                      >
                      1 Number
                    </div>
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="
                          contains_eight_characters
                            ? 'success'
                            : 'grey lighten-2'
                        "
                      >
                        mdi-check-circle
                      </v-icon>
                      8 Characters
                    </div>
                  </div>
                </v-col>
                <v-col class="col-md-6 pt-0">
                  <v-text-field
                    outlined
                    tabindex="7"
                    v-model="confirmPassword"
                    :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show2 ? 'text' : 'password'"
                    :rules="[rules.required, confirmPwd]"
                    label="Retype New Password"
                    hint="At least 6 characters"
                    @click:append="show2 = !show2"
                  ></v-text-field
                ></v-col>
              </v-row>
            </v-form>
            <v-btn
              depressed
              :loading="creating"
              :disable="creating"
              @click="createAccount()"
              tabindex="4"
              class="primary--text mt-5"
            >
              Create Account
            </v-btn>
          </v-card-text>
        </v-card>
        <v-card
          v-else
          max-width="620"
          class="pt-7 pb-6 mb-10 text-center"
          elevation="12"
        >
          <v-card-text
            class="text-center pb-1 pt-2 font-weight-bold"
            style="font-size: 1.5rem !important; line-height: 2rem"
          >
            Invitation is no longer available.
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

export default {
  components: {
    VSnackbars,
  },
  data() {
    return {
      rules: formInputRules,
      seconds: 15, // number of seconds before the window closes
      intervalId: null, // the ID of the setInterval timer
      storeName: "",
      replyTo: "email@address.com",
      aliasId: "1234",
      messages: [],
      snackbarMessage: null,
      snackbarColor: null,
      timeout: null,
      valid: false,
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      expired: false,
      role: "nonAdmin",
      storeId: null,
      uploadedImg: null,
      imgToUpload: null,
      show1: false,
      show2: false,
      password_length: 0,
      contains_eight_characters: false,
      contains_number: false,
      contains_uppercase: false,
      contains_lowercase: false,
      valid_password: false,
      creating: false,
    };
  },
  computed: {
    confirmPwd() {
      return () =>
        this.password === this.confirmPassword || "Passwords do not match";
    },
  },
  mounted() {
    this.getOnboardingData();
    // this.confirmEmail();
    // this.intervalId = setInterval(() => {
    //   this.seconds--;
    //   if (this.seconds === 0) {
    //     clearInterval(this.intervalId); // clear the timer
    //     window.close(); // close the current window
    //   }
    // }, 1000); // update the timer every second
  },
  methods: {
    ...mapActions({
      handleUserImageUpload: "measurement/handleUserImageUpload",
    }),
    async getOnboardingData() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `stores/user/get-onboarding-data?token=${vm.$route.query.token}`
        );
        vm.firstName = resp.data.firstName;
        vm.lastName = resp.data.lastName;
        vm.email = resp.data.email;
        vm.role = resp.data.role;
        vm.storeName = resp.data.store.name;
        vm.storeId = resp.data.store.id;
      } catch (error) {
        vm.expired = true;
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.openSnackbar(obj);
      }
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
    async createAccount() {
      const vm = this;
      try {
        if (vm.$refs.form.validate()) {
          vm.creating = true;
          let picture = "";
          if (vm.imgToUpload) {
            const image = await vm.handleUserImageUpload(vm.imgToUpload);
            picture = image.imgUrl;
          }
          await vm.$http.post(
            `stores/user/create?token=${vm.$route.query.token}`,
            {
              firstName: vm.firstName,
              lastName: vm.lastName,
              email: vm.email,
              storeId: vm.storeId,
              password: vm.password,
              role: vm.role,
              picture,
            }
          );
          const obj = {
            message: "Created successfully",
            color: "info",
          };
          vm.openSnackbar(obj);
          vm.$router.push("/");
        }
      } catch (error) {
        vm.expired = true;
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.openSnackbar(obj);
      }
      vm.creating = false;
    },
    onFileChange(fieldName, file) {
      const imageFile = file[0];

      if (file.length > 0) {
        const size = imageFile.size / this.maxSize / this.maxSize;
        if (!imageFile.type.match("image.*")) {
          const obj = {
            message: "Please select an image file",
            color: "info",
          };
          this.$root.openSnackbar(obj);
        } else if (size > 1) {
          const obj = {
            message: "Your file is too big! Please select an image under 1MB",
            color: "info",
          };
          this.$root.openSnackbar(obj);
        } else {
          const formData = new FormData();
          const imageURL = URL.createObjectURL(imageFile);
          this.uploadedImg = imageURL;
          this.imgToUpload = imageFile;
          formData.append(fieldName, imageFile);
          // this.$emit('input', { formData, imageURL })
        }
      }
    },
    checkPassword() {
      const pw = this.password;
      this.password_length = pw.length;

      if (this.password_length >= 8) {
        this.contains_eight_characters = true;
      } else {
        this.contains_eight_characters = false;
      }

      this.contains_number = /\d/.test(pw);
      this.contains_uppercase = /[A-Z]/.test(pw);
      this.contains_lowercase = /[a-z]/.test(pw);

      if (
        this.contains_eight_characters === true &&
        this.contains_uppercase === true &&
        this.contains_number === true
      ) {
        this.valid_password = true;
      } else {
        this.valid_password = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
.container::v-deep {
  max-width: -webkit-fill-available;
  height: -webkit-fill-available;
}
</style>
