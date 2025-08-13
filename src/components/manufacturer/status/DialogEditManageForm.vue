<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="550">
    <v-card class="pa-2">
      <v-card-title>Edit Order Forms</v-card-title>
      <v-card-text class="pt-0">
        <v-card-text class="notice-error error--text text--darken-2">
          <div class="mb-4">
            MTMPRO does not assume any responsibility for changes you make to
            this order form.
          </div>
          <div class="mb-4">
            <strong>All changes are instant and cannot be undone.</strong>
            Please use extreme caution when editing this form.
          </div>
          <div>
            Contact MTMPRO support if you are unsure about any changes you are
            making.
          </div>
        </v-card-text>
        <div class="mt-6">
          <ul>
            <li class="mb-4">
              All changes made to this form
              <strong>will instantly impact all orders</strong>
              for retailers who use this form, on garments which have not yet
              been submitted.
            </li>
            <li class="mb-4">
              Deleting a field or option
              <strong>
                will instantly delete all associated values which have
                previously been previously saved by retailers
              </strong>
              for garments that have not yet been submitted.
            </li>
            <li class="mb-4">
              <strong>
                Do not repurpose existing fields by renaming them.
              </strong>
              For example, changing a measurement field name from 'Chest' to
              'Waist' will incorrectly label any existing data in the system,
              which may lead to incorrect values being submitted for processing.
            </li>
          </ul>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          dark
          @click="continueToModal"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Agree and Continue
        </v-btn>
        <v-btn
          text
          @click="cancel"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
      incompleteGarments: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        isOpen: false,
      };
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
      },
      continueToModal() {
        this.$emit('publish-all');
        this.cancel();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
