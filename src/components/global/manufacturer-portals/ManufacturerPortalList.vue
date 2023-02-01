<template>
  <v-card>
    <v-card-title class="headline">
      <v-row>
        <v-col> Manufacturer Portals </v-col>
        <v-spacer></v-spacer>
        <v-col class="text-end" v-if="this.$auth.isGlobalAdmin">
          <v-btn id="create-portal-btn" color="primary">Add Portal</v-btn>
        </v-col>
      </v-row>
    </v-card-title>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="portals ? portals : []"
        :items-per-page="-1"
        :loading="portals === null"
        no-data-text="No portals exist"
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

        <!-- <template v-slot:[`item.name`]="{ item }">
        <v-avatar size="36px">
          <img alt="Avatar" :src="item.imgUrl" />
        </v-avatar>
        <div class="ml-5 d-inline-block">{{ item.name }}</div>
      </template> -->

        <template
          v-slot:[`item.action`]="{ item }"
          v-if="this.$auth.isGlobalAdmin"
        >
          <v-btn small depressed>
            <v-icon small left color="grey darken-1"> mdi-login </v-icon>
            Manage
          </v-btn>
        </template>
      </v-data-table>

      <add-portal-modal
        activator="#create-portal-btn"
        :manufacturers="manufacturers"
        @created="getPortals"
        ref="modal"
      ></add-portal-modal>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import AddPortalModal from "@/components/global/manufacturer-portals/AddPortalModal.vue";

export default {
  components: {
    AddPortalModal,
  },
  data() {
    return {
      portals: null,
      headers: [
        { text: "Name", value: "manufacturer.name" },
        { text: "", value: "action", align: "right" },
      ],
      manufacturers: [],
      search: "",
      editedIndex: -1,
      allStores: null,
    };
  },
  created() {
    this.getPortals();
    this.getManufacturers();
  },
  methods: {
    async getPortals() {
      this.portals = null;
      const vm = this;
      try {
        const resp = await vm.$http.get("/m/portals");
        vm.portals = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get("/manufacturers?fromGlobal=1");
        vm.manufacturers = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>

<style scoped lang="scss"></style>
