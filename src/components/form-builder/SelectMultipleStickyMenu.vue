<template>
  <v-card
    elevation="12"
    style="
      position: fixed;
      margin: 0 -24px 0;
      top: 12px;
      z-index: 999;
      width: calc(845px + 48px);
    "
  >
    <v-card-text class="d-flex align-center">
      <div class="grey--text font-italic" v-if="!selectedFields.length">
        Select at least one field below...
      </div>
      <div v-else>
        <v-btn
          :disabled="isCreateSectionDisabled"
          @click="$emit('create-section')"
        >
          Wrap in Section
        </v-btn>
      </div>
      <v-spacer></v-spacer>
      <v-btn @click="$emit('close')" color="primary">Finish</v-btn>
    </v-card-text>
  </v-card>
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
      };
    },
    watch: {
      selectedFields(newFields) {
        const checkFieldSequence = () => {
          if (newFields.length <= 1) return true;
          for (let i = 1; i < newFields.length; i++) {
            if (newFields[i].sortOrder !== newFields[i - 1].sortOrder + 1) {
              return false;
            }
          }
          return true;
        };
        this.isCreateSectionDisabled = !checkFieldSequence();
      },
    },
  };
</script>
