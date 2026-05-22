<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card>
      <v-card-title>Add Domain</v-card-title>
      <v-card-text class="pt-2">
        <v-text-field
          v-model="form.domain"
          label="Domain"
          placeholder="example.com"
          outlined
          dense
          autofocus
          :rules="[rules.required]"
        ></v-text-field>
        <v-select
          v-model="form.classification"
          :items="classificationOptions"
          label="Status"
          outlined
          dense
          :rules="[rules.requiredSelect]"
        ></v-select>
      </v-card-text>
      <v-card-actions>
        <v-btn
          color="success"
          dark
          depressed
          :loading="saving"
          :disabled="!form.domain || form.classification === null"
          @click="save"
        >
          Add Domain
        </v-btn>
        <v-btn text @click="close">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { globalErrorShow } from '@/utils/utils';

  export default {
    props: {
      classificationOptions: { type: Array, default: () => [] },
    },
    data() {
      return {
        isOpen: false,
        saving: false,
        form: {
          domain: '',
          classification: null,
        },
        rules: {
          required: (v) => !!v || 'Required',
          requiredSelect: (v) => v !== null || 'Required',
        },
      };
    },
    methods: {
      open() {
        this.form.domain = '';
        this.form.classification = null;
        this.isOpen = true;
      },
      close() {
        this.isOpen = false;
      },
      async save() {
        this.saving = true;
        try {
          await this.$http.post('/business-domains', {
            domain: this.form.domain.trim().toLowerCase(),
            classification: this.form.classification,
          });
          this.$root.openSnackbar({
            message: `Domain "${this.form.domain}" added`,
            color: 'success',
          });
          this.$emit('created');
          this.close();
        } catch (error) {
          globalErrorShow(this, error);
        } finally {
          this.saving = false;
        }
      },
    },
  };
</script>
