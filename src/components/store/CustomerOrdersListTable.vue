<template>
  <div>
    <v-card flat>
      <v-card-text class="pb-2">
        <v-btn
          color="primary"
          :loading="isloadingCO"
          id="add-orders-button"
          @click="createOrder()"
          class="btn-xs-100 elevation-0"
        >
          <v-icon size="19" dark left>mdi-plus</v-icon>
          Add Order
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          class="custom-action-icon"
          :loading="loadingCOLT"
          :headers="headers"
          :items="items"
          :items-per-page="-1"
          sort-by="created"
          :sort-desc="true"
          no-data-text="This customer has no orders. Click 'Add New Order' to create one."
          hide-default-footer
        >
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-avatar size="30px">
              <img alt="Avatar" :src="item.createdBy" class="img-optimize" />
            </v-avatar>
            <span class="ml-2 text--subtitle-1"
              >{{ item.createdByFirstName }} {{ item.createdByFirstName }}</span
            >
          </template>
          <template v-slot:[`item.notes`]="{ item }">
            <v-menu
              transition="slide-y-transition"
              offset-x
              max-width="350px"
              open-on-hover
            >
              <template v-slot:activator="{ on }">
                <v-icon
                  size="20"
                  v-on="on"
                  v-if="item.notes"
                  color="grey darken-1"
                  >mdi-text-box-outline</v-icon
                >
              </template>
              <v-card
                ><v-card-text class="notes-text pa-3"
                  ><span v-html="item.notes"></span></v-card-text
              ></v-card>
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
                  @click="navToOrderDetailNewTab(item.id)"
                  >mdi-open-in-new</v-icon
                >
              </template>
              <span>
                View in new tab
              </span>
            </v-tooltip>

            <v-btn
              small
              depressed
              @click="navToOrderDetail(item.id)"
              class="primary--text float-right"
            >
              View Order
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { filters } from "@/utils/utils";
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
      hasNotes: true, //placeholder for item.notes condition
      stores: null,
      headers: [
        { text: "Date", value: "created" },
        { text: "Garments", value: "garments" },
        { text: "Notes", value: "notes" },
        { text: "Creator", value: "createdBy" },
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
        this.customer.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.normalcreated = filters.normalDate(obj.created)),
            // obj.createdBy =
            //   item.storeUserFirstName + " " + item.storeUserLastName,
            (obj.createdBy = item.storeUserPicture),
            (obj.createdByFirstName = item.storeUserFirstName),
            (obj.createdByLastName = item.storeUserLastName),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garmentCount);
          obj.notes = item.note;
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
    navToOrderDetailNewTab(id) {
      let ntLink = this.$router.resolve(`/orders/${id}`);
      window.open(ntLink.href, "_blank");
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    }
  }
};
</script>

<style lang="scss" scoped>
.v-data-table::v-deep {
  td:last-of-type,
  th:last-of-type {
    width: 148px;
  }
}
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 2px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}
</style>
