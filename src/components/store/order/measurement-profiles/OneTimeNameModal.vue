<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="350">
    <v-card>
      <v-card-text>
        <v-form autoComplete="nope" ref="form">
          <v-text-field
            autofocus
            clearable
            v-model="profileName"
            label="Profile Name"
            :rules="[rules.required]"
          ></v-text-field>
        </v-form>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        :loading="updating"
        @save="saveProfileName"
      />
    </v-card>
  </v-dialog>
</template>

<script>
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import { formInputRules } from '@/utils/utils';

  export default {
    components: {
      ModalButtons,
    },
    props: {
      activator: String,
    },
    data() {
      return {
        isOpen: false,
        editingData: null,
        profileName: '',
        rules: formInputRules,
        updating: false,
      };
    },
    methods: {
      open(param) {
        this.profileName = param.name;
        this.editingData = param;
        this.isOpen = true;
        this.updating = false;
        if (this.$refs.form) {
          this.$refs.form.reset();
        }
      },
      close() {
        this.isOpen = false;
      },
      async saveProfileName() {
        const vm = this;
        if (vm.profileName !== vm.editingData.name && vm.profileName) {
          const payload = {
            name: vm.profileName,
          };
          try {
            vm.updating = true;
            await vm.$http.put(
              `/measurement-profile/${vm.editingData.id}`,
              payload
            );
            const obj = {
              message: 'Profile Name updated',
              color: 'success',
            };
            vm.$emit('updateData');
            vm.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
        vm.updating = false;
        vm.close();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
