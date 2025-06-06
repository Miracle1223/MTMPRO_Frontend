<template>
  <v-card flat>
    <v-card-title class="pb-2">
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
        Please contact support to make changes to your subscription plan and
        billing.
      </p>
      <p>
        Email us at
        <a href="mailto:info@mtmpro.com">info@mtmpro.com</a>
        or call +1 571-500-2764.
      </p>
      <!-- <div>
        <v-btn
          elevation="1"
          @click="
            launchPortal(
              'https://billing.mtmpro.com/p/login/14keYce073Y8de8cMM'
            )
          "
        >
          Continue
          <v-icon right dark size="16">mdi-open-in-new</v-icon>
        </v-btn>
      </div> -->
    </v-card-text>
  </v-card>
</template>

<script>
  export default {
    data() {
      return {};
    },
    methods: {
      launchPortal(url) {
        window.open(url, '_blank', 'noreferrer');
        this.close();
      },
    },
  };
</script>
