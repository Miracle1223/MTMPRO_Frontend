<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Multi-Store</v-card-title>
    <!-- <v-card-text>Manage multi-stores.</v-card-text> -->
    <v-card-title class="title">Store Locations</v-card-title>
    <v-card-text
      class="pb-3"
      :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
    >
      <v-btn
        color="primary"
        id="new-form"
        @click="$refs.addStoreLocationModal.open()"
        :block="$vuetify.breakpoint.xs"
        :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
        elevation="0"
      >
        <v-icon left size="16" dark>mdi-storefront-plus-outline</v-icon>Add
        Store
      </v-btn>
    </v-card-text>
    <v-card-text class="pt-0 mb-8">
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
            depressed
            class="mr-2 primary--text"
            @click="$refs.addStoreLocationModal.open(item)"
          >
            <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
            Edit
          </v-btn>
          <v-btn icon small @click="showDeleteModal(item)">
            <v-icon size="16" color="error">mdi-trash-can-outline</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="title mt-3">Assign Users</v-card-title>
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
            depressed
            class="primary--text"
            @click="$refs.assignStoreLocationModal.open(item)"
          >
            <v-icon size="15" class="mr-2" color="primary"
              >mdi-account-arrow-right</v-icon
            >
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
          `/stores/store-location/${this.storeId}`
        );
        this.locations = resp.data;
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
