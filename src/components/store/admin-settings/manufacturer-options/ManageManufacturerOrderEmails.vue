<template>
  <v-card flat v-if="isConnectedToPortal">
    Your account is connected directly to the manufacturer.
  </v-card>
  <v-card flat v-else>
    <v-card-title class="title pt-5 pb-2">Order Recipients</v-card-title>
    <v-card-text>
      <div>
        Enter the email address(es) of all recipients who will receive
        {{ manu.name }} orders emailed through MTMPRO.
      </div>
      <!-- <div class="mb-5">
        Recipients to be CC'd or BCC'd on orders sent by email
      </div> -->
      <div
        v-for="(manufacturer, index) in manufacturers"
        :key="manufacturer.id"
      >
        <div class="pt-5 pb-8" style="max-width: 350px">
          <form autocomplete="off">
            <v-text-field
              outlined
              :disabled="manufacturer.isSetByGlobalAdmin"
              :readonly="manufacturer.isSetByGlobalAdmin"
              v-model="manufacturer.fixedMail"
              placeholder="Recipient Email"
              v-on:keydown.enter.prevent
              @blur:rules="[rules.email]"
              dense
              style="width: calc(350px - 37px)"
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
            <!-- <transition-group name="slide-x-transition" tag="div"> -->
            <v-text-field
              :autofocus="
                indexE === manufacturer.emails.length - 1 && addNewEmail
              "
              :ref="'newField'"
              outlined
              v-for="(email, indexE) in manufacturer.emails"
              v-on:keydown.enter.prevent
              :key="email + indexE"
              v-model="email.email"
              class="mt-n1 primary--text"
              placeholder="Recipient Email"
              append-outer-icon="mdi-trash-can-outline"
              @click:append-outer="deleteEmailField(email, index, indexE)"
              :rules="[rules.email]"
              dense
            >
              <!-- :autofocus="indexE === manufacturer.emails.length - 1" -->
              <template v-slot:append-outer>
                <v-btn
                  icon
                  small
                  class="primary--text"
                  @click="deleteEmailField(email, index, indexE)"
                >
                  <v-icon color="error" size="16">mdi-trash-can-outline</v-icon>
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
          <div class="mt-7">
            <v-btn depressed class="primary--text" @click="saveEmails(index)">
              Save
            </v-btn>
          </div>
        </div>
        <v-divider></v-divider>
        <v-card-title class="title pl-0 pt-8 pb-5">Carbon Copy</v-card-title>
        <div class="pb-7">
          <v-radio-group
            v-model="manufacturer.carbonType"
            dense
            hide-details
            class="mt-0 pt-0"
            @change="saveEmails(index, true)"
          >
            <v-radio :value="'cc'" class="mb-3">
              <template v-slot:label>
                <div class="d-flex flex-column">
                  <div>CC</div>
                  <v-card-text class="pa-0"
                    >All recipients are included on one email and can see other
                    recipients</v-card-text
                  >
                </div>
              </template>
            </v-radio>
            <v-radio :value="'bcc'" label="BCC">
              <template v-slot:label>
                <div class="d-flex flex-column">
                  <div>BCC</div>
                  <v-card-text class="pa-0"
                    >Each recipient receives a separate email and cannot see
                    other recipients</v-card-text
                  >
                </div>
              </template>
            </v-radio>
          </v-radio-group>
        </div>
      </div>
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="title pt-8 pb-2"> Reply Email </v-card-title>
    <v-card-text>
      <div class="mb-5">
        Enter an email address that manufacturers will be instructed to reply
        to. This email address will be the same for all orders sent through
        MTMPRO.
      </div>
      <div class="d-flex align-start">
        <form autocomplete="v-input--selection-controls__inputoff">
          <v-text-field
            v-model="companyMail"
            style="width: 250px !important"
            outlined
            name="name"
            placeholder="reply@mycompany.com"
            :rules="[rules.email]"
            v-on:keydown.enter.prevent
          ></v-text-field>
        </form>
        <v-btn
          depressed
          @click="saveCompanyMail"
          class="ml-3 primary--text"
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
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      companyMail: "",
      tempManuf: [],
      rules: formInputRules,
      manufacturers: [],
      isSaving: false,
      addNewEmail: false,
    };
  },
  async mounted() {
    await this.getEmails();
    await this.getManufacturers();
  },
  computed: {
    ...mapGetters(["storeId"]),
    isConnectedToPortal() {
      const manufacturer = this.manufacturers[0];
      if (manufacturer && manufacturer.portals.length) {
        return true;
      }
      return false;
    },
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
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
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
              if (ele.storeId === vm.storeId) {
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
        vm.manufacturers = dataArray.filter((item) => item.id == vm.manu.id);
        // make a copy of manufacturers to check wether user added or modified order emails
        vm.tempManuf = JSON.parse(JSON.stringify([...vm.manufacturers]));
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
      this.addNewEmail = true;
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
    async saveEmails(index, bCarbonSave = false) {
      if (this.isSaving) {
        return;
      }
      try {
        this.isSaving = true;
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
          this.manufacturers[index].fixedMailId &&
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
        this.$emit("updateData");
        await this.getManufacturers();

        const obj = {
          message: bCarbonSave
            ? "Carbon copy updated"
            : "Order email recipients updated",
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
      this.isSaving = false;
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
