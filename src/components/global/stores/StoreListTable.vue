<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline"> Retail Accounts </v-card-title>
      <v-card-text class="pt-5">
        <v-tabs v-model="tab">
          <v-tab href="#active">Active Accounts</v-tab>
          <v-tab href="#disabled">Disabled Accounts</v-tab>
        </v-tabs>
        <v-data-table
          :headers="headers"
          :items="storesForTab"
          :items-per-page="-1"
          sort-by="id"
          :sort-desc="true"
          :loading="stores === null"
          no-data-text="No stores exist"
          :search="search"
          hide-default-footer
        >
          <template v-slot:top>
            <div class="d-flex flex-row">
              <div class="d-flex">
                <v-text-field
                  autofocus
                  v-model="search"
                  prepend-inner-icon="mdi-magnify"
                  style="width: 280px"
                  class="mr-10"
                  outlined
                  dense
                ></v-text-field>
                <!-- Created Date -->
                <v-menu
                  ref="menu"
                  v-model="showMenu"
                  :close-on-content-click="false"
                  :return-value.sync="dates"
                  transition="slide-y-transition"
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      class="mb-4"
                      clearable
                      dense
                      v-model="dateRangeText"
                      label="Date Range"
                      readonly
                      hide-details
                      @click:clear="clearInput()"
                      v-on="on"
                      append-icon="mdi-menu-down"
                    >
                    </v-text-field>
                  </template>
                  <v-date-picker range color="accent" v-model="dates" no-title>
                    <v-card-actions class="text-right">
                      <v-btn
                        depressed
                        small
                        color="primary"
                        @click="getDateRange(dates)"
                        >OK</v-btn
                      >
                      <v-btn
                        text
                        color="primary"
                        @click="cancelDateRange()"
                        small
                      >
                        Cancel
                      </v-btn>
                    </v-card-actions>
                  </v-date-picker>
                </v-menu>
              </div>
              <v-btn
                id="create-store-button"
                color="success"
                class="d-flex ml-auto"
                depressed
                @click="$refs.modal.open()"
                dark
              >
                <v-icon left size="18">mdi-rocket-launch</v-icon>New
                Account</v-btn
              >
            </div>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="float-right">
              <v-btn small elevation="1" @click="editManu(item)" class="mr-2">
                <v-icon left size="13"> mdi-cog </v-icon>
                Settings
              </v-btn>
              <v-btn small elevation="1" @click="navToStore(item)">
                <v-icon small left> mdi-login </v-icon>
                Manage
              </v-btn>
            </div>
          </template>
        </v-data-table>

        <create-store-modal
          :editingManu="editingManu"
          @storeCreated="addStore"
          @storeUpdated="storeUpdated"
          ref="modal"
        ></create-store-modal>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import CreateStoreModal from "@/components/global/stores/CreateStoreModal.vue";

import { mapActions } from "vuex";
import mixin from "@/utils/mixin";
export default {
  mixins: [mixin],
  components: {
    CreateStoreModal,
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "ID", value: "id" },
        { text: "Store Name", value: "name" },
        { text: "New Garments", value: "newGarments" },
        { text: "Garment Submitted", value: "submittedGarments" },
        { text: "Permitted Users", value: "permittedUsers" },
        // { text: "City", value: "city" },
        // { text: "State", value: "state" },
        { value: "edit", sortable: false },
        { value: "action", sortable: false },
      ],
      search: "",
      editedIndex: -1,
      editingManu: null,
      showMenu: false,
      dates: [],
      dateRangeText: "",
      tab: "active",
    };
  },
  computed: {
    storesForTab() {
      if (!this.stores?.length) return [];
      return this.stores.filter(
        (store) => Boolean(store.isDisabled) === (this.tab === "disabled")
      );
    },
  },
  watch: {
    dates(v) {
      this.fetchStoreGarmentsInfo();
    },
  },
  async created() {
    const vm = this;
    try {
      const resp = await vm.$http.get("/stores");
      const resp1 = await vm.$http.get("/stores/garment-info");

      const { newGarments, submittedGarments } = resp1.data;

      resp.data.forEach((store) => {
        store.newGarments = 0;
        store.submittedGarments = 0;

        let countNew = newGarments.find((item) => item.storeId == store.id);
        if (countNew) {
          store.newGarments = countNew.count;
        }

        let countSubmitted = submittedGarments.find(
          (item) => item.storeId == store.id
        );
        if (countSubmitted) {
          store.submittedGarments = countSubmitted.count;
        }
      });
      vm.stores = resp.data;
    } catch (error) {
      const obj = {
        message: `${error.response.statusText}`,
        color: "error",
      };
      vm.$root.openSnackbar(obj);
    }
  },
  methods: {
    ...mapActions(["setStoreId"]),
    async fetchStoreGarmentsInfo() {
      const vm = this;
      try {
        const from = vm.dates[0] ? vm.dates[0] : "";
        const to = vm.dates[1] ? vm.dates[1] : "";
        const resp = await vm.$http.get(
          `/stores/garment-info?from=${from}&to=${to}`
        );
        const { newGarments, submittedGarments } = resp.data;
        vm.stores.forEach((store) => {
          store.newGarments = 0;
          store.submittedGarments = 0;

          let countNew = newGarments.find((item) => item.storeId == store.id);
          if (countNew) {
            store.newGarments = countNew.count;
          }

          let countSubmitted = submittedGarments.find(
            (item) => item.storeId == store.id
          );
          if (countSubmitted) {
            store.submittedGarments = countSubmitted.count;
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
    getDateRange(dateValues) {
      this.$refs.menu.save(dateValues);

      const newValues = dateValues.map((date) => {
        const [year, month, day] = date.split("-");
        const formattedYear = year.substr(-2);
        return `${month}/${day}/${formattedYear}`;
      });

      this.dateRangeText = newValues.join(" - ");
      // this.fetchStoreGarmentsInfo();
    },
    cancelDateRange() {
      this.showMenu = false;
    },
    clearInput() {
      this.dateRangeText = "";
      this.dates = [];
    },
    addStore(store) {
      this.stores.push(store);
    },
    navToStore(store) {
      this.setStoreId(store.id);
      localStorage.setItem("storeIdLocal", store.id);
      this.$router.push("customers");
    },
    storeUpdated(manu) {
      Object.assign(this.stores[this.editedIndex], manu);
    },
    editManu(param) {
      this.editedIndex = this.stores.indexOf(param);
      const editingManu = Object.assign({}, param);
      this.$refs.modal.open(editingManu);
    },
  },
};
</script>

<style scoped lang="scss"></style>
