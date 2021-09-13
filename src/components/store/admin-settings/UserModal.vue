<template>
  <v-dialog scrollable v-model="isOpen" persistent max-width="500">
    <v-card v-if="data">
      <v-card-title class="title">{{ data.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="pb-2">Permissions</v-card-title>
        <v-card-text class="pt-0">
          <div class="pb-7">
            Here is a description
          </div>
          <v-switch
            v-model="value"
            label="Allow access to assigned customers only"
            :disabled="disableBtns"
          ></v-switch>
        </v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-btn
          color="primary"
          :disabled="disableBtns"
          @click="togglePermission"
        >
          Save
        </v-btn>
        <v-btn text @click="close()">
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  data() {
    return {
      isOpen: false,
      data: null,
      value: false,
      disableBtns: true
    };
  },
  methods: {
    open(param) {
      this.isOpen = true;
      this.data = param;
      if (param.type === "Non-Admin" && param.isActive !== "Undefined") {
        this.disableBtns = false;
      } else {
        this.disableBtns = true;
      }
      if (param.isActive && param.isActive !== "Undefined") {
        this.value = true;
      } else {
        this.value = false;
      }
    },
    close() {
      this.data = null;
      this.isOpen = false;
    },
    async togglePermission() {
      const payload = {
        status: this.value
      };
      try {
        const resp = await this.$http.post(
          `/customers/user/${this.data.id}`,
          payload
        );
        const obj = {
          message: `${resp.data}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
      this.$emit("updateData");
    }
  }
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
