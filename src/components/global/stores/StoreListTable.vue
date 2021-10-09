<template>
  <v-card outlined>
    <v-card-title class="headline">
      <v-row>
        <v-col>
          Stores
        </v-col>
        <v-col class="text-end">
          <v-btn id="create-store-button" color="primary">
            <v-icon left>mdi-plus</v-icon>New Store</v-btn
          >
        </v-col></v-row
      >
    </v-card-title>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="stores ? stores : []"
        :items-per-page="-1"
        sort-by="id"
        :sort-desc="true"
        :loading="stores === null"
        no-data-text="No stores exist"
        :search="search"
      >
        <template v-slot:top>
          <v-text-field
            autofocus
            v-model="search"
            prepend-inner-icon="mdi-magnify"
            style="max-width: 400px"
            outlined
            dense
          ></v-text-field>
        </template>

        <template v-slot:[`item.action`]="{ item }">
          <div class="float-right">
            <v-btn small depressed @click="editManu(item)" class="mr-3">
              <v-icon left small> mdi-pencil </v-icon>
              Edit
            </v-btn>
            <v-btn
              small
              depressed
              color="primary"
              dark
              @click="navToStore(item)"
            >
              <v-icon small left dark>
                mdi-open-in-new
              </v-icon>
              Manage
            </v-btn>
          </div>
        </template>
      </v-data-table>

      <create-store-modal
        activator="#create-store-button"
        :editingManu="editingManu"
        @storeCreated="addStore"
        @storeUpdated="storeUpdated"
        ref="modal"
      ></create-store-modal>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import CreateStoreModal from "@/components/global/stores/CreateStoreModal.vue";

import { mapActions } from "vuex";
import mixin from "@/utils/mixin";
export default {
  mixins: [mixin],
  components: {
    CreateStoreModal
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "ID", value: "id" },
        { text: "Store Name", value: "name" },
        // { text: "City", value: "city" },
        // { text: "State", value: "state" },
        { value: "edit", sortable: false },
        { value: "action", sortable: false }
      ],
      search: "",
      editedIndex: -1,
      editingManu: null
    };
  },
  async created() {
    const vm = this;
    try {
      const resp = await vm.$http.get("/stores");
      vm.stores = resp.data;
    } catch (error) {
      const obj = {
        message: `${error.response.statusText}`,
        color: "error"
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
    }
  }
};
</script>

<style scoped lang="scss"></style>
