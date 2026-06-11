<template>
  <v-card flat>
    <v-card-title class="pb-2">Users and Permissions</v-card-title>
    <v-card-text :class="permittedUsers === 1 || !remainUsers ? 'pb-2' : ''">
      Your account is permitted {{ permittedUsers }}
      {{ permittedUsers === 1 ? 'user' : 'users' }}.
      <span v-if="remainUsers >= 1">
        Click 'Invite User' below to invite a team member to join your account.
      </span>
      <span>
        <a
          href="#"
          @click="$router.push('account?tab=billing')"
          class="underline"
        >
          Need more users?
        </a>
      </span>
    </v-card-text>
    <v-card-text class="pt-3">
      <div class="d-flex flex-wrap align-center mb-6">
        <v-btn
          id="new-form"
          :block="$vuetify.breakpoint.xs"
          :disabled="!hasAvailableSeats"
          color="primary"
          @click="$refs.inviteUser.open()"
        >
          <v-icon left size="16" dark class="mr-2">
            mdi-email-plus-outline
          </v-icon>
          Invite User
        </v-btn>
        <div class="grey--text ml-3 font-italic mr-1">
          There {{ remainUsers === 1 && hasAvailableSeats ? 'is' : 'are' }}
          {{ !hasAvailableSeats ? 'no' : remainUsers }} available
          {{ remainUsers === 1 && hasAvailableSeats ? 'seat' : 'seats' }}
          remaining
        </div>

        <v-spacer></v-spacer>

        <div v-if="!hasAvailableSeats && !editingSeats" class="mt-md-0 mt-2">
          <v-btn
            color="primary"
            outlined
            @click="handleBuyMoreSeats"
            :disabled="subscriptionLoading || paymentMethodsLoading"
          >
            Buy More Seats
          </v-btn>
        </div>

        <div v-if="editingSeats" class="my-2">
          <div class="d-flex align-center">
            <v-text-field
              v-model.number="newSeatsCount"
              type="number"
              :min="1"
              outlined
              dense
              hide-details
              placeholder="No. of seats"
              style="max-width: 100px"
              class="mr-2"
            ></v-text-field>
            <v-btn
              small
              color="primary"
              @click="saveSeats"
              :loading="updatingSeats"
            >
              Save
            </v-btn>
            <v-btn small text @click="cancelEditSeats" class="ml-1">
              Cancel
            </v-btn>
          </div>
          <div
            v-if="
              currentSubscription &&
              currentSubscription.subscription.singleSeatPrice
            "
            class="grey--text text-caption mt-1"
          >
            ${{
              (currentSubscription.subscription.singleSeatPrice / 100).toFixed(
                2
              )
            }}/seat
          </div>
        </div>
      </div>
      <v-tabs v-model="tabIndex">
        <v-tab :value="0">Active Users</v-tab>
        <v-tab :value="1">Inactive Users</v-tab>
      </v-tabs>
      <v-data-table
        :headers="headers"
        :items="currentUsers"
        :items-per-page="-1"
        :sort-by="['type', 'name']"
        :sort-desc="[false, false]"
        no-data-text="No users"
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.avatar`]="{ item }">
          <v-avatar size="32" v-if="item.avatar">
            <img alt="Avatar" :src="item.avatar" class="img-optimize" />
          </v-avatar>
          <v-avatar color="purple lighten-5" size="30" v-else>
            {{ item.noAvatar }}
          </v-avatar>
        </template>
        <template v-slot:[`item.userName`]="{ item }">
          <div class="py-2">
            <div>{{ item.name }}</div>
            <div class="grey--text">{{ item.email }}</div>
          </div>
        </template>
        <template v-slot:[`item.typeChip`]="{ item }">
          <v-chip small label color="grey lighten-4">{{ item.type }}</v-chip>
        </template>
        <template v-slot:[`item.access`]="{ item }">
          <span v-if="!item.hasFullAccess && item.type === 'Associate'">
            Restricted
          </span>
          <span v-else>Full</span>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            v-if="tabIndex === 0"
            small
            elevation="1"
            :disabled="item.id === $auth.user.sub"
            @click="$refs.userModal.open(item)"
          >
            <v-icon left size="13">mdi-cog</v-icon>
            Manage
          </v-btn>
          <v-btn
            v-else
            small
            elevation="1"
            :loading="item.isActivating"
            :disabled="!hasAvailableSeats"
            @click="handleActivate(item)"
          >
            <v-icon left size="16">mdi-account-reactivate</v-icon>
            Reactivate
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <v-card-title class="mt-6">Pending Invitations</v-card-title>
    <v-card-text class="pt-0">
      <v-data-table
        :headers="headers1"
        :items="invitations"
        :items-per-page="-1"
        no-data-text="No pending invitations"
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.inviteName`]="{ item }">
          {{ item.firstName }} {{ item.lastName }}
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn small @click="resendInvitation(item)" class="mr-2">
            <v-icon size="13" left>mdi-send</v-icon>
            Resend Invite
          </v-btn>
          <v-btn small @click="cancelInvitation(item)">
            <!-- <v-icon size="13" left>mdi-cog</v-icon> -->
            <v-icon size="13" left>mdi-cancel</v-icon>
            Cancel Invite
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <UserModal ref="userModal" @updateData="updateData"></UserModal>
    <InviteUser
      ref="inviteUser"
      :existingEmailAddresses="existingEmailAddresses"
      @created="getInvitations"
    ></InviteUser>
  </v-card>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import UserModal from '@/components/store/admin-settings/users/DialogManageUser';
  import InviteUser from '@/components/store/admin-settings/users/DialogInviteUser';
  import { mapGetters, mapActions } from 'vuex';
  export default {
    components: {
      UserModal,
      InviteUser,
    },
    data() {
      return {
        headers: [
          { value: 'avatar', align: 'left', sortable: false, width: '30px' },
          { text: 'Name', value: 'userName' },
          { text: 'Account Type', value: 'typeChip' },
          { text: 'Client Access', value: 'access', sortable: false },
          { value: 'action', align: 'right', sortable: false },
        ],
        headers1: [
          { text: 'Name', value: 'inviteName' },
          { text: 'Email', value: 'email', sortable: false },
          // { text: "Role", value: "role", sortable: false },
          { value: 'action', align: 'right', sortable: false },
        ],
        users: [],
        diabledUsers: [],
        invitations: [],
        access: null,
        curItem: null,
        tabIndex: 0,
        currentSubscription: null,
        subscriptionLoading: false,
        paymentMethods: [],
        paymentMethodsLoading: false,
        editingSeats: false,
        newSeatsCount: 0,
        updatingSeats: false,
      };
    },
    mounted() {
      this.getStoreUsers();
      this.getInvitations();
      this.fetchCurrentSubscription();
      this.fetchPaymentMethods();
    },
    methods: {
      ...mapActions(['setStore']),
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/users/${vm.storeId}?includeDisabledUsers=true`
          );
          let filteredData = [];

          resp.data.forEach((el) => {
            let obj = {};
            obj['name'] =
              el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
            obj['firstName'] = el.user_metadata.firstName;
            obj['lastName'] = el.user_metadata.lastName;
            obj['email'] = el.email;
            obj['id'] = el.user_id;
            obj['avatar'] = el.picture;
            obj['noAvatar'] = el.user_metadata.firstName
              .substring(0, 2)
              .toUpperCase();
            obj['type'] = '';
            if (
              el.app_metadata.roles &&
              (el.app_metadata.roles[0] === 'mtmproStoreAdmin' ||
                el.app_metadata.roles[0] === 'mtmproGlobalAdmin')
            ) {
              obj.type = 'Admin';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreOwner'
            ) {
              obj.type = 'Owner';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreUser'
            ) {
              obj.type = 'Associate';
            } else {
              obj.type = 'Other';
            }
            obj['isActive'] =
              obj.type !== 'Associate' ? true : el.isActive ? true : false;
            obj.isOrderSubmission = el.isOrderSubmission;
            obj.hasFullAccess = el.hasFullAccess;
            obj.blocked = el.blocked ? true : false;
            filteredData.push(obj);
          });

          vm.users = filteredData.filter((el) => !el.blocked);
          vm.diabledUsers = filteredData.filter((el) => el.blocked);
          vm.$store.commit('setUserCount', vm.users.length);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getInvitations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/invitation/${vm.storeId}`);
          vm.invitations = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async resendInvitation(item) {
        const vm = this;
        vm.curItem = item;
        try {
          const resp = await vm.$http.put(
            `/stores/invitation/resend/${vm.storeId}/${vm.curItem.id}`
          );
          const obj = {
            message: 'The invitation has been resent',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.getInvitations();
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async cancelInvitation(item) {
        const vm = this;
        vm.curItem = item;
        try {
          const resp = await vm.$http.put(
            `/stores/invitation/cancel/${vm.curItem.id}`
          );
          const obj = {
            message: 'Invitation is cancelled',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.getInvitations();
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      updateData() {
        this.getStoreUsers();
      },
      async fetchCurrentSubscription() {
        const vm = this;
        vm.subscriptionLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/subscriptions/${vm.storeId}`
          );

          if (resp.data && resp.data.success === false) {
            console.error('Subscription fetch failed:', resp.data.message);
            vm.currentSubscription = null;
            return;
          }

          if (resp.data && resp.data.data) {
            vm.currentSubscription = resp.data.data;
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
        } finally {
          vm.subscriptionLoading = false;
        }
      },
      async fetchPaymentMethods() {
        const vm = this;
        vm.paymentMethodsLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/payment-methods/${vm.storeId}`
          );

          if (resp.data && resp.data.data) {
            vm.paymentMethods = Array.isArray(resp.data.data)
              ? resp.data.data
              : [];
          } else {
            vm.paymentMethods = [];
          }
        } catch (error) {
          console.error('Error fetching payment methods:', error);
          vm.paymentMethods = [];
        } finally {
          vm.paymentMethodsLoading = false;
        }
      },
      async refreshStoreData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/${vm.storeId}`);
          vm.setStore(resp.data);
        } catch (error) {
          return null;
        }
      },
      async handleActivate(user) {
        const vm = this;
        try {
          user.isActivating = true;
          vm.users = [...vm.users];
          await vm.$http.put(`/stores/users/activate/${user.id}`);
          const obj = {
            message: `The user has activated.`,
            color: 'error',
          };
          user.isActivating = false;
          vm.$root.openSnackbar(obj);
          vm.getStoreUsers();
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      handleBuyMoreSeats() {
        const vm = this;

        // Free/Freemium and Concierge tiers cannot self-serve seats — contact admin
        if (!vm.canSelfServeSeats) {
          const obj = {
            message:
              'To add more users to your account, please contact us at support@mtmpro.com.',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        // Check if already at the tier seat limit
        if (vm.isAtSeatLimit) {
          const obj = {
            message: `You have reached the maximum seat limit (${vm.seatLimit}) for your plan. Please contact us at support@mtmpro.com to upgrade.`,
            color: 'warning',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        const hasSubscription =
          vm.currentSubscription && vm.currentSubscription.subscription;
        const hasPaymentMethod =
          vm.paymentMethods && vm.paymentMethods.length > 0;

        if (!hasSubscription && !hasPaymentMethod) {
          const obj = {
            message:
              'Please subscribe to a plan and add a payment method first from the billing section',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        if (!hasSubscription) {
          const obj = {
            message:
              'Please subscribe to a plan first from the billing section',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        if (!hasPaymentMethod) {
          const obj = {
            message:
              'Please add a payment method first from the billing section',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        vm.editingSeats = true;
        vm.newSeatsCount = 1;
      },
      async saveSeats() {
        const vm = this;

        if (vm.newSeatsCount < 1) {
          const obj = {
            message: 'Seats should must be greater or equal to 1',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        // Check if total seats would exceed the tier limit
        const totalSeats = vm.permittedUsers + vm.newSeatsCount;
        if (vm.seatLimit !== null && totalSeats > vm.seatLimit) {
          const remaining = vm.seatLimit - vm.permittedUsers;
          const obj = {
            message:
              remaining > 0
                ? `You can only add ${remaining} more seat(s). Your plan's maximum is ${vm.seatLimit} seats. Please contact us at support@mtmpro.com to upgrade.`
                : `You have reached the maximum seat limit (${vm.seatLimit}) for your plan. Please contact us at support@mtmpro.com to upgrade.`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        vm.updatingSeats = true;

        try {
          const subscriptionId =
            vm.currentSubscription.subscription?.stripeSubscriptionId;
          const planId = vm.currentSubscription.subscription.metadata?.planId;

          const resp = await vm.$http.put(
            `/stripe/subscriptions/${subscriptionId}`,
            {
              planId: planId,
              quantity: vm.newSeatsCount,
            }
          );

          if (resp.data && resp.data.success === false) {
            const obj = {
              message: resp.data.message || 'Failed to update seats',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return;
          }

          const obj = {
            message: 'Seats updated successfully',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);

          vm.editingSeats = false;
          vm.refreshStoreData();
          vm.fetchCurrentSubscription();
        } catch (error) {
          const obj = {
            message: error.response?.data?.message || 'Failed to update seats',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.updatingSeats = false;
        }
      },
      cancelEditSeats() {
        this.editingSeats = false;
        this.newSeatsCount = 0;
      },
    },
    computed: {
      ...mapGetters(['storeId', 'store']),
      currentUsers() {
        if (this.tabIndex === 0) {
          return this.users;
        } else {
          return this.diabledUsers;
        }
      },
      existingEmailAddresses() {
        return this.users.map((el) => el.email);
      },
      permittedUsers() {
        return this.store && this.store.permittedUsers;
      },
      remainUsers() {
        return (
          this.permittedUsers - this.users.length - this.invitations.length
        );
      },
      hasAvailableSeats() {
        return (
          this.permittedUsers > this.users.length + this.invitations.length
        );
      },

      // Derives the plan type string from the current subscription.
      // Returns 'business', 'premier', 'freemium', 'concierge', or null (no subscription).
      currentPlanType() {
        const sub = this.currentSubscription?.subscription;
        if (!sub) return null;

        if (sub.planType) {
          return sub.planType.toLowerCase();
        }

        // Fallback: infer from planName
        const name = (sub.planName || '').toLowerCase();
        if (name.includes('concierge')) return 'concierge';
        if (name.includes('premier')) return 'premier';
        if (name.includes('business')) return 'business';
        if (name.includes('freemium') || name.includes('free'))
          return 'freemium';

        return null;
      },

      // Maximum seats allowed for self-serve purchase.
      // null means no self-serve cap applies (e.g. concierge — but they can't self-serve anyway).
      seatLimit() {
        switch (this.currentPlanType) {
          case 'business':
            return 10;
          case 'premier':
            return 20;
          default:
            return null;
        }
      },

      // True when the user can buy additional seats themselves (Business or Premier only).
      canSelfServeSeats() {
        return (
          this.currentPlanType === 'business' ||
          this.currentPlanType === 'premier'
        );
      },

      // True when the store has already hit the tier seat ceiling.
      isAtSeatLimit() {
        if (this.seatLimit === null) return false;
        return this.permittedUsers >= this.seatLimit;
      },
    },
  };
</script>

<style scoped lang="scss">
  .banner {
    margin-top: 32px;
    .text-area {
      padding-left: 122px;
    }
  }
  .unlock-img {
    position: absolute;
    z-index: 1;
    height: 114px;
    margin-top: -40px;
    width: auto;
  }
</style>
