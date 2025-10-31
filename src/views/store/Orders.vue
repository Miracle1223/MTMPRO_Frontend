<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pt-2">Orders</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-2"
      >
        <v-btn
          color="primary"
          dark
          @click="$refs.DialogAddOrder.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-8' : 'mb-3'"
        >
          <v-icon dark left size="16">mdi-plus</v-icon>
          Add Order
        </v-btn>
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
        ></v-text-field>
      </v-card-text>
      <v-card-text>
        <v-data-table
          :fields="'Date'"
          :headers="headers"
          :items="items"
          :items-per-page="14"
          :search="search"
          sort-by="created"
          :sort-desc="true"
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
            <!-- <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="24" class="mr-2" v-on="on">
                  <img
                    alt="Avatar"
                    :src="item.createdBy"
                    class="img-optimize"
                  />
                </v-avatar>
              </template>
             
            </v-tooltip> -->
            {{ item.createdByFirstName }}
            <!-- {{ item.createdByLastName }} -->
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
    </v-card>
    <DialogAddOrder ref="DialogAddOrder" />
  </v-container>
</template>

<script>
  import DialogAddOrder from '@/components/store/DialogAddOrder';
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  export default {
    name: 'Orders',
    components: {
      DialogAddOrder,
    },
    filters,
    created() {
      this.fetchAllOrders();
    },
    data() {
      return {
        headers: [
          { text: 'Order Date', value: 'created', width: '120px' },
          { text: 'Customer', value: 'user' },
          { text: 'Order #', value: 'orderNo' },
          { text: 'Rep', value: 'createdBy' },
          { text: 'Garments', value: 'garments' },
          { text: 'Notes', value: 'notes' },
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
              (obj.created = item.createdDate),
              (obj.reference = item.reference ? item.reference : 'N/A'),
              (obj.garments = item.garments ? item.garments.length : 0);
            obj.user = filters.name(item.customer);
            obj.customer = item.customer;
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
        console.log('hey, stress!');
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
        console.log('hey, stress!!');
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
