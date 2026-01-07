<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pt-2">Pending Purchase Orders</v-card-title>
      <v-card-text class="pt-2">
        <v-data-table
          :headers="poHeaders"
          :items="filteredFabricPO"
          :items-per-page="-1"
          hide-default-footer
          class="elevation-0 custom-action-icon"
          no-data-text="There are currently no pending fabric orders"
        >
          <template v-slot:[`item.createdDate`]="{ item }">
            <date-span :date="item.createdDate" />
          </template>
          <template v-slot:[`item.source`]="{ item }">
            {{ item.fabricSource.name }}
          </template>
          <template v-slot:[`item.noFabrics`]="{ item }">
            {{ item.pendingCount }}
          </template>
          <template v-slot:[`item.shipTo`]="{ item }">
            {{ item.manufacturer.name }}
          </template>
          <template v-slot:[`item.note`]="{ item }">
            <div class="show-note">{{ item.note }}</div>
          </template>
          <template v-slot:[`item.autoSendDate`]="{ item }">
            <span v-if="item.autoSendDate">
              <date-span :date="item.autoSendDate" />
            </span>
            <span v-else>Manual send required</span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu left offset-x>
              <template v-slot:activator="{ on: onMenu }">
                <v-btn @click="sendNow(item)" small class="mr-2" elevation="1">
                  Send
                </v-btn>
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
                  <!-- <v-list-item class="pl-4 pr-10" @click="sendNow(item)">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-email-fast-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Send Now</v-list-item-title>
                  </v-list-item> -->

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
                    <v-list-item-title>
                      Lookup Fabrics in Order
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="headline">Fabrics</v-card-title>
      <v-card-text
        :class="
          $vuetify.breakpoint.smAndUp ? 'align-center' : 'd-flex-row mb-4'
        "
        class="d-flex pb-2"
      >
        <v-btn
          color="primary"
          @click="$refs.orderOneOffModal.open()"
          class="mr-8"
          dark
        >
          <v-icon size="16" left>mdi-plus</v-icon>
          Order Fabric
        </v-btn>
        <v-text-field
          placeholder="Search Fabrics"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:220px' : ''"
          clearable
        ></v-text-field>
      </v-card-text>
      <v-card-text>
        <v-data-table
          :fields="'Date'"
          :headers="fabricHeaders"
          :items="purchasedFabrics"
          :items-per-page="25"
          :search="search"
          class="elevation-0 custom-action-icon"
          no-data-text="There are currently no pending fabrics. Fabrics can be ordered from the Order screen by clicking the 'Select for Production' button."
        >
          <template v-slot:[`item.createdDate`]="{ item }">
            <date-span :date="item.createdDate" />
          </template>
          <template v-slot:[`item.status`]="{ item }">
            <v-chip
              x-small
              label
              v-if="item.status == 'Pending'"
              color="orange darken-1"
              dark
              class="px-2"
            >
              Pending
            </v-chip>
            <v-chip
              x-small
              label
              v-else-if="item.status == 'Hold'"
              color="grey darken-2"
              dark
              class="px-2"
            >
              Hold
            </v-chip>
            <v-chip
              x-small
              label
              v-else-if="item.status == 'Sent'"
              color="#a5bfbb"
              dark
              class="px-2"
            >
              Submitted
            </v-chip>
            <v-chip
              x-small
              label
              v-else-if="item.status == 'Confirmed'"
              color="#4e847e"
              dark
              class="px-2"
            >
              Confirmed
            </v-chip>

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
              Sent {{ new Date(item.sendDate) }}
            </div>
            <div
              class="d-flex align-center"
              v-else-if="item.status == 'Confirmed'"
            >
              <v-icon color="green" size="18" class="mr-1">
                mdi-check-all
              </v-icon>
              Sent {{ new Date(item.sendDate) }}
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
          <template v-slot:[`item.sendDate`]="{ item }">
            <div
              v-if="
                item.status !== 'Pending' &&
                item.status !== 'Hold' &&
                item.sendDate
              "
            >
              <date-span :date="item.sendDate" />
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <div class="d-flex align-center justify-end w-100">
              <v-btn
                @click="showEditQuantityModal(item)"
                v-if="item.status == 'Pending'"
                class="mr-2"
                small
              >
                <v-icon size="17" left>mdi-plus-minus-variant</v-icon>
                Quantity
              </v-btn>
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
                      :disabled="!item.garment || !item.garment.order"
                      class="pl-4 pr-10"
                      @click="goToOrder(item)"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon
                          size="18"
                          :disabled="!item.garment || !item.garment.order"
                        >
                          mdi-arrow-right-thin
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Go to Order</v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      class="pl-4 pr-10"
                      @click="placeHold(item)"
                      v-if="item.status == 'Hold' || item.status == 'Pending'"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19" v-if="item.status == 'Hold'">
                          mdi-play-circle-outline
                        </v-icon>
                        <v-icon size="19" v-else>
                          mdi-pause-circle-outline
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>
                        {{
                          item.status == 'Hold'
                            ? 'Remove hold'
                            : 'Place on Hold'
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
                      <v-list-item-title>Mark as Confirmed</v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      :disabled="!item.garment || !item.garment.order"
                      @click="viewForm(item)"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon
                          size="19"
                          :disabled="!item.garment || !item.garment.order"
                        >
                          mdi-file-eye-outline
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Preview PDF</v-list-item-title>
                    </v-list-item>
                    <v-divider class="py-1" />
                    <v-list-item
                      class="pl-4 pr-10"
                      @click="deletePurchasedFabric(item)"
                      v-if="item.status != 'Sent' && item.status != 'Confirmed'"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="17" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title class="error--text">
                        Delete Fabric
                      </v-list-item-title>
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
                        <v-icon size="17" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title class="error--text">
                        Delete Fabric
                      </v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </div>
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
    <review-and-lock
      :loading="loadingRLModal"
      :garment="garment"
      :fields="fields"
      :gtfsData="gtfsData"
      :order="order"
      :viewReport="viewReport"
      :fabric="fabric"
      :fabric2="fabric2"
      @done="handleReviewAndLock"
      @closeDownloadModal="closeDownloadModal"
      ref="reviewAndLock"
      @modalhide="$emit('softreset')"
    />
    <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
  </v-container>
</template>

<script>
  import AddNoteModal from '@/components/store/admin-settings/fabric-pos/AddNoteModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import DialogEditFabricQuantity from '@/components/store/DialogEditFabricQuantity.vue';
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';
  import OrderOneOffModal from '@/components/store/fabric-orders/OrderOneOffModal.vue';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import { mapGetters, mapActions } from 'vuex';
  import { filters, trimZero } from '@/utils/filters';
  export default {
    name: 'FabricOrders',
    components: {
      AddNoteModal,
      DialogDeleteItem,
      DialogEditFabricQuantity,
      OrderOneOffModal,
      ReviewAndLock,
      DownloadPdfSnack,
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
          { text: 'Generated', value: 'createdDate' },
          { text: 'PO #', value: 'aliasId' },
          { text: 'Supplier', value: 'source' },
          { text: 'Fabrics', value: 'noFabrics' },
          { text: 'Ship To', value: 'shipTo' },
          { text: 'Note', value: 'note', width: '150px' },
          { text: 'Auto-Send', value: 'autoSendDate' },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '110px',
          },
        ],
        fabricHeaders: [
          { text: 'Added', value: 'createdDate' },
          { text: 'Customer', value: 'customer' },
          { text: 'Garment #', value: 'garmentName' },
          // { text: "Type", value: "garmentType" },
          { text: 'Supplier', value: 'fabric_source' },
          { text: 'Fabric #', value: 'number' },
          { text: 'Description', value: 'description' },
          { text: 'Length', value: 'quantity1' },
          { text: 'Manufacturer', value: 'manufacturerName' },
          { text: 'PO #', value: 'aliasId' },
          {
            text: 'Status',
            value: 'status',
            // width: "164px",
          },
          {
            text: 'Send Date',
            value: 'sendDate',
            // width: "164px",
          },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '40px',
          },
        ],

        search: '',
        curPurchasedFabric: null,
        loadingRemove: false,
        ReviewLockParam: {
          openModal: true,
          action: '',
        },
        garment: {
          lockedData: {},
          order: {},
        },
        order: {},
        fields: {},
        loadingRLModal: false,
        gtfsData: [],
        viewReport: [],
        fabric: {
          fabric_image: '',
          fabric_source: '',
          fabric_number: '',
          fabric_description: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric2: {
          fabric_image: '',
          fabric_source: '',
          fabric_number: '',
          fabric_description: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
      filteredFabricPO() {
        const filteredFabricPO = this.fabricPOs;
        filteredFabricPO.forEach((fabricPO) => {
          fabricPO.pendingCount = fabricPO.purchasedFabrics.filter(
            (p) => p.status === 'Pending'
          ).length;
        });
        return this.fabricPOs.filter((fabricPO) => {
          return fabricPO.sendDate == null;
        });
      },
    },
    methods: {
      ...mapActions({
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading',
      }),
      init() {
        this.curPurchasedFabric = null;
        this.fabricPOs = [];
        this.purchasedFabrics = [];
      },
      async fetchFabricPOs(isReload = true) {
        try {
          if (isReload) {
            this.init(isReload);
          }
          const resp = await this.$http.get(
            `/fabric-po/get-fabric-po/${this.storeId}`
          );
          const { fabricPOs, garmentNames, fsToStoreSelected } = resp.data;
          const [unlockedNames, lockedNames] = garmentNames;
          const purchasedFabrics = [];
          fabricPOs.forEach((fabricPO) => {
            fabricPO.createdDate = new Date(fabricPO.createdDate);
            fabricPO.aliasId = `${this.storeId}${fabricPO.aliasId}`;
            fabricPO.count = 0;
            // const fsItems =
            //   fabricPO.fabricSource.fabricSourceForStoresSelected || [];
            const fsStore = fsToStoreSelected.find(
              (el) => el.fabricSource.id === fabricPO.fabricSource.id
            );
            fabricPO.purchasedFabrics.forEach((purchasedFabric) => {
              purchasedFabric.createdDate = new Date(
                purchasedFabric.createdDate
              );
              if (fabricPO.sendDate) {
                purchasedFabric.sendDate = new Date(fabricPO.sendDate);
              }
              purchasedFabric.aliasId = fabricPO.aliasId;
              purchasedFabric.manufacturerName = fabricPO.manufacturer.name;
              if (purchasedFabric.garment) {
                purchasedFabric.customer =
                  purchasedFabric.garment.order.customer.firstName +
                  ' ' +
                  purchasedFabric.garment.order.customer.lastName;
                purchasedFabric.garment.customer_id =
                  purchasedFabric.garment.order.customer.id;
              } else if (purchasedFabric.customer) {
                purchasedFabric.customer =
                  purchasedFabric.customer.firstName +
                  ' ' +
                  purchasedFabric.customer.lastName;
              }
              purchasedFabric.fabric_source = fabricPO.fabricSource.name;
              purchasedFabric.fabricSourceId = fabricPO.fabricSource.id;
              this.convertToUnit(purchasedFabric, fsStore);
              const garment = purchasedFabric.garment;
              if (garment) {
                if (garment.garmentStatus === 'locked') {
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
            purchasedFabrics.push(...fabricPO.purchasedFabrics);
          });
          this.fabricPOs = fabricPOs;
          purchasedFabrics.sort((pf1, pf2) => {
            return pf2.createdDate.getTime() - pf1.createdDate.getTime();
          });
          this.purchasedFabrics = purchasedFabrics;
          this.calcFabricsCount();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      convertToUnit(purchasedFabric, fsStore) {
        purchasedFabric.quantity1 = purchasedFabric.quantity;
        if (fsStore) {
          purchasedFabric.targetUnit = fsStore.targetUnit;
          if (fsStore.unit != fsStore.targetUnit) {
            if (!fsStore.unit) {
              purchasedFabric.quantity1 = purchasedFabric.quantity1 * 0.9144;
            } else {
              purchasedFabric.quantity1 = purchasedFabric.quantity1 * 1.09361;
            }
          }
          purchasedFabric.quantity1 = +purchasedFabric.quantity1;
          if (isNaN(purchasedFabric.quantity1)) {
            purchasedFabric.quantity1 = 0;
          }
          if (fsStore.targetUnit) {
            purchasedFabric.quantity1 = `${trimZero(
              purchasedFabric.quantity1.toFixed(1)
            )} m`;
          } else {
            purchasedFabric.quantity1 = `${trimZero(
              purchasedFabric.quantity1.toFixed(3)
            )} yd`;
          }
        } else {
          purchasedFabric.quantity1 = trimZero(purchasedFabric.quantity1);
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
            color: 'error',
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

          if (resp.data != 'email sent') {
            const obj = {
              message: 'Failed to send email. ' + resp.data,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }

          await this.fetchFabricPOs(false);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async placeHold(item) {
        try {
          const resp = await this.$http.put(
            `/fabric-po/update-status/${item.id}`
          );

          if (resp.data == 'failed') {
            const obj = {
              message: 'Failed to update the status',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }
          if (resp.data == 'Update') {
            await this.fetchFabricPOs();
          } else {
            item.status = resp.data;
            this.calcFabricsCount();
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.fetchFabricPOs();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            if (purchasedFabric.status != 'Hold') {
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

          item.status = 'Confirmed';
          this.calcFabricsCount();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchFabricSourceInfo(garmentId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${garmentId}`
          );

          const { first, second } = resp.data;

          if (first) {
            this.fabric.fabric_source = first.id;
            this.fabric.fabric_unit = first.fabric_unit;
            this.fabric.fabric_target_unit = first.fabric_target_unit;
            this.fabric.isStockFabric = first.isStockFabric;
          } else {
            this.fabric.fabric_source = 0;
            this.fabric.isStockFabric = false;
          }

          if (second) {
            this.fabric2.fabric_source = second.id;
            this.fabric2.fabric_unit = second.fabric_unit;
            this.fabric2.fabric_image = second.fabric_image;
            this.fabric2.fabric_number = second.fabric_number;
            this.fabric2.fabric_description = second.fabric_description;
            this.fabric2.fabric_length = second.fabric_length;
            this.fabric2.fabric_target_unit = second.fabric_target_unit;
            this.fabric2.isStockFabric = second.isStockFabric;
            this.secondFabric = true;
          } else {
            this.fabric2.fabric_source = 0;
            this.fabric2.fabric_unit = 0;
            this.fabric2.fabric_target_unit = 0;
            this.fabric2.fabric_image = '';
            this.fabric2.fabric_number = '';
            this.fabric2.fabric_description = '';
            this.fabric2.fabric_length = '';
            this.fabric2.isStockFabric = false;
            this.secondFabric = false;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async viewForm(param) {
        const vm = this;
        try {
          await vm.fetchFabricSourceInfo(param.garment.id);
          const resp = await vm.$http.get(
            `garment/store/${vm.storeId}/${param.garment.id}`
          );
          vm.ReviewLockParam = {
            openModal: true,
            action: 'viewForm',
          };
          const garment = resp.data;
          garment.customer_id = garment.order.customer.id;
          vm.garment = resp.data;
          vm.openReviewLock(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async openReviewLock(item) {
        const vm = this;

        await this.handleUpdateOngoingCustomer(item.customer_id);
        if (vm.garment.garmentStatus === 'locked') {
          const manufacturerID = {
            id: '',
          };
          if (item.form && item.form.manufacturer) {
            manufacturerID.id = item.form.manufacturer.id;
          } else {
            manufacturerID.id = item.manufacturerId;
          }
          const data = await vm.getFieldsData(manufacturerID);
          vm.viewReport = data;
          vm.fields = [];
          vm.gtfsData = [];
        } else {
          const data = await vm.getFieldsData(item.form.manufacturer);
          vm.fields = data;
          const gtfs = await vm.getGTFS();
          vm.gtfsData = gtfs;
          vm.viewReport = [];
        }

        vm.order = {
          storeUserFirstName: item.storeUserFirstName,
        };

        vm.$nextTick(async () => {
          if (vm.ReviewLockParam.openModal) {
            setTimeout(() => {
              vm.$refs.reviewAndLock.open();
            }, 0);
          } else {
            if (vm.ReviewLockParam.action === 'download') {
              vm.$refs.downloadPdfSnack.open();
              vm.$refs.reviewAndLock.print('orderCard'); //HERE
            } else if (vm.ReviewLockParam.action === 'lock') {
              await vm.$refs.reviewAndLock.setBackBookendDesign();
              await vm.$refs.reviewAndLock.setItemGI();
              await vm.$refs.reviewAndLock.setFabricAndButton();
              await vm.$refs.reviewAndLock.setItemMeasurementBasicInfo();
              await vm.$refs.reviewAndLock.setUserGeneratedFormFields();
              await vm.$refs.reviewAndLock.setBackBookendMeasurements();
              setTimeout(() => {
                vm.$refs.reviewAndLock.lockGarment('orderCard');
              }, 0);
            }
          }
        });
      },
      async handleUpdateOngoingCustomer(customerId) {
        await this.fetchCustomerWithNoLoading({ customerId });
        await this.setAvailableMM();
      },
      async setAvailableMM() {
        const vm = this;
        vm.hardreload = false;
        let availableMMBookend = [];
        try {
          const resp = await vm.$http.get(
            `measurement/master/garment/${vm.ongoingCustomer.id}/${vm.storeId}/${vm.garment.id}`
          );
          if (vm.garment) {
            const setData = (gCardEl) => {
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.garmentType
              ) {
                resp.data.forEach((ogCustEl) => {
                  if (
                    ogCustEl.parentGarmentType !== null &&
                    ogCustEl.manufacturer !== null &&
                    ogCustEl.parentGarmentType.name.toLowerCase() ===
                      gCardEl.form.garmentType.name.toLowerCase() &&
                    ogCustEl.manufacturer.name ===
                      gCardEl.form.manufacturer.name
                  ) {
                    gCardEl['availableMM'] = ogCustEl;
                  } else if (
                    !ogCustEl.parentGarmentType &&
                    !ogCustEl.manufacturer
                  ) {
                    availableMMBookend.push(ogCustEl);
                    const uniqueData = availableMMBookend.filter(
                      (elem, index, self) =>
                        self.findIndex((t) => t.id == elem.id) === index
                    );
                    gCardEl['availableMMBookend'] = uniqueData;
                  }
                });
              }
              // composite garment
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.compositeGarmentType
              ) {
                gCardEl.form.compositeGarmentType.garmentTypeData.forEach(
                  (iterator) => {
                    resp.data.forEach((ogCustEl) => {
                      if (
                        ogCustEl.parentGarmentType &&
                        ogCustEl.manufacturer &&
                        ogCustEl.parentGarmentType.name.toLowerCase() ===
                          iterator.name.toLowerCase() &&
                        ogCustEl.manufacturer.name ===
                          gCardEl.form.manufacturer.name
                      ) {
                        iterator['availableMM'] = ogCustEl;
                      } else if (
                        !ogCustEl.parentGarmentType &&
                        !ogCustEl.manufacturer
                      ) {
                        availableMMBookend.push(ogCustEl);
                        const uniqueData = availableMMBookend.filter(
                          (elem, index, self) =>
                            self.findIndex((t) => t.id == elem.id) === index
                        );
                        iterator['availableMMBookend'] = uniqueData;
                      }
                    });
                  }
                );
              }
            };

            setData(vm.garment);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        setTimeout(() => {
          vm.hardreload = true;
        }, 100);
      },
      async getFieldsData(param) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/form/${this.storeId}/${vm.garment.id}/${param.id}`
          );
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async handleReviewAndLock(payload) {
        const vm = this;
        vm.loadingRLModal = true;
        try {
          const resp = await vm.$http.post('garment/lock-multiple', payload);
          const obj = {
            message: 'Garment locked',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.reviewAndLock.close();
          vm.$emit('reviewed');
          vm.$set(vm.garment, ['garmentStatus'], 'locked');
          vm.loadingRLModal = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.loadingRLModal = false;
        }
      },
      closeDownloadModal() {
        this.$refs.downloadPdfSnack.close();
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
