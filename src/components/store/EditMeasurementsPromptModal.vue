<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal-addOrder"
  >
    <v-card>
      <v-card-title class="headline">Edit Measurements</v-card-title>
      <v-divider></v-divider>
      <v-container no-gutters fluid class="mx-auto">
        <v-row class="text-center">
          <v-col cols="12">
            <v-btn text color="primary" @click="onClick('master-set')"
              >master set</v-btn
            >
          </v-col>
          <v-col cols="12">
            <v-btn text color="primary" @click="onClick('this-garment-only')"
              >this garment only</v-btn
            >
          </v-col>
        </v-row>
      </v-container>

      <v-card-actions>
        <v-btn color="primary" text @click="isOpen = false">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String
  },
  data() {
    return {
      isOpen: false
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    },
    onClick(val) {
      this.$emit("click", val);
      this.close();
    }
  }
};
</script>
<style lang="scss">
.modal-addOrder {
  width: 32% !important;
  @media screen and (max-width: 1200px) {
    width: 45% !important;
  }
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
</style>

<style scoped lang="scss"></style>
