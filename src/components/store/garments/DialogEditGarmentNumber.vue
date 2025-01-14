<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Garment Number</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off">
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              placeholder="Garment Number"
              v-model="garmentNumber"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="save">Save</v-btn>
        <v-btn depressed @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
      selectedStores: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        garmentNumber: false,
        savingTag: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open() {
        this.dialog = true;
        this.garmentNumber = '';
      },
      cancel() {
        this.dialog = false;
      },
      save() {
        this.dialog = false;
        this.$emit('update', this.garmentNumber);
      },
      handleEnter() {
        this.save();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
