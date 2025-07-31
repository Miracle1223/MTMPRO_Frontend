<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="340">
    <v-card class="pa-1">
      <v-card-text>
        This action will publish all fields and items that are in draft status.
      </v-card-text>
      <!-- <v-card-text class="pt-0 pb-8">
        <div>
          {{ incompleteGarments.length }}
          <span v-if="incompleteGarments.length === 1">garment is</span>
          <span v-else>garments are</span>
          missing required information.
        </div>
      </v-card-text> -->

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          dark
          @click="continueToModal"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Publish All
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
