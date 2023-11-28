<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card class="pa-1">
      <v-card-title>Invite User</v-card-title>
      <v-card-text>
        <v-row>
          <!-- <v-col class="col-12">
              Add a user to your MTMPRO account
              </v-col> -->
          <v-col class="col-12 col-md-6 py-0">
            <form autocomplete="off">
              <v-text-field
                label="First Name"
                dense
                v-model="userFirstName"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 py-0">
            <v-text-field
              label="Last Name"
              dense
              v-model="userLastName"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 py-0">
            <v-text-field
              label="Email Address"
              dense
              v-model="userEmail"
            ></v-text-field>
          </v-col>
          <v-col v-if="isMultiStoreEnabled" class="col-12 py-0 mb-4">
            <v-select
              label="Location"
              :items="locations"
              item-text="location"
              item-value="id"
              v-model="locationId"
              dense
              hide-details
              persistent-hint
            ></v-select>
          </v-col>
          <v-col class="col-12 py-0">
            <!-- <v-select
              v-model="accountTypePermission"
              :items="accountType"
              label="Account Type"
              dense
              :hint="
                !accountTypePermission
                  ? 'Select an Account Type to learn more'
                  : ''
              "
              persistent-hint
            ></v-select> -->
            <v-radio-group
              dense
              hide-details
              class="pt-0 mt-2"
              v-model="accountTypePermission"
            >
              <div v-for="(item, i) in accountType" :key="i">
                <v-radio
                  :value="item.value"
                  :label="item.text"
                  class="permission-label"
                />
                <v-card-text
                  class="pa-0 explainer mb-4 mt-n2 ml-3"
                  v-if="item.value == 'owner'"
                >
                  Owners have access to all admin settings and account settings,
                  including billing, and the ability to add or remove other
                  users.
                </v-card-text>
                <v-card-text
                  class="pa-0 explainer mb-4 mt-n2 ml-1"
                  v-else-if="item.value === 'admin'"
                >
                  Owners have access to all admin settings and account settings,
                  including billing, and the ability to add or remove other
                  users.
                </v-card-text>
                <v-card-text
                  class="pa-0 explainer mb-4 mt-n2 ml-1"
                  v-if="item.value == 'nonAdmin'"
                >
                  Owners have access to all admin settings and account settings,
                  including billing, and the ability to add or remove other
                  users.
                </v-card-text>
              </div>
            </v-radio-group>
          </v-col></v-row
        >
      </v-card-text>
      <v-card-actions class="pt-9 pb-5">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          elevation="0"
          :loading="sending"
          :disabled="!canInviteUser || sending"
          @click="sendInvitation"
        >
          <!-- <v-icon left>mdi-email-fast</v-icon> -->
          Send Invitation Email
        </v-btn>
        <v-btn text @click="cancel()"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
import { openSupportSite } from "@/utils/supportSite";
export default {
  props: {
    activator: String,
  },
  data() {
    return {
      rules: formInputRules,
      isOpen: false,
      userFirstName: null,
      userLastName: null,
      userEmail: null,
      accountTypePermission: null,
      accountType: [
        { text: "Owner", value: "owner" },
        { text: "Admin", value: "admin" },
        { text: "Sales Rep", value: "nonAdmin" },
      ],
      locations: [],
      locationId: null,
      sending: false,
    };
  },
  methods: {
    openSupportSite,
    open() {
      this.isOpen = true;
      this.sending = false;
      this.getStoreLocations();
    },
    async getStoreLocations() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/store-location/${vm.storeId}`);
        vm.locations = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async sendInvitation() {
      const vm = this;
      try {
        vm.sending = true;
        const resp = await vm.$http.post(`/stores/invitation/${vm.storeId}`, {
          firstName: vm.userFirstName,
          lastName: vm.userLastName,
          email: vm.userEmail,
          role: vm.accountTypePermission,
          locationId: vm.locationId,
        });
        const obj = {
          message: "Invitation is sent",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.cancel();
        vm.$emit("created");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.sending = false;
    },
    cancel() {
      this.userFirstName = null;
      this.userLastName = null;
      this.userEmail = null;
      this.accountTypePermission = null;
      this.isOpen = false;
    },
  },
  computed: {
    ...mapGetters(["storeId", "isMultiStoreEnabled"]),
    canInviteUser() {
      return (
        this.userFirstName &&
        this.userLastName &&
        this.userEmail &&
        this.accountTypePermission
      );
    },
  },
};
</script>
<style scoped lang="scss">
.permission-label::v-deep label {
  font-weight: 600;
}
</style>
