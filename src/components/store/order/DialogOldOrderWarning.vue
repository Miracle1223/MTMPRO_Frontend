<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="600">
    <v-card class="pa-2">
      <div class="d-flex flex-row">
        <div>
          <v-card-title class="pb-2">Ordering new garments?</v-card-title>
          <v-card-text class="pt-0 pb-6">
            <p>
              This order is older than 30 days. Adding new garments to this
              order will incorrectly display the original order date on the new
              garments.
            </p>
            <p>
              To add new garments for {{ firstName }} {{ lastName }}, create a
              new order, then select
              <strong>Add Garments > Reorder</strong>
              .
            </p>
          </v-card-text>
        </div>
        <div
          v-if="$vuetify.breakpoint.smAndUp"
          class="d-flex justify-center pt-5 pr-6 pl-4"
        >
          <img src="/calendar.png" style="width: 165px; height: fit-content" />
        </div>
      </div>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          class="px-4"
          @click="handleCreateNewOrder"
        >
          Create New Order
          <v-icon right class="mr-n2 ml-1" size="16">mdi-chevron-right</v-icon>
        </v-btn>
        <v-btn text @click="handleContinue">Continue Anyway</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
    props: {
      activator: String,
      firstName: {
        type: String,
        required: true,
      },
      lastName: {
        type: String,
        required: true,
      },
    },
    data() {
      return {
        isOpen: false,
        customer: {},
        params: {},
      };
    },
    methods: {
      open(params) {
        this.isOpen = true;
        this.params = params;
      },
      cancel() {
        this.isOpen = false;
      },
      handleCreateNewOrder() {
        this.$emit('createNewOrder');
        this.cancel();
      },
      handleContinue() {
        this.$emit('continue', this.params);
        this.cancel();
      },
    },
  };
</script>
