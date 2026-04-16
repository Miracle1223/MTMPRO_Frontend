<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="550">
    <v-card class="pa-2">
      <v-card-title>Edit Order Forms</v-card-title>
      <v-card-text class="pt-0">
        <v-card-text
          class="notice-error error--text text--darken-1 d-flex flex-row align-start"
        >
          <v-icon color="error" size="18" class="mr-2 mt-1">mdi-alert</v-icon>

          <div>
            <div>
              Changes made to this order form take effect immediately and cannot
              be undone. Updates to this form will apply to all in‑progress
              orders that use it.
            </div>
            <div class="font-weight-bold mt-4" v-if="impactCount > 0">
              In‑progress garments potentially affected:
              {{ impactCount }}
            </div>
          </div>
        </v-card-text>
        <div class="mt-6">
          <div>
            <strong>Deleting Fields and Options:</strong>
            Deleting a field or option will instantly delete all associated
            values which have previously been previously saved by retailers for
            in-progress orders.
          </div>
          <div class="mt-4">
            <strong>Renaming Fields and Options:</strong>
            Do not repurpose existing fields by renaming them. For example,
            changing a measurement field name from 'Chest' to 'Waist' will
            incorrectly label any existing data in the system, which may lead to
            incorrect values being submitted for processing.
          </div>
        </div>
        <div class="mt-4 caption">
          <strong>Legal notice.</strong>
          MTMPRO provides this tool on an “as‑is” basis and
          <em>does not assume responsibility</em>
          for the results of changes you make, including data loss, mislabeling,
          or order delays. By continuing, you represent that you are authorized
          to make these changes and accept the associated risks. For guidance,
          contact
          <span>
            <a href="mailto:info@mtmpro.com" class="underline">
              <span>MTMPRO Support</span>
            </a>
            .
          </span>
          For audit purposes, your activity (time, user ID, IP) may be recorded.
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
        impactCount: 0,
      };
    },
    methods: {
      open(formId?: number) {
        this.isOpen = true;
        if (formId) {
          this.getProgressCount(formId);
        } else {
          this.impactCount = 0;
        }
      },
      cancel() {
        this.isOpen = false;
      },
      continueToModal() {
        this.$emit('edit-form');
        this.cancel();
      },
      async getProgressCount(formId) {
        try {
          const resp = await this.$http.get(
            `/forms/get-progress-garment-count/${formId}`
          );
          this.impactCount = resp.data || 0;
        } catch (err) {
          console.error('Error fetching progress count', err);
          this.impactCount = 0;
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
