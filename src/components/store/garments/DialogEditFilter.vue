<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="300">
    <v-card>
      <v-card-title class="pb-0">Filter Name</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              ref="nameField"
              autofocus
              hide-details
              placeholder="Name"
              v-model="name"
              required
              @keydown.enter.prevent="editFilter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :loading="editingFilter"
          :disabled="!name"
          @click="editFilter()"
        >
          Save
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-2 white--text"
            :class="!name ? 'grey--text text--lighten-1' : 'white--text'"
            x-small
            label
            style="padding-left: 8px; padding-right: 8px"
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
  import { mapGetters, mapActions } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        valid: false,
        editingFilter: false,
        name: '',
        filterId: null,
      };
    },
    mounted() {
      this.$nextTick(() => {
        const nameField = this.$refs.nameField;
        if (nameField && nameField.$el) {
          const input = nameField.$el.querySelector('input');
          if (input) {
            input.selectionStart = input.selectionEnd = input.value.length;
          }
        }
      });
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      ...mapActions(['updateSavedFilter']),
      open(item) {
        this.resetForm();
        this.dialog = true;
        this.name = item.name;
        this.filterId = item.id;
      },
      resetForm() {
        this.editingFilter = false;
        this.name = '';
        this.filterId = null;
      },
      async editFilter() {
        const vm = this;
        try {
          vm.editingFilter = true;
          await vm.updateSavedFilter({
            name: vm.name,
            filterId: vm.filterId,
          });
          const obj = {
            message: 'Filter name updated',
            color: 'success',
          };
          vm.editingFilter = false;
          vm.$root.openSnackbar(obj);
          vm.dialog = false;
          vm.$emit('updated');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
