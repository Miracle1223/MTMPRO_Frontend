<template>
  <v-container>
    <v-sheet>
      <v-card-title class="pt-2 headline">Orders</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0 pt-2"
      >
        <v-text-field
          placeholder="Search Orders"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:200px' : ''"
          autoCorrect="off"
          autoComplete="off"
          autofocus
        ></v-text-field>
        <v-btn
          color="primary"
          dark
          @click="$refs.DialogAddOrder.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? '' : 'mb-3'"
          class="ml-auto"
        >
          <v-icon dark left size="16">mdi-plus</v-icon>
          Add Order
        </v-btn>
      </v-card-text>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="items"
          :server-items-length="totalItems"
          :loading="tableLoading"
          :options.sync="tableOptions"
          :footer-props="{ itemsPerPageOptions: [10, 25, 50, 100] }"
          class="elevation-0 custom-action-icon"
          no-data-text="There are no orders. Create a customer record and click 'Add Order' to get started."
        >
          <template v-slot:[`item.orderNo`]="{ item }">
            <router-link :to="'/orders/' + storeId + '/' + item.aliasId">
              {{ orderNumber(item) }}
            </router-link>
          </template>
          <template v-slot:[`item.created`]="{ item }">
            <date-span :date="item.created" />
          </template>
          <template v-slot:[`item.createdBy`]="{ item }">
            {{ item.createdByFirstName }}
          </template>
          <template v-slot:[`item.notes`]="{ item }">
            <v-menu
              transition="slide-y-reverse-transition"
              offset-x
              max-width="380px"
              open-on-hover
              left
            >
              <template v-slot:activator="{ on }">
                <v-btn
                  small
                  text
                  v-on="on"
                  v-if="item.notes"
                  style="cursor: default"
                >
                  <v-icon left size="17" color="grey darken-1" class="mr-1">
                    mdi-text-long
                  </v-icon>
                  View Notes
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="notes-text pa-3">
                  <span v-html="item.notes"></span>
                </v-card-text>
              </v-card>
            </v-menu>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-icon
                  v-if="$vuetify.breakpoint.mdAndUp"
                  v-on="on"
                  class="mr-2 hover-icon"
                  size="17"
                  color="grey"
                  @click="navToOrderDetailNewTab(item, item.customer)"
                >
                  mdi-open-in-new
                </v-icon>
              </template>
              <span>Open in new tab</span>
            </v-tooltip>
            <v-btn
              small
              elevation="1"
              @click="navToOrderDetail(item, item.customer)"
              class="float-right"
              :block="$vuetify.breakpoint.smAndDown"
            >
              View Order
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-sheet>
    <DialogAddOrder ref="DialogAddOrder" />
  </v-container>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import DialogAddOrder from '@/components/store/DialogAddOrder';
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';

  const SORT_FIELD_MAP = {
    created: 'createdDate',
    orderNo: 'aliasId',
    user: 'customerName',
    garments: 'garmentCount',
  };

  export default {
    name: 'Orders',
    components: {
      DialogAddOrder,
    },
    filters,
    created() {
      this.fetchOrders();
    },
    data() {
      return {
        headers: [
          { text: 'Order Date', value: 'created', width: '120px' },
          { text: 'Customer', value: 'user' },
          { text: 'Order #', value: 'orderNo' },
          { text: 'Rep', value: 'createdBy', sortable: false },
          { text: 'Garments', value: 'garments' },
          { text: 'Notes', value: 'notes', sortable: false },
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
        searchTimer: null,
        tableLoading: false,
        totalItems: 0,
        tableOptions: {
          page: 1,
          itemsPerPage: 25,
          sortBy: ['created'],
          sortDesc: [true],
        },
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
      items() {
        return this.orders.map((item) => ({
          id: item.id,
          created: item.createdDate,
          reference: item.reference || 'N/A',
          garments:
            item.garmentCount !== undefined
              ? item.garmentCount
              : item.garments
              ? item.garments.length
              : 0,
          user: filters.name(item.customer),
          customer: item.customer,
          createdBy: item.storeUserPicture,
          aliasId: item.aliasId,
          createdByFirstName: item.storeUserFirstName,
          createdByLastName: item.storeUserLastName,
          notes: item.note,
          orderNo: `${this.storeId}${item.aliasId}`,
        }));
      },
    },
    watch: {
      search(val) {
        clearTimeout(this.searchTimer);
        this.searchTimer = setTimeout(() => {
          this.tableOptions = { ...this.tableOptions, page: 1 };
          this.fetchOrders();
        }, 350);
      },
      tableOptions: {
        deep: true,
        handler() {
          this.fetchOrders();
        },
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading',
      }),
      orderNumber(item) {
        return this.storeId + item.aliasId;
      },
      async fetchOrders() {
        const vm = this;
        const { page, itemsPerPage, sortBy, sortDesc } = vm.tableOptions;
        const sortField = SORT_FIELD_MAP[sortBy[0]] || 'createdDate';
        const sortOrder = sortDesc[0] === false ? 'ASC' : 'DESC';

        vm.tableLoading = true;
        try {
          const resp = await vm.$http.get(
            `/orders/store/${parseInt(vm.storeId)}/paginated`,
            {
              params: {
                page,
                limit: itemsPerPage,
                ...(vm.search && vm.search.trim()
                  ? { search: vm.search.trim() }
                  : {}),
                sortBy: sortField,
                sortOrder,
              },
            }
          );
          vm.orders = resp.data.data;
          vm.totalItems = resp.data.total;
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.tableLoading = false;
        }
      },
      async navToOrderDetail(order, customer) {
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
  tbody tr {
    .hover-icon {
      opacity: 0;
      margin-top: 4px;
    }

    &:hover .hover-icon {
      opacity: 1;
    }
  }
</style>
