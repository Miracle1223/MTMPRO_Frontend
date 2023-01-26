<template>
  <v-dialog scrollable v-model="isOpen" persistent max-width="450">
    <v-card v-if="data">
      <v-card-title class="title large">{{ data.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="title pt-2 pb-1">Client Access</v-card-title>
        <v-card-text>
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
        <v-card-title class="title pt-2 pb-1">Order Submission</v-card-title>
        <v-card-text>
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
        <!-- Deactivate User Account -->
        <v-card-text v-if="canDeactivated">
          <v-btn outlined color="error" @click="$refs.confirmModal.open(data)"
            ><v-icon left>mdi-account-cancel</v-icon>Deactivate User
            Account</v-btn
          >
          <div class="caption mt-1">
            <v-icon size="16" class="mr-2" style="margin-top: -1px"
              >mdi-information-outline</v-icon
            >Only Account Owners have the ability to deactivate user accounts
          </div>
        </v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn color="primary" elevation="0" @click="togglePermission">
          Save
        </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
    <deactivate-user-confirm-modal
      ref="confirmModal"
      @deactivate="deactivateUser"
    ></deactivate-user-confirm-modal>
  </v-dialog>
</template>

<script>
import DeactivateUserConfirmModal from "@/components/store/admin-settings/users/DeactivateUserConfirmModal";

export default {
  components: {
    DeactivateUserConfirmModal,
  },
  computed: {
    canDeactivated() {
      if (!this.data) {
        return false;
      }
      if (this.$auth.isGlobalAdmin) {
        return true;
      }
      if (!this.$auth.isStoreOwner) {
        return false;
      }
      if (this.$auth.user.sub == this.data.id) {
        return false;
      }
      if (this.data.type == "Account Owner") {
        return false;
      }
      return true;
    },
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
