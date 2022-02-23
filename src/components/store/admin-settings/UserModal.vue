<template>
  <v-dialog scrollable v-model="isOpen" persistent max-width="500">
    <v-card v-if="data">
      <v-card-title class="title">{{ data.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="pb-2">Customer Access</v-card-title>
        <v-card-text class="pt-0">
          <div
            v-if="userTypeAdmin"
            class="rounded mb-7 py-5 px-5 d-flex notice-info"
          >
            <div>
              <v-icon size="24" class="mr-3">mdi-information</v-icon>
            </div>
            <div>
              Administrator accounts have access to all customers.&nbsp;<a
                target="_blank"
                href="https://my.mtmpro.com/support-site#/187"
                >Learn More</a
              ><v-icon size="16" color="grey" class="ml-1"
                >mdi-open-in-new</v-icon
              >
            </div>
          </div>
          <div v-else>
            <div class="pb-1">
              This user can view all customers unless the toggle below is on.
              When the toggle is on, this user will only be able to view
              customers that are assigned to them, including new customers this
              user creates.
            </div>
            <v-switch
              v-model="value"
              label="Restrict access to assigned customers only"
              :disabled="userTypeAdmin"
            ></v-switch>
          </div>
        </v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-btn
          color="primary"
          :disabled="userTypeAdmin"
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
      userTypeAdmin: true
    };
  },
  methods: {
    open(param) {
      this.isOpen = true;
      this.data = param;
      if (param.type === "Non-Admin") {
        this.userTypeAdmin = false;
      } else {
        this.userTypeAdmin = true;
      }
      if (param.isActive) {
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
