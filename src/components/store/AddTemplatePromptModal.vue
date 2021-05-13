<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card v-if="choosedTemplate && choosedTemplate.garmentType">
      <v-card-title class="title"
        >Apply {{ choosedTemplate.name }}</v-card-title
      >
      <v-card-text class="scrollable pt-0"
        >Applying this template will overwrite any existing values for this
        {{ choosedTemplate.garmentType.name }}.</v-card-text
      >
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text large @click="cancel" class="px-12 mr-1">
          Cancel
        </v-btn>
        <v-btn
          large
          depressed
          color="primary"
          @click="continueAddTemplateValues"
          class="px-12"
        >
          Apply Template
        </v-btn>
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
      isOpen: false,
      choosedTemplate: {}
    };
  },
  methods: {
    open(val) {
      this.choosedTemplate = {};
      this.isOpen = true;
      this.choosedTemplate = val;
    },
    cancel() {
      this.isOpen = false;
    },
    continueAddTemplateValues() {
      this.$emit("continueAddTemplateValues", this.choosedTemplate);
      this.cancel();
    }
  }
};
</script>

<style scoped lang="scss">
.v-data-table::v-deep {
  .v-data-table-header__sort-badge {
    display: none;
  }
  tr {
    cursor: pointer;
    i {
      font-size: 22px;
    }
  }
}
// }
</style>
