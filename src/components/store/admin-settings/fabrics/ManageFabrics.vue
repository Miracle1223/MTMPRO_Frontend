<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Manage Fabrics</v-card-title>

      <v-card-text>
        Manage fabric stuff!
        <a
          href="https://my.mtmpro.com/support-site#/103"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-title class="title">Fabric Sources</v-card-title>
      <v-card-text
        class="pb-5"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.chooseModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Fabric Source
        </v-btn>
        <v-text-field
          placeholder="Search Fabric Source"
          v-model="search"
          solo
          flat
          dense
          hide-details
          prepend-inner-icon="mdi-magnify"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>

      <v-card-text class="pt-3">
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="No fabric sources for this store."
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.unit`]="{ item }">
            {{ item.unit ? "Meters" : "Yards" }}
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              id="manage-manufacturer-displayName"
              class="mr-2 primary--text"
              @click="editUnit(item)"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Edit Unit
            </v-btn>
            <v-btn
              small
              @click="deleteSelectedFabricSource(item)"
              color="error"
              icon
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="title pb-0">Default Fabric Quantities</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">
          Add a default fabric quantity for any garment type
        </div>
        <div class="pb-7">
          <v-btn depressed color="primary">
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Add Default Quantity</v-btn
          >
        </div>
        <div>table goes here</div>
      </v-card-text>
    </v-card>

    <select-fabric-source-modal
      ref="chooseModal"
      @selected="fetchSelectedFabricSources"
    >
    </select-fabric-source-modal>
    <edit-unit-modal
      ref="editUnitModal"
      @updated="fetchSelectedFabricSources"
    ></edit-unit-modal>
    <dialog-delete-item
      :item="'fabric source'"
      :isLoading="loadingRemove"
      @remove="doRemoveSelectedFabricSource()"
      ref="removeModal"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import SelectFabricSourceModal from "@/components/store/admin-settings/fabrics/SelectFabricSourceModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import EditUnitModal from "@/components/store/admin-settings/fabrics/EditUnitModal.vue";

export default {
  components: {
    SelectFabricSourceModal,
    DialogDeleteItem,
    EditUnitModal,
  },
  async created() {
    await this.fetchSelectedFabricSources();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { text: "Unit", value: "unit" },
        { value: "action", align: "right", sortable: false },
      ],
      search: "",
      loadingRemove: false,
      curFabricSource: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select/${this.storeId}`
        );
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    deleteSelectedFabricSource(item) {
      this.curFabricSource = item;
      this.$refs.removeModal.open();
      return;
    },
    editUnit(item) {
      this.$refs.editUnitModal.open(item);
    },
    async doRemoveSelectedFabricSource() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/fabric-sources/delete/${vm.storeId}/${vm.curFabricSource.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
      await vm.fetchSelectedFabricSources();
    },
  },
};
</script>

<style scoped lang="scss">
@media only screen and (max-width: 600px) {
  .theme--light.v-data-table
    > .v-data-table__wrapper
    > table
    > tbody
    > tr:not(:last-child)
    > td:last-child {
    display: none;
  }
  .v-data-table::v-deep
    > .v-data-table__wrapper
    .v-data-table__mobile-row:last-child {
    padding: 24px 0 22px;
    margin-bottom: 0px;
  }
}
</style>
