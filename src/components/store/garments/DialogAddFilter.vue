<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="300">
    <v-card>
      <v-card-title class="pb-0">Filter Name</v-card-title>
      <v-card-text class="pt-0 mt-n2">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              v-model="name"
              required
              @keydown.enter.prevent="addFilter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :loading="addingFilter"
          :disabled="!name"
          @click="addFilter()"
        >
          Save
        </v-btn>
        <v-btn
          text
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
        addingFilter: false,
        name: '',
        filter: '',
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      ...mapActions(['createSavedFilter']),
      open(filter) {
        this.resetForm();
        this.dialog = true;
        this.filter = JSON.stringify(filter);
      },
      resetForm() {
        this.addingFilter = false;
        this.name = '';
        this.filter = '';
      },
      async addFilter() {
        const vm = this;
        try {
          vm.addingFilter = true;
          await vm.createSavedFilter({
            userId: vm.$auth.user.sub,
            name: vm.name,
            filter: vm.filter,
          });
          const obj = {
            message: 'Filter saved',
            color: 'success',
          };
          vm.addingFilter = false;
          vm.$root.openSnackbar(obj);
          vm.dialog = false;
          vm.$emit('added');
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
