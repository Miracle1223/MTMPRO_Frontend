<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-card>
      <v-card-title>Add New Account</v-card-title>
      <v-card-text>
        <div>
          Creating an account will send an invitation to the primary email
          address and allow the account to send orders through the MTMPRO
          portal.
        </div>
        <div>
          <v-text-field label="Account Primary Email Address"></v-text-field>
        </div>
        <div>
          <v-text-field label="Assign to User"></v-text-field>
        </div>
        <div>
          <v-text-field label="Order Number Prefix"></v-text-field>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="close()">
          Send Invitation to Account
        </v-btn>
        <v-btn text @click="close()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
    data() {
      return {
        dialog: false,
      };
    },
    methods: {
      open() {
        this.dialog = true;
      },
      close() {
        this.dialog = false;
      },
    },
  };
</script>
