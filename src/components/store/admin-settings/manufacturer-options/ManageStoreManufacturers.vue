<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Manufacturers</v-card-title>
    <v-card-text class="pb-3">
      This is where all of your manufacturers are.
    </v-card-text>
    <v-card-text class="pt-3">
      <!-- @click="$refs.createModal.open()" -->
      <v-btn
        color="primary"
        id="new-form"
        :block="$vuetify.breakpoint.xs"
        :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
        elevation="0"
      >
        <v-icon left size="17" dark>mdi-plus</v-icon>Add Manufacturer
      </v-btn>

      <div class="my-8 font-weight-bold">
        {{ activeManu }}/{{ totalManu }} manufacturers are active
      </div>

      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="Add an Order Form to view manufacturer options here."
        class="mt-5"
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.active`]="{ item }">
          {{ item.active ? "Active" : "Inactive" }}
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            id="manage-manufacturer-displayName"
            @click="manageManu(item)"
            class="float-right primary--text"
          >
            <v-icon size="15" class="mr-2">mdi-cog</v-icon>
            <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            Manage
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <ManufModal
      activator="#manage-manufacturer-displayName"
      :emails="emails"
      @updateData="updateData"
      ref="manageManfModal"
    ></ManufModal>
  </v-card>
</template>

<script lang="ts">
import ManufModal from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerModal.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ManufModal,
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "Manufacturer", value: "name" },
        { text: "Display Name", value: "showName" },
        { text: "Status", value: "active" },
        { value: "action", align: "right", sortable: false },
      ],
      search: "",
      editedIndex: -1,
      editingManu: null,
      emails: null,
    };
  },
  mounted() {
    this.getManufacturers();
  },
  methods: {
    async ManageManf(data) {
      data.prefix = "";
      data.isAutomatic = true;
      data.showManuCode = false;
      await this.getEmails(data.id);
      let { prefix, isAutomatic, showManuCode } =
        await this.getManufacturerPrefixes(data.id);
      data.prefix = prefix;
      data.isAutomatic = isAutomatic;
      data.showManuCode = showManuCode;
      this.$refs.manageManfModal.open(data);
    },
    newManufacturerCreated(manu) {
      this.manufacturers.push(manu);
    },
    editManu(manu) {
      this.editedIndex = this.manufacturers.indexOf(manu);
      const editingManu = Object.assign({}, manu);
      this.$refs.modal.open(editingManu);
    },
    updateData() {
      this.manufacturers = null;
      this.getManufacturers();
    },
    async getEmails(param) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/email/${this.storeId}/${param}`
        );
        this.emails = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
        });
        vm.manufacturers = resp.data;
        vm.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturerPrefixes(manuId) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/prefix/${this.storeId}/${manuId}`
        );

        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      return null;
    },
    async manageManu(item) {
      let { prefix, isAutomatic, showManuCode } =
        await this.getManufacturerPrefixes(item.id);
      item.prefix = prefix;
      item.isAutomatic = isAutomatic;
      item.showManuCode = showManuCode;
      this.$emit("manage-manu", item);
    },
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
    activeManu() {
      if (!this.manufacturers) {
        return 0;
      }

      return this.manufacturers.reduce((sum, manu) => {
        if (manu.active) {
          return sum + 1;
        }
        return sum;
      }, 0);
    },
    totalManu() {
      return this.manufacturers ? this.manufacturers.length : 0;
    },
  },
};
</script>

<style scoped lang="scss"></style>
