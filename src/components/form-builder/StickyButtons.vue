<template>
  <v-fade-transition>
    <div class="preview-btn-position" v-if="!isSelectMultipleActive">
      <v-card outlined>
        <v-btn
          height="70"
          width="100"
          class="preview-"
          text
          @click="$emit('preview-form')"
        >
          <v-icon size="22" class="mb-1">mdi-eye</v-icon>
          Preview Form
        </v-btn>
      </v-card>
      <v-card outlined class="mt-2" v-if="!forMeasurement">
        <v-btn
          height="70"
          width="100"
          text
          :disabled="isSelectMultipleActive"
          @click="$emit('select-multiple')"
        >
          <v-icon size="20" class="mb-1">
            mdi-checkbox-multiple-marked-outline
          </v-icon>
          Select Multiple
        </v-btn>
      </v-card>
      <v-card v-if="isAnyDraft" outlined class="mt-2">
        <v-btn height="70" width="100" text @click="$emit('publish-all')">
          <v-icon size="20" color="draft" class="mb-1">
            mdi-file-upload-outline
          </v-icon>
          Publish All
        </v-btn>
      </v-card>
    </div>
  </v-fade-transition>
</template>

<script>
  export default {
    props: {
      isSelectMultipleActive: {
        type: Boolean,
        default: () => false,
      },
      isAnyDraft: {
        type: Boolean,
        default: () => false,
      },
      forMeasurement: {
        type: Boolean,
        default: () => false,
      },
    },
  };
</script>
