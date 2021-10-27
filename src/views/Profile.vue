<template>
  <v-container>
    <v-card flat outlined class="pb-4 pr-0">
      <v-row>
        <v-col class="col-12 col-md-2 text-center">
          <v-card-text>
            <!-- <v-hover v-slot:default="{ hover }"> -->
            <v-avatar size="120" class="elevation-8 mt-1">
              <img v-if="!uploadedImg" :src="cropAvatar($auth.user.picture)" />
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
                >Save Photo</v-btn
              >
            </div>
            <div v-else class="mt-2">
              <v-btn @click="$refs.file.click()" text class="primary--text"
                ><v-icon left size="16">mdi-pencil</v-icon>Edit Photo<input
                  type="file"
                  ref="file"
                  name="profileImage"
                  @change="
                    onFileChange($event.target.name, $event.target.files)
                  "
                  accept="image/x-png,image/jpeg"
                  style="display:none"
              /></v-btn>
            </div>
          </v-card-text>
        </v-col>
        <v-col class="col-12 col-md-10">
          <v-card-title class="headline pb-7">
            My Profile
          </v-card-title>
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
                    v-model="formUserDetails.fname"
                    :rules="[rules.required]"
                    label="First Name"
                  ></v-text-field>
                </v-col>
                <v-col class="col-12 col-md-4 pt-0">
                  <v-text-field
                    tabindex="2"
                    v-model="formUserDetails.lname"
                    :rules="[rules.required]"
                    label="Last Name"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row
                ><v-col class="col-12 col-md-8 py-0">
                  <v-text-field
                    data-private
                    tabindex="3"
                    v-model="formUserDetails.email"
                    :rules="[rules.required, rules.email]"
                    label="Email"
                    disabled
                  ></v-text-field> </v-col
              ></v-row>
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
          <v-card-title class="mt-3">
            Update Password
          </v-card-title>
          <v-card-text>
            <v-form
              autocomplete="off"
              ref="formUpdPwd"
              v-model="validFormUpdPwd"
              lazy-validation
            >
              <v-row
                ><v-col class="col-md-8 py-0">
                  <v-text-field
                    data-private
                    tabindex="5"
                    v-model="formUpdPwd.oldPwd"
                    :rules="[rules.required]"
                    label="Current Password"
                  ></v-text-field> </v-col
              ></v-row>
              <v-row
                ><v-col class="col-md-8 py-0">
                  <!--New Password-->
                  <v-text-field
                    data-private
                    tabindex="6"
                    v-model="formUpdPwd.password"
                    :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="[rules.required, rules.minpwd]"
                    :type="show1 ? 'text' : 'password'"
                    label="New Password"
                    hint="Minimum 6 characters"
                    counter
                    @click:append="show1 = !show1"
                  ></v-text-field> </v-col
              ></v-row>
              <v-row
                ><v-col class="col-md-8 pt-0">
                  <v-text-field
                    tabindex="7"
                    v-model="formUpdPwd.rePassword"
                    :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                    :type="show2 ? 'text' : 'password'"
                    :rules="[rules.required, confirmPwd]"
                    label="Retype New Password"
                    hint="At least 6 characters"
                    @click:append="show2 = !show2"
                  ></v-text-field></v-col
              ></v-row>
              <v-row
                ><v-col class="col-md-6">
                  <v-btn
                    @click="updPwd"
                    :loading="loadingUpdPwd"
                    tabindex="8"
                    color="primary"
                    class="btn-xs-100"
                  >
                    Update Password
                  </v-btn>
                </v-col></v-row
              >
            </v-form>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { formInputRules } from "@/utils/utils";
import { mapActions } from "vuex";
export default {
  data() {
    return {
      show1: false,
      show2: false,
      formUserDetails: {
        fname: null,
        lname: null,
        email: null
      },
      validFormUserDetails: true,
      loadingSave: false,
      loadingSaveImg: false,
      formUpdPwd: {
        oldPwd: null,
        password: null,
        rePassword: null
      },
      validFormUpdPwd: true,
      loadingUpdPwd: false,
      rules: formInputRules,
      maxSize: 1024,
      uploadedImg: null,
      imgToUpload: null,
      saved: false
    };
  },
  mounted() {
    this.setDefault();
  },
  computed: {
    confirmPwd() {
      return () =>
        this.formUpdPwd.password === this.formUpdPwd.rePassword ||
        "Passwords do not match";
    }
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      handleImgUpload: "measurement/handleImgUpload"
    }),
    cropAvatar(url) {
      const dynamicWidth = "c_fill,g_face,h_150,w_150/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position)
      ].join("");
      return output;
    },
    setDefault() {
      const fname = this.$auth.user["https://api.mtmpro.com/firstName"] || null;
      const lname = this.$auth.user["https://api.mtmpro.com/lastName"] || null;
      const email = this.$auth.user.email || null;
      this.formUserDetails.fname = fname;
      this.formUserDetails.lname = lname;
      this.formUserDetails.email = email;
    },
    onFileChange(fieldName, file) {
      const imageFile = file[0];

      if (file.length > 0) {
        const size = imageFile.size / this.maxSize / this.maxSize;
        if (!imageFile.type.match("image.*")) {
          const obj = {
            message: "Please select an image file",
            color: "info"
          };
          this.$root.openSnackbar(obj);
        } else if (size > 1) {
          const obj = {
            message: "Your file is too big! Please select an image under 1MB",
            color: "info"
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
          const resp = await vm.$http.put("stores/user-update/password", {
            userId: sub,
            password: password
          });
          const obj = {
            message: "Password has been updated",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.setLoading(true);
          location.reload();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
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
        if (val === "save-img") {
          vm.loadingSaveImg = true;
          const img = await vm.handleImgUpload(vm.imgToUpload);
          profileImage = img.imgUrl;
        } else {
          vm.loadingSave = true;
        }
        try {
          const resp = await vm.$http.put("stores/user-update", {
            firstName: fname,
            userId: sub,
            lastName: lname,
            profileImage: profileImage
          });
          const obj = {
            message: "Profile has been updated",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.setLoading(true);
          location.reload();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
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
    }
  }
};
</script>

<style scoped lang="scss">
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
