<template>
  <v-container>
    <v-row>
      <v-col>
        <v-card flat outlined width="100%">
          <v-card-title>
            <v-icon size="50" dark color="grey"
              >mdi-account-box-outline
            </v-icon>
            {{ name }}
            <v-spacer />
            <v-btn color="primary" @click="$refs.customerModal.open(customer)">
              Edit
            </v-btn>
          </v-card-title>
          <v-card-text class="py-0">
            <v-container fluid>
              <v-row dense>
                <v-col cols="12" md="4">
                  <b>Primary Phone:</b> {{ customer.phonePrimary | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Secondary Phone:</b>
                  {{ customer.phoneSecondary | emptify }}
                </v-col>
                <v-col cols="12" md="4">
                  <b>Email:</b> {{ customer.email | emptify }}
                </v-col>
                <v-col cols="12"> <b>Address:</b> {{ address }} </v-col>
                <v-col cols="12">
                  <b>Notes:</b> {{ customer.notes | emptify }}
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
          <CustomerModal ref="customerModal" @customerSaved="updateCustomer" />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import CustomerModal from "@/components/store/CustomerModal";

import { mapActions } from "vuex";
import { isNotNullish, isNullish, filters } from "../../utils/utils";
export default {
  components: {
    CustomerModal
  },
  props: {
    id: {
      type: String
    }
  },
  data() {
    return {
      customer: {}
    };
  },
  computed: {
    name() {
      return `${this.customer.firstName} ${
        this.customer.middleName ? this.customer.middleName + " " : ""
      } ${this.customer.lastName}`;
    },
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
  async created() {
    const vm = this;
    vm.setLoading(true);
    try {
      const resp = await vm.$http.get("/customers/" + vm.id);
      vm.customer = resp.data;
      vm.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    updateCustomer(cust) {
      this.customer = cust;
    }
  },
  filters
};
</script>

<style scoped lang="scss"></style>
