<template>
  <div class="wrapper">
    <v-card elevation="12" class="d-flex mx-12">
      <v-card-text class="d-flex align-center">
        <div class="grey--text font-italic" v-if="!selectedFields.length">
          Select fields below...
        </div>
        <div v-else>
          <v-btn
            :disabled="isCreateSectionDisabled"
            @click="$emit('create-section')"
            color="primary"
            outlined
          >
            <v-icon size="17" left>mdi-format-list-group</v-icon>
            Wrap in Section
          </v-btn>
          <v-btn
            :disabled="isAddLogicDisabled"
            @click="$emit('add-logic')"
            color="primary"
            class="ml-2"
            outlined
          >
            <v-icon size="17" left>mdi-tournament</v-icon>

            Add Logic
          </v-btn>
        </div>
        <v-spacer></v-spacer>
        <v-btn @click="$emit('close')" color="primary">Done</v-btn>
      </v-card-text>
    </v-card>
  </div>
</template>
<script>
  export default {
    props: {
      selectedFields: {
        type: Array,
        required: true,
      },
    },
    data() {
      return {
        isCreateSectionDisabled: false,
        isAddLogicDisabled: false,
      };
    },
    watch: {
      selectedFields(newFields) {
        const checkFieldSequence = () => {
          if (newFields.length === 0) return true;
          return newFields.every((field, index, arr) => {
            if (field.subSection) return false;
            if (index === 0) return true;
            return field.sortOrderIndex === arr[index - 1].sortOrderIndex + 1;
          });
        };
        this.isCreateSectionDisabled = !checkFieldSequence();
      },
    },
  };
</script>
<style scoped>
  .wrapper {
    position: fixed;
    top: 12px;
    left: -16px;
    right: 0px;
    z-index: 999;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
  }
</style>
