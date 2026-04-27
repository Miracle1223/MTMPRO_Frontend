<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card class="pb-1">
      <v-card-title class="pb-2">Delete {{ item }}?</v-card-title>
      <v-card-text v-if="fieldName" class="pt-0">
        <v-card-text class="background font-weight-bold">
          {{ fieldName }}
        </v-card-text>
      </v-card-text>
      <v-card-text v-if="fieldName && connectedDataCount > 0" class="mt-n4">
        <v-card-text
          class="notice-error error--text text--darken-1 d-flex flex-row align-start pr-2 pl-5"
        >
          <v-icon color="error" class="mr-3 mt-1">mdi-alert</v-icon>
          <div>
            This action will permanently delete customer data for
            <span class="font-weight-bold">
              {{ connectedDataCount }} saved values
            </span>
            that are associated with this field. Proceed with caution.
          </div>
        </v-card-text>
      </v-card-text>
      <v-card-text class="pt-0">{{ bodyText }}</v-card-text>
      <v-card-text class="pt-0 error--text" v-if="errorText != ''">
        * {{ errorText }}
      </v-card-text>
      <v-card-text class="pt-0 mt-n2" v-if="hasPurchasedFabrics">
        <div
          class="notice-error notice--text px-4 py-4 mt-4 mb-3 d-flex flex-row align-start"
        >
          <v-icon color="error" class="mr-3" style="margin-top: 6px">
            mdi-alert
          </v-icon>
          <div>
            This garment has related fabrics orders. Deleting this garment will
            also delete the related fabric orders that are pending or have been
            submitted.
          </div>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>

        <v-btn dark color="error" @click="removeItem" :loading="isLoading">
          Delete
        </v-btn>
        <v-btn text @click="cancel">Go Back</v-btn>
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
        default: false,
      },
      item: {
        type: String,
        default: 'item',
      },
      bodyText: {
        type: String,
        default: 'This action cannot be undone.',
      },
      hasPurchasedFabrics: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isOpen: false,
        fieldName: '',
        connectedDataCount: 0,
        errorText: '',
      };
    },
    methods: {
      open(fieldName, connectedDataCount = 0) {
        this.isOpen = true;
        this.fieldName = fieldName;
        this.connectedDataCount = connectedDataCount;
      },
      setError(errorText) {
        this.errorText = errorText;
      },
      cancel() {
        this.isOpen = false;
        this.errorText = '';
        this.connectedDataCount = 0;
      },
      removeItem() {
        this.errorText = '';
        this.$emit('remove');
      },
    },
  };
</script>
<style scoped lang="scss"></style>
