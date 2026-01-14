<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="pb-3">Lock Garment</v-card-title>
      <!-- show an indeterminate progress bar while loading -->
      <v-progress-linear
        v-if="isLoading"
        indeterminate
        color="primary"
      ></v-progress-linear>
      <v-card-text class="pt-0 pb-10">
        This garment must be locked before the status can be updated. This
        ensures that the garment is not modified after it has been submitted.
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          :loading="isLoading"
          :disabled="isLoading"
          color="primary"
          @click="confirmLock"
          depressed
          class="pr-3 pl-2"
        >
          Lock Garment and Continue
        </v-btn>
        <v-btn text :disabled="isLoading" @click="close()" class="px-4">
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
      isLoading: {
        type: Boolean,
        default: false,
      },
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
      close() {
        this.isOpen = false;
      },
      confirmLock() {
        this.$emit('lock-confirm');
      },
    },
  };
</script>
<style scoped lang="scss"></style>
