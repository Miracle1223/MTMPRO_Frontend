<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="400"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card>
      <v-card-title>Add Measurement Template</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-select
            :items="sortedManufacturers"
            item-text="name"
            item-value="id"
            label="Select Manufacturer"
            v-model="manufacturerId"
            outlined
            @keydown.enter.prevent
            :rules="[rules.required]"
            ref="selectInput1"
            :menu-props="{ offsetY: true }"
          />
          <v-select
            :items="garmentTypes"
            item-text="name"
            item-value="id"
            label="Select Garment"
            v-model="garmentTypeId"
            outlined
            @keydown.enter.prevent
            :rules="[rules.required]"
            ref="selectInput2"
            :disabled="!manufacturerId"
            :menu-props="{ offsetY: true }"
          />
          <v-text-field
            v-model="templateName"
            :rules="[rules.required]"
            outlined
            label="Template Name"
            class="mb-3"
            :disabled="!garmentTypeId"
            ref="selectInput3"
          />
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="continueAddTemplate()"
          :loading="isLoading"
          :disabled="!templateName"
        >
          Continue
          <v-icon right size="16">mdi-arrow-right</v-icon>
        </v-btn>
        <v-btn text @click="cancel()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';

  export default {
    components: {},
    props: {
      activator: String,
      manufacturers: {
        type: Array,
        default: () => [],
      },
      forms: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        manufacturerId: null,
        garmentTypeId: null,
        valid: false,
        rules: formInputRules,
        templateName: '',
        isOpen: false,
        isLoading: false,
      };
    },
    watch: {
      garmentTypeId(val) {
        if (val) {
          this.$nextTick(() => {
            this.$refs.selectInput3.focus();
          });
        }
      },
    },
    computed: {
      ...mapGetters(['storeId']),
      sortedManufacturers() {
        return this.manufacturers.sort((a, b) => a.name.localeCompare(b.name));
      },
      garmentTypes() {
        if (!this.manufacturerId) {
          return [];
        }
        return this.forms
          .filter((el) => el.manufacturer.id === this.manufacturerId)
          .map((el) => el.garmentType)
          .sort((a, b) => a.name.localeCompare(b.name));
      },
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
        this.templateName = '';
        this.manufacturerId = null;
        this.garmentTypeId = null;
        this.$refs.form.reset();
      },
      async continueAddTemplate() {
        const vm = this;
        vm.isLoading = true;
        const payload = {
          name: vm.templateName,
          storeId: vm.storeId,
          manufacturerId: vm.manufacturerId,
          garmentTypeId: vm.garmentTypeId,
        };
        try {
          const resp = await vm.$http.post('/measurement-template', payload);
          if (resp.data && resp.data.length) {
            vm.$emit('continue', {
              templateName: vm.templateName,
              response: resp.data,
            });
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.isLoading = false;
        vm.cancel();
      },
    },
  };
</script>
