<template>
  <v-container>
    <v-row>
      <v-col>
        <v-card>
          <v-card-title>Thank you</v-card-title>
          <v-card-text>
            Thank you! {{ storeName }} has been notified that PO #{{ aliasId }}
            has been received. For any questions or issues, please contact
            <a :href="'mailto:' + email">{{ email }}</a
            >.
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
import VSnackbars from "v-snackbars";

export default {
  components: {
    VSnackbars,
  },
  data() {
    return {
      storeName: "store name",
      email: "email@address.com",
      aliasId: "1234",
      messages: [],
      snackbarMessage: null,
      snackbarColor: null,
      timeout: null,
    };
  },
  mounted() {
    this.confirmEmail();
  },
  methods: {
    async confirmEmail() {
      try {
        const resp = await this.$http.post("fabric-po/confirm-email", {
          token: this.$route.query.token,
        });
        if (resp.data == null) {
          const obj = {
            message: "Failed to confirm email.",
            color: "error",
          };
          this.openSnackbar(obj);
        }
        this.storeName = resp.data.storeName;
        this.email = resp.data.email;
        this.aliasId = resp.data.aliasId;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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

<style scoped lang="scss"></style>
