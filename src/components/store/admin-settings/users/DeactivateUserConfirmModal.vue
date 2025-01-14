<template>
  <v-dialog v-model="dialog" max-width="430">
    <v-card class="pa-1">
      <v-card-title>Disable User Account</v-card-title>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-2 mb-4">
          {{ fullName }}
        </div>
        <p>
          This action will prevent {{ fullName }} from accessing MTMPRO. Their
          name may still be visible on previous orders and garment histories.
        </p>
        <p>
          The user can be reactivated at any time if there are available user
          seats available on your account.
        </p>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="close()">Go Back</v-btn>
        <v-btn
          color="error"
          dark
          depressed
          :loading="loading"
          @click="deactivate()"
        >
          Confirm Deactivation
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
    props: {
      loading: {
        type: Boolean,
        default: false,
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
        return '';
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
        this.$emit('deactivate');
      },
    },
  };
</script>
