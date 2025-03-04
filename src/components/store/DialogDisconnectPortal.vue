<template>
  <v-dialog v-model="isOpen" max-width="350">
    <v-card class="pb-1">
      <v-card-title class="pb-3">Disconnect {{ item }}?</v-card-title>
      <v-card-text class="pt-0">{{ bodyText }}</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>

        <v-btn dark color="error" @click="disconnectItem" :loading="isLoading">
          Disconnect
        </v-btn>
        <v-btn text @click="cancel">Go Back</v-btn>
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
      item: {
        type: String,
        default: 'item',
      },
      bodyText: {
        type: String,
        default: 'This action cannot be undone.',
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
      cancel() {
        this.isOpen = false;
      },
      disconnectItem() {
        this.$emit('disconnect');
      },
    },
  };
</script>
<style scoped lang="scss"></style>
