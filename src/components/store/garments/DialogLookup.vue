<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title class="pb-3">Lookup Order?</v-card-title>
      <v-card-text class="pt-0">
        You currently have selected {{ selectedCount }} out of
        {{ totalCount }} garments on this order, would you like to lookup the
        order to see all garments on this order?
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="cancel">Keep Current Selection</v-btn>
        <v-btn
          depressed
          dark
          color="primary"
          @click="lookupOrder"
          :loading="isLoading"
        >
          Lookup Order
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
      selectedCount: {
        type: Number,
        default: 0,
      },
      totalCount: {
        type: Number,
        default: 0,
      },
    },
    data() {
      return {
        isOpen: false,
        item: null,
      };
    },
    methods: {
      open(item) {
        this.isOpen = true;
        this.item = item;
      },
      cancel() {
        this.isOpen = false;
      },
      lookupOrder() {
        this.isOpen = false;
        this.$emit('lookup', this.item);
      },
    },
  };
</script>
<style scoped lang="scss"></style>
