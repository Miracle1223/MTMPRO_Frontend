<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="500">
    <v-card>
      <v-card-title class="title">{{ manufacturer.name }}</v-card-title>
      <v-divider></v-divider>
      <v-card-title class="pb-3">Custom Display Name</v-card-title>
      <v-card-text class="pt-0 notice">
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
      <v-card-title class="pt-0 pb-3">Email Address for Orders</v-card-title>
      <v-card-text class="pt-0 pb-2 notice">
        <div class="pb-7">
          Enter the email address for this manufacturer that will receive orders
          from your company
        </div>
        <v-text-field
          v-model="email"
          label="Email Address"
          outlined
          prepend-inner-icon="mdi-email"
        ></v-text-field>
      </v-card-text>

      <v-card-actions class="pb-5">
        <v-btn
          large
          color="primary"
          @click="saveDisplayName"
          class="$vuetify.breakpoint.xs ? 'px-4' : 'px-12'"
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
    activator: String
  },
  data() {
    return {
      isOpen: false,
      manufacturer: {},
      displayName: "",
      email: ""
    };
  },
  methods: {
    open(param) {
      if (param.showName !== param.name) {
        this.displayName = param.showName;
      }
      this.manufacturer = param;
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
      this.displayName = "";
      this.email = "";
    },
    async saveDisplayName() {
      try {
        const payload = {
          displayName: this.displayName,
          storeId: this.storeId,
          manuId: this.manufacturer.id
        };
        const payload2 = {
          manuId: this.manufacturer.id,
          email: this.email
        };
        if (this.email) {
          await this.$http.put("/manufacturers/email", payload2);
        } else if (
          this.displayName &&
          this.displayName !== this.manufacturer.showName
        ) {
          await this.$http.put("/manufacturers", payload);
        } else {
          this.close();
          return;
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
    }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>
<style scoped lang="scss"></style>
