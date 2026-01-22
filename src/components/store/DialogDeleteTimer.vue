<template>
  <v-dialog v-model="isOpen" persistent max-width="350">
    <v-card>
      <v-card-title class="pb-3">Delete Timer?</v-card-title>
      <v-card-text class="pt-0">
        {{ bodyText }}
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn dark color="error" @click="removeTimer" :loading="isLoading">
          Delete
        </v-btn>
        <v-btn text @click="cancel">Go Back</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
    props: {
      isLoading: {
        type: Boolean,
        default: false,
      },
      bodyText: {
        type: String,
        default: 'This action cannot be undone.',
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
      removeTimer() {
        this.$emit('remove');
      },
    },
  };
</script>

<style scoped lang="scss"></style>
