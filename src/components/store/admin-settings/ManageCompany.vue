<template>
  <v-card flat>
    <v-card-title>
      Email for Responses
    </v-card-title>
    <v-card-text class="">
      <div class="mb-5">
        This email address will receive responses and confirmations from your
        manufacturers, for orders submitted through MTMPRO.
      </div>
      <form autocomplete="off">
        <v-text-field
          v-model="companyMail"
          style="max-width: 300px !important;"
          outlined
          name="name"
          label="Email Address for Responses"
          :rules="[rules.email]"
          clearable
          v-on:keydown.enter.prevent
        ></v-text-field>
      </form>
      <v-btn color="primary" @click="saveCompanyMail">
        Save
      </v-btn>
      <div class="mt-3">
        <router-link to="?tab=manufacturers"
          >Customize where your orders are sent</router-link
        >
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
export default {
  data() {
    return {
      companyMail: "",
      rules: formInputRules
    };
  },
  mounted() {
    this.getEmails();
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    async saveCompanyMail() {
      if (this.companyMail && this.storeId) {
        try {
          const payload = {
            storeId: this.storeId,
            email: this.companyMail
          };
          const resp = await this.$http.post("/stores/email", payload);
          if (resp.data && resp.data.store) {
            const obj = {
              message: `Response email for ${resp.data.store.name} updated`,
              color: "success"
            };
            this.$root.openSnackbar(obj);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          this.$root.openSnackbar(obj);
        }
      } else {
        try {
          const resp = await this.$http.delete(`/stores/email/${this.storeId}`);
          const obj = {
            message: `${resp.data}`,
            color: "success"
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          this.$root.openSnackbar(obj);
        }
      }
    },
    async getEmails() {
      try {
        const resp = await this.$http.get(`/stores/email/${this.storeId}`);
        if (resp.data[0] && resp.data[0].email) {
          this.companyMail = resp.data[0].email;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    }
  }
};
</script>
<style scoped lang="scss"></style>
