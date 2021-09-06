<template>
  <v-card flat>
    <v-card-text class="pt-3">
      <v-data-table
        :headers="headers"
        :items="users"
        :items-per-page="-1"
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="Add an Order Form to view manufacturer options here."
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.avatar`]="{ item }">
          <v-avatar size="30px">
            <img alt="Avatar" :src="item.createdBy" class="img-optimize" />
          </v-avatar>
          <span class="ml-2 text--subtitle-1">{{ item.createdByName }}</span>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            id="manage-manufacturer-displayName"
            @click="$refs.userModal.open()"
          >
            <v-icon size="18" class="mr-2">mdi-cog</v-icon>
            Manage
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <UserModal ref="userModal"></UserModal>
  </v-card>
</template>

<script lang="ts">
import UserModal from "@/components/store/admin-settings/UserModal.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    UserModal
  },
  data() {
    return {
      headers: [
        { text: "Name", value: "name" },
        { value: "avatar", align: "left", header: false, sortable: false },
        { text: "Account Type", value: "type" },
        { value: "action", align: "right", sortable: false }
      ],
      users: [
        { name: "Michael Barone", email: "michael@tailors.com", type: "Admin" },
        { name: "Bob Smith", email: "bob@tailors.com", type: "Admin" },
        {
          name: "Terrence Anderson",
          email: "terrance@tailors.com",
          type: "Non-Admin"
        },
        {
          name: "Cynthia Quinn",
          email: "cynthia@tailors.com",
          type: "Non-Admin"
        }
      ]
    };
  },
  mounted() {
    this.getManufacturers();
  },
  methods: {
    // async ManageManf(data) {
    //   await this.getEmails(data.id);
    //   this.$refs.manageManfModal.open(data);
    // },
    // newManufacturerCreated(manu) {
    //   this.manufacturers.push(manu);
    // },
    // editManu(manu) {
    //   this.editedIndex = this.manufacturers.indexOf(manu);
    //   const editingManu = Object.assign({}, manu);
    //   this.$refs.modal.open(editingManu);
    // },
    // updateData() {
    //   this.manufacturers = null;
    //   this.getManufacturers();
    // },
    // async getEmails(param) {
    //   try {
    //     const resp = await this.$http.get(
    //       `/manufacturers/email/${this.storeId}/${param}`
    //     );
    //     this.emails = resp.data;
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error"
    //     };
    //     this.$root.openSnackbar(obj);
    //   }
    // },
    // async getManufacturers() {
    //   const vm = this;
    //   try {
    //     const resp = await vm.$http.get(
    //       `/manufacturers?storeId=${this.storeId}`
    //     );
    //     this.manufacturers = resp.data;
    //     this.manufacturers.forEach(el => {
    //       if (el.displayName && el.displayName.length) {
    //         el.displayName.forEach(ele => {
    //           if (ele.storeId === this.storeId) {
    //             el["showName"] = ele.displayName ? ele.displayName : null;
    //           }
    //         });
    //       } else {
    //         el["showName"] = el.name;
    //       }
    //       if (!el.showName) {
    //         el.showName = el.name;
    //       }
    //     });
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error"
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>

<style scoped lang="scss"></style>
