<template>
  <v-dialog v-model="dialog" max-width="430">
    <v-card>
      <v-card-title class="headline">Cancel Invitation?</v-card-title>
      <v-card-text>This action cannot be undone.</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn dark depressed color="error" @click="confirm()">Confirm</v-btn>
        <v-btn text @click="close()">Go Back</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {},
  data() {
    return {
      dialog: false,
    };
  },
  methods: {
    open(user) {
      this.dialog = true;
    },
    close() {
      this.dialog = false;
    },
    confirm() {
      this.$emit("confirm");
    },
  },
};
</script>
