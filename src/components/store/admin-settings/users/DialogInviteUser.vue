<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card class="pa-2">
      <v-card-title>Invite User</v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-md-6 py-0">
            <form autocomplete="off">
              <v-text-field
                label="First Name"
                hide-details
                v-model="userFirstName"
                outlined
                class="mb-4"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 py-0">
            <v-text-field
              label="Last Name"
              hide-details
              v-model="userLastName"
              outlined
              class="mb-4"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 py-0">
            <v-text-field
              label="Email Address"
              v-model="userEmail"
              class="mb-4"
              hide-details
              outlined
              prepend-inner-icon="mdi-email"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 py-0" v-if="isExistingEmail">
            <v-card flat class="mb-6">
              <v-card-text class="explainer notice-error error--text">
                This email address already belongs to an MTMPRO user and cannot
                receive a new invitation. Please check your active and disabled
                accounts, and reactivate any disabled accounts if necessary.
              </v-card-text>
            </v-card>
          </v-col>
          <v-col v-if="isMultiStoreEnabled" class="col-12 py-0 mb-4">
            <v-select
              label="Location"
              :items="locations"
              item-text="location"
              item-value="id"
              v-model="locationId"
              hide-details
              persistent-hint
              outlined
              :menu-props="{ offsetY: true }"
            ></v-select>
          </v-col>
          <v-col class="col-12">
            <div class="scrollable custom-scroll" style="max-height: 350px">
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
                class="pt-0 mt-2 ml-n1"
                v-model="accountTypePermission"
              >
                <div v-for="(item, i) in accountType" :key="i">
                  <v-radio :value="item.value" class="permission-label">
                    <template v-slot:label>
                      <v-card-text
                        class="pa-0 mb-4"
                        v-if="item.value == 'owner'"
                      >
                        <div class="font-weight-bold mb-1">{{ item.text }}</div>
                        <div class="explainer">
                          Has access to all administrative settings and account
                          settings, including billing, and the ability to add or
                          remove other users.
                        </div>
                      </v-card-text>
                      <v-card-text
                        class="pa-0 mb-4"
                        v-else-if="item.value === 'admin'"
                      >
                        <div class="font-weight-bold mb-1">{{ item.text }}</div>
                        <div class="explainer">
                          Has access to all customers, administrative settings,
                          and CMT fabric ordering. Does not have access to
                          account settings.
                        </div>
                      </v-card-text>
                      <v-card-text
                        class="pa-0 mb-4"
                        v-if="item.value == 'nonAdmin'"
                      >
                        <div class="font-weight-bold mb-1">{{ item.text }}</div>
                        <div class="explainer">
                          Has access to customers and orders with optional
                          permissions to view only their own customers or
                          prevent order submissions. Does not have access to
                          administrative settings, CMT fabric ordering, or
                          account settings.
                        </div>
                      </v-card-text>
                    </template>
                  </v-radio>
                </div>
              </v-radio-group>
              <div v-if="accountTypePermission === 'nonAdmin'">
                <v-card-subtitle class="caps pt-0">
                  Select Permissions
                </v-card-subtitle>
                <v-card-text class="py-1">
                  <div class="pb-0 grey--text text--darken-2 font-weight-bold">
                    Customer Access
                  </div>
                  <v-radio-group v-model="hasFullAccess" dense class="mt-2">
                    <v-radio
                      label="Full access to all customers"
                      color="accent"
                      :value="true"
                      class="mb-4"
                    ></v-radio>
                    <v-radio
                      label="Restricted access to assigned customers and new customers added by this user"
                      color="accent"
                      :value="false"
                    ></v-radio>
                  </v-radio-group>
                </v-card-text>
                <v-card-text class="py-1">
                  <div class="pb-0 grey--text text--darken-2 font-weight-bold">
                    Order Submission
                  </div>
                  <v-switch
                    dense
                    inset
                    hide-details
                    label="User can submit orders"
                    color="grey darken-4"
                    v-model="isOrderSubmission"
                  ></v-switch>
                </v-card-text>
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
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
        <v-btn text @click="cancel()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';

  export default {
    props: {
      activator: String,
      existingEmailAddresses: {
        type: Array,
        default: () => [],
      },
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
          { text: 'Owner', value: 'owner' },
          { text: 'Admin', value: 'admin' },
          { text: 'Associate', value: 'nonAdmin' },
        ],
        hasFullAccess: true,
        isOrderSubmission: false,
        locations: [],
        locationId: null,
        sending: false,
      };
    },
    methods: {
      open() {
        this.isOpen = true;
        this.sending = false;
        this.getStoreLocations();
      },
      async getStoreLocations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/store-location/${vm.storeId}`
          );
          vm.locations = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            hasFullAccess: vm.hasFullAccess,
            isOrderSubmission: vm.isOrderSubmission,
            locationId: vm.locationId,
          });
          const obj = {
            message: 'Invitation is sent',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.cancel();
          vm.$emit('created');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
      ...mapGetters(['storeId', 'isMultiStoreEnabled']),
      canInviteUser() {
        return (
          this.userFirstName &&
          this.userLastName &&
          this.userEmail &&
          this.accountTypePermission &&
          !this.isExistingEmail
        );
      },
      isExistingEmail() {
        if (!this.userEmail || !this.existingEmailAddresses?.length) {
          return false;
        }
        return (
          this.existingEmailAddresses.findIndex(
            (email) =>
              email.trim().toLocaleLowerCase() ===
              this.userEmail.trim().toLocaleLowerCase()
          ) > -1
        );
      },
    },
  };
</script>
<style scoped lang="scss">
  .permission-label::v-deep {
    display: flex;
    align-items: flex-start;
    .v-input--selection-controls__input {
      margin-top: 1px;
    }
  }
</style>
