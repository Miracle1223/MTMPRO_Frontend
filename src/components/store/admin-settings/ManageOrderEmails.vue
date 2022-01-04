<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Order Emails</v-card-title>
    <v-card-text>
      Create templates to quickly design garments with preloaded options.
      <a href="https://my.mtmpro.com/support-site#/109" target="_blank"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
    </v-card-text>
    <v-spacer style="height: 20px"></v-spacer>
    <v-card-title class="title pb-2">
      Reply Address
    </v-card-title>
    <v-card-text>
      <div class="mb-5">
        This email address will receive responses and confirmations from your
        manufacturers, for orders submitted through MTMPRO.
      </div>
      <div class="d-flex align-start">
        <form autocomplete="off">
          <v-text-field
            v-model="companyMail"
            style="width: 270px !important;"
            outlined
            dense
            name="name"
            placeholder="reply@mycompany.com"
            :rules="[rules.email]"
            clearable
            v-on:keydown.enter.prevent
          ></v-text-field>
        </form>
        <v-btn
          color="primary"
          @click="saveCompanyMail"
          elevation="0"
          class="ml-4"
          style="margin-top: 2px"
        >
          Save
        </v-btn>
      </div>
    </v-card-text>
    <v-spacer style="height: 10px"></v-spacer>
    <v-card-title class="title pb-2">
      Recipient Addreses
    </v-card-title>
    <v-card-text>
      <div class="mb-5">
        This email address will receive responses and confirmations from your
        manufacturers, for orders submitted through MTMPRO.
      </div>
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-header>
            Adrian Jules Orders
          </v-expansion-panel-header>
          <v-expansion-panel-content class="pt-5">
            <div class="mt-3 mb-4">
              <v-row>
                <v-col class="col-12 col-md-4">
                  <v-radio-group dense hide-details class="mt-0 pt-0">
                    <v-radio label="BCC"></v-radio>
                    <v-card-text class="pa-0 explainer mb-5"
                      >Each recipient receives a separate email and cannot see
                      other recipients</v-card-text
                    >
                    <v-radio label="CC"> </v-radio>
                    <v-card-text class="pa-0 explainer"
                      >All recipients are included on one email and can see
                      other recipients</v-card-text
                    >
                  </v-radio-group>
                </v-col>
                <v-divider vertical></v-divider>
                <v-col class="col-12 col-md-8">
                  <v-card-text class="pt-0 pr-2">
                    <form autocomplete="off">
                      <v-text-field
                        outlined
                        dense
                        :disabled="isSetByGlobalAdmin"
                        v-model="fixedMail"
                        class="recipient-email"
                        placeholder="Recipient Email"
                        v-on:keydown.enter.prevent
                        :rules="[rules.email]"
                      ></v-text-field>
                      <transition-group name="slide-x-transition" tag="div">
                        <v-text-field
                          outlined
                          v-for="(email, index) in emailArray"
                          v-on:keydown.enter.prevent
                          :key="index"
                          v-model="email.email"
                          class="recipient-email"
                          placeholder="Email Address"
                          prepend-inner-icon="mdi-email"
                          append-outer-icon="mdi-trash-can-outline"
                          @click:append-outer="deleteEmailField(email, index)"
                          :rules="[rules.email]"
                        ></v-text-field>
                      </transition-group>
                    </form>
                    <v-btn
                      depressed
                      @click="addEmailField"
                      class="primary--text mb-4 mt-n2"
                    >
                      <v-icon size="18" left color="primary">mdi-plus</v-icon>
                      Add Recipient
                    </v-btn>
                  </v-card-text>
                </v-col></v-row
              >
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>

        <v-expansion-panel>
          <v-expansion-panel-header>
            Kutesmart Orders
          </v-expansion-panel-header>
          <v-expansion-panel-content>
            Content
          </v-expansion-panel-content>
        </v-expansion-panel>

        <v-expansion-panel>
          <v-expansion-panel-header>
            YongZheng
          </v-expansion-panel-header>
          <v-expansion-panel-content>
            Content
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>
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
<style scoped lang="scss">
.v-input--radio-group--column .v-radio:not(:last-child):not(:only-child) {
  margin-bottom: 6px;
}
.explainer {
  font-size: 0.82rem !important;
}
</style>
