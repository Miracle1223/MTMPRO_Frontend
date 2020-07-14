<template>
  <v-container>
    <v-row>
      <v-col>
        <v-card width="100%">
          <v-card-title class="text-h4">
            <v-icon size="45" color="grey lighten-1" class="mr-2">
                mdi-account-circle
            </v-icon>
            {{ customer | name }}
            <v-spacer />
            <v-btn color="primary" @click="$refs.customerModal.open(customer)">
              Edit
            </v-btn>
            <v-btn
              icon
              color="red"
              class="ml-3"
              @click="$refs.removeuser.open()"
            >
              <v-icon>mdi-trash-can</v-icon>
            </v-btn>
          </v-card-title>
          <v-card-text class="py-0">
            <v-container fluid>
              <v-row dense>
                <v-col lg="3" sm="6">
                  <b>Primary Phone:</b> {{ customer.phonePrimary | emptify }}
                </v-col>
                <v-col lg="3" sm="6">
                  {{ customer.phonePrimaryType | emptify }}
                </v-col>
                <v-col lg="3" sm="6">
                  <b>Secondary Phone:</b>
                  {{ customer.phonePrimary | emptify }}
                </v-col>
                <v-col lg="3" sm="6">
                  {{ customer.phoneSecondaryType | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Title:</b> {{ customer.title | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Company:</b> {{ customer.company | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Website:</b> {{ customer.websiteUrl | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>LinkedIn:</b> {{ customer.linkedinUrl | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Date of Birth:</b> {{ customer.dob | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Email:</b> {{ customer.email | emptify }}
                </v-col>
                <v-col cols="12"> <b>Address:</b> {{ address }} </v-col>
                <v-col cols="12" md="4">
                  <b>Street 1:</b> {{ customer.streetl1 | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Street 2:</b> {{ customer.streetl2 | emptify }}
                </v-col>
                <v-col cols="12">
                  <b>Notes:</b>
                  <p v-html="customer.notes"></p>
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
          <CustomerModal ref="customerModal" @customerSaved="updateCustomer" />
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <CustomerMeasurementsListTable
          @updateOngoingCustomer="getCustomer()"
          :garmentTypes="garmentTypes"
        />
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <CustomerOrdersListTable :customer="customer" />
      </v-col>
    </v-row>
    <remove-prompt-modal
      :isLoading="loading"
      :headerText="headerText"
      :bodyText="bodyText"
      @remove="removeUser()"
      ref="removeuser"
    />
  </v-container>
</template>

<script>
import CustomerModal from "@/components/store/CustomerModal";
import CustomerOrdersListTable from "@/components/store/CustomerOrdersListTable";
import CustomerMeasurementsListTable from "@/components/store/CustomerMeasurementsListTable";
import RemovePromptModal from "@/components/store/RemovePromptModal";

import { mapActions, mapGetters } from "vuex";
import { isNotNullish, isNullish, filters } from "../../utils/utils";
export default {
  name: "CustomerDetails",
  components: {
    CustomerModal,
    CustomerOrdersListTable,
    CustomerMeasurementsListTable,
    RemovePromptModal
  },
  props: {
    id: {
      type: String
    }
  },
  data() {
    return {
      loading: false,
      headerText: "Delete customer",
      bodyText:
        "Are you sure you want to delete this customer? This cannot be undone."
    };
  },
  computed: {
    ...mapGetters({
      storeId: "storeId",
      customer: "customer/getCustomer",
      garmentTypes: "customer/getGarmentTypes"
    }),
    address() {
      const vm = this;
      return isNullish(vm.customer.address) &&
        isNullish(vm.city) &&
        isNullish(vm.state) &&
        isNullish(vm.zip)
        ? "--"
        : `${vm.customer.address} ${vm.customer.city}${
            vm.customer.city ? ", " : ""
          }${vm.customer.state} ${vm.customer.zip}`;
    }
  },
  created() {
    this.getCustomer();
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      setOngoingCustomer: "setOngoingCustomer",
      fetchCustomer: "customer/fetchCustomer",
      fetchGarmentType: "customer/fetchGarmentType"
    }),
    updateCustomer(cust) {
      this.customer = cust;
    },
    async removeUser() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete("/customers/" + vm.id);
        const obj = {
          message: `Customer has been successfully deleted!`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
        vm.$refs.removeuser.cancel();
        vm.$router.push("/customers");
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
      }
    },
    async getCustomer() {
      const vm = this;
      const resp = await this.fetchCustomer({ customerId: vm.id });
      if (resp.status >= 200 && resp.status < 400) {
        vm.getGarmentType();
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getGarmentType() {
      const vm = this;
      const resp = await this.fetchGarmentType();
      if (resp.status >= 200 && resp.status < 400) {
        // vm.garmentTypes = resp.data;
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  filters
};
</script>

<style scoped lang="scss"></style>
