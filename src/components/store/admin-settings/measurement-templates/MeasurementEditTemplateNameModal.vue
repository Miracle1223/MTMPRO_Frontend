<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="350">
    <v-card>
      <v-card-text>
        <v-text-field
          autofocus
          clearable
          v-model="templateName"
          label="Template Name"
        ></v-text-field>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        @save="saveTemplateName"
      />
    </v-card>
  </v-dialog>
</template>

<script>
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import { mapGetters } from 'vuex';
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
        editingdata: {},
        templateName: '',
      };
    },
    methods: {
      open(param) {
        this.templateName = param.name;
        this.editingdata = param;
        this.isOpen = true;
      },
      close() {
        this.isOpen = false;
      },
      async saveTemplateName() {
        if (this.templateName !== this.editingdata.name) {
          const payload = {
            name: this.templateName,
            id: this.editingdata.id,
          };
          try {
            await this.$http.put('/measurement-template', payload);
            const obj = {
              message: 'Template Name updated',
              color: 'success',
            };
            this.$emit('updateData', payload);
            this.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        }
        this.close();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
