<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Manage Users</v-card-title>
    <v-card-text>
      Create templates to quickly design garments with preloaded options.
      <a href="https://my.mtmpro.com/support-site#/109" target="_blank"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
    </v-card-text>
    <v-card-text
      class="pb-3"
      :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
    >
      <v-btn
        color="primary"
        id="new-form"
        @click="$refs.addTemplateModal.open()"
        :block="$vuetify.breakpoint.xs"
        :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
        elevation="0"
      >
        <v-icon left size="17" dark>mdi-account-plus</v-icon>Invite User
      </v-btn>
    </v-card-text>
    <v-card-text class="pt-0">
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
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            class="primary--text"
            @click="$refs.userModal.open(item)"
          >
            <v-icon size="16" class="mr-2" color="primary">mdi-cog</v-icon>
            Manage
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <UserModal ref="userModal" @updateData="updateData"></UserModal>
  </v-card>
</template>

<script>
import UserModal from "@/components/store/admin-settings/UserModal.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    UserModal
  },
  data() {
    return {
      headers: [
        { value: "avatar", align: "left", sortable: false, width: "30px" },
        { text: "Name", value: "name" },
        { text: "Account Type", value: "type" },
        { text: "Client Access", value: "type" },
        { text: "Status", value: "type" },
        { value: "action", align: "right", sortable: false }
      ],
      users: []
    };
  },
  mounted() {
    this.getStoreUsers();
  },
  methods: {
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/users/${this.storeId}`);
        let filteredData = [];
        resp.data.forEach(el => {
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
            el.app_metadata.roles[0] === "mtmproStoreUser"
          ) {
            obj.type = "Non-Admin";
          } else {
            obj.type = "No Role";
          }
          obj["isActive"] = el.isActive ? true : false;
          filteredData.push(obj);
        });

        this.users = filteredData;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    updateData() {
      this.getStoreUsers();
    }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>

<style scoped lang="scss"></style>
