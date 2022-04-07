<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Fabrics</v-card-title>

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
      <v-card-title class="title pb-0">Shipping Addresses</v-card-title>
      <v-card-text class="pt-0">
        Include a shipping address for each manufacturer on your fabric POs
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="Show all store Fabric Sources here with edit button that opens EditShippingModal"
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.address`]="{ item }">
            <div class="text-notes" v-html="item.dataforshippingaddress"></div>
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
              Shipping Address
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="title pb-0">Schedule Sending</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">
          Add a daily or week schedule for when fabric POs are automatically
          sent. POs that are not scheduled must be sent manually.
        </div>
        <div class="pt-0">
          <v-list outlined max-width="550">
            <v-list-item class="d-flex align-center">
              <v-list-item-content
                ><v-switch inset dense class="ml-2"></v-switch
                >Sunday</v-list-item-content
              >
              <v-list-item-content class="d-flex align-center">
                time
                <!-- user select dropdown 1-12 -->
                <v-text-field outlined dense class="d-flex"></v-text-field>
                <!-- user select dropdown am-pm -->
                <v-text-field outlined dense class="d-flex"></v-text-field>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </div>
      </v-card-text>
      <v-card-title class="title pb-0">Email Recipients</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">Select email recipients for fabric POs</div>
        <div class="pt-0"></div>
      </v-card-text>
    </v-card>

    <edit-shipping-modal ref="shippingModal"></edit-shipping-modal>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import EditShippingModal from "@/components/store/admin-settings/fabric-pos/EditShippingModal";

export default {
  components: {
    EditShippingModal,
  },
  async created() {
    await this.fetch;
    EditShippingModalSelectedFabricSources();
    await this.fetchForms();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { text: "Shipping Address", value: "address" },
        { value: "action", align: "right", sortable: false },
      ],
      headersForDefaultQuantity: [
        {
          text: "Manufacturer Name",
          value: "manufacturer.showName",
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
        el.garmentName = el.garmentType.name;
      });
      return this.forms;
    },
    dataforTable() {
      this.forms.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms.filter((el) => {
        return el.default_quantity != -1;
      });
    },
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
      await vm.fetchSelectedFabricSources();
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
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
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
