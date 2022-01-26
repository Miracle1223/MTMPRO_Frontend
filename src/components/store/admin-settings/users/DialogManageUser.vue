<template>
  <v-dialog scrollable v-model="isOpen" persistent max-width="500">
    <v-card v-if="data">
      <v-card-title class="title large">{{ data.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="title pt-0">Customer Access</v-card-title>
        <v-card-text>
          <div v-if="userTypeAdmin" class="mb-7">
            <!-- <v-icon size="19" class="mr-1" style="margin-top: -3px"
              >mdi-information-outline</v-icon
            > -->
            Administrator accounts have access to all clients
            <a href="https://my.mtmpro.com/support-site#/108" target="_blank"
              >Learn more</a
            >
            <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
          </div>
          <div v-else>
            INSERT RADIO GROUP HERE - View All Clients - Restrict Access to
            assigned clients and new clients they add
            <v-switch
              v-model="value"
              class="mt-0"
              label="Restrict access to assigned customers only"
              :disabled="userTypeAdmin"
              dense
              inset
            ></v-switch>
            <div>
              When the toggle is off, {{ data.name }} will be able to see all
              clients When the toggle is on, {{ data.name }} will only be able
              to see clients that are assigned to them by an Administrator, as
              well as new clients that they add.
            </div>
          </div>
        </v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          elevation="0"
          :disabled="userTypeAdmin"
          @click="togglePermission"
        >
          Save
        </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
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
      userTypeAdmin: true,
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
        status: this.value,
      };
      try {
        const resp = await this.$http.post(
          `/customers/user/${this.data.id}`,
          payload
        );
        const obj = {
          message: `${resp.data}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
      this.$emit("updateData");
    },
  },
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
