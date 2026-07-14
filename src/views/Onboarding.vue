<template>
  <v-container style="width: 100%; height: 100vh" class="pa-0">
    <!-- Reset password: split-column layout, matching the sign-in page -->
    <v-row v-if="resetPassword" style="width: 100%; height: 100%" class="ma-0">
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
        <v-card width="320" flat style="margin: 0 auto">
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
                  <!-- New password + live requirements checklist -->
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
                        :rules="[rules.required, passwordComplexityRule]"
                        validate-on-blur
                        @focus="showPasswordChecker = true"
                        @blur="
                          passwordTouched = true;
                          handlePasswordBlur($event);
                        "
                        @input="checkNewPassword"
                        class="mt-0"
                        autocomplete="new-password"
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

                  <v-text-field
                    tabindex="4"
                    v-model="confirmPassword"
                    :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show2 ? 'text' : 'password'"
                    label="Confirm Password"
                    @click:append="show2 = !show2"
                    :rules="[rules.required, confirmPwd]"
                    class="mt-0"
                    validate-on-blur
                    @blur="passwordTouched = true"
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
      </v-col>
    </v-row>

    <!-- Create account / expired invitation: full-bleed background -->
    <v-row v-else style="width: 100%; height: 100%" class="ma-0">
      <v-col
        cols="12"
        md="12"
        class="d-flex align-center onboarding-image"
        :style="{ backgroundImage: `url(/bg_basted.webp)` }"
      >
        <v-card
          v-if="!expired"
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
                    <v-avatar size="110" class="elevation-0">
                      <v-icon
                        v-if="!uploadedImg"
                        color="grey lighten-3"
                        size="110"
                      >
                        mdi-account-circle
                      </v-icon>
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
                    </v-avatar>
                  </v-hover>
                  <div class="mt-2 mb-4">
                    <v-btn
                      :outlined="!uploadedImg"
                      :text="!!uploadedImg"
                      class="primary--text text--darken-2"
                      @click="$refs.file.click()"
                    >
                      <v-icon left v-if="!uploadedImg">
                        mdi-tray-arrow-up
                      </v-icon>
                      {{ !uploadedImg ? 'Upload Profile' : 'Change' }} Photo
                    </v-btn>
                  </div>
                </div>

                <!-- First Name -->
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="firstName"
                    label="First Name"
                    class="mb-4"
                    tabindex="1"
                    @keydown.space="blockLeadingSpace('firstName', $event)"
                    @paste="handleNamePaste('firstName', $event)"
                    @input="handleNameInput('firstName', $event)"
                    @blur="trimNameOnBlur('firstName')"
                  ></v-text-field>
                </v-col>

                <!-- Last Name -->
                <v-col class="py-0" cols="12" sm="6" md="6">
                  <v-text-field
                    hide-details
                    class="mb-4"
                    autoComplete="nope"
                    autoCorrect="off"
                    v-model="lastName"
                    label="Last Name"
                    tabindex="2"
                    @keydown.space="blockLeadingSpace('lastName', $event)"
                    @paste="handleNamePaste('lastName', $event)"
                    @input="handleNameInput('lastName', $event)"
                    @blur="trimNameOnBlur('lastName')"
                  ></v-text-field>
                </v-col>

                <v-col class="col-md-12 py-0">
                  <!-- New Password (Create Account) -->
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
                        :rules="[rules.required, passwordComplexityRule]"
                        validate-on-blur
                        @focus="showPasswordChecker = true"
                        @blur="
                          passwordTouched = true;
                          handlePasswordBlur($event);
                        "
                        @input="checkNewPassword"
                        class="mt-0"
                        autocomplete="new-password"
                      ></v-text-field>
                    </template>

                    <!-- PasswordChecker shown in floating menu -->
                    <PasswordChecker
                      :contains_lowercase="contains_lowercase"
                      :contains_uppercase="contains_uppercase"
                      :contains_number="contains_number"
                      :contains_eight_characters="contains_eight_characters"
                      :contains_special="contains_special"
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
                    validate-on-blur
                    @blur="passwordTouched = true"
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
            <div class="explainer mt-4">
              By signing up with Google or email, you agree to our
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
      <template v-slot:action="{ close }">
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

  // Allowed special characters set for validation & docs
  const SPECIALS_REGEX = /[!@#$%^&*]/;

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
        contains_special: false, // NEW
        valid_password: false,
        creating: false,
        resetPassword: false,
        resetData: null,
        onboardingToken: '',
        updating: false,
        showPasswordChecker: false,
        passwordTouched: false, // track first blur to gate error messages
      };
    },
    computed: {
      passwordIsComplex(): boolean {
        return (
          this.contains_lowercase &&
          this.contains_uppercase &&
          this.contains_number &&
          this.contains_special && // NEW
          this.contains_eight_characters
        );
      },
      fieldsComplete() {
        // Require valid complexity + matching confirm + photo
        return (
          this.firstName &&
          this.lastName &&
          this.password &&
          this.confirmPassword &&
          this.uploadedImg &&
          this.passwordIsComplex &&
          this.password === this.confirmPassword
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
        // For reset-password form: require complexity + confirm match
        return (
          this.password &&
          this.confirmPassword &&
          this.passwordIsComplex &&
          this.password === this.confirmPassword
        );
      },
      confirmPwd() {
        return () =>
          this.password === this.confirmPassword || 'Passwords do not match';
      },
    },
    mounted() {
      // Capture token immediately before Auth0's onRedirectCallback strips it from the URL
      this.onboardingToken = (this.$route.query.token as string) || '';
      this.getOnboardingData();
    },
    methods: {
      ...mapActions({
        handleUserImageUpload: 'measurement/handleUserImageUpload',
      }),

      // --- Name input guards ---
      blockLeadingSpace(field: 'firstName' | 'lastName', e: KeyboardEvent) {
        if (e.key !== ' ' && e.code !== 'Space') return;
        const el = e.target as HTMLInputElement;
        if (!el || el.selectionStart === 0) {
          e.preventDefault();
          return;
        }
        if (
          typeof el.selectionStart === 'number' &&
          typeof el.selectionEnd === 'number' &&
          el.selectionStart === 0 &&
          el.selectionEnd === (el.value ? el.value.length : 0)
        ) {
          e.preventDefault();
        }
      },
      handleNamePaste(field: 'firstName' | 'lastName', e: ClipboardEvent) {
        const clipboard = e.clipboardData?.getData('text') ?? '';
        const sanitized = clipboard.replace(/^\s+/, '');
        e.preventDefault();
        const el = e.target as HTMLInputElement;
        if (!el) {
          (this as any)[field] = sanitized;
          return;
        }
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? start;
        const current = (this as any)[field] as string;
        const next =
          (current ?? '').slice(0, start) +
          sanitized +
          (current ?? '').slice(end);
        (this as any)[field] = next;
        this.$nextTick(() => {
          const pos = start + sanitized.length;
          el.setSelectionRange(pos, pos);
        });
      },
      handleNameInput(field: 'firstName' | 'lastName', val: string) {
        const sanitized = (val || '').replace(/^\s+/, '');
        if (sanitized !== (this as any)[field]) {
          (this as any)[field] = sanitized;
        }
      },
      trimNameOnBlur(field: 'firstName' | 'lastName') {
        const current = ((this as any)[field] || '') as string;
        (this as any)[field] = current.replace(/\s+$/, '');
      },

      // --- Password validation helpers ---
      passwordComplexityRule() {
        if (!this.passwordTouched) return true;
        return this.passwordIsComplex
          ? true
          : 'Password must be at least 8 characters and include 1 uppercase, 1 lowercase, 1 number, and 1 special character.';
      },
      checkNewPassword() {
        const pw = this.password || '';
        this.contains_lowercase = /[a-z]/.test(pw);
        this.contains_uppercase = /[A-Z]/.test(pw);
        this.contains_number = /\d/.test(pw);
        this.contains_special = SPECIALS_REGEX.test(pw); // NEW
        this.contains_eight_characters = pw.length >= 8;
      },

      async getOnboardingData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `stores/user/get-onboarding-data?token=${vm.onboardingToken}`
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
          if (vm.$refs.form.validate() && vm.imgToUpload && vm.fieldsComplete) {
            vm.creating = true;
            let picture = '';
            if (vm.imgToUpload) {
              const image = await vm.handleUserImageUpload({
                image: vm.imgToUpload,
                token: vm.onboardingToken,
              });
              if (image) {
                picture = image.imgUrl;
              } else {
                vm.openSnackbar({
                  message: `Error uploading image. Please try again.`,
                  color: 'error',
                });
                vm.creating = false;
                return;
              }
            }
            await vm.$http.post(
              `stores/user/create?token=${vm.onboardingToken}`,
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
            vm.openSnackbar({
              message: 'Account created successfully. Signing you in...',
              color: 'info',
            });
            // Sign the new user in directly instead of bouncing them to the
            // login screen. The account was just created in Auth0 with this
            // same email/password, so a credential login succeeds immediately;
            // the auth module's onRedirectCallback then routes them to the
            // correct dashboard by role.
            try {
              // Flag a one-shot welcome modal to show once the app shell loads
              // after the post-login redirect (see InternalApp.vue).
              sessionStorage.setItem('mtmpro_welcome', vm.firstName || '');
              await vm.$auth.loginWithCredentials(vm.email, vm.password);
            } catch (loginError) {
              // The account exists but auto sign-in failed (and the invite is
              // already consumed, so we can't retry creation). Send them to the
              // sign-in screen to log in manually rather than show a create error.
              vm.openSnackbar({
                message: 'Account created. Please sign in to continue.',
                color: 'info',
              });
              vm.$router.push('/signin');
            }
          }
        } catch (error) {
          vm.openSnackbar({
            message: `${
              error.response?.statusText ||
              'Error creating account. Please contact support.'
            }`,
            color: 'error',
          });
        }
        vm.creating = false;
      },
      logout() {
        this.$auth.logout({ returnTo: window.location.origin });
        localStorage.removeItem('storeIdLocal');
        localStorage.removeItem('portalIdLocal');
        localStorage.removeItem('storeName');
        localStorage.removeItem('orderId');
      },
      onFileChange(fieldName, file) {
        const MAX_IMAGE_SIZE = 7 * 1024 * 1024; // 7MB
        const imageFile = file[0];
        if (file.length > 0) {
          if (
            !imageFile.type.match('image.*') &&
            !imageFile.name.endsWith('.heic')
          ) {
            this.openSnackbar({
              message: 'Please select an image file.',
              timeout: 5000,
            });
            if (this.$refs.file)
              (this.$refs.file as HTMLInputElement).value = '';
          } else if (imageFile.size > MAX_IMAGE_SIZE) {
            this.openSnackbar({
              message:
                'File is too large — please select an image 7 MB or less.',
              timeout: 5000,
            });
            this.uploadedImg = null;
            this.imgToUpload = null;
            if (this.$refs.file)
              (this.$refs.file as HTMLInputElement).value = '';
          } else {
            const imageURL = URL.createObjectURL(imageFile);
            this.uploadedImg = imageURL;
            this.imgToUpload = imageFile;
            this.$refs.imageCropperModal.open(imageFile);
            if (this.$refs.file)
              (this.$refs.file as HTMLInputElement).value = '';
          }
        }
      },

      // (Legacy) not used for validation anymore.
      checkPassword() {
        const pw = this.password;
        this.password_length = pw.length;
        this.valid_password = this.password_length >= 6;
      },

      toggleShowPassword() {
        this.show1 = !this.show1;
        this.showPasswordChecker = true;
      },
      handlePasswordBlur() {
        requestAnimationFrame(() => {
          const menuEl = this.$el.querySelector('.v-menu__content');
          if (menuEl && menuEl.contains(document.activeElement)) return;
          this.showPasswordChecker = false;
        });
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
            `stores/user/reset-password?token=${vm.onboardingToken}`,
            { password: vm.password }
          );
          vm.openSnackbar({
            message: 'Reset password successfully',
            color: 'info',
          });
          setTimeout(() => vm.logout(), 3000);
        } catch (error) {
          vm.openSnackbar({
            message: `${
              error.response?.data?.message || 'Error resetting password'
            }`,
            color: 'error',
          });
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
    position: relative;
    overflow: hidden;
    background-size: cover;
    background-position: center center;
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
</style>
