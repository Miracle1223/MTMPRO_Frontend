<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Fabric Suppliers</v-card-title>
      <v-card-text class="pb-5 pt-0">
        <div class="pb-7">
          Add your preferred mills or distributors to be selected when ordering
          garments. Fabrics can be ordered automatically with
          <router-link to="?tab=fabric_pos" class="hover-link"
            >Purchase Orders</router-link
          >.
        </div>
        <div :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''">
          <v-btn
            color="primary"
            id="new-form"
            @click="$refs.chooseModal.open()"
            :block="$vuetify.breakpoint.xs"
            :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : ''"
            elevation="0"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>Add Supplier
          </v-btn>
        </div>
      </v-card-text>

      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="Click '+ Fabric Supplier' to add a new supplier to your account"
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.unit`]="{ item }">
            <div v-if="item.unit != item.targetUnit">
              <div v-if="item.unit">
                Meters
                <v-icon
                  v-if="$vuetify.breakpoint.smAndUp"
                  size="18"
                  color="grey darken-2"
                  style="margin-top: -2px"
                  >mdi-arrow-right-thin</v-icon
                >
                Yards
              </div>
              <div v-else>
                Yards
                <v-icon
                  v-if="$vuetify.breakpoint.smAndUp"
                  size="18"
                  color="grey darken-2"
                  style="margin-top: -2px"
                  >mdi-arrow-right-thin</v-icon
                >
                Meters
              </div>
            </div>
            <div v-else>
              <div v-if="item.unit">Meters</div>
              <div v-else>Yards</div>
            </div>
            <!-- {{ getUnitString(item) }} -->
          </template>
          <template v-slot:[`item.status`]="{ item }">
            <div class="d-flex align-center">
              <div v-if="item.status">
                <v-icon color="success lighten-1" size="8" class="mr-2"
                  >mdi-circle</v-icon
                >Active
              </div>
              <div v-else>
                <v-icon color="grey lighten-2" size="8" class="mr-2"
                  >mdi-circle</v-icon
                >Inactive
              </div>
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              id="manage-manufacturer-displayName"
              class="mr-2"
              @click="editUnit(item)"
            >
              <v-icon size="13" left>mdi-cog</v-icon>
              Manage
            </v-btn>
            <v-btn
              small
              @click="deleteSelectedFabricSource(item)"
              color="error"
              icon
            >
              <v-icon size="15">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <edit-unit-modal
      ref="editUnitModal"
      @updated="fetchSelectedFabricSourcesForUnit"
    ></edit-unit-modal>
    <select-fabric-source-modal
      ref="chooseModal"
      @selected="fetchSelectedFabricSourcesForUnit"
    >
    </select-fabric-source-modal>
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
    await this.fetchSelectedFabricSourcesForUnit();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Name", value: "name" },

        { text: "Unit", value: "unit" },
        { text: "Status", value: "status" },
        { value: "action", align: "right", sortable: false, width: 142 },
      ],
      search: "",
      loadingRemove: false,
      btnloader: false,
      curFabricSource: null,
      curDefaultQuantity: null,
      forms: [],
      items: [],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchSelectedFabricSourcesForUnit() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select-for-unit/${this.storeId}`
        );
        resp.data.sort((fs1, fs2) => {
          if (fs1.name > fs2.name) {
            return -1;
          } else if (fs1.name < fs2.name) {
            return 1;
          }
          return 0;
        });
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
    deleteSelectedDefaultQuantity(item) {
      this.curDefaultQuantity = item;
      this.$refs.removeModalForDQ.open();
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
      await vm.fetchSelectedFabricSourcesForUnit();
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
