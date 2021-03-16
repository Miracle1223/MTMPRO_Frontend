<template>
  <v-card flat>
    <v-card-title>Manufacturers</v-card-title>
    <v-card-text class="pt-0">
      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        disable-sort
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="No manufacturers exist"
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <!-- no search needed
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
      </template> -->

        <template v-slot:item.displayName="{ item }">
          <div>{{ item.displayName }}</div>
        </template>
        <template v-slot:item.action="{ item }">
          <v-btn small depressed @click="ManageManf" class="float-right">
            <v-icon size="18" class="mr-2">mdi-cog</v-icon>
            <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            Manage
          </v-btn>
          <v-icon small class="mr-2" @click="ManageManf">
            mdi-pencil
          </v-icon>
          <!-- <v-icon small >
            mdi-delete
          </v-icon> -->
        </template>
      </v-data-table>
    </v-card-text>
    <manage-manufacturer-modal
      ref="manageManfModal"
    ></manage-manufacturer-modal>
  </v-card>
</template>

<script lang="ts">
import ManageManfModal from "ManageManufacturerModal.vue";
export default {
  components: {
    // ManageManfModal
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "Name", value: "name" },
        { text: "Display Name", value: "item.displayName" },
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
    ManageManf() {
      this.$refs.manageManfModal.open();
    },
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
