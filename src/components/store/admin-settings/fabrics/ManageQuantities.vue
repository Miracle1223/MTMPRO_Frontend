<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Fabric Quantities</v-card-title>

      <!-- <v-card-text>
        Manage fabric stuff!
        <a
          href="https://my.mtmpro.com/support-site#/103"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text> -->
      <v-card-text class="pt-0">
        <div class="pb-7">
          Add a default fabric quantity for any garment. The designated quantity
          will automatically load when a new garment is created and a fabric
          source is selected.
        </div>
        <div class="pb-7">
          <v-btn
            depressed
            color="primary"
            @click="$refs.defaultQuantityModal.open()"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Default Quantity
          </v-btn>
        </div>
        <div class="pt-0">
          <v-data-table
            :headers="headersForDefaultQuantity"
            :items="dataforTable"
            :loading="false"
            no-data-text="Click '+ Default Quantity' to add a default fabric quantity for any garment"
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            :sort-by="['garmentName']"
            :sort-desc="[false]"
          >
            <template v-slot:[`group.header`]="{ group }">
              <td class="font-weight-bold">{{ group }}</td>
              <td></td>
              <td></td>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                depressed
                class="mr-2 primary--text"
                @click="editDefaultQuantity(item)"
                :loading="btnloader === item.id"
              >
                <v-icon size="15" class="mr-2" color="primary">
                  mdi-pencil
                </v-icon>
                Edit
              </v-btn>
              <v-btn
                small
                v-if="item.garmentType"
                @click="deleteSelectedDefaultQuantity(item)"
                color="error"
                icon
              >
                <v-icon size="16">mdi-trash-can-outline</v-icon>
                <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
              </v-btn>
            </template>
          </v-data-table>
        </div>
      </v-card-text>
    </v-card>
    <edit-unit-modal
      ref="editUnitModal"
      @updated="fetchSelectedFabricSourcesForUnit"
    ></edit-unit-modal>
    <dialog-delete-item
      :item="'default quantity'"
      :isLoading="loadingRemove"
      @remove="doRemoveDefaultQuantity()"
      ref="removeModalForDQ"
    />
    <add-default-quantity-modal
      @updated="fetchForms"
      :garmentTypesForStore="garmentTypesForStore"
      ref="defaultQuantityModal"
    />
    <edit-default-quantity-modal
      ref="editDefaultQuantityModal"
      @updated="fetchForms"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import EditUnitModal from "@/components/store/admin-settings/fabrics/EditUnitModal.vue";
import EditDefaultQuantityModal from "@/components/store/admin-settings/fabrics/EditDefaultQuantityModal.vue";
import AddDefaultQuantityModal from "@/components/store/admin-settings/fabrics/AddDefaultQuantityModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";

export default {
  components: {
    EditUnitModal,
    DialogDeleteItem,
    AddDefaultQuantityModal,
    EditDefaultQuantityModal,
  },
  async created() {
    await this.fetchSelectedFabricSourcesForUnit();
    await this.fetchForms();
  },
  data() {
    return {
      fabricSources: [],
      headersForDefaultQuantity: [
        {
          text: "Manufacturer",
          value: "manufacturer.name",
          width: "40%",
        },
        { text: "Garment", value: "garmentName", width: "30%" },
        { text: "Default Quantity", value: "default_quantity", width: "30%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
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
    garmentTypesForStore() {
      this.forms.forEach((el) => {
        if (el.garmentType) {
          el.garmentName = el.garmentType.name;
        } else {
          el.garmentName = el.compositeGarmentType.name;
        }
      });
      return this.forms;
    },
    dataforTable() {
      this.forms.forEach((el) => {
        if (el.garmentType) {
          el.garmentName = el.garmentType.name;
        } else {
          el.garmentName = el.compositeGarmentType.name;
        }
      });
      return this.forms.filter((el) => {
        return el.default_quantity != -1;
      });
    },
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
    editDefaultQuantity(item) {
      this.$refs.editDefaultQuantityModal.open(item);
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
    async doRemoveDefaultQuantity() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/forms/default-quantity/${vm.curDefaultQuantity.id}`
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
      vm.$refs.removeModalForDQ.cancel();
      await vm.fetchForms();
    },
    async fetchForms() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/forms/all?storeId=${vm.storeId}`);
        // vm.forms = resp.data.filter((el) => el.garmentType);
        vm.forms = resp.data;
        vm.forms.forEach((el) => {
          el["action"] = false;
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.manufacturer["showName"] = ele.displayName;
              }
            });
          } else {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
          if (!el.manufacturer.showName) {
            el.manufacturer["showName"] = el.manufacturer.name;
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
