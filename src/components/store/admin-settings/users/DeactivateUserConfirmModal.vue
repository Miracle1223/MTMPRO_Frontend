<template>
  <v-dialog v-model="dialog" max-width="550" class="pa-1">
    <v-card class="pa-1">
      <v-card-title>Deactivate User Account</v-card-title>
      <v-card-text class="pt-0">
        <div class="font-weight-bold mb-4">
          {{ fullName }}
        </div>
        <p>
          This action will prevent {{ firstName }} from accessing MTMPRO. Their
          name will remain on previous orders and garment histories.
        </p>
        <p>
          The user can be reactivated at any time if there are available user
          seats on your account. Reactivating this user will not reassign them
          to their original customers.
        </p>
        <v-card class="pa-4 mt-4" outlined>
          <v-card-text class="pa-0">
            How should the user's customer assignments be handled?
          </v-card-text>
          <v-radio-group
            v-model="deactivationOption"
            dense
            hide-details
            class="pt-0 mt-2"
          >
            <v-radio
              :value="'unassign'"
              :label="
                'Unassign ' +
                firstName +
                ' from every customer they’re assigned to.'
              "
              color="primary"
            />
            <v-radio
              :value="'reassign'"
              :label="
                'Unassign ' + firstName + ', and assign other user(s) instead.'
              "
              color="primary"
            />
            <v-slide-y-transition>
              <v-card
                flat
                class="ml-8"
                v-if="deactivationOption === 'reassign'"
              >
                <div>Which user(s) will be assigned to the customers?</div>
                <v-select
                  v-model="selectedUsers"
                  :items="users"
                  item-text="name"
                  item-value="id"
                  multiple
                  chips
                  deletable-chips
                  outlined
                  :menu-props="{ offsetY: true, maxHeight: 300 }"
                  hide-details
                  class="custom-select"
                >
                  <!-- Selection chips (limit to 3 + summary) -->
                  <template v-slot:selection="{ item, index }">
                    <v-chip
                      v-if="index < 3"
                      close
                      @click:close="removeUser(item)"
                      small
                    >
                      <v-avatar left class="py-1" size="21">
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

                  <!-- Dropdown list items with checkbox -->
                  <template v-slot:item="{ item }">
                    <v-list-item
                      dense
                      @click="toggleUser(item.id)"
                      :value="item.id"
                      class="user-list-item"
                    >
                      <v-list-item-action>
                        <v-checkbox
                          :input-value="selectedUsers.includes(item.id)"
                          color="primary"
                          hide-details
                          dense
                        ></v-checkbox>
                      </v-list-item-action>

                      <v-list-item-avatar size="28" class="mr-2 py-1">
                        <v-img
                          v-if="item.avatar"
                          :src="item.avatar"
                          alt="user avatar"
                        ></v-img>
                        <span v-else class="white--text">
                          {{ item.noAvatar }}
                        </span>
                      </v-list-item-avatar>

                      <v-list-item-content class="py-2">
                        <v-list-item-title>{{ item.name }}</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </template>
                </v-select>
              </v-card>
            </v-slide-y-transition>
          </v-radio-group>
        </v-card>
      </v-card-text>
      <v-card-actions class="pt-8">
        <v-spacer></v-spacer>
        <v-btn
          color="error"
          dark
          :loading="loading"
          @click="deactivate()"
          class="mr-2"
        >
          Deactivate User
        </v-btn>
        <v-btn text @click="close()">Cancel</v-btn>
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
      firstName() {
        if (!this.user) return '';
        if (this.user.firstName) return this.user.firstName;
        if (this.user.name) return this.user.name.split(' ')[0];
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
      toggleUser(id) {
        const index = this.selectedUsers.indexOf(id);
        if (index === -1) {
          this.selectedUsers.push(id);
        } else {
          this.selectedUsers.splice(index, 1);
        }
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
<style scoped>
  .custom-select::v-deep .v-input__control .v-input__slot {
    min-height: 42px !important;
    max-height: unset !important;
    height: 42px;
    border-radius: 6px;
  }

  .custom-select::v-deep .v-menu__content {
    margin-top: 6px !important; /* offsets menu below */
  }
  .user-list-item::v-deep .v-input--checkbox {
    margin-right: 6px;
  }
  .custom-select::v-deep .v-chip {
    margin-right: 2px;
    padding-right: 8px;
  }
  .custom-select::v-deep .v-chip .v-avatar {
    height: 19px !important;
    min-width: 19px !important;
    width: 19px !important;
    margin-left: -9px;
  }
</style>
