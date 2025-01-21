<template>
  <v-dialog v-model="dialog" max-width="450" persistent>
    <v-card>
      <v-card-title>
        Account Billing
        <!-- <v-btn
          small
          icon
          style="position: absolute; right: 20px; top: 16px"
          @click="close"
        >
          <v-icon size="20">mdi-close</v-icon>
        </v-btn> -->
      </v-card-title>
      <v-card-text class="pt-0">
        <p>
          The billing portal can be used to review your current subscription and
          update payment methods. Access is only available to Account Owners.
        </p>
        <p>
          When logging into the portal, you must use the email address of the
          primary billing contact for your account.
        </p>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="
            launchPortal(
              'https://billing.mtmpro.com/p/login/14keYce073Y8de8cMM'
            )
          "
        >
          Continue
          <v-icon right dark size="16">mdi-open-in-new</v-icon>
        </v-btn>
        <v-btn text @click="close">Cancel</v-btn>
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
      launchPortal(url) {
        window.open(url, '_blank', 'noreferrer');
        this.close();
      },
      open() {
        this.dialog = true;
      },
      close() {
        this.dialog = false;
      },
    },
  };
</script>
