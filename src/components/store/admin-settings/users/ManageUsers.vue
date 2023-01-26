<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Team Members</v-card-title>
    <v-card-text>
      Manage user accounts and client access
      <!-- <a
        href="https://my.mtmpro.com/support-site#/187"
        target="_blank"
        class="ml-2"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
    </v-card-text>
    <!-- <v-card-text
      class="pb-3"
      :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
    >
      <v-btn
        color="primary"
        id="new-form"
        @click="$refs.addUser.open()"
        :block="$vuetify.breakpoint.xs"
        :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
        elevation="0"
      >
        <v-icon left size="16" dark>mdi-account-plus</v-icon>Add User
      </v-btn>
    </v-card-text> -->
    <v-card-text class="pt-0">
      <div class="mt-3 mb-2 d-flex flex-row align-center">
        <!-- <v-btn large class="mr-2" :disabled="remainUsers <= 0">
          Disable me when 0 remaining.
        </v-btn> -->
        <v-icon class="mr-1">mdi-account-multiple</v-icon>
        {{ permittedUsers }} seats available. {{ remainUsers }} remaining.
      </div>
      <v-data-table
        :headers="headers"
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
        <template v-slot:[`item.access`]="{ item }">
          <span v-if="item.isActive && item.type === 'Associate'"
            >Restricted</span
          >
          <span v-else>Full</span>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            class="primary--text"
            @click="$refs.userModal.open(item)"
          >
            <v-icon size="15" class="mr-2" color="primary">mdi-cog</v-icon>
            Manage
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <UserModal ref="userModal" @updateData="updateData"></UserModal>
    <AddUser ref="addUser"></AddUser>
  </v-card>
</template>

<script>
import UserModal from "@/components/store/admin-settings/users/DialogManageUser";
import AddUser from "@/components/store/admin-settings/users/DialogAddUser";
import { mapGetters } from "vuex";
import { log } from "logrocket";
export default {
  components: {
    UserModal,
    AddUser,
  },
  data() {
    return {
      headers: [
        { value: "avatar", align: "left", sortable: false, width: "30px" },
        { text: "Name", value: "name" },
        { text: "Account Type", value: "type" },
        { text: "Client Access", value: "access", sortable: false },
        { value: "action", align: "right", sortable: false },
      ],
      users: [],
      access: null,
    };
  },
  mounted() {
    this.getStoreUsers();
  },
  methods: {
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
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
          filteredData.push(obj);
        });

        vm.users = filteredData.filter((el) => !el.blocked);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    updateData() {
      this.getStoreUsers();
    },
  },
  computed: {
    ...mapGetters(["storeId", "store"]),
    permittedUsers() {
      return this.store && this.store.permittedUsers;
    },
    remainUsers() {
      return this.permittedUsers - this.users.length;
    },
  },
};
</script>

<style scoped lang="scss"></style>
