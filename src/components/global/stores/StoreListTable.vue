<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline"> Retail Accounts </v-card-title>
      <v-card-text class="pt-5">
        <v-data-table
          :headers="headers"
          :items="stores ? stores : []"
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
                  outlined
                  dense
                ></v-text-field>
              </div>
              <v-btn
                id="create-store-button"
                color="success"
                class="d-flex ml-auto"
                depressed
                @click="$refs.modal.open()"
              >
                <v-icon left size="18">mdi-rocket-launch</v-icon>New
                Account</v-btn
              >
            </div>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="float-right">
              <v-btn small depressed @click="editManu(item)" class="mr-2">
                <v-icon left size="15" color="grey darken-1"> mdi-cog </v-icon>
                Settings
              </v-btn>
              <v-btn small depressed @click="navToStore(item)">
                <v-icon small left color="grey darken-1"> mdi-login </v-icon>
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
    };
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
