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
                :error="errors.firstName"
                @input="errors.firstName = false"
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
              :error="errors.lastName"
              @input="errors.lastName = false"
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
              :error="domainError || errors.email"
              @keydown.space.prevent
              @input="handleEmailInput"
              @blur="validateEmailDomain"
            ></v-text-field>

            <v-expand-transition>
              <v-card-text
                v-if="domainError"
                class="notice-error error--text text--darken-1 explainer mb-2 py-3 px-4"
              >
                To protect our community, we currently only allow invitations to
                company email domains.
              </v-card-text>
            </v-expand-transition>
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
              :error="errors.location"
              @change="errors.location = false"
              :menu-props="{ offsetY: true }"
            ></v-select>
          </v-col>
          <v-col class="col-12">
            <div class="scrollable custom-scroll" style="max-height: 350px">
              <v-radio-group
                dense
                hide-details
                class="pt-0 mt-2 ml-n1"
                v-model="accountTypePermission"
                :error="errors.role"
                @change="errors.role = false"
              >
                <div v-for="(item, i) in accountType" :key="i">
                  <div
                    v-if="isFreeTier && item.value === 'admin'"
                    class="free-tier-banner mb-4"
                  >
                    <div class="free-tier-banner__title">FREE TIER</div>
                    <div
                      class="free-tier-banner__body explainer d-flex align-start"
                    >
                      <div>
                        The following permissions are only available on paid
                        plans.
                      </div>
                      <v-btn small @click="$refs.subscriptionModal.open()">
                        Upgrade
                      </v-btn>
                    </div>
                  </div>
                  <v-radio
                    :value="item.value"
                    class="permission-label"
                    :disabled="
                      isFreeTier &&
                      (item.value === 'admin' || item.value === 'nonAdmin')
                    "
                  >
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
                      <v-card
                        v-else-if="item.value === 'admin'"
                        flat
                        class="mb-4"
                        :disabled="isFreeTier"
                      >
                        <v-card-text class="pa-0">
                          <div class="font-weight-bold mb-1">
                            {{ item.text }}
                          </div>
                          <div class="explainer">
                            Has access to all customers, administrative
                            settings, and CMT fabric ordering. Does not have
                            access to account settings.
                          </div>
                        </v-card-text>
                      </v-card>
                      <v-card
                        v-else-if="item.value == 'nonAdmin'"
                        flat
                        class="mb-4"
                        :disabled="isFreeTier"
                      >
                        <v-card-text class="pa-0">
                          <div class="font-weight-bold mb-1">
                            {{ item.text }}
                          </div>
                          <div class="explainer">
                            Has access to customers and orders with optional
                            permissions to only view their assigned customers,
                            and prevent them from submitting orders. Does not
                            have access to administrative settings, CMT fabric
                            ordering, or account settings.
                          </div>
                        </v-card-text>
                      </v-card>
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
          :disabled="sending"
          @click="sendInvitation"
        >
          Send Invitation Email
        </v-btn>
        <v-btn text @click="cancel()">Cancel</v-btn>
      </v-card-actions>
      <subscription-modal ref="subscriptionModal" />
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';
  import { isBusinessEmail } from '@/utils/emailValidation';
  import SubscriptionModal from '@/components/store/account-settings/SubscriptionModal.vue';

  export default {
    components: { SubscriptionModal },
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
        domainError: false,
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

        errors: {
          firstName: false,
          lastName: false,
          email: false,
          location: false,
          role: false,
        },
      };
    },
    methods: {
      open() {
        this.isOpen = true;
        this.sending = false;
        this.getStoreLocations();
      },
      handleEmailInput(value) {
        // Strip spaces if they somehow bypass the keydown (e.g., via copy/paste)
        if (value && value.includes(' ')) {
          this.userEmail = value.replace(/\s/g, '');
        }

        // Clear errors
        this.domainError = false;
        this.errors.email = false;
      },
      validateEmailDomain() {
        if (!this.userEmail) {
          return true;
        }

        if (!isBusinessEmail(this.userEmail)) {
          this.domainError = true;
          return false;
        }

        return true;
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
      triggerError(field) {
        this.errors[field] = true;
      },
      async sendInvitation() {
        let isValid = true;

        // Validation Checks
        if (!this.userFirstName) {
          this.triggerError('firstName');
          isValid = false;
        }
        if (!this.userLastName) {
          this.triggerError('lastName');
          isValid = false;
        }
        if (!this.userEmail || !this.validateEmailDomain()) {
          this.triggerError('email');
          isValid = false;
        }
        if (this.isExistingEmail) {
          this.triggerError('email');
          isValid = false;
        }
        if (this.isMultiStoreEnabled && !this.locationId) {
          this.triggerError('location');
          isValid = false;
        }
        if (!this.accountTypePermission) {
          this.triggerError('role');
          isValid = false;
        }

        // Abort if any field is invalid
        if (!isValid) return;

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
        this.domainError = false;
        this.accountTypePermission = null;
        this.locationId = null;
        this.isOpen = false;

        // Reset errors
        Object.keys(this.errors).forEach((key) => (this.errors[key] = false));
      },
    },
    computed: {
      ...mapGetters(['storeId', 'isMultiStoreEnabled', 'isFreeTier']),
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

  .free-tier-banner {
    border-radius: $border-radius-root;
    background: linear-gradient(135deg, #2d1b5e 0%, #4a2080 50%, #6b3fa0 100%);
    padding: 10px 14px 12px;
    margin-left: 4px;

    &__title {
      font-size: 0.72rem;
      font-weight: 400;
      letter-spacing: 0.1rem;
      color: rgba(255, 255, 255, 0.9);
      text-transform: uppercase;
      margin-bottom: 3px;
    }

    &__body {
      color: rgba(255, 255, 255, 0.95);
      font-size: 12px;
      line-height: 1.5;
    }

    &__link {
      color: #fff;
      font-weight: 600;
      text-decoration: underline;
      margin-left: 4px;

      &:hover {
        color: rgba(255, 255, 255, 0.8);
      }
    }
  }
</style>
