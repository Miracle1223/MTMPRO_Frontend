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
      <v-divider></v-divider>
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
            Enter the email recipient(s) for this manufacturer that will receive
            orders from your company. Recipients will not see each others email
            addresses.
          </div>
          <form autocomplete="off">
            <v-text-field
              class="recipient-email"
              label="Email Address"
              outlined
              prepend-inner-icon="mdi-email"
            ></v-text-field>
            <transition-group name="slide-x-transition" tag="div">
              <v-text-field
                v-for="(email, index) in emailArray"
                :key="index"
                v-model="email.email"
                class="recipient-email"
                label="Email Address"
                outlined
                prepend-inner-icon="mdi-email"
                append-outer-icon="mdi-delete"
                @click:append-outer="deleteEmailField(index)"
              ></v-text-field>
            </transition-group>
          </form>
          <v-btn text color="primary" @click="addEmailField" class="mb-10">
            <v-icon size="20" left>mdi-plus</v-icon>
            Add Recipient
          </v-btn>
        </v-card-text>
      </div>

      <v-card-actions class="pb-5">
        <v-btn
          large
          color="primary"
          @click="saveDisplayName"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-12'"
        >
          Save
        </v-btn>
        <v-btn
          text
          large
          @click="close()"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-12'"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  props: {
    activator: String,
    emails: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      isOpen: false,
      manufacturer: {},
      displayName: "",
      emailArray: []
    };
  },
  methods: {
    open(param) {
      this.manufacturer = param;
      if (param.showName !== param.name) {
        this.displayName = param.showName;
      }
      if (this.emails && this.emails.length) {
        this.emails.forEach(el => {
          this.emailArray.push({ email: el.email });
        });
      } else {
        this.emailArray = [{ email: "" }];
      }
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
      this.displayName = "";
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
            this.manufacturer.displayName.forEach(el => {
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
            manuId: this.manufacturer.id
          };
          await this.$http.put("/manufacturers", payload);
        }
        let addedMail = [];
        if (!this.emails.length && this.emailArray[0].email) {
          this.emailArray.forEach(el => {
            if (el.email) {
              addedMail.push(el.email);
            }
          });
        } else if (
          this.emails.length &&
          this.emails.length <= this.emailArray.length
        ) {
          this.emailArray.forEach(el => {
            const foundMail = this.emails.filter(ele => ele.email === el.email);
            if (!foundMail.length && el.email) {
              addedMail.push(el.email);
            }
          });
        }
        if (addedMail.length) {
          const payload2 = {
            manuId: this.manufacturer.id,
            email: addedMail
          };
          await this.$http.put("/manufacturers/email", payload2);
        }
        if (this.emails.length) {
          this.emails.forEach(async el => {
            const foundMail = this.emailArray.filter(
              ele => ele.email === el.email
            );
            if (!foundMail.length) {
              await this.$http.delete(
                `/manufacturers/email/${this.storeId}/${el.id}`
              );
            }
          });
        }
        const obj = {
          message: `${this.manufacturer.name} details updated`,
          color: "success"
        };
        this.$emit("updateData");
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
    },
    addEmailField() {
      this.emailArray.push({ email: "" });
    },
    deleteEmailField(index) {
      this.emailArray.splice(index, 1);
    }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
