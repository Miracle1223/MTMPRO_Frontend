<template>
  <v-card>
    <div class="d-flex">
      <v-col>
        <div class="title">
          Stores
        </div>
      </v-col>
      <v-spacer></v-spacer>
      <v-col class="text-end">
        <v-btn id="create-store-button" color="primary">Create Store</v-btn>
      </v-col>
    </div>

    <v-data-table
      :headers="headers"
      :items="stores ? stores : []"
      :items-per-page="6"
      sort-by="id"
      class="elevation-1"
      :loading="stores === null"
      no-data-text="No stores exist"
      :search="search"
    >
      <template v-slot:top>
        <v-toolbar flat color="white">
          <v-col class="pa-0">
            <v-text-field
              v-model="search"
              label="Search"
              hide-details
              outlined
              single-line
              dense
            ></v-text-field>
          </v-col>
        </v-toolbar>
      </template>
      <template v-slot:[`item.edit`]="{ item }">
        <v-icon small color="grey" @click="editManu(item)"
          >> mdi-pencil
        </v-icon>
      </template>
      <template v-slot:[`item.action`]="{ item }">
        <v-btn icon @click="navToStore(item)">
          <v-icon small color="grey">
            mdi-open-in-new
          </v-icon>
        </v-btn>
      </template>
    </v-data-table>

    <create-store-modal
      activator="#create-store-button"
      :editingManu="editingManu"
      @storeCreated="addStore"
      @storeUpdated="storeUpdated"
      ref="modal"
    ></create-store-modal>
  </v-card>
</template>

<script lang="ts">
import CreateStoreModal from "./CreateStoreModal.vue";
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
        { text: "Name", value: "name" },
        { text: "City", value: "city" },
        { text: "State", value: "state" },
        { text: "Edit", value: "edit" },
        { text: "", value: "action" }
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
      // vm.setStoreNameGlobalAdmin(resp.data);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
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
