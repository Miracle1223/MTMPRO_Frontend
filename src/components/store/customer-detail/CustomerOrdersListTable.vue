<template>
  <div>
    <v-btn
      color="primary"
      :loading="isloadingCO"
      id="add-orders-button"
      @click="createOrder()"
      class="btn-xs-100 mb-6 mt-4"
    >
      <v-icon size="16" dark left>mdi-plus</v-icon>
      Add Order
    </v-btn>

    <v-data-table
      class="action-icon"
      loading-text="Loading... please wait"
      :headers="headers"
      :items="items"
      :items-per-page="10"
      sort-by="createdDate"
      :sort-desc="true"
      no-data-text="This customer has no orders. Click 'Add Order' to get started."
      :loading="loadingCOLT"
    >
      <!-- -->
      <template v-slot:[`item.createdBy`]="{ item }">
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-avatar size="24" class="mr-2" v-on="on">
              <img alt="Avatar" :src="item.createdBy" class="img-optimize" />
            </v-avatar>
          </template>
          <span>
            {{ item.createdByFirstName }} {{ item.createdByLastName }}
          </span>
        </v-tooltip>
      </template>
      <template v-slot:[`item.createdDate`]="{ item }">
        <date-span :date="item.createdDate" />
      </template>
      <template v-slot:[`item.orderNo`]="{ item }">
        {{ `${storeId}${item.aliasId}` }}
      </template>
      <template v-slot:[`item.notes`]="{ item }">
        <v-card flat style="background: transparent">
          <v-card-text
            v-html="item.notes"
            class="explainer notes custom-scroll pa-0"
            style="max-height: 38px; overflow: hidden; background: transparent"
            :style="
              $vuetify.breakpoint.smAndUp
                ? 'max-width: 300px'
                : 'max-width: 240px'
            "
          ></v-card-text>
          <v-menu
            max-width="380px"
            right
            bottom
            nudge-top="55px"
            nudge-left="16px"
          >
            <template v-slot:activator="{ on }">
              <v-btn
                x-small
                plain
                v-on="on"
                v-if="item.notes"
                style="cursor: default"
                class="ml-n2"
              >
                <v-icon left size="15">mdi-text</v-icon>
                View More
              </v-btn>
            </template>
            <v-card>
              <v-card-text class="notes-text explainer">
                <span v-html="item.notes"></span>
              </v-card-text>
            </v-card>
          </v-menu>
        </v-card>
      </template>
      <template v-slot:[`item.action`]="{ item }">
        <v-btn
          small
          elevation="1"
          @click="navToOrderDetail(item)"
          class="primary--text float-right"
        >
          View
          <!-- <v-icon right size="16">mdi-arrow-right-thin</v-icon> -->
        </v-btn>
      </template>
    </v-data-table>
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  export default {
    name: 'CustomerOrderListTable',
    props: {
      customer: {
        type: Object,
        default: () => {},
      },
      loadingCOLT: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        hasNotes: true, //placeholder for item.notes condition
        stores: null,
        headers: [
          { text: 'Date', value: 'createdDate', width: '15%' },
          { text: 'Order #', value: 'orderNo', width: '13%' },
          { text: 'Rep', value: 'createdBy', width: '13%' },
          { text: 'Items', value: 'garments', width: '14%' },
          { text: 'Notes', value: 'notes', width: '55%' },
          { value: 'action', sortable: false },
        ],
        isloadingCO: false,
        expandNotes: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      items() {
        let items = [];
        if (
          Object.keys(this.customer).length &&
          this.customer.orders &&
          this.customer.orders.length
        ) {
          this.customer.orders.forEach((item) => {
            let obj = {};
            obj.createdDate = new Date(item.createdDate);
            (obj.id = item.id),
              // obj.createdBy =
              //   item.storeUserFirstName + " " + item.storeUserLastName,
              (obj.createdBy = item.storeUserPicture),
              (obj.createdByFirstName = item.storeUserFirstName),
              (obj.createdByLastName = item.storeUserLastName),
              (obj.reference = item.reference ? item.reference : 'N/A'),
              (obj.garments = item.garmentCount);
            obj.notes = item.note;
            obj.aliasId = item.aliasId;
            items.push(obj);
          });
          items.sort((a, b) => {
            return b.createdDate.getTime() - a.createdDate.getTime();
          });
          return items;
        } else {
          return items;
        }
      },
    },
    methods: {
      async createOrder() {
        const date = new Date().toISOString().substr(0, 10);
        const createdDate = this.formatDate(date);
        const vm = this;
        vm.isloadingCO = true;
        const fname = this.$auth.user['https://api.mtmpro.com/firstName']
          ? this.$auth.user['https://api.mtmpro.com/firstName']
          : 'firstName';
        const lname = this.$auth.user['https://api.mtmpro.com/lastName']
          ? this.$auth.user['https://api.mtmpro.com/lastName']
          : 'lastName';
        try {
          const resp = await vm.$http.post('/orders', {
            customerId: parseInt(vm.$router.currentRoute.params.id),
            storeId: vm.storeId,
            storeUserName: this.$auth.user.name,
            storeUserFirstName: fname,
            storeUserLastName: lname,
            storeUserNickName: this.$auth.user.nickname,
            storeUserPicture: this.$auth.user.picture,
            storeUserEmail: this.$auth.user.email,
            storeUserId: this.$auth.user.sub,
            orderDate: createdDate,
          });
          if (resp.status === 201) {
            vm.navToOrderDetail(resp.data);
          }
          vm.isloadingCO = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.isloadingCO = false;
        }
      },
      navToOrderDetail(order) {
        // localStorage.setItem("orderId", order.id);
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
    },
  };
</script>

<style lang="scss" scoped>
  .v-data-table::v-deep {
    td:last-of-type,
    th:last-of-type {
      width: 148px;
    }
    .notes {
      p {
        margin-bottom: 0px;
      }
    }
  }
</style>
