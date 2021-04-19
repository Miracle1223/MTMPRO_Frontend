<template>
  <div>
    <v-card flat>
      <v-card-title class="title">
        <v-row class="align-center">
          <v-col class="col-12 col-sm-4 col-md-6 mr-auto mobile-pad-title">
            Orders
          </v-col>
          <v-col
            class="text-right col-12 col-sm-6 col-md-6"
            style="min-width: fit-content;"
          >
            <v-btn
              color="primary"
              depressed
              large
              :loading="isloadingCO"
              id="add-orders-button"
              @click="createOrder()"
              class="btn-xs-100 elevation-3"
              data-tour-step="4"
            >
              <v-icon size="22" dark class="mr-3">mdi-folder-plus</v-icon>Add
              New Order
            </v-btn>
          </v-col>
        </v-row>
      </v-card-title>
      <v-card-text>
        <v-data-table
          data-tour-step="5"
          class="action-icon"
          :loading="loadingCOLT"
          :headers="headers"
          :items="items"
          :items-per-page="-1"
          sort-by="created"
          :sort-desc="true"
          no-data-text="No Data"
          hide-default-footer
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              @click="navToOrderDetail(item.id)"
              class="float-right"
            >
              <v-icon size="20" class="mr-3" color="grey darken-3"
                >mdi-folder</v-icon
              >
              View
            </v-btn>
            <!-- <v-btn class="float-right" @click="navToOrderDetail(item.id)" icon>
              <v-icon size="25">mdi-folder-open</v-icon>
            </v-btn> -->
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { filters } from "../../utils/utils";
import { mapGetters } from "vuex";
export default {
  name: "CustomerOrderListTable",
  props: {
    customer: {
      type: Object,
      default: () => {}
    },
    loadingCOLT: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Date", value: "created" },
        { text: "Sales Rep", value: "createdBy" },
        { text: "Garments", value: "garments" },
        { value: "action", sortable: false }
      ],
      isloadingCO: false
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
        // const date1 = '10/10/2021'
        // const date2 = '12/12/2021'
        // let count = 0
        this.customer.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            // obj.created = count === 0 ? date1 : count === 1 ? date2 : filters.filteredDate(item.createdDate),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.normalcreated = filters.normalDate(obj.created)),
            (obj.createdBy =
              item.storeUserFirstName + " " + item.storeUserLastName),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garmentCount);
          items.push(obj);
          // count = count +1
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    async createOrder() {
      const date = new Date().toISOString().substr(0, 10);
      const createdDate = this.formatDate(date);
      const vm = this;
      vm.isloadingCO = true;
      const fname = this.$auth.user["https://api.mtmpro.com/firstName"]
        ? this.$auth.user["https://api.mtmpro.com/firstName"]
        : "firstName";
      const lname = this.$auth.user["https://api.mtmpro.com/lastName"]
        ? this.$auth.user["https://api.mtmpro.com/lastName"]
        : "lastName";
      try {
        const resp = await vm.$http.post("/orders", {
          customerId: parseInt(vm.$router.currentRoute.params.id),
          storeId: vm.storeId,
          storeUserName: this.$auth.user.name,
          storeUserFirstName: fname,
          storeUserLastName: lname,
          storeUserNickName: this.$auth.user.nickname,
          storeUserPicture: this.$auth.user.picture,
          storeUserEmail: this.$auth.user.email,
          storeUserId: this.$auth.user.sub,
          orderDate: createdDate
        });
        if (resp.status === 201) {
          vm.navToOrderDetail(resp.data.id);
        }
        vm.isloadingCO = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.isloadingCO = false;
      }
    },
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    }
  }
};
</script>

<style lang="scss" scoped></style>
