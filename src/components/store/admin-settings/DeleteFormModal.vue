<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="500">
    <v-card>
      <!-- if unlocked garments are using this form -->

      <template v-if="!deleteForm">
        <v-card-title>You cannot delete this form</v-card-title>
        <v-card-text class="pt-0">
          You currently have unfinalized garments that use this form! You must
          delete or finalize all garments that use this form before you are able
          to delete it.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed large @click="close" class="px-12">
            Got it
          </v-btn>
        </v-card-actions>
      </template>

      <!-- if unlocked garments are not using this form  -->

      <template v-else>
        <v-card-title>Delete this form?</v-card-title>
        <v-card-text class="pt-0">
          All fields, options, and defaults will be deleted. This action cannot
          be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="close" class="px-12">
            Do not delete
          </v-btn>
          <v-btn
            dark
            depressed
            large
            color="error"
            @click="removeItem"
            class="px-12"
          >
            DELETE
          </v-btn>
        </v-card-actions>
      </template>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  components: {},
  props: {
    activator: String,
    deleteForm: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isOpen: false,
      dataForDelete: null
    };
  },
  methods: {
    open(param) {
      this.dataForDelete = param;
      this.isOpen = true;
    },
    close() {
      this.dataForDelete = null;
      this.isOpen = false;
    },
    removeItem() {
      this.$emit("deleteFormPermanently", this.dataForDelete);
      this.close();
    }
  }
};
</script>
<style scoped lang="scss"></style>
