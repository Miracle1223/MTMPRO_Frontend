<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card class="pa-1">
      <v-card-title class="flex-nowrap">Cancel Garment?</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <!-- <div class="font-weight-bold mb-3">John Smith Jacket MTM-123-1</div> -->
        <div>
          <div class="mb-2">This action will:</div>
          <ul>
            <li class="mb-2">Permanently remove the garment from Processing</li>
            <li class="mb-2">
              Add a record of the cancellation to the Archive for future
              reference
            </li>
            <li class="mb-2">
              Allow the retailer to view the cancelled status
            </li>
          </ul>
          This action cannot be undone.
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          depressed
          color="error"
          dark
          @click="continueToModal"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Cancel Garment
        </v-btn>
        <v-btn
          text
          @click="cancel"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Go Back
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        isOpen: false,
      };
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
      },
      continueToModal() {
        this.$emit('continue');
        this.cancel();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
