<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="330">
    <v-card>
      <v-card-title
        ><v-icon color="error" size="24" class="mr-2">mdi-alert</v-icon>Required
        Fields</v-card-title
      >
      <v-card-text class="pt-0">
        <div>
          {{ incompleteGarments.length }}
          <span v-if="incompleteGarments.length === 1">garment is</span
          ><span v-else>garments are</span> missing required information.
          <div class="mt-2">Are you sure you want to continue?</div>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          text
          @click="cancel"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-4'"
        >
          Go Back
        </v-btn>
        <v-btn
          depressed
          color="error"
          dark
          @click="continueToModal"
          :class="$vuetify.breakpoint.xs ? ' px-4' : 'px-4'"
        >
          Continue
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
      this.$emit("continue");
      this.cancel();
    },
  },
};
</script>
<style scoped lang="scss"></style>
