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
      <v-card-title class="d-flex align-center">
        {{ mode === 'edit' ? 'Edit Connection' : 'Create Connection' }}
      </v-card-title>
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
          group-by="group"
          :loading="false"
          :items-per-page="-1"
          hide-default-footer
          style="min-height: 150px"
          multi-sort
          :sort-by="['isMasterMeasurement', 'manuName', 'garmentTypeName']"
          :sort-desc="[true, false, false]"
        >
          <!-- Custom No-Data Slot -->
          <template v-slot:no-data>
            <div v-if="loadingSuggestions">
              <span class="button grey--text">Searching for suggestions</span>
              <v-progress-circular
                indeterminate
                color="primary"
                size="16"
                width="2"
                class="ml-2"
              ></v-progress-circular>
            </div>
            <div v-else>
              <div>
                {{
                  option == 'options'
                    ? 'There are currently no options added to this connection. Click Add Option to get started.'
                    : 'There are currently no measurements added to this connection. Click Add Measurement to get started.'
                }}
              </div>
              <div
                v-if="
                  option !== 'options' &&
                  linkName &&
                  !dataForMeasurement.length &&
                  !filteredSuggestions.length &&
                  !loadingSuggestions &&
                  suggestionData.length != 0
                "
                class="grey--text text--darken-1 subtitle-2"
              >
                No suggested measurements.
              </div>
            </div>
          </template>
          <template v-slot:item.manuName="{ item }">
            <div class="d-flex align-center">
              <v-icon
                v-if="item.isMasterMeasurement"
                small
                color="grey darken-3"
                class="mr-1"
                title="Master Measurement Field"
              >
                mdi-table-star
              </v-icon>
              <span>{{ item.manuName }}</span>
            </div>
          </template>
          <template v-slot:item.fieldName="{ item }">
            <div>
              {{ item.fieldName }}
              <div
                v-if="
                  item.field &&
                  item.field.inputType === 'NUMERIC' &&
                  item.field.measurementType &&
                  item.field.measurementType !== 'Other'
                "
                class="caption grey--text"
                style="text-transform: capitalize"
              >
                {{ item.field.measurementType }}
              </div>
              <div
                v-else-if="
                  item.field && item.field.inputType === 'NUMERIC_ALLOWANCE'
                "
                class="caption grey--text"
              >
                Skin + Allowance
              </div>
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              v-if="item.group === 'Auto Suggestions'"
              elevation="1"
              small
              @click="addMeasurement(item)"
            >
              <v-icon size="18" left>mdi-link-variant-plus</v-icon>
              Add
            </v-btn>
            <v-btn v-else small color="error" icon @click="removeItem(item)">
              <v-icon size="18">mdi-link-variant-minus</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
          <!-- Group header slot -->
          <template v-slot:[`group.header`]="{ group }">
            <tr v-if="group">
              <td :colspan="headers.length" class="v-card__subtitle caps pl-1">
                <template>AUTO SUGGESTIONS</template>
              </td>
            </tr>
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
          :disabled="
            !linkName || (!dataForMeasurement.length && !dataForOption.length)
          "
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
      mode: {
        type: String,
        default: 'add',
      },
      editItem: {
        type: Object,
        default: null,
      },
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
        selectedMeasurementType: 'Skin',
        suggestionData: [],
        linkName: '',
        curItem: null,
        dataForMeasurement: [],
        dataForOption: [],
        rules: formInputRules,
        manufacturers: [],
        manufacturersIds: [],
        loadingSuggestions: false,
        debounceTimer: null,
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
      ]),
      headers() {
        return this.option == 'options'
          ? this.headersForOption
          : this.headersForMeasurement;
      },
      filteredSuggestions() {
        if (this.option === 'options') {
          return [];
        }
        const search = this.linkName ? this.linkName.toLowerCase().trim() : '';
        if (!search) return [];

        // 2. Exclude items already in dataForMeasurement
        const alreadyAddedIds = new Set(
          this.dataForMeasurement.map((item) => item?.field?.id).filter(Boolean)
        );

        // Build a set of display-level keys (manu+garmentType+fieldName) already in the group
        const alreadyAddedKeys = new Set(
          this.dataForMeasurement.map((item) => {
            const manu = item?.field?.parentManufacturer?.name || '';
            const gt = item?.field?.parentGarmentType?.name || '';
            const name = item?.field?.name || '';
            const uuid = item?.field?.fieldUid;
            return `${manu}|${gt}|${name}|${uuid}`;
          })
        );

        const searchWords = search.split(' ');
        const firstWord = searchWords[0];
        const lastWord = searchWords[searchWords.length - 1];

        return this.suggestionData
          .filter((item) => {
            if (!item.name) return false;

            // Exclude if already in manual list by ID
            if (alreadyAddedIds.has(item.id)) return false;

            // Exclude if same manufacturer + garmentType + fieldName already in group
            const itemKey = `${item?.parentManufacturer?.name || ''}|${
              item?.parentGarmentType?.name || ''
            }|${item.name}|${item.fieldUid}`;
            if (alreadyAddedKeys.has(itemKey)) return false;
            const fieldName = item.name.toLowerCase();
            const fieldWords = fieldName.split(' ');

            const nameMatches =
              fieldName.includes(search) ||
              searchWords.some((word) => fieldName.includes(word)) ||
              (fieldWords.includes(firstWord) && fieldWords.includes(lastWord));

            const selectedType = this.selectedMeasurementType
              ? this.selectedMeasurementType.toLowerCase()
              : '';

            const itemType = item.measurementType
              ? item.measurementType.toLowerCase()
              : '';

            let typeMatches = itemType === selectedType;

            if (
              item.inputType === 'NUMERIC_ALLOWANCE' &&
              this.selectedMeasurementType === 'Skin'
            ) {
              typeMatches = true;
            }
            return nameMatches && typeMatches;
          })
          .map((item) => {
            const manuName =
              item?.parentManufacturer?.name || 'Master Measurement';
            return {
              manuName,
              garmentTypeName: item?.parentGarmentType?.name || '',
              fieldName: item.name,
              field: item,
              measurementType: item.measurementType,
              group: 'Auto Suggestions',
              isMasterMeasurement: manuName === 'Master Measurement' ? 1 : 0, // used for sorting
            };
          });
      },
      dataforTable() {
        const seen = new Set();
        const manual = (
          this.option == 'options'
            ? this.dataForOption
            : this.dataForMeasurement
        )
          .filter((item) => {
            const key = `${item?.field?.parentManufacturer?.name || ''}|${
              item?.field?.parentGarmentType?.name || ''
            }|${item?.field?.name || ''}|${item.field.fieldUid}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map((item) => ({ ...item, group: null }));
        return [...manual, ...this.filteredSuggestions];
      },
    },
    watch: {
      async dialog(v) {
        if (v) {
          await this.init(
            this.mode === 'edit' ? this.editItem || this.curItem : null
          );
          this.getManufacturers();
        } else {
          this.resetState();
        }
      },
      linkName(val) {
        if (this.option === 'options') {
          this.loadingSuggestions = false;
          return;
        }
        this.loadingSuggestions = true;
        if (this.suggestionData.length != 0) {
          clearTimeout(this.debounceTimer);
          this.debounceTimer = setTimeout(() => {
            // filteredSuggestions will recompute on its own
            this.loadingSuggestions = false;
          }, 300); // Adjust delay if needed
        }
      },
    },
    methods: {
      open(item) {
        this.dialog = false;
        this.loadingSuggestions = false;
        this.$nextTick(() => {
          if (this.mode === 'edit') {
            this.curItem = item || this.editItem;
          } else {
            this.curItem = null;
          }
          this.dialog = true;
        });
      },
      resetState() {
        this.option = 'measurements';
        this.linkName = null;
        this.selectedMeasurementType = 'Skin';
        this.valid = true;
        this.saving = false;
        this.dataForMeasurement = [];
        this.dataForOption = [];
        this.curItem = null;
        this.suggestionData = [];
        this.curItem = null;
        this.manufacturers = [];
        this.manufacturersIds = [];
        this.loadingSuggestions = false;
        // this.$refs.form && this.$refs.form.reset(); // Only if needed
      },
      async init(item) {
        if (this.mode === 'edit' && item) {
          this.curItem = item;
          this.option = item.type;
          this.linkName = item.name;
          this.selectedMeasurementType = item.suggestionMeasurementType
            ? item.suggestionMeasurementType
            : 'Skin';
          this.valid = true;
          this.saving = false;
          this.dataForMeasurement = [];
          this.dataForOption = [];
          if (item.type == 'options') {
            this.dataForOption = await this.getDataFromFields(item.fields);
          } else {
            this.dataForMeasurement = await this.getDataFromFields(item.fields);
          }
        } else {
          this.option = 'measurements';
          this.linkName = '';
          this.selectedMeasurementType = 'Skin';
          this.valid = true;
          this.dataForMeasurement = [];
          this.dataForOption = [];
          this.saving = false;
          this.$refs.form && this.$refs.form.reset();
          this.loadingSuggestions = false;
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
              let manuName = manu ? manu.name : 'Master Measurements';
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
                  : '',
                fieldName: field.name,
                optionName: '',
                active,
                isMasterMeasurement: manuName === 'Master Measurements' ? 1 : 0,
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
        const alreadyAddedKeys = new Set(
          this.dataForMeasurement.map((item) => {
            const manu = item?.field?.parentManufacturer?.name || '';
            const gt = item?.field?.parentGarmentType?.name || '';
            const name = item?.field?.name || '';
            const uuid = item?.field?.fieldUid;
            return `${manu}|${gt}|${name}|${uuid}`;
          })
        );
        const key = `${item?.field?.parentManufacturer?.name || ''}|${
          item?.field?.parentGarmentType?.name || ''
        }|${item?.field?.name || ''}|${item.field.fieldUid}`;
        if (!alreadyAddedKeys.has(key)) {
          this.dataForMeasurement.push(item);
        }
      },
      addOption(item) {
        this.dataForOption.push(item);
      },
      removeItem(item) {
        if (this.option === 'options') {
          const idx = this.dataForOption.findIndex(
            (i) => i.field && item.field && i.field.id === item.field.id
          );
          if (idx !== -1) {
            this.dataForOption.splice(idx, 1);
          }
        } else {
          const idx = this.dataForMeasurement.findIndex(
            (i) => i.field && item.field && i.field.id === item.field.id
          );
          if (idx !== -1) {
            this.dataForMeasurement.splice(idx, 1);
          }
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
          if (vm.option == 'options') {
            payload.suggestionMeasurementType = null;
            payload.fieldIds = vm.dataForOption.map((item) => item.field.id);
            payload.optionIds = vm.dataForOption.map(
              (item) => item.option && item.option.id
            );
          } else {
            payload.fieldIds = vm.dataForMeasurement.map(
              (item) => item.field.id
            );
          }
          vm.saving = true;
          if (this.mode === 'edit') {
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
          } else {
            await vm.$http.post('/linked-measurement', { payload });
            const obj = {
              message: 'Successfully added',
              color: 'success',
            };
            vm.saving = false;
            vm.$root.openSnackbar(obj);
            vm.dialog = false;
            vm.$emit('added');
          }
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
          ...this.dataForMeasurement.map(({ field }) => field.id),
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
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id == manu.id
            );
            if (manuShow) {
              manu.active = manuShow.isShow;
            } else {
              manu.active = true;
            }
          });
          vm.manufacturers = resp.data.filter((manu) => manu.active);
          vm.manufacturersIds = vm.manufacturers.map((manu) => manu.id);
          const payload = {
            parentGarmentIds: [],
            manufacturerIds: vm.manufacturersIds,
            storeId: vm.storeId,
          };
          const response = await vm.$http.post('/field/get-fields', payload);
          this.suggestionData = response.data.filter(
            (f) =>
              f.type === 'MEASUREMENT' &&
              (f.inputType == 'NUMERIC' ||
                f.inputType == 'NUMERIC_ALLOWANCE') &&
              f.parentGarmentType
          );

          if (
            vm.isMasterMeasurementFormEnabledForStore &&
            vm.isMasterMeasurementFormEnabled
          ) {
            const resp = await vm.$http.get(
              `/stores/mm-form-fields/${vm.storeId}`
            );
            let fields = resp.data.filter(
              (f) =>
                f.type === 'MEASUREMENT' &&
                (f.inputType == 'NUMERIC' || f.inputType == 'NUMERIC_ALLOWANCE')
            );
            vm.suggestionData = [...fields, ...vm.suggestionData];
            // vm.fields.sort((a, b) => a.sortOrder - b.sortOrder);
          }
          const seenUids = new Set();
          vm.suggestionData = vm.suggestionData.filter((f) => {
            if (!f.fieldUid) return true;
            if (seenUids.has(f.fieldUid)) return false;
            seenUids.add(f.fieldUid);
            return true;
          });
          const usedFieldIds = new Set(this.getAllFieldIds());

          this.suggestionData = this.suggestionData.filter(
            (f) => !usedFieldIds.has(f.id)
          );

          vm.manufacturers.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loadingSuggestions = false; // Set loading to false
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
