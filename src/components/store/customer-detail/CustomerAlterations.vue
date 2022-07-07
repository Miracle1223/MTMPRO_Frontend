<template>
  <div>
    <v-card flat>
      <v-card-text class="pb-2">
        <v-btn
          color="primary"
          :loading="isloadingCO"
          id="add-orders-button"
          @click="$refs.createModal.open()"
          class="btn-xs-100 elevation-0"
        >
          <v-icon size="17" dark left>mdi-plus</v-icon>
          Add Ticket
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          class="custom-action-icon"
          :loading="loadingCOLT"
          loading-text="Loading... please wait"
          :headers="headers"
          :items="items"
          :items-per-page="-1"
          no-data-text="This customer has no alterations. Click 'Add Ticket' to create one."
          hide-default-footer
        >
          <template v-slot:[`item.createdBy`]="{ item }">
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
          </template>
          <template v-slot:[`item.notes`]="{ item }">
            <span>show alterations list here, formatted (table?)</span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              @click="navToOrderDetail(item)"
              class="primary--text float-right"
            >
              Go to order
              <!-- <v-icon right size="16">mdi-arrow-right</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <add-ticket-modal ref="createModal" :garments="garments"></add-ticket-modal>
  </div>
</template>
<script>
import AddTicketModal from "@/components/store/alterations/AddTicketModal";
import { filters } from "@/utils/utils";
import { mapGetters } from "vuex";
export default {
  name: "CustomerOrderListTable",
  components: { AddTicketModal },
  props: {
    customer: {
      type: Object,
      default: () => {},
    },
    loadingCOLT: {
      type: Boolean,
      default: false,
    },
    garments: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      hasNotes: true, //placeholder for item.notes condition
      stores: null,
      headers: [
        { text: "Date", value: "created" },
        { text: "Due Date", value: "expectedBy" },
        { text: "Created by", value: "createdBy" },
        { text: "Garment Type", value: "garmentType" },
        { text: "Garment #", value: "garmentName" },
        { text: "Alterations", value: "notes" },
        { value: "action", sortable: false },
      ],
      isloadingCO: false,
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
        this.customer.orders.forEach((item) => {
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
          obj.aliasId = item.aliasId;
          items.push(obj);
        });
        items.sort((a, b) => {
          return new Date(b.created).getTime() - new Date(a.created).getTime();
        });
        return items;
      } else {
        return items;
      }
    },
  },
  methods: {
    async showTicketModal() {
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
          orderDate: createdDate,
        });
        if (resp.status === 201) {
          vm.navToOrderDetail(resp.data);
        }
        vm.isloadingCO = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
      const [year, month, day] = date.split("-");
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
}
</style>
