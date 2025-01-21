<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card flat class="pb-4 pr-0">
      <v-row>
        <v-col class="col-12 col-md-2 text-center">
          <v-card-text>
            <!-- <v-hover v-slot:default="{ hover }"> -->
            <v-avatar size="120" class="elevation-8 mt-1">
              <img v-if="!uploadedImg" :src="$auth.user.picture" />
              <img v-else :src="uploadedImg" />
              <!-- <v-expand-transition>
                  <div
                    v-ripple
                    @click="$refs.file.click()"
                    v-if="hover"
                    class="edit-tab"
                  >
                    <div class="pt-3">
                      <v-icon size="22" dark>mdi-pencil</v-icon>
                    </div> -->
              <!-- </div> -->
              <!-- </v-expand-transition> -->
            </v-avatar>
            <!-- </v-hover> -->
            <div v-if="uploadedImg && saved == false" class="mt-2">
              <v-btn
                class="primary"
                :loading="loadingSaveImg"
                @click="updUserDetails('save-img')"
              >
                Save Photo
              </v-btn>
            </div>
            <div v-else class="mt-2">
              <v-btn @click="$refs.file.click()" text class="primary--text">
                <v-icon left size="16">mdi-pencil</v-icon>
                Edit Photo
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
              </v-btn>
            </div>
          </v-card-text>
        </v-col>
        <v-col class="col-12 col-md-10">
          <v-card-title class="headline pb-7">My Profile</v-card-title>
          <v-card-text>
            <v-form
              autocomplete="off"
              ref="formUserDetails"
              v-model="validFormUserDetails"
              lazy-validation
            >
              <v-row>
                <v-col class="col-12 col-md-4 py-0">
                  <v-text-field
                    tabindex="1"
                    outlined
                    dense
                    v-model="formUserDetails.fname"
                    :rules="[rules.required]"
                    label="First Name"
                  ></v-text-field>
                </v-col>
                <v-col class="col-12 col-md-4 pt-0">
                  <v-text-field
                    tabindex="2"
                    outlined
                    dense
                    v-model="formUserDetails.lname"
                    :rules="[rules.required]"
                    label="Last Name"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col class="col-12 col-md-8 py-0">
                  <v-text-field
                    data-private
                    tabindex="3"
                    v-model="formUserDetails.email"
                    :rules="[rules.required, rules.email]"
                    label="Email"
                    disabled
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col class="col-12 col-md-8">
                  <v-btn
                    :loading="loadingSave"
                    @click="updUserDetails('save-profile')"
                    tabindex="4"
                    color="primary"
                    class="btn-xs-100"
                    :disabled="loadingSaveImg"
                  >
                    Save
                  </v-btn>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
          <v-divider class="mt-4"></v-divider>
          <v-card-title class="mt-3">Update Password</v-card-title>
          <v-card-text>
            <v-form
              autocomplete="off"
              ref="formUpdPwd"
              v-model="validFormUpdPwd"
              lazy-validation
            >
              <v-row>
                <v-col class="col-md-8 py-0">
                  <v-text-field
                    data-private
                    tabindex="5"
                    v-model="formUpdPwd.oldPwd"
                    :rules="[rules.required]"
                    label="Current Password"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col class="col-md-4 py-0">
                  <!--New Password-->
                  <!-- :rules="[rules.required, rules.minpwd]" -->
                  <v-text-field
                    outlined
                    dense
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
                  <div class="ml-2 mt-n2 mb-5">
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="
                          contains_lowercase ? 'success' : 'grey lighten-2'
                        "
                      >
                        mdi-check-circle
                      </v-icon>
                      1 Lowercase Letter
                    </div>
                    <div>
                      <v-icon
                        class="mr-1"
                        :color="
                          contains_uppercase ? 'success' : 'grey lighten-2'
                        "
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
                <v-col class="col-md-4 pt-0">
                  <v-text-field
                    outlined
                    dense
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
                    @click="updPwd"
                    :loading="loadingUpdPwd"
                    tabindex="8"
                    color="primary"
                    class="btn-xs-100"
                  >
                    Update Password
                  </v-btn>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';
  import { mapActions } from 'vuex';
  export default {
    data() {
      return {
        password_length: 0,
        contains_eight_characters: false,
        contains_number: false,
        contains_uppercase: false,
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
        imgToUpload: null,
        saved: false,
      };
    },
    mounted() {
      this.setDefault();
    },
    computed: {
      confirmPwd() {
        return () =>
          this.formUpdPwd.password === this.formUpdPwd.rePassword ||
          'Passwords do not match';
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
          if (!imageFile.type.match('image.*')) {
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
            const formData = new FormData();
            const imageURL = URL.createObjectURL(imageFile);
            this.uploadedImg = imageURL;
            this.imgToUpload = imageFile;
            formData.append(fieldName, imageFile);
            // this.$emit('input', { formData, imageURL })
          }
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
              message: 'Password has been updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.setLoading(true);
            location.reload();
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          } finally {
            vm.loadingUpdPwd = false;
          }
        }
      },
      async updUserDetails(val) {
        const vm = this;
        if (this.$refs.formUserDetails.validate()) {
          const { fname, lname, email } = this.formUserDetails;
          const { sub, picture } = this.$auth.user;
          let profileImage = picture;
          if (val === 'save-img') {
            vm.loadingSaveImg = true;
            const img = await vm.handleImgUpload(vm.imgToUpload);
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
              message: 'Profile has been updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.setLoading(true);
            location.reload();
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          } finally {
            vm.loadingSave = false;
            vm.loadingSaveImg = false;
          }
        }
      },
      updateImage() {
        const { accessToken } = this.$auth;
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-input::v-deep {
    // .v-input__slot {
    //     padding: 0;
    // }
    .v-select__slot {
      padding-bottom: 3px !important;
    }
  }
</style>
