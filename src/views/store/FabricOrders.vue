<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-2"
        >Pending Purchase Orders
      </v-card-title>
      <!-- <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0"
      >
        <v-btn
          color="primary"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          class="elevation-0"
        >
          <v-icon dark left size="18">mdi-plus</v-icon>Pending
        </v-btn>
        <v-text-field
          placeholder="Search Orders"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text> -->
      <v-card-text class="pt-2">
        <v-data-table
          :headers="poHeaders"
          :items="filteredFabricPO"
          :items-per-page="-1"
          hide-default-footer
          class="elevation-0 custom-action-icon"
          no-data-text="There are currently no pending fabric orders"
        >
          <!-- <template v-slot:[`item.createdBy`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="28" class="mr-2" v-on="on">
                  <img
                    alt="Avatar"
                    :src="item.createdBy"
                    class="img-optimize"
                  />
                </v-avatar>
              </template>
              <span
                >{{ item.createdByFirstName }}
                {{ item.createdByLastName }}</span
              >
            </v-tooltip>
          </template> -->

          <template v-slot:[`item.createdDate`]="{ item }">
            {{ item.createdDate | twoformatyear1 }}
          </template>
          <template v-slot:[`item.source`]="{ item }">
            {{ item.fabricSource.name }}
          </template>
          <template v-slot:[`item.noFabrics`]="{ item }">
            {{ item.count }}
          </template>
          <template v-slot:[`item.shipTo`]="{ item }">
            {{ item.manufacturer.showName }}
          </template>
          <template v-slot:[`item.note`]="{ item }">
            <div class="show-note">{{ item.note }}</div>
          </template>
          <template v-slot:[`item.autoSendDate`]="{ item }">
            <span v-if="item.autoSendDate">
              {{ new Date(item.autoSendDate) | twoformatyear1 }}
            </span>
            <span v-else>Manual send required</span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu left offset-x>
              <template v-slot:activator="{ on: onMenu }">
                <v-btn
                  icon
                  :small="$vuetify.breakpoint.smAndUp"
                  class="float-right"
                  v-on="onMenu"
                >
                  <v-icon size="20">mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-list dense class="py-0" style="font-weight: 400 !important">
                  <v-list-item class="pl-4 pr-10" @click="sendNow(item)">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-email-fast-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Send Now</v-list-item-title>
                  </v-list-item>

                  <v-list-item
                    class="pl-4 pr-10"
                    @click="showAddNoteModal(item)"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-text-box-plus-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Add Note</v-list-item-title>
                  </v-list-item>

                  <v-list-item class="pl-4 pr-10" @click="viewFabrics(item)">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-list-box-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title
                      >Lookup Fabrics in Order</v-list-item-title
                    >
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="headline pt-8 pb-7">Fabrics</v-card-title>
      <v-card-text
        :class="
          $vuetify.breakpoint.smAndUp ? 'align-center' : 'd-flex-row mb-4'
        "
        class="d-flex pb-0"
      >
        <v-text-field
          placeholder="Search Fabrics"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:220px' : ''"
        ></v-text-field>
        <v-btn elevation="1" @click="$refs.orderOneOffModal.open()" class="ml-2"
          ><v-icon size="16" left>mdi-plus</v-icon>Order Fabric</v-btn
        >
      </v-card-text>
      <v-card-text class="pt-2">
        <v-data-table
          :fields="'Date'"
          :headers="fabricHeaders"
          :items="purchasedFabrics"
          :items-per-page="25"
          :search="search"
          class="elevation-0 custom-action-icon"
          no-data-text="There are currently no pending fabrics. Fabrics can be ordered from the Order screen by clicking the 'Select for Production' button."
        >
          <template v-slot:[`item.added`]="{ item }">
            {{ item.createdDate | twoformatyear1 }}
          </template>
          <template v-slot:[`item.status`]="{ item }">
            <v-chip
              small
              label
              v-if="item.status == 'Pending'"
              color="orange darken-1"
              dark
              >Pending</v-chip
            >
            <v-chip
              small
              label
              v-else-if="item.status == 'Hold'"
              color="grey darken-2"
              dark
              >Hold</v-chip
            >
            <v-chip
              x-small
              label
              v-else-if="item.status == 'Sent'"
              color="#a5bfbb"
              dark
              >Submitted</v-chip
            >
            <v-chip
              x-small
              label
              v-else-if="item.status == 'Confirmed'"
              color="#4e847e"
              dark
              >Confirmed</v-chip
            >

            <!-- <div class="d-flex align-center" v-if="item.status == 'Pending'">
              <v-icon color="orange" size="18" class="mr-1"
                >mdi-clock-time-four</v-icon
              >
              Pending
            </div> -->
            <!-- <div
              class="d-flex align-center"
              v-else-if="item.status == 'Ordered'"
            >
              <v-icon color="green" size="18" class="mr-1"
                >mdi-check-circle</v-icon
              >
              Ordered 3/24/22
            </div> -->
            <!-- <div class="d-flex align-center" v-else-if="item.status == 'Hold'">
              <v-icon color="grey darken-1" size="18" class="mr-1"
                >mdi-pause-circle</v-icon
              >
              On Hold
            </div> -->

            <!-- <div class="d-flex align-center" v-else-if="item.status == 'Sent'">
              <v-icon color="green" size="18" class="mr-1">mdi-check</v-icon>
              Sent {{ new Date(item.sendDate) | twoformatyear1 }}
            </div>
            <div
              class="d-flex align-center"
              v-else-if="item.status == 'Confirmed'"
            >
              <v-icon color="green" size="18" class="mr-1">
                mdi-check-all
              </v-icon>
              Sent {{ new Date(item.sendDate) | twoformatyear1 }}
              <v-tooltip slot="append" top max-width="200">
                <template v-slot:activator="{ on }">
                  <v-chip
                    v-on="on"
                    label
                    small
                    outlined
                    color="success"
                    class="ml-2"
                    >Confirmed</v-chip
                  >
                </template>
                <span>This order has been confirmed.</span>
              </v-tooltip>
            </div> -->
          </template>
          <template v-slot:[`item.sentDate`]="{ item }">
            <div v-if="item.status !== 'Pending' && item.status !== 'Hold'">
              {{ new Date(item.sendDate) | twoformatyear1 }}
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu left offset-x>
              <template v-slot:activator="{ on: onMenu }">
                <v-btn
                  icon
                  :small="$vuetify.breakpoint.smAndUp"
                  class="float-right"
                  v-on="onMenu"
                >
                  <v-icon size="20">mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-list dense class="py-1">
                  <v-list-item
                    v-if="item.garment && item.garment.order"
                    class="pl-4 pr-10"
                    @click="goToOrder(item)"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-arrow-right-thin</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Go to order</v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    class="pl-4 pr-10"
                    @click="showEditQuantityModal(item)"
                    v-if="item.status == 'Pending'"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-plus-minus-variant</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Adjust length</v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    class="pl-4 pr-10"
                    @click="placeHold(item)"
                    v-if="item.status == 'Hold' || item.status == 'Pending'"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19" v-if="item.status == 'Hold'"
                        >mdi-play-circle-outline</v-icon
                      >
                      <v-icon size="19" v-else>mdi-pause-circle-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>
                      {{
                        item.status == "Hold" ? "Remove hold" : "Place on hold"
                      }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    class="pl-4 pr-10"
                    @click="markAsConfirmed(item)"
                    v-if="item.status == 'Sent' && item.status != 'Confirmed'"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-check-all</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Mark as confirmed</v-list-item-title>
                  </v-list-item>
                  <v-divider class="py-1" />
                  <v-list-item
                    class="pl-4 pr-10"
                    @click="deletePurchasedFabric(item)"
                    v-if="item.status != 'Sent' && item.status != 'Confirmed'"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="17" color="error"
                        >mdi-trash-can-outline</v-icon
                      >
                    </v-list-item-icon>
                    <v-list-item-title class="error--text"
                      >Delete fabric</v-list-item-title
                    >
                  </v-list-item>
                  <v-list-item
                    class="pl-4 pr-10"
                    @click="deletePurchasedFabric(item)"
                    v-else-if="
                      $auth.isStoreOwner ||
                      $auth.isStoreAdmin ||
                      $auth.isGlobalAdmin
                    "
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="17" color="error"
                        >mdi-trash-can-outline</v-icon
                      >
                    </v-list-item-icon>
                    <v-list-item-title class="error--text"
                      >Delete fabric (Admin)</v-list-item-title
                    >
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <order-one-off-modal ref="orderOneOffModal" @fetch-data="fetchFabricPOs" />
    <add-note-modal ref="addNoteModal" />
    <dialog-delete-item
      :item="'fabric order'"
      :isLoading="loadingRemove"
      @remove="doDeleteFabricSource()"
      ref="removeModal"
    />
    <dialog-edit-fabric-quantity
      ref="editFabricQuantityModal"
      :fsUnits="fsUnits"
      @updated="fetchFabricPOs"
    />
  </v-container>
</template>

<script>
import AddNoteModal from "@/components/store/admin-settings/fabric-pos/AddNoteModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import DialogEditFabricQuantity from "@/components/store/DialogEditFabricQuantity.vue";
import OrderOneOffModal from "@/components/store/fabric-orders/OrderOneOffModal.vue";
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
export default {
  name: "FabricOrders",
  components: {
    AddNoteModal,
    DialogDeleteItem,
    DialogEditFabricQuantity,
    OrderOneOffModal,
  },
  filters,
  async created() {
    await this.fetchFabricPOs();
    await this.fetchFsUnits();
  },
  data() {
    return {
      fabricPOs: [],
      purchasedFabrics: [],
      fsUnits: [],
      poHeaders: [
        { text: "Generated", value: "createdDate" },
        { text: "PO #", value: "aliasId" },
        { text: "Supplier", value: "source" },
        { text: "Fabrics", value: "noFabrics" },
        { text: "Ship To", value: "shipTo" },
        { text: "Note", value: "note", width: "300px" },
        { text: "Auto-Send", value: "autoSendDate" },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "100px",
        },
      ],
      fabricHeaders: [
        { text: "Added", value: "added" },
        { text: "Customer", value: "customer" },
        { text: "Garment #", value: "garmentName" },
        { text: "Supplier", value: "fabric_source" },
        { text: "Fabric #", value: "number" },
        { text: "Description", value: "description" },
        { text: "Length", value: "quantity" },
        { text: "PO #", value: "aliasId" },
        {
          text: "Status",
          value: "status",
          // width: "164px",
        },
        {
          text: "Submit Date",
          value: "sentDate",
          // width: "164px",
        },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "40px",
        },
      ],

      search: "",
      curPurchasedFabric: null,
      loadingRemove: false,
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    filteredFabricPO() {
      return this.fabricPOs.filter((fabricPO) => {
        return fabricPO.sendDate == null;
      });
    },
  },
  methods: {
    ...mapActions({
      fetchCustomerWithNoLoading: "customer/fetchCustomerWithNoLoading",
    }),
    init() {
      this.curPurchasedFabric = null;
      this.fabricPOs = [];
      this.purchasedFabrics = [];
    },
    async fetchFabricPOs() {
      try {
        this.init();
        const resp = await this.$http.get(
          `/fabric-po/get-fabric-po/${this.storeId}`
        );
        const { fabricPOs, garmentNames } = resp.data;
        const [unlockedNames, lockedNames] = garmentNames;
        fabricPOs.forEach((fabricPO) => {
          const manu = fabricPO.manufacturer;
          if (manu) {
            manu.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                manu["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          }
          fabricPO.createdDate = new Date(fabricPO.createdDate);
          fabricPO.aliasId = `${this.storeId}${fabricPO.aliasId}`;
          fabricPO.count = 0;
          const fsItems =
            fabricPO.fabricSource.fabricSourceForStoresSelected || [];
          const fsStore = fsItems.find((el) => el.store.id === this.storeId);
          fabricPO.purchasedFabrics.forEach((purchasedFabric) => {
            purchasedFabric.createdDate = new Date(purchasedFabric.createdDate);
            purchasedFabric.sendDate = fabricPO.sendDate;
            purchasedFabric.aliasId = fabricPO.aliasId;
            if (purchasedFabric.garment) {
              purchasedFabric.customer =
                purchasedFabric.garment.order.customer.firstName +
                " " +
                purchasedFabric.garment.order.customer.lastName;
            } else if (purchasedFabric.customer) {
              purchasedFabric.customer =
                purchasedFabric.customer.firstName +
                " " +
                purchasedFabric.customer.lastName;
            }
            purchasedFabric.fabric_source = fabricPO.fabricSource.name;
            purchasedFabric.fabricSourceId = fabricPO.fabricSource.id;
            if (fsStore) {
              if (fsStore.unit != fsStore.targetUnit) {
                if (!fsStore.unit) {
                  purchasedFabric.quantity = purchasedFabric.quantity * 0.9144;
                } else {
                  purchasedFabric.quantity = purchasedFabric.quantity * 1.09361;
                }
              }
              purchasedFabric.quantity = +purchasedFabric.quantity;
              if (isNaN(purchasedFabric.quantity)) {
                purchasedFabric.quantity = 0;
              }
              if (fsStore.targetUnit) {
                purchasedFabric.quantity = `${purchasedFabric.quantity.toFixed(
                  1
                )} m`;
              } else {
                purchasedFabric.quantity = `${purchasedFabric.quantity.toFixed(
                  2
                )} yd`;
              }
            }
            const garment = purchasedFabric.garment;
            if (garment) {
              if (garment.garmentStatus === "locked") {
                const locked = lockedNames.find(
                  (el) => el.garment.id == garment.id
                );
                if (locked) {
                  purchasedFabric.garmentName = locked.value;
                }
              } else {
                const unlocked = unlockedNames.find(
                  (el) => el.garment.id == garment.id
                );
                if (unlocked) {
                  purchasedFabric.garmentName = unlocked.value;
                }
              }
            } else {
              purchasedFabric.garmentName = purchasedFabric.garmentNumber;
            }
          });
          this.purchasedFabrics.push(...fabricPO.purchasedFabrics);
        });
        this.fabricPOs = fabricPOs;
        this.calcFabricsCount();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchFsUnits() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/fabric-sources/select-for-unit/${vm.storeId}`
        );
        resp.data.sort((fs1, fs2) => {
          if (fs1.name > fs2.name) {
            return -1;
          } else if (fs1.name < fs2.name) {
            return 1;
          }
          return 0;
        });
        vm.fsUnits = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    showAddNoteModal(item) {
      this.$refs.addNoteModal.open(item);
    },
    viewFabrics(item) {
      this.search = `${item.aliasId}`;
      this.$forceUpdate();
    },
    async sendNow(item) {
      try {
        const resp = await this.$http.get(`/fabric-po/send-email/${item.id}`);

        if (resp.data != "email sent") {
          const obj = {
            message: "Failed to send email. " + resp.data,
            color: "error",
          };
          this.$root.openSnackbar(obj);
          return;
        }

        await this.fetchFabricPOs();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async placeHold(item) {
      try {
        const resp = await this.$http.put(
          `/fabric-po/update-status/${item.id}`
        );

        if (resp.data == "failed") {
          const obj = {
            message: "Failed to update the status",
            color: "error",
          };
          this.$root.openSnackbar(obj);
          return;
        }
        if (resp.data == "Update") {
          await this.fetchFabricPOs();
        } else {
          item.status = resp.data;
          this.calcFabricsCount();
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    showEditQuantityModal(item) {
      this.$refs.editFabricQuantityModal.open(item);
    },
    deletePurchasedFabric(item) {
      this.curPurchasedFabric = item;
      this.$refs.removeModal.open();
    },
    async doDeleteFabricSource() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/fabric-po/purchased-fabric/${this.curPurchasedFabric.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        await vm.fetchFabricPOs();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
    },
    calcFabricsCount() {
      this.fabricPOs.forEach((fabricPO) => {
        fabricPO.count = 0;
        fabricPO.purchasedFabrics.forEach((purchasedFabric) => {
          if (purchasedFabric.status != "Hold") {
            fabricPO.count++;
          }
        });
      });
    },
    async goToOrder(purchasedFabric) {
      const { order } = purchasedFabric.garment;
      const customerId = order.customer.id;
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customerId
      ) {
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      } else {
        await this.fetchCustomerWithNoLoading({ customerId });
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      }
    },
    async markAsConfirmed(item) {
      try {
        const resp = await this.$http.put(
          `/fabric-po/mark-as-confirmed/${item.id}`
        );

        if (resp.data == "failed") {
          const obj = {
            message: "Failed to update the status",
            color: "error",
          };
          this.$root.openSnackbar(obj);
          return;
        }
        if (resp.data == "Update") {
          await this.fetchFabricPOs();
        } else {
          item.status = resp.data;
          this.calcFabricsCount();
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>

<style lang="scss">
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 4px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}

.show-note {
  white-space: pre;
}
</style>
