<template>
  <v-card flat>
    <v-card-title class="pt-6">Email Recipients</v-card-title>
    <v-card-text class="pb-12">
      <div class="pb-4">
        Enter the email addresses of the recipients who will receive the
        purchase orders for {{ fabricSource.name }} sent through MTMPRO.
      </div>
      <div>
        <form autocomplete="off">
          <v-text-field
            outlined
            v-model="fabricSource.fixedMail"
            placeholder="name@example.com"
            v-on:keydown.enter.prevent
            :rules="[rules.email]"
            style="width: 310px"
          ></v-text-field>
          <v-text-field
            :autofocus="
              indexE === fabricSource.emails.length - 1 && addNewEmail
            "
            :ref="'newField'"
            outlined
            v-for="(email, indexE) in fabricSource.emails"
            v-on:keydown.enter.prevent
            :key="email + indexE"
            v-model="email.email"
            class="recipient-email"
            placeholder="name@example.com"
            append-outer-icon="mdi-trash-can-outline"
            @click:append-outer="deleteEmailField(email, index, indexE)"
            :rules="[rules.email]"
            style="width: 346px"
          >
            <template v-slot:append-outer>
              <v-btn
                icon
                small
                color="error"
                @click="deleteEmailField(email, index, indexE)"
              >
                <v-icon size="15">mdi-trash-can-outline</v-icon>
              </v-btn>
            </template></v-text-field
          >
        </form>
        <v-btn elevation="1" @click="addEmailField(index)" class="mt-n2">
          <v-icon size="18" left>mdi-email-plus</v-icon>
          Add Additional Recipient
        </v-btn>
      </div>

      <div class="mt-12">
        <v-btn color="primary" @click="saveEmails(fabricSource)" depressed>
          Save
        </v-btn>
      </div>
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="pt-8 pb-6">Carbon Copy</v-card-title>
    <v-card-text class="pb-12">
      <v-radio-group
        v-model="fabricSource.carbonType"
        dense
        hide-details
        class="mt-0 pt-0"
      >
        <v-radio :value="'cc'" class="mb-6">
          <template v-slot:label>
            <div class="d-flex flex-column">
              <div class="font-weight-bold grey--text text--darken-2">CC</div>
              <v-card-text class="pa-0"
                >All recipients are included on one email and can see other
                recipients</v-card-text
              >
            </div>
          </template>
        </v-radio>
        <v-radio :value="'bcc'">
          <template v-slot:label>
            <div class="d-flex flex-column">
              <div class="font-weight-bold grey--text text--darken-2">BCC</div>
              <v-card-text class="pa-0"
                >Each recipient receives a separate email and cannot see other
                recipients</v-card-text
              >
            </div>
          </template>
        </v-radio>
      </v-radio-group>
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="mt-8">Reply Email</v-card-title>
    <v-card-text class="pb-8">
      <div class="pb-6">
        Enter an email address that all fabric suppliers will be instructed to
        reply to. This email address will be the same for all purchase orders
        sent through MTMPRO.
      </div>
      <div class="d-flex align-start">
        <form autocomplete="off">
          <v-text-field
            v-model="replyEmail"
            style="width: 250px !important"
            outlined
            name="name"
            placeholder="reply@mycompany.com"
            :rules="[rules.email]"
            clearable
            v-on:keydown.enter.prevent
          ></v-text-field>
        </form>
        <v-btn
          depressed
          @click="saveReplyEmail"
          color="primary"
          class="ml-3"
          style="margin-top: 5px"
        >
          Save
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";

export default {
  props: {
    activator: String,
    supplier: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      fabricSources: [],
      rules: formInputRules,
      replyEmail: "",
      addNewEmail: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    fabricSource() {
      return this.fabricSources.find((el) => el.id == this.supplier.id) || {};
    },
    index() {
      return this.fabricSources.findIndex((el) => el.id == this.supplier.id);
    },
  },
  async mounted() {
    await this.fetchSelectedFabricSources();
    await this.fetchReplyEmail();
    await this.fetchSelectedFabricSourceEmails();
  },
  methods: {
    async fetchSelectedFabricSourceEmails() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/email/${this.storeId}`
        );

        this.fabricSources.forEach((fabricSource) => {
          let fsEmails = resp.data.filter((fsEmail) => {
            return fsEmail.fs2storeSelected.fabricSource.id == fabricSource.id;
          });
          if (fsEmails.length) {
            fabricSource.fixedMail = fsEmails[0].email;
            fabricSource.fixedMailId = fsEmails[0].id;
            fabricSource.emails = fsEmails.slice(1);
            fabricSource.carbonType = fsEmails[0].carbonType;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select-for-unit/${this.storeId}`
        );
        resp.data.forEach((fabricSource) => {
          fabricSource.carbonType = "cc";
          fabricSource.fixedMail = "";
          fabricSource.fixedMailId = 0;
          fabricSource.emails = [];
        });
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addEmailField(index) {
      this.fabricSources[index].emails.push({ id: null, email: "" });
      this.addNewEmail = true;
    },
    async deleteEmailField(data, index, indexE) {
      this.fabricSources[index].emails.splice(indexE, 1);
      try {
        if (data && data.id) {
          await this.$http.delete(`/fabric-sources/email/${data.id}`);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    // save Emails
    async saveEmails(item) {
      const emails = [...item.emails];
      emails.unshift({
        id: item.fixedMailId,
        email: item.fixedMail,
      });
      const payload = {
        emails: emails,
        carbonType: item.carbonType,
        fs2storeSelected: item.fabricSourceToStoreId,
      };
      try {
        await this.$http.post(
          `/fabric-sources/email/create/${this.storeId}`,
          payload
        );
        const obj = {
          message: "Fabric supplier email updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchReplyEmail() {
      try {
        const resp = await this.$http.get(
          `/stores/reply-email/${this.storeId}`
        );
        this.replyEmail = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async saveReplyEmail() {
      try {
        const resp = await this.$http.post(
          `/stores/reply-email/${this.storeId}`,
          { email: this.replyEmail }
        );

        if (resp.data == "success") {
          const obj = {
            message: "Reply email updated",
            color: "success",
          };
          this.$root.openSnackbar(obj);
        } else {
          const obj = {
            message: "Failed to save reply email.",
            color: "error",
          };
          this.$root.openSnackbar(obj);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss">
.v-radio::v-deep {
  .v-input--selection-controls__input {
    margin-top: -20px;
  }
}
</style>
