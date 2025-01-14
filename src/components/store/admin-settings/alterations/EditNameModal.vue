<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="300">
    <v-card>
      <v-card-title class="pb-0">
        {{ bEditing ? 'Rename' : 'Add' }} Item
      </v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              required
              placeholder="Field Name"
              v-model="name"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateName()"
          :disabled="!name"
        >
          Save
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-3"
            :class="!name ? 'grey--text text--lighten-1' : 'white--text'"
            x-small
            label
          >
            Enter
          </v-chip>
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        valid: false,
        item: null,
        name: '',
        bEditing: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(item, bEditing) {
        this.bEditing = bEditing;
        this.dialog = true;
        if (item) {
          this.name = item.name;
        }
        this.item = item;
      },
      resetForm() {
        this.name = '';
        this.item = null;
        this.bEditing = false;
      },
      async updateName() {
        if (this.item) {
          this.item.name = this.name;
        } else {
          this.$emit('add-field', this.name);
        }
        this.dialog = false;
        this.resetForm();
      },
      handleEnter() {
        this.updateName();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
