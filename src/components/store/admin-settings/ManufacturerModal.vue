<template>
  <v-dialog
    scrollable
    v-model="isOpen"
    :activator="activator"
    persistent
    max-width="500"
  >
    <v-card ref="options">
      <v-card-title class="title">{{ manufacturer.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="pb-2">Custom Display Name</v-card-title>
        <v-card-text class="pt-0">
          <div class="pb-7">
            Enter a custom name for this manufacturer to be displayed everywhere
            in MTMPRO
          </div>
          <v-text-field
            v-model="displayName"
            label="Display Name"
            outlined
          ></v-text-field>
        </v-card-text>
        <!-- <v-divider></v-divider> -->
        <v-card-title class="pt-0 pb-2">Email Address for Orders</v-card-title>
        <v-card-text class="pt-0 pb-2">
          <div class="pb-7">
            Enter the email address that MTMPRO will send your orders to for
            this manufacturer. Multiple recipients will not see each others'
            email addresses.
          </div>
          <form autocomplete="off">
            <v-text-field
              outlined
              :disabled="isSetByGlobalAdmin"
              v-model="fixedMail"
              class="recipient-email"
              label="Email Address"
              prepend-inner-icon="mdi-email"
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
                label="Email Address"
                prepend-inner-icon="mdi-email"
                append-outer-icon="mdi-trash-can-outline"
                @click:append-outer="deleteEmailField(email, index)"
                :rules="[rules.email]"
              ></v-text-field>
            </transition-group>
          </form>
          <v-btn text color="primary" @click="addEmailField" class="mb-4 mt-n2">
            <v-icon size="17" left>mdi-plus</v-icon>
            Add Recipient
          </v-btn>
        </v-card-text>
      </div>

      <v-card-actions class="pb-5">
        <v-btn color="primary" @click="saveDisplayName"> Save </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
export default {
  props: {
    activator: String,
    emails: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      rules: formInputRules,
      isOpen: false,
      manufacturer: {},
      displayName: "",
      fixedMail: "",
      emailArray: [],
      isSetByGlobalAdmin: false,
    };
  },
  methods: {
    open(param) {
      this.manufacturer = param;
      if (param.showName !== param.name) {
        this.displayName = param.showName;
      }
      if (this.emails && this.emails.length) {
        this.emails.forEach((el, index) => {
          if (index === 0) {
            this.fixedMail = el.email;
            this.isSetByGlobalAdmin = el.isPrimary;
          } else {
            this.emailArray.push({ email: el.email, id: el.id });
          }
        });
      }
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
      this.displayName = "";
      this.fixedMail = "";
      this.emailArray = [];
    },
    async saveDisplayName() {
      try {
        if (
          !this.displayName &&
          this.manufacturer.showName !== this.manufacturer.name
        ) {
          let deleteID;
          if (this.manufacturer.displayName.length) {
            this.manufacturer.displayName.forEach((el) => {
              if (el.displayName === this.manufacturer.showName) {
                deleteID = el.id;
              }
            });
          }
          await this.$http.delete(
            `/manufacturers/displayName/${this.storeId}/${deleteID}`
          );
        } else if (
          this.displayName &&
          this.displayName !== this.manufacturer.showName
        ) {
          const payload = {
            displayName: this.displayName,
            storeId: this.storeId,
            manuId: this.manufacturer.id,
          };
          await this.$http.put("/manufacturers", payload);
        }
        let addedMail = [];
        if (
          this.fixedMail &&
          this.emails[0] &&
          this.fixedMail !== this.emails[0].email
        ) {
          addedMail.push({ id: this.emails[0].id, email: this.fixedMail });
        } else if (this.fixedMail && !this.emails[0]) {
          addedMail.push({ id: null, email: this.fixedMail });
        } else if (!this.fixedMail && this.emails[0] && this.emails[0].email) {
          await this.$http.delete(
            `/manufacturers/email/${this.storeId}/${this.emails[0].id}`
          );
        }
        if (this.emailArray[0] && this.emailArray[0].email) {
          this.emailArray.forEach((el) => {
            const foundMail = this.emails.filter(
              (ele) => ele.email === el.email
            );
            if (!foundMail.length && el.email) {
              addedMail.push(el);
            }
          });
        }
        if (addedMail.length) {
          const payload2 = {
            manuId: this.manufacturer.id,
            email: addedMail,
            storeId: this.storeId,
          };
          await this.$http.put("/manufacturers/email", payload2);
        }
        const obj = {
          message: `${this.manufacturer.name} details updated`,
          color: "success",
        };
        this.$emit("updateData");
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
    },
    addEmailField() {
      this.emailArray.push({ id: null, email: "" });
    },
    async deleteEmailField(data, index) {
      this.emailArray.splice(index, 1);
      if (data && data.id) {
        await this.$http.delete(
          `/manufacturers/email/${this.storeId}/${data.id}`
        );
      }
    },
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
