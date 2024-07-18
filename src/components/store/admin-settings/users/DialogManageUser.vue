<template>
  <v-navigation-drawer
    app
    right
    v-model="isOpen"
    temporary
    stateless
    width="550"
  >
    <v-sheet v-if="data" class="pa-2 scrollable custom-scroll">
      <v-card-title>Manage User</v-card-title>
      <v-card-text>
        <div class="d-flex flex-column align-center mb-6">
          <v-hover v-slot:default="{ hover }">
            <v-avatar size="120" class="elevation-5">
              <v-card
                height="100%"
                width="100%"
                v-show="hover"
                style="position: absolute; background-color: rgba(0, 0, 0, 0.3)"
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
                @change="onFileChange($event.target.name, $event.target.files)"
                accept=".heic,image/x-png,image/jpeg"
                style="display: none"
              />
              <img v-if="!uploadedImg" :src="avatar" />
              <img v-else :src="uploadedImg" />
            </v-avatar>
          </v-hover>
          <div v-if="!uploadedImg" class="mt-2 mb-4">
            <v-btn text class="primary--text" @click="$refs.file.click()"
              ><v-icon left>mdi-tray-arrow-up</v-icon>Upload Profile
              Photo</v-btn
            >
          </div>
        </div>
        <div class="d-flex mb-6">
          <v-text-field
            v-model="firstName"
            outlined
            label="First Name"
            class="mr-4"
            hide-details
          ></v-text-field>
          <v-text-field
            v-model="lastName"
            outlined
            label="Last Name"
            hide-details
          ></v-text-field>
        </div>
        <div class="mb-2">
          <v-text-field
            v-model="email"
            outlined
            label="Email"
            persistent-hint
            hint="This is the email address used to sign in to MTMPRO"
          ></v-text-field>
        </div>
        <div>
          <v-autocomplete
            v-model="permissionType"
            :items="permissionTypes"
            outlined
            label="Permission"
            hide-details
          ></v-autocomplete>
        </div>
      </v-card-text>

      <v-card-text>
        <div class="pb-0 grey--text text--darken-2 font-weight-bold">
          Customer Access
        </div>
        <div v-if="userTypeAdmin">
          Administrator accounts have full access to customers.
        </div>
        <div v-else>
          <v-radio-group v-model="hasFullAccess" dense class="mt-2">
            <v-radio
              label="Full access to all customers"
              color="primary"
              :value="true"
              class="mb-4"
            >
            </v-radio>
            <v-radio
              label="Restricted access to assigned customers and new customers added by this user"
              color="primary"
              :value="false"
            >
            </v-radio>
          </v-radio-group>
        </div>
      </v-card-text>

      <v-card-text class="py-0">
        <div class="pb-0 grey--text text--darken-2 font-weight-bold">
          Order Submission
        </div>
        <div v-if="userTypeAdmin">
          Administrator accounts have access to orders sending.
        </div>
        <div v-else>
          <v-checkbox
            label="User can submit orders"
            color="primary"
            v-model="isOrderSubmission"
          ></v-checkbox></div
      ></v-card-text>

      <v-card-text>
        <div class="mb-2 grey--text text--darken-2 font-weight-bold">
          Actions
        </div>
        <v-btn class="mr-4" depressed @click="resetPassword"
          ><v-icon left class="mr-2">mdi-form-textbox-password</v-icon>Reset
          Password</v-btn
        >
        <v-btn
          outlined
          color="error"
          @click="$refs.confirmModal.open(data)"
          class="error--text"
          ><v-icon left color="error">mdi-account-cancel-outline</v-icon>Disable
          User</v-btn
        >
      </v-card-text>
    </v-sheet>
    <deactivate-user-confirm-modal
      ref="confirmModal"
      :loading="isDeactivating"
      @deactivate="deactivateUser"
    ></deactivate-user-confirm-modal>
    <image-cropper-modal
      ref="imageCropperModal"
      @save="updateAvatar"
    ></image-cropper-modal>
    <template v-slot:append>
      <v-card-actions class="pb-5 pl-6">
        <v-btn
          :loading="updating"
          color="primary"
          elevation="0"
          @click="updateUser"
        >
          Update User
        </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
      </v-card-actions>
    </template>
  </v-navigation-drawer>
</template>

<script>
import DeactivateUserConfirmModal from "@/components/store/admin-settings/users/DeactivateUserConfirmModal";
import heic2any from "heic2any";
import ImageCropperModal from "@/components/ImageCropper.vue";
import { mapActions, mapGetters } from "vuex";

export default {
  components: {
    ImageCropperModal,
    DeactivateUserConfirmModal,
  },
  computed: {
    ...mapGetters(["storeId"]),
    userTypeAdmin() {
      return this.permissionType !== "Associate";
    },
    // canDeactivated() {
    //   if (!this.data) {
    //     return false;
    //   }
    //   if (this.$auth.isGlobalAdmin) {
    //     return true;
    //   }
    //   if (!this.$auth.isStoreOwner) {
    //     return false;
    //   }
    //   if (this.$auth.user.sub == this.data.id) {
    //     return false;
    //   }
    //   if (this.data.type == "Account Owner") {
    //     return false;
    //   }
    //   return true;
    // },
  },
  data() {
    return {
      isOpen: false,
      data: null,
      hasFullAccess: true,
      isOrderSubmission: false,
      avatar: "",
      firstName: "",
      lastName: "",
      email: "",
      permissionType: "",
      permissionTypes: ["Admin", "Owner", "Associate"],
      uploadedImg: null,
      updating: false,
      isDeactivating: false,
    };
  },
  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload",
    }),
    open(param) {
      this.isOpen = true;
      this.data = param;
      if (param.isActive) {
        this.value = true;
      } else {
        this.value = false;
      }
      this.isOrderSubmission = param.isOrderSubmission;
      this.avatar = this.data.avatar;
      this.uploadedImg = null;
      this.firstName = this.data.firstName;
      this.lastName = this.data.lastName;
      this.email = this.data.email;
      this.permissionType = this.data.type;
      this.hasFullAccess = this.data.hasFullAccess;
    },
    close() {
      this.data = null;
      this.isOpen = false;
    },
    async updateUser() {
      const vm = this;
      try {
        vm.updating = true;
        await vm.$http.put("stores/user-update-permission", {
          email: vm.email,
          firstName: vm.firstName,
          lastName: vm.lastName,
          userId: vm.data.id,
          profileImage: vm.avatar,
          permissionType: vm.permissionType,
          hasFullAccess: vm.hasFullAccess,
          isOrderSubmission: vm.isOrderSubmission,
        });
        const obj = {
          message: "User updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      setTimeout(() => {
        vm.updating = false;
        vm.close();
        vm.$emit("updateData");
      }, 5000);
    },
    async deactivateUser() {
      const vm = this;
      try {
        vm.isDeactivating = true;
        const resp = await vm.$http.put(
          `/stores/users/deactivate/${vm.data.id}`
        );
        const obj = {
          message: `The user has deactivated.`,
          color: "error",
        };
        vm.$refs.confirmModal.close();
        vm.$root.openSnackbar(obj);
        vm.$emit("updateData");
        vm.close();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.isDeactivating = false;
    },
    onFileChange(fieldName, file) {
      const imageFile = file[0];

      if (file.length > 0) {
        const size = imageFile.size / this.maxSize / this.maxSize;
        if (
          !imageFile.type.match("image.*") &&
          !imageFile.name.endsWith(".heic")
        ) {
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
          if (imageFile.name.endsWith(".heic")) {
            const blob = new Blob([imageFile], { type: imageFile.type });
            heic2any({ blob })
              .then((result) => {
                if (Array.isArray(result)) {
                  this.uploadedImg = URL.createObjectURL(result[0]);
                } else {
                  this.uploadedImg = URL.createObjectURL(result);
                }
                this.$refs.imageCropperModal.open(this.uploadedImg, true);
              })
              .catch((e) => {
                console.log(e);
              });
            return;
          } else {
            this.uploadedImg = URL.createObjectURL(imageFile);
          }
          // this.$emit('input', { formData, imageURL })
        }
        this.$refs.imageCropperModal.open(imageFile);
      }
    },
    async updateAvatar(val, imageFile = null) {
      const vm = this;
      if (val === "save-img") {
        vm.loadingSaveImg = true;
        const img = await vm.handleImgUpload(imageFile);
        vm.uploadedImg = URL.createObjectURL(imageFile);
        vm.avatar = img.imgUrl;
      }
    },
    async resetPassword() {
      const vm = this;
      try {
        await vm.$http.post(`/stores/users/reset-password/${vm.data.id}`, {
          storeId: vm.storeId,
          email: vm.data.email,
          first: vm.data.firstName,
          lastName: vm.data.lastName,
        });
        const obj = {
          message: `Email for reset password has been sent.`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
