<template>
  <v-dialog scrollable v-model="isOpen" persistent max-width="450">
    <v-card v-if="data">
      <v-card-title class="title large">{{ data.name }}</v-card-title>
      <div class="scrollable">
        <v-card-title class="title pt-2 pb-1">Client Access</v-card-title>
        <v-card-text>
          <div v-if="userTypeAdmin" class="mb-7">
            <!-- <v-icon size="19" class="mr-1" style="margin-top: -3px"
              >mdi-information-outline</v-icon
            > -->
            Administrator accounts have full access to customers.
            <!-- <a href="https://my.mtmpro.com/support-site#/108" target="_blank"
              >Learn more</a
            >
            <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
          </div>
          <div v-else>
            <v-radio-group v-model="value" dense class="mt-2">
              <v-radio
                label="Full access to all customers"
                color="accent"
                :value="false"
                class="mb-4"
              >
              </v-radio>
              <v-radio
                label="Restricted access to assigned customers and new customers added by this user"
                color="accent"
                :value="true"
              >
              </v-radio>
            </v-radio-group>
            <!-- <v-switch
              v-model="value"
              class="mt-0"
              label="Restrict access to assigned customers only"
              :disabled="userTypeAdmin"
              dense
              inset
            ></v-switch> -->
            <div></div>
          </div>
        </v-card-text>
        <v-card-title class="title pt-2 pb-1">Order Submission</v-card-title>
        <v-card-text>
          <div v-if="userTypeAdmin">
            Administrator accounts have access to orders sending.
          </div>
          <div v-else>
            <v-switch
              dense
              inset
              label="User can submit orders to manufacturers through MTMPRO"
              color="grey darken-4"
              v-model="isOrderSubmission"
            ></v-switch></div
        ></v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn color="primary" elevation="0" @click="togglePermission">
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
      isOrderSubmission: false,
      userTypeAdmin: true,
    };
  },
  methods: {
    open(param) {
      this.isOpen = true;
      this.data = param;
      if (param.type === "Associate") {
        this.userTypeAdmin = false;
      } else {
        this.userTypeAdmin = true;
      }
      if (param.isActive) {
        this.value = true;
      } else {
        this.value = false;
      }
      this.isOrderSubmission = param.isOrderSubmission;
    },
    close() {
      this.data = null;
      this.isOpen = false;
    },
    async togglePermission() {
      const payload = {
        status: this.value,
        isOrderSubmission: this.isOrderSubmission,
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
