<template>
  <v-card flat>
    <v-card-title class="headline pb-2">Store Locations</v-card-title>
    <v-card-text>Add multiple locations and assign users.</v-card-text>
    <v-card-text class="pt-3 pb-10">
      <v-btn
        @click="$refs.addStoreLocationModal.open()"
        :block="$vuetify.breakpoint.xs"
        elevation="1"
        class="mb-5"
      >
        <v-icon left size="17" dark>mdi-plus</v-icon>Add Store
      </v-btn>

      <v-data-table
        :headers="headers"
        :items="locations"
        :items-per-page="-1"
        :sort-by="['Store Name']"
        :sort-desc="[false]"
        no-data-text="No stores found"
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
            <v-icon size="14" left color="primary" style="margin-right: 2px"
              >mdi-cursor-text</v-icon
            >Rename
          </v-btn>

          <v-btn icon small color="error" @click="showDeleteModal(item)">
            <v-icon size="15">mdi-trash-can-outline</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <v-divider class="ml-6"></v-divider>
    <v-card-title class="pt-10 pb-2"
      >Send Shipments to One Location</v-card-title
    >
    <v-card-text class="d-flex">
      <v-col class="col-md-7 pl-0"
        >Show a default location on all orders. This is can be changed in the
        order if needed.</v-col
      >
      <v-col class="col-md-5">
        <v-select
          v-model="locationId"
          :items="locations"
          @change="handleChangePreloadedLocationId"
          item-text="location"
          item-value="id"
          outlined
          clearable
        ></v-select>
      </v-col>
    </v-card-text>
    <v-divider class="ml-6"></v-divider>
    <v-card-title class="pt-10 pb-2">Assign Users</v-card-title>
    <v-card-text
      >Each users must be assigned to a specific store to track orders and
      customers by store location.</v-card-text
    >
    <v-card-text class="pt-0">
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
import AddStoreLocationModal from "@/components/store/admin-settings/multi-stores/AddStoreLocationModal";
import AssignStoreLocationModal from "@/components/store/admin-settings/multi-stores/AssignStoreLocationModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import { mapGetters } from "vuex";
import { log } from "logrocket";
export default {
  components: {
    AddStoreLocationModal,
    AssignStoreLocationModal,
    DialogDeleteItem,
  },
  data() {
    return {
      headers: [
        { text: "Store Name", value: "location" },
        { value: "action", align: "right", sortable: false },
      ],
      headers1: [
        { value: "avatar", align: "left", sortable: false, width: "30px" },
        { text: "Name", value: "name" },
        { text: "Account Type", value: "type" },
        { text: "Assigned Store", value: "userLocation" },
        { value: "action", align: "right", sortable: false },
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
        const resp = await vm.$http.get(`/stores/store-location/${vm.storeId}`);
        vm.locations = resp.data;
        const location = vm.locations.find((el) => el.isPreloadedLocation);
        if (location) {
          vm.locationId = location.id;
        } else {
          vm.locationId = null;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          message: "Location is updated",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.getStoreLocations();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          obj["name"] =
            el.user_metadata.firstName + " " + el.user_metadata.lastName;
          obj["id"] = el.user_id;
          obj["avatar"] = el.picture;
          obj["noAvatar"] = el.user_metadata.firstName
            .substring(0, 2)
            .toUpperCase();
          obj["type"] = "";
          if (
            el.app_metadata.roles &&
            (el.app_metadata.roles[0] === "mtmproStoreAdmin" ||
              el.app_metadata.roles[0] === "mtmproGlobalAdmin")
          ) {
            obj.type = "Admin";
          } else if (
            el.app_metadata.roles &&
            el.app_metadata.roles[0] === "mtmproStoreOwner"
          ) {
            obj.type = "Account Owner";
          } else if (
            el.app_metadata.roles &&
            el.app_metadata.roles[0] === "mtmproStoreUser"
          ) {
            obj.type = "Associate";
          } else {
            obj.type = "Other";
          }
          obj["isActive"] =
            obj.type !== "Associate" ? true : el.isActive ? true : false;
          obj.isOrderSubmission = el.isOrderSubmission;
          obj.blocked = el.blocked ? true : false;
          obj.userLocation = null;
          filteredData.push(obj);
        });

        this.users = filteredData.filter((el) => !el.blocked);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
};
</script>

<style scoped lang="scss"></style>
