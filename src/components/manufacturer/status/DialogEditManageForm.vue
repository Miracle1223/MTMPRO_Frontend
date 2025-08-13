<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="340">
    <v-card class="pa-1">
      <v-card-text>Don't mess this form up !</v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          dark
          @click="continueToModal"
          :class="$vuetify.breakpoint.xs ? ' px-4' : ''"
        >
          Edit Form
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
