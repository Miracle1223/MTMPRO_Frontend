<template>
  <v-card flat>
    <v-card-title class="pb-2">Email Recipients</v-card-title>
    <v-card-text class="pt-0 pb-14">
      <div class="pb-6">
        Enter the email addresses where you would like to send your purchase
        orders for each supplier. Suppliers with no email address cannot be sent
        through the system.
      </div>
      <div class="mt-n5 mb-4">
        <v-row class="py-3">
          <v-col class="col-12 col-md-7">
            <v-card-text class="pl-0 pt-0">
              <form autocomplete="off">
                <!-- <transition-group name="slide-x-transition" tag="div"> -->
                <v-text-field
                  outlined
                  v-model="fabricSource.fixedMail"
                  placeholder="Recipient Email"
                  v-on:keydown.enter.prevent
                  :rules="[rules.email]"
                  dense
                  style="width: calc(350px - 40px)"
                ></v-text-field>
                <v-text-field
                  :autofocus="
                    indexE === fabricSource.emails.length - 1 && addNewEmail
                  "
                  :ref="'newField'"
                  dense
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
                >
                  <template v-slot:append-outer>
                    <v-btn
                      icon
                      small
                      @click="deleteEmailField(email, index, indexE)"
                    >
                      <v-icon color="error" size="16"
                        >mdi-trash-can-outline</v-icon
                      >
                    </v-btn>
                  </template></v-text-field
                >
                <!-- </transition-group> -->
              </form>
              <v-btn
                depressed
                @click="addEmailField(index)"
                class="mt-n2 primary--text"
              >
                <v-icon size="18" left>mdi-email-plus</v-icon>
                Add Additional Recipient
              </v-btn>
            </v-card-text>
          </v-col>
          <v-divider vertical></v-divider>
          <v-col class="col-12 col-md-5">
            <div class="pl-5">
              <v-radio-group
                v-model="fabricSource.carbonType"
                dense
                hide-details
                class="mt-0 pt-0"
              >
                <v-radio :value="'cc'" label="CC"> </v-radio>
                <v-card-text class="pa-0 explainer mb-5"
                  >All recipients are included on one email and can see other
                  recipients</v-card-text
                >
                <v-radio :value="'bcc'" label="BCC"></v-radio>
                <v-card-text class="pa-0 explainer"
                  >Each recipient receives a separate email and cannot see other
                  recipients</v-card-text
                >
              </v-radio-group>
            </div>
          </v-col>
        </v-row>
        <v-card-actions class="px-0 pb-0 mb-n3">
          <v-btn
            color="primary"
            @click="saveEmails(fabricSource)"
            elevation="0"
            class="px-4"
          >
            Save
          </v-btn>
        </v-card-actions>
      </div>
      <!-- <v-expansion-panels style="max-width: 700px">
        <v-expansion-panel
          v-for="(fabricSource, index) in fabricSources"
          :key="fabricSource.id"
        >
          <v-expansion-panel-header>
            {{ fabricSource.name }}
          </v-expansion-panel-header>
          <v-expansion-panel-content class="pt-5">
            <div class="mt-n5 mb-4">
              <v-row class="py-3">
                <v-col class="col-12 col-md-7">
                  <v-card-text class="pl-0 pt-0">
                    <form autocomplete="off">
                      <v-text-field
                        outlined
                        v-model="fabricSource.fixedMail"
                        placeholder="Recipient Email"
                        v-on:keydown.enter.prevent
                        :rules="[rules.email]"
                        dense
                        style="width: calc(350px - 40px)"
                      ></v-text-field>
                      <v-text-field
                        :autofocus="
                          indexE === fabricSource.emails.length - 1 &&
                          addNewEmail
                        "
                        :ref="'newField'"
                        dense
                        outlined
                        v-for="(email, indexE) in fabricSource.emails"
                        v-on:keydown.enter.prevent
                        :key="email + indexE"
                        v-model="email.email"
                        class="recipient-email"
                        placeholder="name@example.com"
                        append-outer-icon="mdi-trash-can-outline"
                        @click:append-outer="
                          deleteEmailField(email, index, indexE)
                        "
                        :rules="[rules.email]"
                      >
                        <template v-slot:append-outer>
                          <v-btn
                            icon
                            small
                            @click="deleteEmailField(email, index, indexE)"
                          >
                            <v-icon color="error" size="16"
                              >mdi-trash-can-outline</v-icon
                            >
                          </v-btn>
                        </template></v-text-field
                      >
                    </form>
                    <v-btn
                      depressed
                      @click="addEmailField(index)"
                      class="mt-n2 primary--text"
                    >
                      <v-icon size="18" left>mdi-email-plus</v-icon>
                      Add Additional Recipient
                    </v-btn>
                  </v-card-text>
                </v-col>
                <v-divider vertical></v-divider>
                <v-col class="col-12 col-md-5">
                  <div class="pl-5">
                    <v-radio-group
                      v-model="fabricSource.carbonType"
                      dense
                      hide-details
                      class="mt-0 pt-0"
                    >
                      <v-radio :value="'cc'" label="CC"> </v-radio>
                      <v-card-text class="pa-0 explainer mb-5"
                        >All recipients are included on one email and can see
                        other recipients</v-card-text
                      >
                      <v-radio :value="'bcc'" label="BCC"></v-radio>
                      <v-card-text class="pa-0 explainer"
                        >Each recipient receives a separate email and cannot see
                        other recipients</v-card-text
                      >
                    </v-radio-group>
                  </div>
                </v-col>
              </v-row>
              <v-card-actions class="px-0 pb-0 mb-n3">
                <v-btn
                  color="primary"
                  @click="saveEmails(fabricSource)"
                  elevation="0"
                  class="px-4"
                >
                  Save order recipients for {{ fabricSource.name }}
                </v-btn>
              </v-card-actions>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels> -->
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="mt-8 pb-2">Reply Email</v-card-title>
    <v-card-text class="pt-0 pb-8">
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
          elevation="0"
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
<style scoped lang="scss"></style>
