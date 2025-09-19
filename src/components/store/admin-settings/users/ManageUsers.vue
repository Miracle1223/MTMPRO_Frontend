<template>
  <v-card flat>
    <v-card-text class="pt-0" v-if="permittedUsers === 1">
      <v-card-text style="min-height: 85px" class="pop-background banner">
        <img src="/account_unlock2.webp" class="unlock-img" />
        <div class="text-area d-flex align-center">
          <div>
            Upgrade your subscription to invite team members to join you on
            MTMPRO. Track garments for each user user, and view order and
            measurement histories. Set custom permissions with user restrictions
            for accessing customers and submitting orders.
          </div>
          <div class="ml-4">
            <v-btn outlined color="upgrade" to="account?tab=billing">
              Manage Billing
            </v-btn>
          </div>
        </div>
      </v-card-text>
    </v-card-text>
    <v-card-title class="pb-2">Users</v-card-title>
    <v-card-text :class="permittedUsers === 1 || !remainUsers ? 'pb-2' : ''">
      Your account is permitted {{ permittedUsers }}
      {{ permittedUsers === 1 ? 'user' : 'users' }}. Please contact support to
      update your subscription and

      <span v-if="permittedUsers === 1">
        &nbsp;add more users to your account.
      </span>
      <span v-else>&nbsp;change the number of users on your account.</span>

      <span v-if="remainUsers >= 1">
        Click 'Invite User' below to invite a team member to join your account.
      </span>
    </v-card-text>
    <v-card-text class="pt-3">
      <div class="d-flex align-center mb-6">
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
        <div class="grey--text ml-3 font-italic">
          There {{ remainUsers === 1 && hasAvailableSeats ? 'is' : 'are' }}
          {{ !hasAvailableSeats ? 'no' : remainUsers }} available
          {{ remainUsers === 1 && hasAvailableSeats ? 'seat' : 'seats' }}
          remaining
        </div>
      </div>
      <v-tabs v-model="tabIndex">
        <v-tab :value="0">Active Users</v-tab>
        <v-tab :value="1">Disabled Users</v-tab>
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
          <v-btn small elevation="1" @click="resendInvitation(item)">
            <v-icon size="13" left>mdi-send</v-icon>
            Resend Invite
          </v-btn>
          <v-btn small elevation="1" @click="cancelInvitation(item)">
            <!-- <v-icon size="13" left>mdi-cog</v-icon> -->
            <v-icon size="13" left>mdi-timer-cancel-outline</v-icon>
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
  import UserModal from '@/components/store/admin-settings/users/DialogManageUser';
  import InviteUser from '@/components/store/admin-settings/users/DialogInviteUser';
  import { mapGetters } from 'vuex';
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
      };
    },
    mounted() {
      this.getStoreUsers();
      this.getInvitations();
    },
    methods: {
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
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getInvitations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/invitation/${vm.storeId}`);
          vm.invitations = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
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
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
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
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      updateData() {
        this.getStoreUsers();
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
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
        return this.permittedUsers - this.users.length;
      },
      hasAvailableSeats() {
        return (
          this.permittedUsers > this.users.length + this.invitations.length
        );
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
