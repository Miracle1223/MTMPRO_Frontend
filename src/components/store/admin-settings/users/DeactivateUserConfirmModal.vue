<template>
  <v-dialog v-model="dialog" max-width="430">
    <v-card class="pa-1">
      <v-card-title>Disable User Account</v-card-title>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-2 mb-4">
          {{ fullName }}
        </div>
        <p>
          This action will prevent {{ fullName }} from accessing MTMPRO. Their
          name may still be visible on previous orders and garment histories.
        </p>
        <p>
          The user can be reactivated at any time if there are available user
          seats available on your account.
        </p>
        <div>
          What should happen when this user is deactivated?
          <v-radio-group
            v-model="deactivationOption"
            dense
            hide-details
            class="pt-0 mt-2"
          >
            <v-radio
              :value="'unassign'"
              label="Unassign this user from every customer they’re assigned to."
              color="primary"
              class="mt-6"
            />
            <v-radio
              :value="'reassign'"
              label="Unassign this user and assign other users to the same customers."
              color="primary"
            />
            <v-card
              flat
              class="ml-8"
              :disabled="deactivationOption === 'unassign'"
            >
              <div>Which user(s) should be assigned to the customers?</div>
              <v-select
                v-model="selectedUsers"
                :items="users"
                item-text="name"
                item-value="id"
                multiple
                chips
                deletable-chips
                :disabled="deactivationOption === 'unassign'"
              >
                <template v-slot:selection="{ item, index }">
                  <v-chip
                    v-if="index < 3"
                    close
                    @click:close="removeUser(item)"
                  >
                    <v-avatar left>
                      <v-img
                        v-if="item.avatar"
                        :src="item.avatar"
                        alt="user avatar"
                      ></v-img>
                      <span v-else class="white--text">
                        {{ item.noAvatar }}
                      </span>
                    </v-avatar>
                    {{ item.name }}
                  </v-chip>
                  <span v-if="index === 3" class="grey--text text-caption">
                    (+{{ selectedUsers.length - 3 }} others)
                  </span>
                </template>
                <template v-slot:item="{ item }">
                  <v-list-item-avatar>
                    <v-img
                      v-if="item.avatar"
                      :src="item.avatar"
                      alt="user avatar"
                    ></v-img>
                    <span v-else class="white--text">{{ item.noAvatar }}</span>
                  </v-list-item-avatar>
                  <v-list-item-content class="py-2">
                    <v-list-item-title class="mb-1">
                      {{ item.name }}
                    </v-list-item-title>
                    <v-list-item-subtitle>
                      {{ item.email }}
                    </v-list-item-subtitle>
                  </v-list-item-content>
                </template>
              </v-select>
            </v-card>
          </v-radio-group>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="close()">Go Back</v-btn>
        <v-btn
          color="error"
          dark
          depressed
          :loading="loading"
          @click="deactivate()"
        >
          Confirm Deactivation
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  export default {
    props: {
      loading: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        dialog: false,
        user: null,
        deactivationOption: 'unassign',
        users: [],
        selectedUsers: [],
      };
    },
    computed: {
      ...mapGetters(['storeId', 'store']),
      fullName() {
        if (this.user) {
          return this.user.name;
        }
        return '';
      },
    },
    methods: {
      open(user) {
        this.dialog = true;
        this.user = user;
        this.deactivationOption = 'unassign';
        this.getStoreUsers();
        this.selectedUsers = [];
      },
      close() {
        this.dialog = false;
      },
      deactivate() {
        this.$emit('deactivate', {
          option: this.deactivationOption,
          assignedUsers: this.selectedUsers,
        });
      },
      removeUser(item) {
        const index = this.selectedUsers.indexOf(item.id);
        if (index >= 0) {
          this.selectedUsers.splice(index, 1);
        }
      },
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

          vm.users = filteredData.filter(
            (el) => !el.blocked && el.id !== this.user.id
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
