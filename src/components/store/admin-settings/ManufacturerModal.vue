<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>[Manufacturer Name]</v-card-title>
      <v-card-text class="pt-0">
        <v-input class="pb-5" label="Display Name"></v-input>
      </v-card-text>
      <modal-buttons @cancel="close()" @save="XXX" :saveText="'Save'" />
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      isOpen: false
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss"></style>
