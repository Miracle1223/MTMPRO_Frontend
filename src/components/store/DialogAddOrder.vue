<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>Add Order</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-3">Please select a customer to continue</div>
        <v-autocomplete
          append-icon=""
          autofocus
          outlined
          :items="sortedArray"
          item-text="name"
          item-value="id"
          v-model="customerId"
          placeholder="Search Customers"
          :search-input.sync="searchInput"
          :hide-no-data="searchInput ? false : true"
          ref="customerName"
          @click:clear="clearCustomer()"
          clearable
          prepend-inner-icon="mdi-magnify"
        >
          <template v-slot:no-data>
            <v-card-text class="pb-0 pt-1 font-italic explainer grey--text">
              Customer not found
            </v-card-text>

            <v-list-item @click="goToClientPage()">
              <v-list-item-icon class="add-icon">
                <v-icon left size="17" color="primary">mdi-account-plus</v-icon>
              </v-list-item-icon>
              <v-list-item-title>
                <span class="primary--text">Add Customer</span>
              </v-list-item-title>
            </v-list-item>
          </template>
        </v-autocomplete>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          @click="saveOption()"
          :loading="loading"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
          :disabled="!customerId"
          depressed
          ref="saveButton"
        >
          Continue
        </v-btn>
        <v-btn
          text
          @click="cancel()"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters, mapActions } from 'vuex';
  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        isOpen: false,
        searchInput: '',
        customerId: null,
        customers: [],
        loading: false,
        readyToSave: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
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
              word.name.toLowerCase().indexOf(this.searchInput.toLowerCase()) >
              -1
          );
        }
        return searchResult.slice(0, 5).sort(compare);
      },
    },
    methods: {
      ...mapActions({
        setAddModal: 'customer/setAddModal',
      }),
      clearCustomer() {
        this.searchInput = '';
        this.customerId = null;
      },
      open() {
        this.getCustomers();
        this.isOpen = true;
        this.loading = false;
        this.customerId = null;
      },
      cancel() {
        this.customers = [];
        this.isOpen = false;
        this.customerId = null;
      },
      async getCustomers() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
          resp.data.forEach((element) => {
            element.name = element.firstName + ' ' + element.lastName;
            this.customers.push(element);
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return vm.customers;
      },
      async saveOption() {
        const date = new Date().toISOString().substr(0, 10);
        const createdDate = this.formatDate(date);
        const vm = this;

        if (!vm.customerId) {
          return;
        }

        this.loading = true;
        const fname = this.$auth.user['https://api.mtmpro.com/firstName']
          ? this.$auth.user['https://api.mtmpro.com/firstName']
          : 'firstName';
        const lname = this.$auth.user['https://api.mtmpro.com/lastName']
          ? this.$auth.user['https://api.mtmpro.com/lastName']
          : 'lastName';
        try {
          const resp = await vm.$http.post('/orders', {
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
          if (resp.status === 201) {
            this.navToOrderDetail(resp.data);
          }
          this.cancel();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },

      navToOrderDetail(order) {
        // localStorage.setItem("orderId", order.id);
        if (
          this.$route.name == 'customer-detail' &&
          this.$route.params.id == this.customerId
        ) {
          this.$root.$emit('fetch-order');
        } else {
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        }
      },

      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      goToClientPage() {
        this.setAddModal(true);
        this.$router.push('/customers');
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
  ::v-deep .add-icon {
    margin-right: 3px !important;
    margin-top: 10px !important;
  }
</style>
