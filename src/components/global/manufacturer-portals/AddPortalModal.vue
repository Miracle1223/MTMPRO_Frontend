<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline">Add Portal</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            label="Portal Name"
            :rules="[rules.required]"
            v-model="name"
            required
            outlined
          ></v-text-field>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed @click="resetForm">Cancel</v-btn>
          <v-btn color="primary" @click="addPortal" :loading="savingPortal">
            Save
          </v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        valid: true,
        name: '',
        rules: formInputRules,
        portalId: null,
        savingPortal: false,
      };
    },
    methods: {
      open(item) {
        this.dialog = true;
        this.valid = true;
        if (item) {
          this.portalId = item.id;
          this.name = item.name;
        } else {
          this.portalId = null;
          this.name = '';
        }
        this.savingPortal = false;
      },
      resetForm() {
        this.dialog = false;
        this.valid = true;
        this.name = '';
        this.savingPortal = false;
        this.portalId = null;
        this.$refs.form.reset();
      },
      async addPortal() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingPortal = true;

          try {
            if (vm.portalId) {
              await vm.$http.put('/m/portals', {
                id: vm.portalId,
                name: vm.name,
              });
              const obj = {
                message: 'Manufacturer portal updated!',
                color: 'success',
              };
              vm.$root.openSnackbar(obj);
            } else {
              await vm.$http.post('/m/portals', {
                name: vm.name,
              });
              const obj = {
                message: 'Manufacturer portal created!',
                color: 'success',
              };
              vm.$root.openSnackbar(obj);
            }
            vm.$refs.form.resetValidation();
            vm.$emit('created');
            vm.resetForm();
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingPortal = false;
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
