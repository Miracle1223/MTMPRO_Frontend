<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Order Emails</v-card-title>
    <v-card-text>
      Select your preferences for sending orders by email through MTMPRO
      <!-- <a href="https://my.mtmpro.com/support-site#/109" target="_blank"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
    </v-card-text>
    <v-spacer style="height: 20px"></v-spacer>
    <v-card-title class="title pb-2">
      Email Address for Responses
    </v-card-title>
    <v-card-text>
      <div class="mb-5">
        This is your company's email address that will receive responses and
        confirmations from your manufacturers
      </div>
      <div class="d-flex align-start">
        <form autocomplete="off">
          <v-text-field
            v-model="companyMail"
            style="width: 270px !important"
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
    <v-card-title class="title pb-2"> Recipient Email Addresses </v-card-title>
    <v-card-text>
      <div class="mb-5">
        Recipients to be CC'd or BCC'd on orders sent by email
      </div>
      <v-expansion-panels>
        <v-expansion-panel
          v-for="(manufacturer, index) in manufacturers"
          :key="manufacturer.id"
        >
          <v-expansion-panel-header>
            {{ manufacturer.name }}
          </v-expansion-panel-header>
          <v-expansion-panel-content class="pt-5">
            <div class="mt-n5 mb-4">
              <v-row class="py-5">
                <v-col class="col-12 col-md-4">
                  <v-radio-group
                    v-model="manufacturer.carbonType"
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
                </v-col>
                <v-divider vertical></v-divider>
                <v-col class="col-12 col-md-8">
                  <v-card-text class="pt-0 pr-2">
                    <form autocomplete="off">
                      <v-text-field
                        dense
                        outlined
                        :disabled="manufacturer.isSetByGlobalAdmin"
                        :readonly="manufacturer.isSetByGlobalAdmin"
                        v-model="manufacturer.fixedMail"
                        class="recipient-email"
                        placeholder="Recipient Email Address"
                        prepend-inner-icon="mdi-email"
                        v-on:keydown.enter.prevent
                        @blur:rules="[rules.email]"
                      >
                        <template v-slot:append>
                          <v-tooltip bottom max-width="200">
                            <template
                              v-slot:activator="{ on }"
                              v-if="manufacturer.isSetByGlobalAdmin"
                            >
                              <v-icon
                                v-on="on"
                                size="18"
                                color="grey"
                                style="margin-top: 1px; cursor: pointer"
                              >
                                mdi-info-circle-outline
                              </v-icon>
                            </template>
                            <span
                              >This is the default email address for
                              {{ manufacturer.name }}
                              and cannot be changed
                            </span>
                          </v-tooltip>
                        </template>
                      </v-text-field>
                      <transition-group name="slide-x-transition" tag="div">
                        <v-text-field
                          :autofocus="indexE === manufacturer.emails.length - 1"
                          :ref="'newField'"
                          dense
                          outlined
                          v-for="(email, indexE) in manufacturer.emails"
                          v-on:keydown.enter.prevent
                          :key="email + indexE"
                          v-model="email.email"
                          class="recipient-email"
                          placeholder="Recipient Email"
                          prepend-inner-icon="mdi-email"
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
                      </transition-group>
                    </form>
                    <v-btn
                      text
                      color="primary"
                      @click="addEmailField(index)"
                      class="mb-4 mt-n2"
                    >
                      <v-icon size="18" left>mdi-plus</v-icon>
                      Add Recipient
                    </v-btn>
                  </v-card-text>
                </v-col>
              </v-row>
              <v-card-actions
                class="background py-2 ml-n6 mr-n6 px-6 mt-3 mb-n8"
              >
                <v-btn color="primary" @click="saveEmails(index)" elevation="0">
                  Save
                </v-btn>
              </v-card-actions>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
export default {
  data() {
    return {
      companyMail: "",
      tempManuf: [],
      rules: formInputRules,
      manufacturers: [],
    };
  },
  async mounted() {
    await this.getEmails();
    await this.getManufacturers();
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    async saveCompanyMail() {
      if (this.companyMail && this.storeId) {
        try {
          const payload = {
            storeId: this.storeId,
            email: this.companyMail,
          };
          const resp = await this.$http.post("/stores/email", payload);
          if (resp.data && resp.data.store) {
            const obj = {
              message: `Response email for ${resp.data.store.name} updated`,
              color: "success",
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
      } else {
        try {
          const resp = await this.$http.delete(`/stores/email/${this.storeId}`);
          const obj = {
            message: `${resp.data}`,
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
      }
    },
    async getManufacturers() {
      // get all manufacturers
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/manufacturers?storeId=${this.storeId}`
        );
        const dataArray = resp.data;
        for (const el of dataArray) {
          const emails = await vm.getAllEmails(el.id);
          el.emails = [];
          el.carbonType = `cc`;
          for (const [i, v] of emails.entries()) {
            if (i === 0) {
              el["fixedMail"] = v.email;
              el["fixedMailId"] = v.id;
              el["isSetByGlobalAdmin"] = v.isPrimary;
              el["carbonType"] = v.carbonType;
            } else {
              el.emails.push({ email: v.email, id: v.id });
            }
          }
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        }
        this.manufacturers = [...dataArray];
        // make a copy of manufacturers to check wether user added or modified order emails
        this.tempManuf = JSON.parse(JSON.stringify([...this.manufacturers]));
      } catch (error) {
        const obj = {
          message: `${error}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getAllEmails(param) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/email/${this.storeId}/${param}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addEmailField(index) {
      this.manufacturers[index].emails.push({ id: null, email: "" });
    },
    async deleteEmailField(data, index, indexE) {
      this.manufacturers[index].emails.splice(indexE, 1);
      this.tempManuf[index].emails.splice(indexE, 1);
      if (data && data.id) {
        await this.$http.delete(
          `/manufacturers/email/${this.storeId}/${data.id}`
        );
      }
    },
    // save Emails
    async saveEmails(index) {
      try {
        let addedMail = [];
        // if fixedEmail (primary email) is added
        if (
          !this.tempManuf[index].fixedMail &&
          this.manufacturers[index].fixedMail
        ) {
          addedMail.push({
            id: null,
            email: this.manufacturers[index].fixedMail,
          });
        }
        if (
          this.tempManuf[index].fixedMail !==
          this.manufacturers[index].fixedMail
        ) {
          addedMail.push({
            id: this.manufacturers[index].fixedMailId,
            email: this.manufacturers[index].fixedMail,
          });
        }
        if (
          !this.manufacturers[index].fixedMail &&
          this.manufacturers[index].emails[0] &&
          this.manufacturers[index].emails[0].email
        ) {
          await this.$http.delete(
            `/manufacturers/email/${this.storeId}/${this.manufacturers[index].emails[0].id}`
          );
        }

        // rest of the mails except fixed mail (primary email)
        if (
          this.manufacturers[index].emails[0] &&
          this.manufacturers[index].emails[0].email
        ) {
          this.manufacturers[index].emails.forEach((el) => {
            const foundMail = this.tempManuf[index].emails.filter(
              (ele) => ele.email === el.email
            );
            if (!foundMail.length && el.email) {
              addedMail.push(el);
            }
          });
        }
        if (addedMail.length || this.manufacturers[index].carbonType) {
          const payload2 = {
            manuId: this.manufacturers[index].id,
            email: addedMail,
            storeId: this.storeId,
            carbonType: this.manufacturers[index].carbonType,
          };
          await this.$http.put("/manufacturers/email", payload2);
        }
        const obj = {
          message: `${this.manufacturers[index].name} details updated`,
          color: "success",
        };
        this.$emit("updateData");
        this.getManufacturers();
        this.$root.openSnackbar(obj);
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
