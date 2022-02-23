<template>
  <v-dialog
    scrollable
    v-model="isOpen"
    :activator="activator"
    persistent
    max-width="500"
  >
    <v-card ref="options">
      <v-card-title class="title large">{{ manufacturer.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="title pb-3">Custom Display Name</v-card-title>
        <v-card-text class="pt-0">
          <div class="pb-7">
            Setting a custom display name will replace the name '{{
              manufacturer.name
            }}' everywhere in MTMPRO.
          </div>
          <v-text-field
            dense
            v-model="displayName"
            label="Display Name"
            outlined
          ></v-text-field>
        </v-card-text>
      </div>

      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn elevation="0" color="primary" @click="saveDisplayName">
          Save
        </v-btn>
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
  },
  data() {
    return {
      rules: formInputRules,
      isOpen: false,
      manufacturer: {},
      displayName: "",
    };
  },
  methods: {
    open(param) {
      this.manufacturer = param;
      if (param.showName !== param.name) {
        this.displayName = param.showName;
      }
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
      this.displayName = "";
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
        const obj = {
          message: `${this.manufacturer.name} Display Name updated`,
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
