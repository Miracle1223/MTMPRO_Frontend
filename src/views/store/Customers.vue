<template>
  <v-container>
    <v-card flat>
      <v-card-title class="pt-2 headline">Customers</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0 pt-2"
      >
        <v-text-field
          placeholder="Search Customers"
          v-model="search"
          hide-details
          dense
          outlined
          prepend-inner-icon="mdi-magnify"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:200px' : 'min-width: 100%'
          "
          class="mr-3"
          :class="{ 'mt-5': $vuetify.breakpoint.xsOnly }"
          autoCorrect="off"
          autoComplete="off"
          autofocus
          clearable
        ></v-text-field>
        <v-autocomplete
          class="search-tags mr-3"
          multiple
          chips
          deletable-chips
          placeholder="Search Groups"
          :items="tags"
          item-text="tag_name"
          item-value="id"
          v-model="selectedTags"
          hide-details
          dense
          outlined
          append-icon=""
          prepend-inner-icon="mdi-account-multiple-outline"
          :style="
            $vuetify.breakpoint.smAndUp ? 'min-width:218px' : 'min-width: 100%'
          "
          :class="
            ({ 'mt-2': $vuetify.breakpoint.xsOnly },
            { 'add-to-selection': selectedTags.length })
          "
        ></v-autocomplete>
        <v-autocomplete
          v-if="hasAdminAccess"
          class="search-tags mr-3"
          dense
          clearable
          v-model="selectedAssignee"
          placeholder="Assigned"
          :items="usersWithUnassigned"
          item-text="name"
          item-value="id"
          prepend-inner-icon="mdi-account-arrow-right"
          :menu-props="{
            offsetY: true,
            transition: 'slide-y-transition',
            nudgeBottom: 2,
          }"
          outlined
          hide-details
        >
          <template v-slot:item="{ item, attrs, on }">
            <v-list-item
              v-bind="attrs"
              v-on="on"
              :disabled="item.id === 'unassigned-divider'"
              :class="{
                'divider-list-item': item.id === 'unassigned-divider',
              }"
            >
              <template v-if="item.id === 'unassigned-divider'">
                <v-divider v-on="on"></v-divider>
              </template>
              <template v-else>
                <v-avatar
                  v-if="item.id !== 'unassigned'"
                  class="mr-3"
                  size="24"
                  v-on="on"
                >
                  <img
                    alt="Avatar"
                    :src="item.picture"
                    class="img-optimize user"
                  />
                </v-avatar>
                <v-list-item-content>
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>
              </template>
            </v-list-item>
          </template>
        </v-autocomplete>

        <v-btn
          color="primary"
          dark
          @click="$refs.DialogCustomerInfo.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-3'"
          id="add-customer"
          class="ml-auto"
        >
          <v-icon dark left size="16">mdi-plus</v-icon>
          Add Customer
        </v-btn>
        <v-btn
          elevation="1"
          @click="$refs.DialogCustomerQuickAdd.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? '' : 'mb-3'"
        >
          <v-icon dark left size="17">mdi-expand-all</v-icon>
          Add Multiple
        </v-btn>
      </v-card-text>
      <v-card-text>
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items="filteredCustomers"
          :items-per-page="10"
          :loading="false"
          no-data-text="There are currently no customers. Click 'Add Customer' to get started."
        >
          <!-- @click:row="(item) => selectItem(item)" -->
          <!-- Customer -->
          <template v-slot:[`item.userAvatar`]="{ item }">
            <div class="text-center">
              <v-avatar
                size="34"
                style="filter: brightness(1.04) saturate(0.8)"
                v-if="item.profilePicUrl"
                class="optimize-img"
              >
                <img :src="updateAvatarURL(item.profilePicUrl)" />
              </v-avatar>
              <v-icon v-else size="42" color="grey lighten-3">
                mdi-account-circle
              </v-icon>
            </div>
          </template>
          <template v-slot:[`item.userName`]="{ item }">
            <router-link :to="'/customers/' + item.id + '?tab=orders'">
              {{ item | name }}
            </router-link>
            <!-- <span v-if="item.pronouns">({{ getPronoun(item.pronouns) }})</span> -->
          </template>
          <!-- <template v-slot:[`item.lastOrderDate`]="{ item }">
            <span>{{ item.lastOrderDate }}</span>
          </template>
          <template v-slot:[`item.lastOrderNo`]="{ item }">
            <router-link
              v-if="item.aliasId"
              :to="'/orders/' + storeId + '/' + item.aliasId"
              class="hover-link"
              >{{ `${storeId}${item.aliasId}` }}</router-link
            >
          </template> -->
          <template v-slot:[`item.userEmail`]="{ item }" data-private>
            <a :href="'mailto:' + item.email">
              {{ item.email }}
            </a>
          </template>

          <template v-slot:[`item.userPhone`]="{ item }" data-private>
            <div>
              <div class="d-flex align-center justify-start">
                <div>{{ item.phonePrimary }}</div>
                <v-chip
                  v-if="item.phonePrimaryType"
                  color="grey lighten-4"
                  label
                  x-small
                  class="ml-2 phone-chip"
                >
                  <span
                    style="text-transform: lowercase"
                    class="grey--text text--darken-1"
                  >
                    {{ item.phonePrimaryType }}
                  </span>
                </v-chip>
              </div>
              <div v-if="item.phoneSecondary" class="d-flex align-center mt-1">
                <div>{{ item.phoneSecondary }}</div>
                <v-chip
                  v-if="item.phoneSecondaryType"
                  color="grey lighten-4"
                  label
                  x-small
                  class="ml-2 phone-chip"
                >
                  <span
                    style="text-transform: lowercase"
                    class="grey--text text--darken-1"
                  >
                    {{ item.phoneSecondaryType }}
                  </span>
                </v-chip>
              </div>
            </div>
          </template>

          <template v-slot:[`item.user`]="{ item }">
            <div class="user-avatars">
              <v-tooltip bottom v-for="user in item.user" :key="user.id">
                <template v-slot:activator="{ on }">
                  <v-avatar
                    v-on="on"
                    class="user-avatar"
                    :class="{ 'active-user': user.userId === selectedAssignee }"
                    size="32"
                    @click="clickAssignee(user.userId)"
                  >
                    <img
                      alt="Avatar"
                      :src="user.storeUserPicture"
                      class="img-optimize user"
                    />
                  </v-avatar>
                </template>
                <span>
                  {{ user.storeUserFirstName }} {{ user.storeUserLastName }}
                </span>
              </v-tooltip>
            </div>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              :to="'/customers/' + item.id + '?tab=orders'"
              class="float-right"
            >
              View
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerCreated="addNewCustomer"
    />
    <DialogCustomerQuickAdd
      @reloadCustomers="handleReloadCustomers"
      :storeId="storeId"
      ref="DialogCustomerQuickAdd"
    />
  </v-container>
</template>

<script>
  import DialogCustomerInfo from '@/components/store/DialogCustomerInfo';
  import DialogCustomerQuickAdd from '@/components/store/DialogCustomerQuickAdd';
  //import CustomerPreviewCard from "@/components/store/CustomerPreviewCard";
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import { getPronoun } from '@/utils/utils';
  import _ from 'lodash';

  export default {
    components: {
      DialogCustomerInfo,
      DialogCustomerQuickAdd,
      // CustomerPreviewCard,
    },
    async created() {
      await this.fetchCustomer();
      await this.fetchStoreTags();
      await this.getStoreUsers();
    },
    mounted() {
      document.addEventListener('keydown', this.findCustomer);
      if (this.isAddModal) {
        this.setAddModal(false);
        this.$refs.DialogCustomerInfo.open();
      }
      if (!this.hasAdminAccess) {
        this.headers = this.headers.filter((item) => item.value !== 'user');
      }
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.findCustomer);
    },
    data() {
      return {
        customers: [],
        search: '',
        headers: [
          {
            text: '',
            value: 'userAvatar',
            sortable: true,
            width: '1%',
          },

          { text: 'Name', value: 'userName', sortable: true },
          // {
          //   text: "Location",
          //   value: "originStoreLocationId",
          //   sortable: true,
          // },
          // {
          //   text: "Assignment",
          //   value: "originStoreLocationId",
          //   sortable: true,
          // },
          // {
          //   text: "Last Order",
          //   value: "lastOrderDate",
          //   sortable: true,
          //   width: "100px",
          // },
          // { text: "Last Order #", value: "lastOrderNo", sortable: true },
          { text: 'Email', value: 'userEmail', sortable: false },
          { text: 'Phone', value: 'userPhone', sortable: false },
          { text: 'Assigned', value: 'user', sortable: false },
          { value: 'action', sortable: false, width: '1%' },
        ],
        selectedTags: [],
        tags: [],
        selectedAssignee: '',
        users: [],
      };
    },
    computed: {
      ...mapGetters({
        storeId: 'storeId',
        isAddModal: 'customer/isAddModal',
      }),
      hasAdminAccess() {
        return (
          this.$auth.isGlobalAdmin ||
          this.$auth.isStoreOwner ||
          this.$auth.isStoreAdmin
        );
      },
      filteredCustomers() {
        const vm = this;
        let customers = this.customers;
        if (vm.search) {
          const lowerSearch = vm.search.toLowerCase();
          const fullName = lowerSearch.split(' ');
          const firstName = fullName[0];
          const lastName = fullName[fullName.length - 1];
          customers = this.customers.filter((cust) => {
            return (
              cust.firstName.toLowerCase().includes(lowerSearch) ||
              cust.lastName.toLowerCase().includes(lowerSearch) ||
              (cust.firstName.toLowerCase().includes(firstName) &&
                cust.lastName.toLowerCase().includes(lastName))
            );
          });
        }
        if (vm.selectedTags.length) {
          customers = customers.filter((cust) => {
            return cust.tags.some((tag) => {
              return this.selectedTags.find((tagId) => tag.tagId == tagId);
            });
          });
        }
        if (vm.selectedAssignee) {
          customers = customers.filter((cust) => {
            if (vm.selectedAssignee === 'unassigned') {
              return !cust.user?.length;
            }
            return cust.user?.some(
              (user) => user.userId === vm.selectedAssignee
            );
          });
        }
        return customers;
      },
      usersWithUnassigned() {
        return [
          ...this.users,
          { id: 'unassigned-divider', name: '', picture: null },
          { id: 'unassigned', name: 'Unassigned', picture: null },
        ];
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        setAddModal: 'customer/setAddModal',
      }),
      getPronoun,
      selectItem(item) {
        this.$router.push({ path: `/customers/${item.id}` });
      },
      clickAssignee(assignee) {
        if (this.selectedAssignee === assignee) {
          this.selectedAssignee = '';
        } else {
          this.selectedAssignee = assignee;
        }
      },
      updateAvatarURL(url) {
        const dynamicWidth =
          'c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      manageDefaultTemplate(gt) {
        this.$refs.mt.open(gt);
      },
      addNewCustomer(cust) {
        if (!cust.isUserDeActive) {
          this.customers.push(cust);
          this.$router.push('/customers/' + cust.id + '?tab=orders');
        } else {
          const obj = {
            message:
              'Please contact your company administrator to see your customers',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },

      async fetchCustomer() {
        const vm = this;
        vm.setLoading(true);
        try {
          const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
          vm.customers = resp.data;
          vm.customers.forEach((el) => {
            // Existing processing for each customer
            if (el.lastOrderDate && el.lastOrderDate.length > 10) {
              el.lastOrderDate = el.lastOrderDate.substring(0, 10);
            }
            if (el.lastOrderDate) {
              el.lastOrderDate = new Date(el.lastOrderDate);
            }
            el.userName = el.firstName + ' ' + el.lastName;

            // New logic for originStoreLocation
            // el.originStoreLocationId = el.originStoreLocation
            //   ? el.originStoreLocation.id
            //   : null;
          });

          // Existing sorting and localStorage logic
          vm.customers.sort((a, b) => {
            if (!a.lastOrderDate) {
              return 1;
            } else if (!b.lastOrderDate) {
              return -1;
            }
            return (
              new Date(b.lastOrderDate).getTime() -
              new Date(a.lastOrderDate).getTime()
            );
          });
          if (resp.data.length) {
            localStorage.setItem('storeName', resp.data[0].store.name);
            window.dispatchEvent(
              new CustomEvent('storeName-ls', {
                detail: {
                  storage: localStorage.getItem('storeName'),
                },
              })
            );
          }

          vm.setLoading(false);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/users/${this.storeId}?custId=${this.id}`
          );
          let filteredData = [];
          resp.data.forEach((el) => {
            let obj = {};
            if (
              el.app_metadata &&
              el.app_metadata.roles &&
              el.app_metadata.roles.length
            ) {
              obj['name'] =
                el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
              obj['id'] = el.user_id;
              obj['role'] = el.app_metadata.roles[0];
              obj['picture'] = el.picture || '';
              filteredData.push(obj);
              if (el.checked) {
                this.selectedAssignee.push(obj);
              }
            }
          });
          this.users = filteredData;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleReloadCustomers(selectedTags) {
        this.fetchCustomer();
        this.fetchStoreTags();
        this.getStoreUsers();
        this.selectedTags = selectedTags.map((item) => item.id);
      },
      findCustomer(e) {
        const isFindShortCut =
          (e.key === 'c' || e.key === 'C') && (e.ctrlKey || e.metaKey);
        if (!isFindShortCut) return;
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim() || '';
        if (selectedText) {
          e.preventDefault(); // Prevent actual copy
          this.search = selectedText;
        }
      },
    },
    filters,
  };
</script>

<style scoped lang="scss">
  .search-tags::v-deep i {
    font-size: 18px !important;
    color: rgba(0, 0, 0, 0.6) !important;
  }

  .v-chip.phone-chip::v-deep {
    margin-left: 16px;
    margin-top: -1px;
    padding-left: 6px;
    padding-right: 6px;
    height: 18px !important;
  }

  .v-data-table::v-deep > .v-data-table__wrapper > table > tbody > tr > td {
    padding: 6px 16px;
    // cursor: pointer;
  }

  .v-autocomplete.search-tags::v-deep {
    max-width: fit-content;

    &.add-to-selection input {
      max-width: 12px;
      min-width: 0;
    }

    input {
      padding: 18px 0 18px 4px !important;
      margin-top: 1px;
    }

    .v-chip {
      position: relative;
      display: inline-block;
      padding: 0 10px !important;
      font-size: 0.875rem;
      font-weight: 400;
      border-radius: 5px;
      background: #504156 !important;
      color: #fff !important;
      height: 24px !important;

      .v-icon {
        color: rgba(255, 255, 255, 0.9);
      }
    }
  }

  .v-list::v-deep {
    .v-list-item {
      min-height: 38px;

      .v-list-item__action {
        margin: 6px 12px 6px -4px;
      }

      .v-list-item__title {
        padding: 0;
        font-size: 0.875rem;
        font-weight: 400;
      }

      i.mdi-checkbox-marked {
        color: #504156 !important;
      }

      &.v-list-item--active .v-list-item__title {
        color: #504156 !important;
      }
    }
  }

  .phone-type {
    text-transform: lowercase;
    margin-left: 4px;
    color: rgba(0, 0, 0, 0.6);
  }

  .divider-list-item {
    height: 12px !important;
    min-height: 12px !important;
    padding: 0;
    margin: 0;
  }

  .user-avatars {
    display: flex;
    align-items: center;
    position: relative;

    .user-avatar {
      position: relative;
      margin-left: -8px;
      border: 2px solid white;
      background-color: white;
      cursor: pointer;
      border-radius: $border-radius-root;

      &:hover {
        z-index: 1;
      }

      &.active-user {
        z-index: 2;
        outline: 2px solid var(--v-primary-base);
      }
    }
  }
</style>
