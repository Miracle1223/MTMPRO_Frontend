<template>
  <v-container style="width: 100%; height: 100vh" class="pa-0">
    <v-row style="width: 100%; height: 100%" class="ma-0">
      <!-- <v-col
        v-if="$vuetify.breakpoint.mdAndUp"
        cols="12"
        md="4"
        class="onboarding-image"
      ></v-col> -->
      <v-col cols="12" md="12" class="d-flex align-center onboarding-image">
        <v-card
          v-if="resetPassword"
          width="300"
          style="margin: 0 auto"
          class="px-8 py-6"
          elevation="6"
        >
          <v-card-subtitle class="caps text-center pb-0 grey--text">
            {{ resetData.storeName }}
          </v-card-subtitle>
          <v-card-title class="pt-0 pb-6 d-flex justify-center">
            Reset your password
          </v-card-title>
          <v-card-text>
            <v-form autocomplete="nope" ref="form" v-model="valid">
              <v-row class="pt-4 pb-0">
                <v-col class="col-md-12 py-0">
                  <!--New Reset Password-->
                  <!-- :rules="[rules.required, rules.minpwd]" -->
                  <v-text-field
                    @input="checkPassword"
                    data-private
                    tabindex="3"
                    v-model="password"
                    :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show1 ? 'text' : 'password'"
                    label="Create Password"
                    @click:append="show1 = !show1"
                    :rules="[rules.required, rules.minpwd]"
                    hint="Password must be at least 8 characters"
                    class="mt-0"
                  ></v-text-field>

                  <v-text-field
                    tabindex="4"
                    v-model="confirmPassword"
                    :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show2 ? 'text' : 'password'"
                    label="Confirm Password"
                    @click:append="show2 = !show2"
                    :rules="[rules.required, confirmPwd]"
                    class="mt-0"
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-form>
            <v-btn
              :loading="updating"
              :disabled="updating || !passwordFieldsComplete"
              @click="handleResetPassword()"
              tabindex="5"
              class="mt-8"
              color="primary"
              block
              large
            >
              Reset Password
            </v-btn>
          </v-card-text>
        </v-card>
        <v-card
          v-else-if="!expired"
          max-width="400"
          class="px-6 py-6"
          style="margin: 0 auto"
          elevation="6"
        >
          <v-card-subtitle class="caps text-center pb-2 grey--text">
            {{ storeName }}
          </v-card-subtitle>
          <v-card-title class="pt-0 pb-1 d-flex justify-center">
            Create Your Account
          </v-card-title>
          <v-card-text class="py-0 pb-2 grey--text text-center caption">
            All fields and profile photo are required.
          </v-card-text>
          <v-card-text>
            <v-form autoComplete="nope" ref="form" v-model="valid">
              <v-row class="pt-4 pb-0">
                <div
                  class="d-flex flex-column justify-center align-center w-100 pb-4"
                >
                  <v-hover v-slot:default="{ hover }">
                    <v-avatar size="120" class="elevation-0">
                      <v-icon
                        v-if="!uploadedImg"
                        color="grey lighten-3"
                        size="120"
                      >
                        mdi-account-circle
                      </v-icon>
                      <!-- <v-card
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
                      >-->
                      <input
                        type="file"
                        ref="file"
                        name="profileImage"
                        @change="
                          onFileChange($event.target.name, $event.target.files)
                        "
                        accept=".heic,image/x-png,image/jpeg"
                        style="display: none"
                      />
                      <img v-if="uploadedImg" :src="uploadedImg" />
                      <!-- <img v-else-if="!uploadedImg" src="/user_icon.webp" /> -->
                    </v-avatar>
                  </v-hover>
                  <div v-if="!uploadedImg" class="mt-2 mb-4">
                    <v-btn
                      outlined
                      class="primary--text text--darken-2"
                      @click="$refs.file.click()"
                    >
                      <v-icon left>mdi-tray-arrow-up</v-icon>
                      Upload Profile Photo
                    </v-btn>
                  </div>
                </div>
                <!--Name-->
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="firstName"
                    label="First Name"
                    class="mb-4"
                    tabindex="1"
                  ></v-text-field>
                </v-col>
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    class="mb-4"
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="lastName"
                    label="Last Name"
                    tabindex="2"
                  ></v-text-field>
                </v-col>

                <v-col class="col-md-12 py-0">
                  <!--New Password-->

                  <v-menu
                    v-model="showPasswordChecker"
                    :nudge-right="315"
                    transition="slide-x-transition"
                    bottom
                    right
                    :close-on-content-click="false"
                    :open-on-click="false"
                    :close-on-click="false"
                    :close-on-focus="false"
                  >
                    <template v-slot:activator="{ on }">
                      <v-text-field
                        v-model="password"
                        data-private
                        tabindex="3"
                        label="Create Password"
                        :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                        :type="show1 ? 'text' : 'password'"
                        @click:append="toggleShowPassword"
                        :rules="[rules.required]"
                        @focus="showPasswordChecker = true"
                        @blur="handlePasswordBlur"
                        @input="checkNewPassword"
                        class="mt-0"
                        autocomplete="new-password"
                        hide-details="auto"
                      ></v-text-field>
                    </template>

                    <!-- PasswordChecker shown in floating menu -->
                    <PasswordChecker
                      :contains_lowercase="contains_lowercase"
                      :contains_uppercase="contains_uppercase"
                      :contains_number="contains_number"
                      :contains_eight_characters="contains_eight_characters"
                    />
                  </v-menu>

                  <v-text-field
                    tabindex="4"
                    v-model="confirmPassword"
                    :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show2 ? 'text' : 'password'"
                    label="Confirm Password"
                    @click:append="show2 = !show2"
                    :rules="[rules.required, confirmPwd]"
                    class="mt-0"
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-form>
            <!-- show if profile photo is missing  -->
            <v-slide-y-reverse-transition>
              <v-card-text
                v-if="fieldsCompleteNoPhoto"
                class="notice-error error--text mt-8 mb-n3 px-4 py-2 explainer"
              >
                <v-icon size="17" class="mr-2">mdi-image-plus-outline</v-icon>
                Please upload a profile photo to continue
              </v-card-text>
            </v-slide-y-reverse-transition>
            <v-btn
              :loading="creating"
              :disabled="creating || !fieldsComplete"
              @click="createAccount()"
              tabindex="5"
              class="mt-8"
              color="primary"
              block
              large
            >
              Create Account
            </v-btn>
          </v-card-text>
        </v-card>
        <v-card v-else flat class="text-center" style="margin: 0 auto">
          <v-card-text class="text-center">
            This invitation is no longer available.
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbars
      :objects.sync="messages"
      color="rgba(0, 0, 0, 0.75)"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:action="{ close, index, message, id }">
        <v-btn text @click="close()" class="d-none">Close</v-btn>
      </template>
    </v-snackbars>
    <image-cropper-modal
      ref="imageCropperModal"
      @save="updUserDetails"
    ></image-cropper-modal>
  </v-container>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';
  import VSnackbars from 'v-snackbars';
  import { mapActions } from 'vuex';
  import ImageCropperModal from '@/components/ImageCropper.vue';
  import PasswordChecker from '@/components/utility/PasswordChecker.vue';

  export default {
    components: {
      VSnackbars,
      ImageCropperModal,
      PasswordChecker,
    },
    data() {
      return {
        rules: formInputRules,
        storeName: '',
        replyTo: 'email@address.com',
        aliasId: '1234',
        messages: [],
        valid: false,
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        expired: false,
        role: 'nonAdmin',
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
        resetPassword: false,
        resetData: null,
        updating: false,
        showPasswordChecker: false,
      };
    },
    computed: {
      fieldsComplete() {
        return (
          this.firstName &&
          this.lastName &&
          this.password &&
          this.confirmPassword &&
          this.uploadedImg
        );
      },
      fieldsCompleteNoPhoto() {
        return (
          this.firstName &&
          this.lastName &&
          this.password &&
          this.confirmPassword &&
          !this.uploadedImg
        );
      },
      passwordFieldsComplete() {
        return this.password && this.confirmPassword;
      },
      confirmPwd() {
        return () =>
          this.password === this.confirmPassword || 'Passwords do not match';
      },
    },
    mounted() {
      this.getOnboardingData();
      // this.confirmEmail();
    },
    methods: {
      ...mapActions({
        handleUserImageUpload: 'measurement/handleUserImageUpload',
      }),
      async getOnboardingData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `stores/user/get-onboarding-data?token=${vm.$route.query.token}`
          );
          if (resp.data.resetPassword) {
            vm.resetData = resp.data;
            vm.resetPassword = true;
            return;
          }
          vm.firstName = resp.data.firstName;
          vm.lastName = resp.data.lastName;
          vm.email = resp.data.email;
          vm.role = resp.data.role;
          vm.storeName = resp.data.store.name;
          vm.storeId = resp.data.store.id;
        } catch (error) {
          vm.expired = true;
          // const obj = {
          //   message: `${error.response.statusText}`,
          //   color: "error",
          // };
          // vm.openSnackbar(obj);
        }
      },
      openSnackbar(obj) {
        this.messages.push({
          id: Date.now(),
          message: obj.message,
          color: obj.color || 'rgba(0, 0, 0, 0.75)',
          timeout: obj.timeout || 2800,
        });
      },
      async createAccount() {
        const vm = this;
        try {
          if (vm.$refs.form.validate() && vm.imgToUpload) {
            vm.creating = true;
            let picture = '';
            if (vm.imgToUpload) {
              const image = await vm.handleUserImageUpload(vm.imgToUpload);
              if (image) {
                picture = image.imgUrl;
              } else {
                const obj = {
                  message: `Error uploading image. Please try again.`,
                  color: 'error',
                };
                vm.openSnackbar(obj);
                vm.creating = false;
                return;
              }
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
              message: 'Created successfully',
              color: 'info',
            };
            vm.openSnackbar(obj);
            vm.logout();
          }
        } catch (error) {
          // vm.expired = true;
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.openSnackbar(obj);
        }
        vm.creating = false;
      },
      logout() {
        this.$auth.logout({
          returnTo: window.location.origin,
        });
        localStorage.removeItem('storeIdLocal');
        localStorage.removeItem('portalIdLocal');
        localStorage.removeItem('storeName');
        localStorage.removeItem('orderId');
      },
      onFileChange(fieldName, file) {
        // Max size in bytes (7MB)
        const MAX_IMAGE_SIZE = 7 * 1024 * 1024;
        const imageFile = file[0];
        if (file.length > 0) {
          if (
            !imageFile.type.match('image.*') &&
            !imageFile.name.endsWith('.heic')
          ) {
            const obj = {
              message: 'Please select an image file.',
              // color: 'info',
              timeout: 5000,
            };
            this.openSnackbar(obj);
            if (this.$refs.file) {
              (this.$refs.file as HTMLInputElement).value = '';
            }
          } else if (imageFile.size > MAX_IMAGE_SIZE) {
            const obj = {
              message:
                'File is too large — please select an image 7 MB or less.',
              // color: 'error',
              timeout: 5000,
            };
            this.openSnackbar(obj);
            // Optionally clear the file input
            this.uploadedImg = null;
            this.imgToUpload = null;
            if (this.$refs.file) {
              (this.$refs.file as HTMLInputElement).value = '';
            }
          } else {
            const imageURL = URL.createObjectURL(imageFile);
            this.uploadedImg = imageURL;
            this.imgToUpload = imageFile;
            this.$refs.imageCropperModal.open(imageFile);
            if (this.$refs.file) {
              (this.$refs.file as HTMLInputElement).value = '';
            }
          }
        }
      },
      checkPassword() {
        const pw = this.password;
        this.password_length = pw.length;

        if (this.password_length >= 6) {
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
      toggleShowPassword() {
        this.show1 = !this.show1;
        // Prevent menu from closing when toggling visibility
        this.showPasswordChecker = true;
      },
      handlePasswordBlur(e) {
        // Check if blur target is outside both the field and menu
        requestAnimationFrame(() => {
          const menuEl = this.$el.querySelector('.v-menu__content');
          if (menuEl && menuEl.contains(document.activeElement)) return;
          this.showPasswordChecker = false;
        });
      },
      checkNewPassword() {
        const pw = this.password || '';
        this.contains_lowercase = /[a-z]/.test(pw);
        this.contains_uppercase = /[A-Z]/.test(pw);
        this.contains_number = /\d/.test(pw);
        this.contains_eight_characters = pw.length >= 8;
      },

      async updUserDetails(val, imageFile = null) {
        if (imageFile) {
          this.uploadedImg = URL.createObjectURL(imageFile);
          this.imgToUpload = imageFile;
        }
      },
      async handleResetPassword() {
        const vm = this;
        try {
          vm.updating = true;
          await vm.$http.post(
            `stores/user/reset-password?token=${vm.$route.query.token}`,
            {
              id: vm.resetData.userId,
              password: vm.password,
            }
          );
          const obj = {
            message: 'Reset password successfully',
            color: 'info',
          };
          vm.openSnackbar(obj);
          setTimeout(() => {
            vm.logout();
          }, 3000);
        } catch (error) {
          // vm.expired = true;
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.openSnackbar(obj);
        }
        vm.updating = false;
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
