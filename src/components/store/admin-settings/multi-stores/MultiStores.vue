<template>
  <v-card flat>
    <v-card-text v-if="!isMultiStoreEnabled">
      <div class="mt-4">
        <v-card-text
          class="pop-background banner d-flex align-center"
          style="min-height: 85px"
        >
          <div class="d-flex flex-column">
            <div class="font-weight-bold upgrade--text">Multiple Locations</div>
            <div>
              Track and filter customers, garments, and shipments across
              multiple locations.
            </div>
          </div>
          <v-btn
            outlined
            color="upgrade"
            to="account?tab=billing"
            class="ml-auto"
          >
            Manage Billing
          </v-btn>
        </v-card-text>
      </div>
    </v-card-text>
    <v-card flat :disabled="!isMultiStoreEnabled">
      <v-card-title>Locations</v-card-title>
      <v-card-text class="pt-3 pb-10">
        <!-- <div>Add locations to track customers, garments, and shipments.</div> -->
        <div class="d-flex align-center mb-6">
          <v-btn
            @click="$refs.addStoreLocationModal.open()"
            :disabled="remainLocations < 1"
            :block="$vuetify.breakpoint.xs"
            elevation="1"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Add Location
          </v-btn>
          <div class="grey--text ml-3 font-italic">
            There
            {{ remainLocations === 1 && hasAvailableLocations ? 'is' : 'are' }}
            {{ !hasAvailableLocations ? 'no' : remainLocations }} available
            {{
              remainLocations === 1 && hasAvailableLocations
                ? 'location'
                : 'locations'
            }}
            remaining
          </div>
        </div>
        <v-data-table
          :headers="headers"
          :items="locations"
          :items-per-page="-1"
          :sort-by="['Store Name']"
          :sort-desc="[false]"
          no-data-text="No locations available. Click 'Add Location' to get started."
          :mobile-breakpoint="200"
          hide-default-footer
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="mr-2"
              @click="$refs.addStoreLocationModal.open(item)"
            >
              <v-icon size="14" left color="primary" style="margin-right: 2px">
                mdi-cursor-text
              </v-icon>
              Rename
            </v-btn>

            <v-btn icon small color="error" @click="showDeleteModal(item)">
              <v-icon size="15">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>

      <v-divider class="ml-6"></v-divider>
      <v-card-title class="pt-10 pb-2">Assign Users</v-card-title>
      <v-card-text>
        Assign a location to each user. The assigned location will automatically
        be applied to new customers and orders created by the user.
      </v-card-text>
      <v-card-text class="pt-0 pb-10">
        <v-data-table
          :headers="headers1"
          :items="users"
          :items-per-page="-1"
          :sort-by="['type', 'name']"
          :sort-desc="[false, false]"
          no-data-text="No users found"
          :mobile-breakpoint="200"
          hide-default-footer
        >
          <template v-slot:[`item.avatar`]="{ item }">
            <v-avatar size="30px" v-if="item.avatar">
              <img alt="Avatar" :src="item.avatar" class="img-optimize" />
            </v-avatar>
            <v-avatar color="purple lighten-5" size="30" v-else>
              {{ item.noAvatar }}
            </v-avatar>
          </template>
          <template v-slot:[`item.userLocation`]="{ item }">
            <template v-if="item.userLocation">
              {{ item.userLocation.storeLocation.location }}
            </template>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              @click="$refs.assignStoreLocationModal.open(item)"
            >
              <v-icon size="15" class="mr-2">mdi-account-arrow-right</v-icon>
              Assign
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-divider class="ml-6"></v-divider>
      <v-row class="pb-7">
        <v-col class="col-md-5">
          <v-card-title class="pt-10 pb-2">
            Default Shipping Location
          </v-card-title>
          <v-card-text>
            <p>
              Set a default 'Ship To' location on all new orders. Users can
              still change the 'Ship To' location on the order if needed.
            </p>
            <p>
              If left empty, the default 'Ship To' location will be the location
              assigned to the user that creates the order.
            </p>
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-12">
            <v-select
              v-model="locationId"
              :items="locations"
              @change="handleChangePreloadedLocationId"
              item-text="location"
              item-value="id"
              outlined
              clearable
              style="max-width: 250px"
              placeholder="Set Default"
            ></v-select>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>

    <add-store-location-modal
      ref="addStoreLocationModal"
      @updated="getStoreLocations"
    ></add-store-location-modal>
    <assign-store-location-modal
      ref="assignStoreLocationModal"
      :locations="locations"
      @updated="getAssignedUsers()"
    ></assign-store-location-modal>
    <dialog-delete-item
      :item="'store'"
      :isLoading="loadingRemove"
      @remove="remoteStore()"
      ref="removeModal"
    />
  </v-card>
</template>

<script>
  import AddStoreLocationModal from '@/components/store/admin-settings/multi-stores/AddStoreLocationModal';
  import AssignStoreLocationModal from '@/components/store/admin-settings/multi-stores/AssignStoreLocationModal';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import { mapGetters } from 'vuex';
  export default {
    components: {
      AddStoreLocationModal,
      AssignStoreLocationModal,
      DialogDeleteItem,
    },
    data() {
      return {
        headers: [
          { text: 'Location Name', value: 'location' },
          { value: 'action', align: 'right', sortable: false },
        ],
        headers1: [
          { value: 'avatar', align: 'left', sortable: false, width: '30px' },
          { text: 'Name', value: 'name' },
          { text: 'Account Type', value: 'type' },
          { text: 'Assigned Location', value: 'userLocation' },
          { value: 'action', align: 'right', sortable: false },
        ],
        locations: [],
        users: [],
        userLocations: [],
        loadingRemove: false,
        deletingLocationId: null,
        locationId: null,
      };
    },
    async mounted() {
      this.getStoreLocations();
      this.getAssignedUsers();
    },
    methods: {
      async getAssignedUsers() {
        await this.getStoreUsers();
        await this.getUserToStoreLocations();
      },
      async getStoreLocations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/store-location/${vm.storeId}`
          );
          vm.locations = resp.data;
          const location = vm.locations.find((el) => el.isPreloadedLocation);
          if (location) {
            vm.locationId = location.id;
          } else {
            vm.locationId = null;
          }
          vm.$store.commit('setLocationCount', vm.locations.length);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleChangePreloadedLocationId() {
        const vm = this;
        try {
          const resp = await vm.$http.put(
            `/stores/store-location/preload/${vm.storeId}`,
            {
              locationId: vm.locationId,
            }
          );
          const obj = {
            message: 'Location is updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.getStoreLocations();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async showDeleteModal(item) {
        this.deletingLocationId = item.id;
        this.loadingRemove = false;
        this.$refs.removeModal.open();
      },
      async remoteStore() {
        const vm = this;

        try {
          vm.loadingRemove = true;
          await vm.$http.delete(
            `/stores/store-location/${vm.deletingLocationId}`
          );
          const obj = {
            message: `The store is deleted`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingRemove = false;
        vm.$refs.removeModal.cancel();
        await vm.getStoreLocations();
      },
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/users/${this.storeId}`);
          let filteredData = [];

          resp.data.forEach((el) => {
            let obj = {};
            obj['name'] =
              el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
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
              obj.type = 'Account Owner';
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
            obj.blocked = el.blocked ? true : false;
            obj.userLocation = null;
            filteredData.push(obj);
          });

          this.users = filteredData.filter((el) => !el.blocked);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getUserToStoreLocations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/user-to-store-location/${vm.storeId}`
          );
          vm.userLocations = resp.data;
          for (const user of vm.users) {
            const userLocation = vm.userLocations.find(
              (el) => el.userId == user.id
            );
            if (userLocation) {
              user.userLocation = userLocation;
            }
          }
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
      ...mapGetters(['store', 'storeId', 'isMultiStoreEnabled']),
      permittedLocations() {
        return this.store && this.store.permittedLocations;
      },
      remainLocations() {
        return this.permittedLocations - this.locations.length;
      },
      hasAvailableLocations() {
        return this.permittedLocations > this.locations.length;
      },
    },
  };
</script>

<style scoped lang="scss"></style>
