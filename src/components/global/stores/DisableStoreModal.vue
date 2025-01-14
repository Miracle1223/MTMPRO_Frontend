<template>
  <v-dialog v-model="isOpen" persistent max-width="400">
    <v-card>
      <v-card-title>Disable this Account?</v-card-title>
      <v-card-text class="pt-0">
        Disabling this account will revoke the user's access to all services.
        This action can be undone by reactivating the account later.
      </v-card-text>
      <v-card-actions class="pt-6">
        <v-spacer></v-spacer>
        <v-btn dark depressed color="error" @click="confirm">Disable</v-btn>
        <v-btn text @click="close">Go back</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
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
      confirm() {
        this.$emit('confirm');
        this.close();
      },
    },
  };
</script>
