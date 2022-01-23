<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="title">Add Order</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-3">Which client would you like to add an order for?</div>
        <v-autocomplete
          append-icon=""
          autofocus
          dense
          :items="sortedArray"
          item-text="name"
          item-value="id"
          v-model="customerId"
          placeholder="Client Name"
          :search-input.sync="searchInput"
          :hide-no-data="searchInput ? false : true"
        >
          <template v-slot:no-data>
            <v-list-item>
              <v-list-item-title> Client not found </v-list-item-title>
            </v-list-item>
          </template>
        </v-autocomplete>
      </v-card-text>
      <ModalButtons
        @cancel="cancel()"
        @save="saveOption"
        :saveText="'Continue'"
        :loading="loading"
        :disableBtn="checkToDisable"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
  },
  data() {
    return {
      isOpen: false,
      searchInput: "",
      customerId: null,
      customers: [],
      loading: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    sortedArray() {
      function compare(a, b) {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      }
      let searchResult = [];

      if (this.searchInput) {
        searchResult = this.customers.filter(
          (word) =>
            word.name.toLowerCase().indexOf(this.searchInput.toLowerCase()) > -1
        );
      }
      return searchResult.slice(0, 5).sort(compare);
    },
    checkToDisable() {
      let returnBollean = true;
      if (this.customerId) {
        returnBollean = false;
      }
      return returnBollean;
    },
  },
  methods: {
    open() {
      this.getCustomers();
      this.isOpen = true;
    },
    cancel() {
      this.customers = [];
      this.isOpen = false;
    },
    async getCustomers() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
        resp.data.forEach((element) => {
          element.name = element.firstName + " " + element.lastName;
          this.customers.push(element);
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      return vm.customers;
    },
    async saveOption() {
      this.loading = true;
      const date = new Date().toISOString().substr(0, 10);
      const createdDate = this.formatDate(date);
      const vm = this;
      const fname = this.$auth.user["https://api.mtmpro.com/firstName"]
        ? this.$auth.user["https://api.mtmpro.com/firstName"]
        : "firstName";
      const lname = this.$auth.user["https://api.mtmpro.com/lastName"]
        ? this.$auth.user["https://api.mtmpro.com/lastName"]
        : "lastName";
      try {
        const resp = await vm.$http.post("/orders", {
          customerId: parseInt(vm.customerId),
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
        this.loading = false;
        this.cancel();
        if (resp.status === 201) {
          this.navToOrderDetail(resp.data.id);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },

    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    },

    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    },
  },
};
</script>
<style scoped lang="scss">
.v-input::v-deep {
  // .v-input__slot {
  //     padding: 0;
  // }
  .v-select__slot {
    padding-bottom: 3px !important;
  }
}
</style>
