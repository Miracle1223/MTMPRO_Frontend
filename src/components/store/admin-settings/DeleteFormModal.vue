<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="400">
    <v-card>
      <!-- if unlocked garments are using this form -->

      <template v-if="!deleteForm && activeData === 'Active Forms'">
        <v-card-title>You cannot delete this garment</v-card-title>
        <v-card-text class="pt-0">
          There are currently unlocked garments that use this form. You must
          delete or lock all garments that use this form before it can be
          deleted.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="close">Go back</v-btn>
        </v-card-actions>
      </template>

      <!-- if have active templates -->

      <template v-if="!deleteForm && activeData === 'Active Templates'">
        <v-card-title>You cannot delete this garment</v-card-title>
        <v-card-text class="pt-0">
          There are currently templates that use this form. You must delete all
          templates that use this form before it can be deleted.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="close">Go back</v-btn>
        </v-card-actions>
      </template>

      <!-- if unlocked garments are not using this form  -->

      <template v-if="deleteForm && !activeData">
        <v-card-title>Delete this garment?</v-card-title>
        <v-card-text class="pt-0">
          This garment and its order forms will be permanently deleted. This
          action cannot be undone.
        </v-card-text>
        <v-card-actions class="pt-6">
          <v-spacer></v-spacer>
          <v-btn dark color="error" @click="removeItem">Delete</v-btn>
          <v-btn text @click="close">Go back</v-btn>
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
        default: false,
      },
    },
    data() {
      return {
        isOpen: false,
        dataForDelete: null,
        activeData: null,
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
        this.$emit('deleteFormPermanently', this.dataForDelete);
        this.close();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
