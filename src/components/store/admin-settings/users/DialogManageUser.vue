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
        <v-avatar size="68" color="grey" class="mb-6"></v-avatar>
        <div class="d-flex mb-6">
          <v-text-field
            outlined
            label="First Name"
            class="mr-4"
            hide-details
          ></v-text-field>
          <v-text-field outlined label="Last Name" hide-details></v-text-field>
        </div>
        <div class="mb-2">
          <v-text-field
            outlined
            label="Email"
            persistent-hint
            hint="This is the email address used to sign in to MTMPRO"
          ></v-text-field>
        </div>
        <div>
          <v-autocomplete
            items="permissionTypes"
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
          <v-radio-group v-model="value" dense class="mt-2">
            <v-radio
              label="Full access to all customers"
              color="accent"
              :value="false"
              class="mb-4"
            >
            </v-radio>
            <v-radio
              label="Restricted access to assigned customers and new customers added by this user"
              color="accent"
              :value="true"
            >
            </v-radio>
          </v-radio-group>
        </div>
      </v-card-text>

      <v-card-text>
        <div class="pb-0 grey--text text--darken-2 font-weight-bold">
          Order Submission
        </div>
        <div v-if="userTypeAdmin">
          Administrator accounts have access to orders sending.
        </div>
        <div v-else>
          <v-switch
            dense
            inset
            label="User can submit orders to manufacturers through MTMPRO"
            color="grey darken-4"
            v-model="isOrderSubmission"
          ></v-switch></div
      ></v-card-text>

      <v-card-text>
        <div class="mb-2 grey--text text--darken-2 font-weight-bold">
          Actions
        </div>
        <v-btn class="mr-4" depressed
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
      @deactivate="deactivateUser"
    ></deactivate-user-confirm-modal>
    <template v-slot:append>
      <v-card-actions class="pb-5 pl-6">
        <v-btn color="primary" elevation="0" @click="togglePermission">
          Update User
        </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
      </v-card-actions>
    </template>
  </v-navigation-drawer>
</template>

<script>
import DeactivateUserConfirmModal from "@/components/store/admin-settings/users/DeactivateUserConfirmModal";

export default {
  components: {
    DeactivateUserConfirmModal,
  },
  computed: {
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
      value: false,
      isOrderSubmission: false,
      userTypeAdmin: true,
    };
  },
  methods: {
    open(param) {
      this.isOpen = true;
      this.data = param;
      if (param.type === "Associate") {
        this.userTypeAdmin = false;
      } else {
        this.userTypeAdmin = true;
      }
      if (param.isActive) {
        this.value = true;
      } else {
        this.value = false;
      }
      this.isOrderSubmission = param.isOrderSubmission;
    },
    close() {
      this.data = null;
      this.isOpen = false;
    },
    async togglePermission() {
      const vm = this;
      const payload = {
        status: vm.value,
        isOrderSubmission: vm.isOrderSubmission,
      };
      try {
        const resp = await vm.$http.post(
          `/customers/user/${vm.data.id}`,
          payload
        );
        const obj = {
          message: `${resp.data}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.close();
      vm.$emit("updateData");
    },
    async deactivateUser() {
      const vm = this;
      try {
        const resp = await vm.$http.put(
          `/stores/users/deactivate/${vm.data.id}`
        );
        const obj = {
          message: `The user has deactivated.`,
          color: "error",
        };
        vm.$refs.confirmModal.close();
        vm.$root.openSnackbar(obj);
        location.reload();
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
