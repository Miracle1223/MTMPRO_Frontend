<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
    max-width="600"
  >
    <v-card>
      <!--
			<v-icon
				color="grey lighten-3"
				style="position: absolute; font-size: 130px; top: -19px; right: -35px;"
				>mdi-alert-outline</v-icon
			>
-->
      <v-card-title class="headline" style="z-index:1; position:relative;">{{
        headerText
      }}</v-card-title>
      <v-card-text style="z-index:1; position:relative;">{{
        bodyText
      }}</v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text large @click="cancel" class="px-12">
          Go back
        </v-btn>
        <v-btn
          dark
          large
          color="error"
          @click="removeItem"
          :loading="isLoading"
          class="px-12"
          btnColor="error"
        >
          Delete this item
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    isLoading: {
      type: Boolean,
      default: false
    },
    headerText: {
      type: String,
      default: "Delete this item?"
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone."
    }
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
    cancel() {
      this.isOpen = false;
    },
    removeItem() {
      this.$emit("remove");
    }
  }
};
</script>
<style lang="scss">
.v-dialog {
  overflow: hidden;
}
.modal {
  width: 40% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
</style>

<style scoped lang="scss"></style>
