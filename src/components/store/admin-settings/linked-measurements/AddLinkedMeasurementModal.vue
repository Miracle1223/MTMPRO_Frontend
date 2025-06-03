<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="850"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card class="pa-1">
      <v-card-title class="d-flex align-center">Create Connection</v-card-title>
      <v-card-text class="pt-3 pb-0 scrollable custom-scroll">
        <!-- <v-card-subtitle class="caps pt-0 pb-2 px-0">
              Connection Name
            </v-card-subtitle> -->
        <div>
          <div class="explainer mb-2 font-weight-bold">Connection Type</div>
          <v-radio-group
            v-model="option"
            dense
            hide-details
            class="mt-0 pt-0 mb-6 d-flex flex-row"
            :column="true"
          >
            <div class="d-flex align-center">
              <v-radio :value="'measurements'" label="Measurement"></v-radio>
              <div style="margin-top: -8px">
                <v-slide-x-transition>
                  <v-select
                    v-model="selectedMeasurementType"
                    :items="measurementTypeOptions"
                    item-text="text"
                    item-value="value"
                    outlined
                    class="ml-3"
                    hide-details
                    v-if="option != 'options'"
                    dense
                    style="max-width: 196px"
                  ></v-select>
                </v-slide-x-transition>
              </div>
              <!-- <v-card-text
                    class="mt-n1 pr-0 py-0 caption"
                    style="padding-left: 27px"
                  >
                    For number values
                  </v-card-text> -->
            </div>
            <div>
              <v-radio
                :value="'options'"
                label="Selectable Option"
                style="max-width: fit-content"
              ></v-radio>
              <!-- <v-card-text
                    class="mt-n1 pr-0 py-0 caption"
                    style="padding-left: 27px"
                  >
                    For "Select One" fields
                  </v-card-text> -->
            </div>
          </v-radio-group>
        </div>
        <div class="explainer mb-2 font-weight-bold">Connection Name</div>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            v-model="linkName"
            @keydown.enter.prevent
            :rules="[rules.required]"
            required
            outlined
            class="pr-3 mb-6"
            placeholder="Example 'Chest'"
            hide-details
            style="max-width: 330px"
          ></v-text-field>
        </v-form>

        <v-btn
          id="new-form"
          @click="openAddModal"
          :block="$vuetify.breakpoint.xs"
          class="my-3"
          depressed
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add {{ option == 'options' ? 'Option' : 'Measurement' }}
        </v-btn>

        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          :no-data-text="
            option == 'options'
              ? 'There are currently no options added to this connection. Click Add Option to get started.'
              : 'There are currently no measurements added to this connection. Click Add Measurement to get started.'
          "
          :items-per-page="-1"
          hide-default-footer
          style="min-height: 150px"
        >
          <template v-slot:item.fieldName="{ item }">
            <div>
              {{ item.fieldName }}
              <div
                v-if="item.field.measurementType"
                class="caption grey--text"
                style="text-transform: capitalize"
              >
                {{ item.field.measurementType }}
              </div>
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small color="error" icon @click="removeItem(item)">
              <v-icon size="18">mdi-link-variant-minus</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="saveLinkedMeasurement"
          :loading="saving"
          :disabled="!linkName || !dataforTable.length"
        >
          Save
        </v-btn>
        <v-btn text @click="dialog = false">Cancel</v-btn>
      </v-card-actions>
    </v-card>
    <add-measurement-to-link-modal
      ref="addMeasurementToLinkModal"
      @add-measurement="addMeasurement"
    ></add-measurement-to-link-modal>
    <add-option-to-link-modal
      ref="addOptionToLinkModal"
      @add-option="addOption"
    ></add-option-to-link-modal>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import AddMeasurementToLinkModal from '@/components/store/admin-settings/linked-measurements/AddMeasurementToLinkModal.vue';
  import AddOptionToLinkModal from '@/components/store/admin-settings/linked-measurements/AddOptionToLinkModal.vue';
  import { formInputRules } from '@/utils/utils';

  export default {
    components: {
      AddMeasurementToLinkModal,
      AddOptionToLinkModal,
    },
    props: {
      activator: String,
      items: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        valid: true,
        saving: false,
        option: 'measurements',
        headersForMeasurement: [
          { text: 'Manufacturer', value: 'manuName', width: '40%' },
          { text: 'Garment', value: 'garmentTypeName', width: '30%' },
          { text: 'Measurement', value: 'fieldName', width: '30%' },
          { value: 'action', sortable: false, align: 'right', width: '50px' },
        ],
        headersForOption: [
          { text: 'Manufacturer', value: 'manuName', width: '40%' },
          { text: 'Garment', value: 'garmentTypeName', width: '20%' },
          { text: 'Field', value: 'fieldName', width: '20%' },
          { text: 'Option', value: 'optionName', width: '20%' },
          { value: 'action', sortable: false, align: 'right', width: '50px' },
        ],
        measurementTypeOptions: [
          { text: 'Skin', value: 'Skin' },
          { text: 'Finished', value: 'Finished' },
          { text: 'Posture', value: 'Posture' },
          { text: 'Other', value: 'Other' },
        ],
        selectedMeasurementType: null,
        linkName: '',
        dataForMeasurement: [],
        dataForOption: [],
        rules: formInputRules,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      headers() {
        return this.option == 'options'
          ? this.headersForOption
          : this.headersForMeasurement;
      },
      dataforTable() {
        return this.option == 'options'
          ? this.dataForOption
          : this.dataForMeasurement;
      },
    },
    methods: {
      open() {
        this.dialog = true;
        this.init();
      },
      init() {
        this.option = 'measurements';
        this.linkName = '';
        this.selectedMeasurementType = null;
        this.valid = true;
        this.dataForMeasurement = [];
        this.dataForOption = [];
        this.saving = false;
        this.$refs.form && this.$refs.form.reset();
      },
      openAddModal() {
        if (this.option == 'options') {
          this.$refs.addOptionToLinkModal.open(this.getAllOptionIds());
        } else {
          this.$refs.addMeasurementToLinkModal.open(this.getAllFieldIds());
        }
      },
      addMeasurement(item) {
        this.dataForMeasurement.push(item);
      },
      addOption(item) {
        this.dataForOption.push(item);
      },
      removeItem(item) {
        const index = this.dataforTable.indexOf(item);
        if (index >= 0) {
          this.dataforTable.splice(index, 1);
        }
      },
      async saveLinkedMeasurement() {
        const vm = this;
        try {
          if (!vm.$refs.form.validate()) {
            return;
          }
          if (!vm.dataforTable.length || !vm.linkName) {
            return;
          }
          const payload = {
            name: vm.linkName,
            type: vm.option,
            storeId: vm.storeId,
            fieldIds: [],
            optionIds: [],
            suggestionMeasurementType: vm.selectedMeasurementType,
          };
          payload.fieldIds = vm.dataforTable.map((item) => item.field.id);
          if (vm.option == 'options') {
            payload.optionIds = vm.dataforTable.map(
              (item) => item.option && item.option.id
            );
          }
          vm.saving = true;
          await vm.$http.post('/linked-measurement', { payload });
          const obj = {
            message: 'Successfully added',
            color: 'success',
          };
          vm.saving = false;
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
      getFieldIds() {
        return this.items.reduce(
          (fieldIds, { fields }) => [
            ...fieldIds,
            ...fields.map(({ field }) => field.id),
          ],
          []
        );
      },
      getAllFieldIds() {
        return [
          ...this.getFieldIds(),
          ...this.dataforTable.map(({ field }) => field.id),
        ];
      },
      getOptionIds() {
        return this.items.reduce(
          (optionIds, { fields }) => [
            ...optionIds,
            ...fields.map(({ fieldOption }) => fieldOption && fieldOption.id),
          ],
          []
        );
      },
      getAllOptionIds() {
        return [
          ...this.getOptionIds(),
          ...this.dataforTable.map(
            ({ fieldOption }) => fieldOption && fieldOption.id
          ),
        ];
      },
    },
  };
</script>
<style scoped lang="scss"></style>
