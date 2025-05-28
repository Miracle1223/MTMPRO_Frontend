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
      <v-card-title>Edit Connection</v-card-title>
      <v-card-text class="pt-3 pb-0 scrollable custom-scroll">
        <v-row>
          <v-col class="col-md-5 col-sm-5 col-xs-12 col-12">
            <v-card-subtitle class="caps pt-0 pb-2 px-0">
              Connection Name
            </v-card-subtitle>
            <v-form
              ref="form"
              autocomplete="off"
              v-model="valid"
              lazy-validation
            >
              <v-text-field
                v-model="linkName"
                @keydown.enter.prevent
                :rules="[rules.required]"
                required
                outlined
                class="pr-3"
                hint="Example 'Skin Chest'"
              ></v-text-field>
            </v-form>
            <v-select
              v-model="selectedMeasurementType"
              :items="measurementTypeOptions"
              item-text="text"
              item-value="value"
              dense
              outlined
              class="pr-3 mb-4"
              hide-details
              placeholder="Measurement Type"
              v-if="option != 'options'"
            ></v-select>
          </v-col>
          <v-spacer></v-spacer>
          <v-col class="col-md-6 col-sm-6 col-xs-12 col-12">
            <v-card-subtitle class="caps pb-2 pt-0 px-0">
              Connection Type
            </v-card-subtitle>
            <v-radio-group
              v-model="option"
              dense
              hide-details
              class="mt-0 pt-0 mb-4 d-flex"
              :column="false"
            >
              <div style="width: 50%">
                <v-radio
                  :value="'measurements'"
                  label="Measurement"
                  class="font-weight-bold"
                ></v-radio>
                <v-card-text class="mt-n1 pl-8 pr-0 py-0 explainer">
                  For number values
                </v-card-text>
              </div>
              <div style="width: 50%">
                <v-radio
                  :value="'options'"
                  label="Single Select"
                  class="font-weight-bold"
                ></v-radio>
                <v-card-text class="mt-n1 pl-8 pr-0 py-0 explainer">
                  For selectable options
                </v-card-text>
              </div>
            </v-radio-group>
          </v-col>
        </v-row>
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
              <div v-if="item.field.measurementType" class="caption grey--text">
                {{ item.field.measurementType }}
              </div>
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small color="error" icon @click="removeItem(item)">
              <v-icon size="16">mdi-trash-can-outline</v-icon>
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
        curItem: null,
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
    watch: {
      dialog(v) {
        if (!v) {
          this.$refs.form && this.$refs.form.reset();
        }
      },
    },
    methods: {
      open(item) {
        this.dialog = true;
        this.init(item);
      },
      async init(item) {
        this.curItem = item;
        this.option = item.type;
        this.linkName = item.name;
        this.selectedMeasurementType = item.suggestionMeasurementType;
        this.valid = true;
        this.saving = false;
        this.dataForMeasurement = [];
        this.dataForOption = [];
        if (item.type == 'options') {
          this.dataForOption = await this.getDataFromFields(item.fields);
        } else {
          this.dataForMeasurement = await this.getDataFromFields(item.fields);
        }
      },
      async getDataFromFields(fields) {
        const vm = this;
        try {
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          return fields
            .map((item) => {
              const field = item.field;
              if (!field) {
                return {};
              }

              const manu = field.parentManufacturer;
              let active = true;
              let manuName = manu ? manu.name : 'Master Form';
              const manuShow =
                manu && respShows.data.find((show) => show.manu.id == manu.id);
              if (manuShow) {
                active = manuShow.isShow;
              }
              let data = {
                id: item.id,
                field,
                option: item.fieldOption,
                manuName,
                garmentTypeName: field.parentGarmentType
                  ? field.parentGarmentType.name
                  : 'NA',
                fieldName: field.name,
                optionName: '',
                active,
              };
              if (this.option == 'options' && item.fieldOption) {
                data.optionName = item.fieldOption.value;
              }
              return data;
            })
            .filter((el) => el.active);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
          await vm.$http.put(`/linked-measurement/${vm.curItem.id}`, {
            payload,
          });
          vm.saving = false;
          const obj = {
            message: 'Successfully updated',
            color: 'success',
          };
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
