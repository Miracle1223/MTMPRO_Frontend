<template>
  <v-card>
    <div class="d-flex">
      <v-col>
        <div class="title">
          Manufacturers
        </div>
      </v-col>
      <v-spacer></v-spacer>
      <v-col class="text-end" v-if="this.$auth.isGlobalAdmin">
        <v-btn id="create-manufacturer-button" color="primary">Create</v-btn>
      </v-col>
    </div>

    <v-data-table
      :headers="headers"
      :items="manufacturers ? manufacturers : []"
      :items-per-page="10"
      disable-sort
      sort-by="name"
      :loading="manufacturers === null"
      no-data-text="No manufacturers exist"
      :search="search"
      :mobile-breakpoint="200"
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

      <template v-slot:item.name="{ item }">
        <v-avatar size="36px">
          <img alt="Avatar" :src="item.imgUrl" />
        </v-avatar>
        <div class="ml-5 d-inline-block">{{ item.name }}</div>
      </template>

      <template v-slot:item.displayName="{ item }">
        <div>{{ item.displayName }}</div>
      </template>

      <template v-slot:item.action="{ item }" v-if="this.$auth.isGlobalAdmin">
        <v-icon small class="mr-2" @click="editManu(item)">
          mdi-pencil
        </v-icon>
        <!-- <v-icon small >
            mdi-delete
          </v-icon> -->
      </template>
    </v-data-table>

    <manufacturer-modal
      activator="#create-manufacturer-button"
      :editingManu="editingManu"
      @newManufacturerCreated="newManufacturerCreated"
      @manufacturerUpdated="manufacturerUpdated"
      ref="modal"
    ></manufacturer-modal>
  </v-card>
</template>

<script lang="ts">
import ManufacturerModal from "./ManufacturerModal.vue";
export default {
  components: {
    ManufacturerModal
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "Name", value: "name" },
        { text: "Display-Name", value: "displayName" },
        { text: "", value: "action", align: "right" }
      ],
      search: "",
      editedIndex: -1,
      editingManu: null
    };
  },
  async created() {
    const vm = this;
    try {
      const resp = await vm.$http.get("/manufacturers");
      this.manufacturers = resp.data;
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  methods: {
    newManufacturerCreated(manu) {
      this.manufacturers.push(manu);
    },
    manufacturerUpdated(manu) {
      const manuObj = {
        id: manu.id,
        name: manu.name,
        displayName: manu.displayName,
        imgUrl: manu.imgUrl,
        isGlobal: manu.isGlobal,
        storeId: manu.store ? manu.store.id : null
      };
      Object.assign(this.manufacturers[this.editedIndex], manuObj);
    },
    editManu(manu) {
      this.editedIndex = this.manufacturers.indexOf(manu);
      const editingManu = Object.assign({}, manu);
      this.$refs.modal.open(editingManu);
    }
  }
};
</script>

<style scoped lang="scss"></style>
