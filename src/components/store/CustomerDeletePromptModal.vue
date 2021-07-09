<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="white--text error"
        >Permanently Delete (CUSTOMER FIRST AND LAST NAME)?</v-card-title
      >
      <v-card-text class="notice">
        <div>
          This action will permanently delete all records for this customer.
        </div>
        <div class="mt-3">
          <span class="font-weight-bold">Delete all...</span>
          <v-checkbox
            v-model="promptContact"
            color="error"
            hide-details
            label="Contact Details"
          ></v-checkbox>
          <v-checkbox
            v-model="promptOrders"
            color="error"
            hide-details
            label="Orders"
          ></v-checkbox>
          <v-checkbox
            v-model="promptMeasurements"
            color="error"
            hide-details
            label="Measurements"
          ></v-checkbox>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          text
          large
          @click="cancel"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-12'"
        >
          Go Back
        </v-btn>
        <v-btn
          :disabled="!promptContact || !promptOrders || !promptMeasurements"
          depressed
          large
          color="error"
          @click="removeItem"
          :loading="isLoading"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-12'"
        >
          Delete Customer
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
      default: false
    },
    headerText: {
      type: String,
      default: "Delete this item?"
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone."
    }
  },
  data() {
    return {
      isOpen: false,
      promptContact: false,
      promptOrders: false,
      promptMeasurements: false
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
      setTimeout(() => {
        this.promptContact = false;
        this.promptOrders = false;
        this.promptMeasurements = false;
      }, 200);
    },
    removeItem() {
      this.$emit("delete");
    }
  }
};
</script>
<style scoped lang="scss">
.v-card__title::v-deep {
  background: repeating-linear-gradient(
    135deg,
    var(--v-error-base),
    var(--v-error-base) 30px,
    #914e4f 30px,
    #914e4f 60px
  );
}
.v-input::v-deep .v-label {
  font-weight: 600;
}
</style>
