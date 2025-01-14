<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="createMeasurementProfile(true)"
  >
    <v-card>
      <v-card-title>Add Preset Profile Name</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-row class="px-3">
            <v-select
              :items="manufacturers"
              item-text="name"
              item-value="id"
              label="Select Manufacturer"
              v-model="manufacturerId"
              outlined
              @keydown.enter.prevent="handleEnter"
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
              @keydown.enter.prevent="handleEnter"
              :rules="[rules.required]"
              ref="selectInput2"
              @change="handleSelectName"
              :disabled="!manufacturerId"
              :menu-props="{ offsetY: true }"
            />
          </v-row>
          <v-row class="px-3">
            <v-text-field
              v-model="profileName"
              :rules="[rules.required]"
              outlined
              label="Profile Name"
              class="mb-3"
              :disabled="!garmentTypeId"
              ref="selectInput3"
            />
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="createMeasurementProfile()"
          :loading="savingProfileName"
          :disabled="!profileName"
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
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';

  export default {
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
        dialog: false,
        profileName: '',
        manufacturerId: null,
        garmentTypeId: null,
        savingProfileName: false,
        valid: false,
        rules: formInputRules,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      garmentTypes() {
        if (!this.manufacturerId) {
          return [];
        }
        return this.forms
          .filter((el) => el.manufacturer.id === this.manufacturerId)
          .map((el) => el.garmentType);
      },
    },
    methods: {
      handleSelectGarment() {
        this.$nextTick(() => {
          this.$refs.selectInput2.focus();
        });
      },
      handleSelectName() {
        this.$nextTick(() => {
          this.$refs.selectInput3.focus();
        });
      },
      open() {
        this.dialog = true;
      },
      resetForm() {
        this.savingProfileName = false;
        this.manufacturerId = null;
        this.garmentTypeId = null;
        this.profileName = '';
        this.$refs.form.reset();
      },
      async createMeasurementProfile(enterKey = false) {
        if (
          enterKey &&
          (this.$refs.selectInput1.$el.contains(
            window.document.activeElement
          ) ||
            this.$refs.selectInput2.$el.contains(window.document.activeElement))
        ) {
          return;
        }
        const vm = this;
        if (
          vm.$refs.form.validate() &&
          vm.manufacturerId &&
          vm.garmentTypeId &&
          vm.profileName
        ) {
          const payload = {
            storeId: vm.storeId,
            manufacturerId: vm.manufacturerId,
            garmentTypeId: vm.garmentTypeId,
            name: vm.profileName,
          };
          try {
            vm.savingProfileName = true;
            await vm.$http.post(`/measurement-profile`, payload);

            const obj = {
              message: 'Profile added',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            this.$emit('created');
            vm.dialog = false;
            vm.resetForm();
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingProfileName = false;
        }
      },
      handleEnter() {},
    },
  };
</script>
<style scoped lang="scss"></style>
