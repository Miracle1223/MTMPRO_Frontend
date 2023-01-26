<template>
  <v-dialog v-model="dialog" max-width="430">
    <v-card>
      <v-card-title class="headline"
        >Deactivate User {{ fullName }}?</v-card-title
      >
      <v-card-text
        >Deactivating this user will prevent them from accessing MTMPRO, and
        remove them from your account. The user name may still be visible on
        their previous orders and garment histories.</v-card-text
      >
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn depressed color="error" @click="deactivate()"
          >Confirm Deactivation</v-btn
        ><v-btn text @click="close()">Go Back</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: "Woah!",
    },
    message: {
      type: String,
      default: "—check it out!",
    },
  },
  data() {
    return {
      dialog: false,
      user: null,
    };
  },
  computed: {
    fullName() {
      if (this.user) {
        return this.user.name;
      }
      return "";
    },
  },
  methods: {
    open(user) {
      this.dialog = true;
      this.user = user;
    },
    close() {
      this.dialog = false;
    },
    deactivate() {
      this.$emit("deactivate");
    },
  },
};
</script>
