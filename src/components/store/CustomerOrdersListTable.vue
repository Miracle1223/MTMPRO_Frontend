<template>
  <div>
    <v-divider></v-divider>
    <v-card flat>
      <v-card-title>
        <v-spacer />
        <v-btn
          :loading="isloadingCO"
          color="primary"
          id="add-orders-button"
          @click="createOrder()"
        >
          <v-icon size="22" dark class="mr-2">mdi-folder-plus</v-icon>Create New
          Order
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-data-table
          v-if="!refreshTable"
          outline
          :headers="headers"
          :items="items"
          :items-per-page="5"
          sort-by="id"
          :loading="false"
          no-data-text="No Data"
        >
          <template v-slot:item.action="{ item }">
            <v-btn class="float-right" @click="navToOrderDetail(item.id)" icon>
              <v-icon>mdi-folder-edit</v-icon>
            </v-btn>
          </template>
          <!-- <template v-slot:item.delete="{ item }">
            <v-btn
              :disabled="!!item.garments"
              class="float-right"
              color="red"
              icon
              @click="$refs.removeModal.open(), (itemIdtoRem = item.id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </template> -->
        </v-data-table>
      </v-card-text>
    </v-card>
    <!-- MODALS -->
    <remove-prompt-modal
      :isLoading="isloadingRemItem"
      @remove="removeItem()"
      ref="removeModal"
    />
  </div>
</template>

<script>
import { filters } from "../../utils/utils";
import { mapActions, mapGetters } from "vuex";
import RemovePromptModal from "@/components/store/RemovePromptModal";
export default {
  name: "CustomerOrderListTable",
  props: {
    customer: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    RemovePromptModal
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Created", value: "created" },
        { text: "Created By", value: "" },
        { text: "Reference#", value: "reference" },
        { text: "Garments", value: "garments" },
        { text: "", value: "action" },
        { text: "", value: "delete" }
      ],
      isloadingCO: false,
      isloadingRemItem: false,
      itemIdtoRem: null,
      refreshTable: false
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    items() {
      let items = [];
      if (
        Object.keys(this.customer).length &&
        this.customer.orders &&
        this.customer.orders.length
      ) {
        this.customer.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garments ? item.garments.length : 0);
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    async createOrder() {
      const vm = this;
      vm.isloadingCO = true;
      try {
        const resp = await vm.$http.post("/orders", {
          customerId: parseInt(vm.$router.currentRoute.params.id),
          storeId: vm.storeId
        });
        if (resp.status === 201) {
          vm.navToOrderDetail(resp.data.id);
        }
        vm.isloadingCO = false;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.isloadingCO = false;
      }
    },
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    },
    async removeItem() {
      const vm = this;
      if (!vm.itemIdtoRem) {
        return;
      }
      const itemIndex = vm.items.findIndex(el => el.id === vm.itemIdtoRem);
      vm.isloadingRemItem = true;
      try {
        const resp = await vm.$http.delete(`/orders/${vm.itemIdtoRem}`);
        const obj = {
          message: `${resp.data}`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.items.splice(itemIndex, 1);
        vm.refreshTable = true;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      } finally {
        vm.isloadingRemItem = false;
        vm.$refs.removeModal.cancel();
        vm.itemIdtoRem = null;
        setTimeout(() => {
          vm.refreshTable = false;
        }, 0);
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
