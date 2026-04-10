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
      <v-card-title>Add Boundary</v-card-title>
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
            item-disabled="disabled"
            label="Select Garment"
            v-model="garmentTypeId"
            outlined
            @keydown.enter.prevent
            :rules="[rules.required]"
            ref="selectInput2"
            :disabled="!manufacturerId"
            :menu-props="{ offsetY: true }"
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
          :disabled="!garmentTypeId"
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
      existingBoundaries: {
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
        isOpen: false,
        isLoading: false,
      };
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
          .map((el) => {
            // Check if a boundary already exists for this form
            const isExisting = this.existingBoundaries.some(
              (boundary) =>
                boundary.manufacturer.id === this.manufacturerId &&
                boundary.garmentType.id === el.garmentType.id
            );
            return {
              ...el.garmentType,
              disabled: isExisting,
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));
      },
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
        this.manufacturerId = null;
        this.garmentTypeId = null;
        this.$refs.form.reset();
      },
      async continueAddTemplate() {
        const vm = this;
        vm.isLoading = true;
        const payload = {
          storeId: vm.storeId,
          manufacturerId: vm.manufacturerId,
          garmentTypeId: vm.garmentTypeId,
        };
        try {
          const resp = await vm.$http.post('/boundaries', payload);
          vm.$emit('continue', resp.data);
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
