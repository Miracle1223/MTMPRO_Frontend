<template>
  <v-container class="grey darken-4">
    <v-row>
      <v-col class="mt-10 d-flex justify-center">
        <v-card
          max-width="620"
          class="pt-7 pb-6 mb-10 text-center"
          elevation="12"
        >
          <v-icon size="76" color="success">mdi-check-circle-outline</v-icon>
          <v-card-text
            class="text-center pb-1 pt-2 font-weight-bold"
            style="font-size: 1.5rem !important; line-height: 2rem"
          >
            Thank You
          </v-card-text>
          <v-card-text class="text-h6">
            PO #{{ aliasId }} has been confirmed with {{ storeName }}. For
            questions or issues, please contact
            <a :href="'mailto:' + email">{{ email }}</a>
            .
          </v-card-text>
          <v-card-text>
            This tab will automatically close in
            <span>{{ seconds }}</span>
            seconds.
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbars
      :messages.sync="messages"
      color="rgba(0, 0, 0, 0.75)"
      :timeout="2800"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:action="{ close, index, message, id }">
        <v-btn text @click="close()" class="d-none">Close</v-btn>
      </template>
    </v-snackbars>
  </v-container>
</template>

<script lang="ts">
  import VSnackbars from 'v-snackbars';
  import { getErrorMessage } from '@/utils/utils';

  export default {
    components: {
      VSnackbars,
    },
    data() {
      return {
        seconds: 15, // number of seconds before the window closes
        intervalId: null, // the ID of the setInterval timer
        storeName: 'store name',
        email: 'email@address.com',
        aliasId: '1234',
        messages: [],
        snackbarMessage: null,
        snackbarColor: null,
        timeout: null,
      };
    },
    mounted() {
      this.confirmEmail();
      this.intervalId = setInterval(() => {
        this.seconds--;
        if (this.seconds === 0) {
          clearInterval(this.intervalId); // clear the timer
          window.close(); // close the current window
        }
      }, 1000); // update the timer every second
    },
    methods: {
      async confirmEmail() {
        try {
          const resp = await this.$http.post('fabric-po/confirm-email', {
            token: this.$route.query.token,
          });
          if (resp.data == null) {
            const obj = {
              message: 'Failed to confirm email.',
              color: 'error',
            };
            this.openSnackbar(obj);
          }
          this.storeName = resp.data.storeName;
          this.email = resp.data.email;
          this.aliasId = resp.data.aliasId;
        } catch (error) {
          const obj = {
            message: getErrorMessage(error),
            color: 'error',
          };
          this.openSnackbar(obj);
        }
      },
      openSnackbar(obj) {
        const vm = this;
        vm.snackbarMessage = obj.message;
        vm.snackbarColor = obj.color;
        if (obj.timeout) {
          vm.timeout = obj.timeout;
        }
        // vm.snackbarVisible = true;
        this.messages.push(obj.message);
        setTimeout(() => {
          vm.resetSnackbar();
        }, vm.timeout);
      },
      resetSnackbar() {
        this.snackbarMessage = null;
        this.snackbarColor = null;
        this.timeout = 4000;
      },
    },
  };
</script>

<style scoped lang="scss">
  .container::v-deep {
    max-width: -webkit-fill-available;
    height: -webkit-fill-available;
  }
</style>
