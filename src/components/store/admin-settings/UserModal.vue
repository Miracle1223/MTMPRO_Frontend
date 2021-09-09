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
          ></v-switch>
        </v-card-text>
      </div>
      <v-card-actions class="pb-5">
        <v-btn color="primary">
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
      value: false
    };
  },
  methods: {
    open(param) {
      this.isOpen = true;
      this.data = param;
    },
    close() {
      this.data = null;
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
