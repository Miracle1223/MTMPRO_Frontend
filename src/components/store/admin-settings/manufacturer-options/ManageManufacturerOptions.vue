<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Manufacturer Options</v-card-title>
    <v-card-text class="pb-3">
      Manage display names, automatic order numbering, and other options for
      each of yourmanufacturers.

      <!--<a
        href="https://my.mtmpro.com/support-site#/109"
        target="_blank"
        class="ml-2"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
    </v-card-text>
    <v-card-text class="pt-3">
      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="Add an Order Form to view manufacturer options here."
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            id="manage-manufacturer-displayName"
            @click="ManageManf(item)"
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
        const resp = await vm.$http.get(
          `/manufacturers?storeId=${this.storeId}`
        );
        this.manufacturers = resp.data;
        this.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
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
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>

<style scoped lang="scss"></style>
