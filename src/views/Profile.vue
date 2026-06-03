<template>
  <v-container
    fluid
    style="background: var(--v-background-base); height: calc(100vh - 46px)"
  >
    <v-card
      outlined
      class="pb-5 mb-8"
      max-width="500"
      style="margin: 80px auto 0"
    >
      <div class="d-flex justify-center w-100 mb-4" style="margin-top: -60px">
        <v-form
          autocomplete="off"
          ref="formUserDetails"
          v-model="validFormUserDetails"
          lazy-validation
          class="text-center"
        >
          <v-hover v-slot:default="{ hover }">
            <v-avatar size="120" class="elevation-5">
              <v-card
                height="100%"
                width="100%"
                v-show="hover"
                style="position: absolute; background-color: rgba(0, 0, 0, 0.3)"
                @click="$refs.file.click()"
              >
                <v-icon left color="white" size="24" class="d-flex">
                  mdi-pencil
                </v-icon>
              </v-card>
              <input
                type="file"
                ref="file"
                name="profileImage"
                @change="onFileChange($event.target.name, $event.target.files)"
                accept=".heic,image/x-png,image/jpeg"
                style="display: none"
              />
              <img v-if="!uploadedImg" :src="$auth.user.picture" />
              <img v-else :src="uploadedImg" />
            </v-avatar>
          </v-hover>
          <div v-if="!uploadedImg" class="mt-2 mb-4">
            <v-btn text class="primary--text" @click="$refs.file.click()">
              <v-icon left>mdi-tray-arrow-up</v-icon>
              Upload Profile Photo
            </v-btn>
          </div>
        </v-form>
      </div>
      <!-- <v-card-title class="headline">My Profile</v-card-title> -->
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-sm-12">
            <v-text-field
              v-model="formUserDetails.email"
              disabled
              outlined
              label="Email Address"
              hide-details
              class="mb-3"
            >
              <!-- <template v-slot:append>
                  <v-tooltip bottom max-width="200">
                  <template v-slot:activator="{ on }">
                    <v-icon size="17" 
                      v-on="on"
                      color="grey"
                      style="margin-top: 4px"
                      >mdi-information-outline</v-icon
                    >
                  </template>
                  <span>Contact MTMPRO support to update your email address </span>
                  </v-tooltip>
                </template> -->
            </v-text-field>
          </v-col>

          <v-col class="col-12 col-md-6 py-0">
            <v-text-field
              tabindex="1"
              outlined
              v-model="formUserDetails.fname"
              :rules="[rules.required]"
              label="First Name"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 col-md-6 pt-0">
            <v-text-field
              tabindex="2"
              outlined
              v-model="formUserDetails.lname"
              :rules="[rules.required]"
              label="Last Name"
            ></v-text-field>
          </v-col>
        </v-row>
        <!-- <v-row
                ><v-col class="col-12 col-md-8 py-0">
                  <v-text-field
                    data-private
                    tabindex="3"
                    outlined
                    dense
                    v-model="formUserDetails.email"
                    :rules="[rules.required, rules.email]"
                    label="Email"
                    disabled
                  ></v-text-field> </v-col
              ></v-row> -->

        <v-btn
          depressed
          :loading="loadingSave"
          @click="updUserDetails('save-profile')"
          tabindex="4"
          class="primary--text mb-5"
          :disabled="loadingSaveImg"
        >
          Update Name
        </v-btn>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-title class="pt-8">Update Password</v-card-title>
      <v-card-text class="pt-5">
        <v-form
          autocomplete="off"
          ref="formUpdPwd"
          v-model="validFormUpdPwd"
          lazy-validation
        >
          <v-row>
            <v-col class="col-md-6 py-0">
              <v-text-field
                data-private
                tabindex="5"
                v-model="formUpdPwd.oldPwd"
                :rules="!valid_password ? [rules.required] : []"
                label="Current Password"
                outlined
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col class="col-md-6 py-0">
              <!--New Password-->
              <!-- :rules="[rules.required, rules.minpwd]" -->
              <v-text-field
                outlined
                @input="checkPassword"
                data-private
                tabindex="6"
                v-model="formUpdPwd.password"
                :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="show1 ? 'text' : 'password'"
                label="New Password"
                counter
                @click:append="show1 = !show1"
              ></v-text-field>
              <div class="mt-n2 mb-5 password-checker">
                <div>
                  <v-icon
                    class="mr-1"
                    :color="contains_lowercase ? 'success' : 'grey lighten-2'"
                  >
                    mdi-check-circle
                  </v-icon>
                  1 Lowercase Letter
                </div>
                <div>
                  <v-icon
                    class="mr-1"
                    :color="contains_uppercase ? 'success' : 'grey lighten-2'"
                  >
                    mdi-check-circle
                  </v-icon>
                  1 Uppercase Letter
                </div>
                <div>
                  <v-icon
                    class="mr-1"
                    :color="contains_number ? 'success' : 'grey lighten-2'"
                  >
                    mdi-check-circle
                  </v-icon>
                  1 Number
                </div>
                <div>
                  <v-icon
                    class="mr-1"
                    :color="
                      contains_eight_characters ? 'success' : 'grey lighten-2'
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
                v-model="formUpdPwd.rePassword"
                :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="show2 ? 'text' : 'password'"
                :rules="[rules.required, confirmPwd]"
                label="Retype New Password"
                hint="At least 7 characters"
                @click:append="show2 = !show2"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-row>
            <v-col class="col-md-6">
              <v-btn
                depressed
                @click="updPwd"
                :loading="loadingUpdPwd"
                tabindex="8"
                :block="$vuetify.breakpoint.xsOnly"
                class="primary--text"
              >
                Update Password
              </v-btn>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <!-- Email Preferences (toggle: Owners/Admins · test button: + Global Admins) -->
      <template v-if="showEmailPrefs">
        <v-divider></v-divider>
        <v-card-title class="pt-8">Email Preferences</v-card-title>
        <v-card-text class="pt-3">
          <v-switch
            v-if="canTogglePref"
            color="primary darken-1"
            class="ma-0 pa-0"
            inset
            hide-details
            :loading="loadingWeeklyPref"
            v-model="weeklySummaryEmail"
            @change="saveWeeklySummaryEmail"
          >
            <template v-slot:label>
              <div class="d-flex flex-column">
                <div>Weekly Summary Email</div>
                <div class="caption grey--text text--darken-1">
                  Get a Monday-morning digest of your store's performance —
                  month-to-date, year-to-date, week-over-week metrics and recent
                  orders.
                </div>
              </div>
            </template>
          </v-switch>

          <div v-else class="caption grey--text text--darken-1 mb-1">
            The weekly summary email is delivered to store Owners and Admins.
            Send yourself a sample to preview it.
          </div>

          <div v-if="$auth.isGlobalAdmin" class="mt-4">
            <v-btn
              outlined
              small
              color="orange darken-2"
              :loading="loadingTestEmail"
              @click="sendTestEmail"
            >
              <v-icon left small>mdi-email-fast-outline</v-icon>
              Send me a test email
            </v-btn>
          </div>
        </v-card-text>
      </template>
    </v-card>
    <image-cropper-modal
      ref="imageCropperModal"
      @save="updUserDetails"
    ></image-cropper-modal>
  </v-container>
</template>

<script lang="ts">
  import { formInputRules, globalErrorShow } from '@/utils/utils';
  import { mapActions } from 'vuex';
  import ImageCropperModal from '@/components/ImageCropper.vue';

  export default {
    components: {
      ImageCropperModal,
    },
    data() {
      return {
        password_length: 0,
        contains_eight_characters: false,
        contains_number: false,
        contains_uppercase: false,
        contains_lowercase: false,
        valid_password: false,

        show1: false,
        show2: false,
        formUserDetails: {
          fname: null,
          lname: null,
          email: null,
        },
        validFormUserDetails: true,
        loadingSave: false,
        loadingSaveImg: false,
        formUpdPwd: {
          oldPwd: null,
          password: null,
          rePassword: null,
        },
        validFormUpdPwd: true,
        loadingUpdPwd: false,
        rules: formInputRules,
        maxSize: 1024,
        uploadedImg: null,
        // imgToUpload: null,
        saved: false,
        weeklySummaryEmail: true,
        loadingWeeklyPref: false,
        loadingTestEmail: false,
      };
    },
    mounted() {
      this.setDefault();
      this.loadWeeklyPref();
    },
    computed: {
      confirmPwd() {
        return () =>
          this.formUpdPwd.password === this.formUpdPwd.rePassword ||
          'Passwords do not match';
      },
      // The opt-in toggle only makes sense for retail Owners & Admins (they're
      // the ones who actually receive the weekly email).
      canTogglePref() {
        return this.$auth.isStoreOwner || this.$auth.isStoreAdmin;
      },
      // The Email Preferences section (incl. the "send me a test" button) is
      // also shown to Global Admins so they can preview the email.
      showEmailPrefs() {
        return this.canTogglePref || this.$auth.isGlobalAdmin;
      },
    },
    watch: {
      // Auth claims can resolve a tick after mount; load the saved preference
      // as soon as we know the user is an Owner/Admin.
      showEmailPrefs(val, old) {
        if (val && !old) this.loadWeeklyPref();
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        handleImgUpload: 'measurement/handleImgUpload',
      }),
      checkPassword() {
        const pw = this.formUpdPwd.password;
        this.password_length = pw.length;

        if (this.password_length > 8) {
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
      async loadWeeklyPref() {
        // Only Owners/Admins have a meaningful opt-in setting to load.
        if (!this.canTogglePref) return;
        const vm = this;
        try {
          const { sub } = vm.$auth.user;
          const resp = await vm.$http.get(
            `/stores/weekly-summary-email/${sub}`
          );
          vm.weeklySummaryEmail = resp.data !== false;
        } catch (error) {
          // Non-fatal — leave the default on so the toggle still renders.
        }
      },
      async sendTestEmail() {
        const vm = this;
        vm.loadingTestEmail = true;
        try {
          const email = vm.$auth.user.email;
          const firstName =
            vm.$auth.user['https://api.mtmpro.com/firstName'] || '';
          const resp = await vm.$http.post(
            '/dashboard/admin/weekly-summary/send-sample',
            { email, firstName }
          );
          const ok = resp.data && resp.data.success;
          vm.$root.openSnackbar({
            message:
              (resp.data && resp.data.message) ||
              (ok ? 'Test email sent' : 'Could not send test email'),
            color: ok ? 'success' : 'error',
          });
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.loadingTestEmail = false;
        }
      },
      async saveWeeklySummaryEmail() {
        const vm = this;
        vm.loadingWeeklyPref = true;
        try {
          const { sub } = vm.$auth.user;
          await vm.$http.post(`/stores/weekly-summary-email/${sub}`, {
            value: vm.weeklySummaryEmail,
          });
          vm.$root.openSnackbar({
            message: 'Preference saved',
            color: 'success',
          });
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.loadingWeeklyPref = false;
        }
      },
      setDefault() {
        const fname =
          this.$auth.user['https://api.mtmpro.com/firstName'] || null;
        const lname =
          this.$auth.user['https://api.mtmpro.com/lastName'] || null;
        const email = this.$auth.user.email || null;
        this.formUserDetails.fname = fname;
        this.formUserDetails.lname = lname;
        this.formUserDetails.email = email;
      },
      onFileChange(fieldName, file) {
        const imageFile = file[0];

        if (file.length > 0) {
          const size = imageFile.size / this.maxSize / this.maxSize;
          if (
            !imageFile.type.match('image.*') &&
            !imageFile.name.endsWith('.heic')
          ) {
            const obj = {
              message: 'Please select an image file',
              color: 'info',
            };
            this.$root.openSnackbar(obj);
          } else if (size > 1) {
            const obj = {
              message: 'Your file is too big! Please select an image under 1MB',
              color: 'info',
            };
            this.$root.openSnackbar(obj);
          } else {
            const imageURL = URL.createObjectURL(imageFile);
            this.uploadedImg = imageURL;
            // this.$emit('input', { formData, imageURL })
          }
          this.$refs.imageCropperModal.open(imageFile);
        }
      },
      async updPwd() {
        const vm = this;
        if (this.$refs.formUpdPwd.validate()) {
          const { password } = vm.formUpdPwd;
          vm.loadingUpdPwd = true;
          const { sub } = this.$auth.user;
          try {
            const resp = await vm.$http.put('stores/user-update/password', {
              userId: sub,
              password: password,
            });
            const obj = {
              message: 'Password updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            // vm.setLoading(true);
            // location.reload();
          } catch (error) {
            globalErrorShow(vm, error);
          } finally {
            vm.loadingUpdPwd = false;
          }
        }
      },
      async updUserDetails(val, imageFile = null) {
        const vm = this;
        if (this.$refs.formUserDetails.validate()) {
          const { fname, lname, email } = this.formUserDetails;
          const { sub, picture } = this.$auth.user;
          let profileImage = picture;
          if (val === 'save-img') {
            vm.loadingSaveImg = true;
            const img = await vm.handleImgUpload(imageFile);
            vm.uploadedImg = URL.createObjectURL(imageFile);
            profileImage = img.imgUrl;
          } else {
            vm.loadingSave = true;
          }
          try {
            const resp = await vm.$http.put('stores/user-update', {
              firstName: fname,
              userId: sub,
              lastName: lname,
              profileImage: profileImage,
            });
            const obj = {
              message: 'Profile updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            this.$auth.user['https://api.mtmpro.com/firstName'] =
              resp.data.user_metadata.firstName;
            this.$auth.user['https://api.mtmpro.com/lastName'] =
              resp.data.user_metadata.lastName;
            this.$auth.user.picture = resp.data.picture;
            // this.$auth.user = resp.data;
            // vm.setLoading(true);
            // location.reload();
          } catch (error) {
            globalErrorShow(vm, error);
          } finally {
            vm.loadingSave = false;
            vm.loadingSaveImg = false;
          }
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-input--is-disabled:not(.v-input--is-readonly)::v-deep {
    pointer-events: auto;
  }
  .password-checker::v-deep .v-icon {
    margin-top: -3px;
  }
  .edit-tab {
    cursor: pointer;
    height: 50px;
    position: absolute;
    bottom: 0;
    width: 100%;
    background: rgba(0, 0, 0, 0.45);
    transition: all 0.3s;
    &:hover {
      background: rgba(0, 0, 0, 0.55);
    }
  }
</style>
