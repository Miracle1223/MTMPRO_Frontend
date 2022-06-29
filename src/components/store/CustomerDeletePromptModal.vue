<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title white--text error">
        Delete Records for (CUSTOMER {{ firstName }} {{ lastName }})?
      </v-card-title>
      <v-card-text>
        <div>
          This action will permanently delete all records for this client.
        </div>
        <div class="mt-3">
          <span class="font-weight-bold">Select all items to delete</span>
          <v-checkbox
            v-model="promptContact"
            color="error"
            hide-details
            label="Contact Details"
            class="mt-3 pt-0"
          ></v-checkbox>
          <v-checkbox
            v-model="promptMeasurements"
            color="error"
            hide-details
            label="All Measurements"
            class="mt-3 pt-0"
          ></v-checkbox>
          <v-checkbox
            v-model="promptOrders"
            color="error"
            hide-details
            :label="orders + ' Orders'"
            class="mt-3 pt-0"
          ></v-checkbox>
        </div>
        <div class="mt-5">
          Please type "DELETE" below to confirm (case sensitive)
          <v-text-field
            v-model="confirmInputText"
            outlined
            dense
            placeholder="DELETE"
          ></v-text-field>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          text
          @click="cancel"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-4'"
        >
          Go Back
        </v-btn>
        <v-btn
          :disabled="
            !promptContact ||
            !promptOrders ||
            !promptMeasurements ||
            !isConfirmed
          "
          depressed
          color="error"
          @click="removeItem"
          :loading="isLoading"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-4'"
        >
          Delete Client
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    isLoading: {
      type: Boolean,
      default: false,
    },
    headerText: {
      type: String,
      default: "Delete this item?",
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone.",
    },
  },
  data() {
    return {
      isOpen: false,
      promptContact: false,
      promptOrders: false,
      promptMeasurements: false,
      confirmInputText: "",
      firstName: "",
      lastName: "",
      orders: 0,
    };
  },
  computed: {
    isConfirmed() {
      return this.confirmInputText == "DELETE";
    },
  },
  methods: {
    open(customer) {
      console.log(customer);
      this.isOpen = true;
      this.firstName = customer.firstName;
      this.lastName = customer.lastName;
      this.orders = customer.orderCount;
    },
    cancel() {
      this.isOpen = false;
      setTimeout(() => {
        this.promptContact = false;
        this.promptOrders = false;
        this.promptMeasurements = false;
        this.confirmInputText = "";
        this.firstName = "";
        this.lastName = "";
        this.orders = 0;
      }, 200);
    },
    removeItem() {
      this.$emit("delete");
    },
  },
};
</script>
<style scoped lang="scss"></style>
