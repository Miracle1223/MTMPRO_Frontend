<template>
  <div>
    <v-container>
      <v-card flat>
        <v-card-title class="headline pb-0">Issues</v-card-title>
        <v-card-text class="pt-0 pb-2">
          There are currently 8 open issues
        </v-card-text>
        <v-card-text
          :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
          class="pb-2"
        >
          <v-btn
            color="primary"
            @click="$refs.DialogAddOrder.open()"
            :block="$vuetify.breakpoint.xs"
            :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
            class="elevation-0"
          >
            <v-icon dark left size="17">mdi-plus</v-icon>
            Add Issue
          </v-btn>
          <v-text-field
            placeholder="Search Orders"
            v-model="search"
            outlined
            hide-details
            prepend-inner-icon="mdi-magnify"
            dense
            :style="$vuetify.breakpoint.smAndUp ? 'max-width:200px' : ''"
          ></v-text-field>
          <v-autocomplete
            label="Sort By"
            v-model="sortCriteria"
            :items="sortOptions"
            outlined
            dense
            style="max-width: 200px"
            hide-details
            class="ml-6"
          ></v-autocomplete>
          <a class="ml-auto">View Resolved Issues</a>
        </v-card-text>
      </v-card>
    </v-container>
    <v-container fluid class="background">
      <v-container>
        <!-- this card needs to be a component, and we will later the user to open cards individually. -->
        <v-card v-for="(item, index) in items" :key="index" class="mb-10 mx-6">
          <div class="d-flex flex-row align-center px-6">
            <!-- <div style="width: 100px"> -->
            <!-- urgency button -->
            <!-- </div> -->
            <v-card-title class="px-0 pb-0">
              {{ item.customerFiltered }}
            </v-card-title>
            <div class="ml-auto">
              <v-btn outlined small>Mark as Resolved</v-btn>
            </div>
          </div>
          <v-card-text class="d-flex flex-row pt-0">
            <div class="grey--text grey--darken-1">
              <v-icon color="grey" size="18">mdi-timer-outline</v-icon>
              4 days
            </div>
            <div class="grey--text grey--darken-2">
              <v-chip class="ml-3" x-small color="yellow darken-1" dark>
                Normal
              </v-chip>
            </div>
          </v-card-text>
          <v-card-text class="pb-6">
            <!-- issue Date -->
            <v-row>
              <v-col cols="12" md="4" class="pr-4">
                <v-list dense class="list-table pr-4">
                  <!-- issue type -->
                  <v-list-item>
                    <v-list-item-content
                      class="font-weight-bold field-name field-name"
                    >
                      Type
                    </v-list-item-content>
                    <v-list-item-content>
                      Fabric/Shipping/Measurements/Garment
                    </v-list-item-content>
                  </v-list-item>

                  <!-- Issue Date -->
                  <v-list-item>
                    <v-list-item-content class="font-weight-bold field-name">
                      Issue Date
                    </v-list-item-content>
                    <v-list-item-content>7/5/23</v-list-item-content>
                  </v-list-item>
                  <!-- Factory Request -->
                  <v-list-item>
                    <v-list-item-content class="font-weight-bold field-name">
                      Mfr Request
                    </v-list-item-content>
                    <v-list-item-content>Yes</v-list-item-content>
                  </v-list-item>
                  <!-- issue created by -->
                  <v-list-item>
                    <v-list-item-content
                      class="font-weight-bold field-name field-name"
                    >
                      Issue By
                    </v-list-item-content>
                    <v-list-item-content>
                      <div class="d-flex flex-row align-center">
                        <!-- <v-icon size="20" class="mr-2">mdi-menu-down</v-icon> -->
                        <v-avatar v-if="$vuetify.breakpoint.smAndUp" size="24">
                          <img :src="item.createdBy" class="img-optimize" />
                        </v-avatar>
                        <div class="ml-2">
                          Michael
                          <!-- {{ order.storeUserLastName }} -->
                        </div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                  <!-- issue assigned to -->
                  <v-list-item>
                    <v-list-item-content
                      class="font-weight-bold field-name field-name"
                    >
                      Assigned To
                    </v-list-item-content>
                    <v-list-item-content>
                      <div class="d-flex flex-row align-center">
                        <!-- <v-icon size="20" class="mr-2">mdi-menu-down</v-icon> -->
                        <v-avatar v-if="$vuetify.breakpoint.smAndUp" size="24">
                          <img :src="item.createdBy" class="img-optimize" />
                        </v-avatar>
                        <div class="ml-2">
                          George
                          <!-- {{ order.storeUserLastName }} -->
                        </div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                  <!-- Rep -->
                  <v-list-item>
                    <v-list-item-content
                      class="font-weight-bold field-name field-name"
                    >
                      Sales Rep
                    </v-list-item-content>
                    <v-list-item-content>
                      <div class="d-flex flex-row align-center">
                        <!-- <v-icon size="20" class="mr-2">mdi-menu-down</v-icon> -->
                        <v-avatar v-if="$vuetify.breakpoint.smAndUp" size="24">
                          <img :src="item.createdBy" class="img-optimize" />
                        </v-avatar>
                        <div class="ml-2">
                          Anthony
                          <!-- {{ order.storeUserLastName }} -->
                        </div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                  <!-- order -->
                  <v-list-item>
                    <v-list-item-content class="font-weight-bold field-name">
                      <div class="d-flex flex-row align-center">
                        Order #
                        <v-tooltip bottom max-width="200">
                          <template v-slot:activator="{ on, attrs }">
                            <v-icon
                              class="ml-2"
                              size="15"
                              color="grey lighten-1"
                              v-on="on"
                              v-bind="attrs"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          For internal reference only. This number not submitted
                          to any manufacturers.
                        </v-tooltip>
                      </div>
                    </v-list-item-content>
                    <v-list-item-content>
                      <router-link
                        :to="'/orders/' + storeId + '/' + item.aliasId"
                      >
                        {{ orderNumber(item) }}
                      </router-link>
                    </v-list-item-content>
                  </v-list-item>

                  <!-- garment number-->
                  <v-list-item>
                    <v-list-item-content
                      class="font-weight-bold field-name field-name"
                    >
                      Garment
                    </v-list-item-content>
                    <v-list-item-content>
                      <div class="d-flex flex-row align-center">
                        <div>2 Piece Suit</div>
                        <div class="text-sep">·</div>
                        <div>RGB1234-1</div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-col>
              <v-col cols="12" md="4" class="px-2">
                <v-card
                  :outlined="!isFocused"
                  :flat="isFocused"
                  :class="
                    ($vuetify.breakpoint.mdAndUp
                      ? 'ml-4'
                      : $vuetify.breakpoint.sm
                      ? 'ml-0'
                      : '') && !isFocused
                      ? 'hover-card-border'
                      : isFocused
                      ? 'tiptap-focus-div'
                      : ''
                  "
                  height="100%"
                >
                  <!-- When inactive -->
                  <div
                    v-show="!isFocused"
                    @click="focusNotes()"
                    class="notes-text"
                    style="height: 100%"
                  >
                    <v-card-text
                      style="max-height: 195px; overflow: auto"
                      class="custom-scroll pt-y"
                    >
                      <span v-html="notes ? notes : 'Issue Details'"></span>
                    </v-card-text>
                  </div>
                  <!-- When active -->
                  <div v-show="isFocused">
                    <tiptap-vuetify
                      :card-props="{ flat: true }"
                      ref="tipTap"
                      placeholder=""
                      :extensions="extensions"
                      v-model="notes"
                      @blur="saveNotes"
                    ></tiptap-vuetify>
                    <div style="position: absolute; bottom: 10px; left: 12px">
                      <v-btn small depressed color="primary" @click="saveNotes">
                        Save
                      </v-btn>
                    </div>
                  </div>
                </v-card>
              </v-col>
              <v-col cols="12" md="4">
                <v-card outlined>
                  <v-card-text
                    style="min-height: 230px; overflow-y: auto"
                    class="custom-scroll"
                  >
                    <v-btn small text block class="text-center mb-4 grey--text">
                      Load 2 previous comments...
                    </v-btn>

                    <!-- chat item -->
                    <div id="chat-item">
                      <div class="d-flex flex-row align-start">
                        <v-avatar v-if="$vuetify.breakpoint.smAndUp" size="24">
                          <img :src="item.createdBy" class="img-optimize" />
                        </v-avatar>
                        <div class="ml-2">
                          <div class="name">Michael Barone</div>
                          <div class="timestamp grey--text">
                            6/3/23 at 12:45pm
                          </div>
                        </div>
                      </div>
                      <div class="mt-1 comment">
                        Lorem ipsum dolor sit amet consectetur, adipisicing
                        elit. Blanditiis ullam saepe ratione repellendu.
                      </div>
                    </div>
                  </v-card-text>
                  <!-- text-box -->
                  <v-card-actions class="background d-flex flex-row align-top">
                    <v-textarea
                      outlined
                      dense
                      hide-details
                      label="Add a message"
                      no-resize
                      rows="1"
                      auto-grow
                    ></v-textarea>
                    <v-button icon class="ml-2">
                      <v-icon>mdi-send-circle-outline</v-icon>
                    </v-button>
                  </v-card-actions>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-container>
      <DialogAddOrder ref="DialogAddOrder" />
    </v-container>
  </div>
</template>

<script>
  import DialogAddOrder from '@/components/store/DialogAddOrder';
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/utils';
  export default {
    name: 'Orders',
    components: {
      DialogAddOrder,
    },
    created() {
      this.fetchAllOrders();
    },
    data() {
      return {
        headers: [
          { text: 'Info', value: 'issueInfo' },
          { text: 'Created By', value: 'createdBy' },
          { text: 'Order', value: 'orderNo' },
          { text: 'Garment #', value: '' },
          { text: 'Issue', value: 'issueSummary' },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '136px',
          },
        ],
        orders: [],
        search: '',
        sortCriteria: null,
        sortOptions: ['Oldest to Newest', 'Newest to Oldest', 'Urgent at Top'],
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
      items() {
        let items = [];
        if (this.orders.length) {
          this.orders.forEach((item) => {
            let obj = {};
            (obj.id = item.id),
              (obj.created = filters.filteredDate1(item.createdDate)),
              (obj.normalcreated = filters.normalDate(obj.created)),
              (obj.reference = item.reference ? item.reference : 'N/A'),
              (obj.garments = item.garments ? item.garments.length : 0);
            obj.customer = item.customer;
            obj.customerFiltered = filters.name(item.customer);

            obj.createdBy = item.storeUserPicture;
            obj.aliasId = item.aliasId;
            // obj.createdByName =
            //   item.storeUserFirstName + " " + item.storeUserLastName;
            obj.createdByFirstName = item.storeUserFirstName;
            obj.createdByLastName = item.storeUserLastName;
            obj.notes = item.note;
            obj.orderNo = `${this.storeId}${item.aliasId}`;
            items.push(obj);
          });
          items.sort((a, b) => {
            return (
              new Date(b.created).getTime() - new Date(a.created).getTime()
            );
          });
          return items;
        } else {
          return items;
        }
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading', // will setOngoingCustomer
      }),
      orderNumber(item) {
        const storeId = this.storeId;
        const aliasId = item.aliasId;
        return storeId + aliasId;
      },
      async fetchAllOrders() {
        const vm = this;
        vm.setLoading(true);
        try {
          const resp = await vm.$http.get(
            '/orders/store/' + parseInt(vm.storeId)
          );
          vm.orders = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.setLoading(false);
        }
      },
      async navToOrderDetail(order, customer) {
        // localStorage.setItem("orderId", order.id);
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer.id
        ) {
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer.id });
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        }
      },
      async navToOrderDetailNewTab(order, customer) {
        // localStorage.setItem("orderId", order.id);
        const ntLink = this.$router.resolve(
          `/orders/${this.storeId}/${order.aliasId}`
        );
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer.id
        ) {
          window.open(ntLink.href, '_blank');
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer.id });
          window.open(ntLink.href, '_blank');
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .second-recent {
    position: relative;
    max-height: 50px;
    overflow: hidden;
    &:before {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      left: 0;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 1) 0%,
        rgba(255, 255, 255, 0) 100%
      );
      z-index: 1;
    }
  }
  .name {
    color: rgba(0, 0, 0, 0.87);
    font-weight: 600;
    line-height: 0.9rem;
  }
  .timestamp {
    font-size: 0.75rem !important;
  }
  .comment {
    line-height: 1.2rem;
  }
  .v-list.list-table::v-deep {
    .v-list-item {
      padding-left: 0;
      padding-right: 0;
      &:not(:last-of-type) {
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
      }
    }
  }
  .hover-div {
    &:hover {
      background: $hover-row-background-color;
    }
  }
  .field-name {
    max-width: 30%;
  }
  .v-data-table::v-deep > .v-data-table__wrapper > table > tbody > tr > td {
    padding: 8px 0 !important;
  }
  .v-data-table::v-deep {
    tbody tr {
      > td {
        vertical-align: top;
      }
      .hover-icon {
        opacity: 0;
        margin-top: 4px;
      }
      &:hover .hover-icon {
        opacity: 1;
      }
    }
  }
</style>
