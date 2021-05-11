<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="500">
    <v-card>
      <!-- if unlocked garments are using this form -->

      <template v-if="!deleteForm && activeData === 'Active Forms'">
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

      <!-- if have active templates -->

      <template v-if="!deleteForm && activeData === 'Active Templates'">
        <v-card-title>You cannot delete this form</v-card-title>
        <v-card-text class="pt-0">
          You currently have templates that use fields in this form! You must
          delete all templates that use this form before you are able to delete
          it.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed large @click="close" class="px-12">
            Got it
          </v-btn>
        </v-card-actions>
      </template>

      <!-- if unlocked garments are not using this form  -->

      <template v-if="deleteForm && !activeData">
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
      dataForDelete: null,
      activeData: null
    };
  },
  methods: {
    open(param, resp) {
      this.activeData = resp;
      this.dataForDelete = param;
      this.isOpen = true;
    },
    close() {
      this.dataForDelete = null;
      this.isOpen = false;
      this.activeData = null;
    },
    removeItem() {
      this.$emit("deleteFormPermanently", this.dataForDelete);
      this.close();
    }
  }
};
</script>
<style scoped lang="scss"></style>
