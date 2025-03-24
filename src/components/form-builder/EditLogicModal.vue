<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title>Add Logic</v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-md-6 d-flex align-center">
            <v-select
              class="text-capitalize"
              item-text="text"
              item-value="value"
              :items="visibleItems"
              v-model="isVisible"
              outlined
              dense
              hide-details
            ></v-select>
            <div class="ml-2 d-flex">this field by default.</div>
          </v-col>
        </v-row>
        <v-row class="d-flex align-center mx-1 mb-8">
          <div>
            And
            <span class="font-weight-bold" style="text-transform: lowercase">
              {{ !isVisible | visible }}
            </span>
            this field if the selected option
          </div>
          <v-select
            class="mx-2 chosen-select"
            item-text="text"
            item-value="value"
            :items="chosenItems"
            v-model="isChosen"
            outlined
            dense
            hide-details
          ></v-select>
          <div>chosen:</div>
        </v-row>
        <!-- Selection Card -->
        <v-card outlined class="mt-n3">
          <v-row no-gutters>
            <v-col class="col-12 col-md-7 col-sm-6">
              <v-text-field
                v-model="searchQuery"
                prepend-inner-icon="mdi-magnify"
                dense
                solo
                flat
                clearable
                hide-details
                ref="searchBar"
                @keydown.ctrl.70="focusSearch"
                @focus="hasFocus = true"
                @blur="hasFocus = false"
                label="Ctrl + F"
                autoComplete="off"
                autoCorrect="off"
                class="mx-2"
              ></v-text-field>
              <v-divider></v-divider>
              <div class="pt-4 px-4 custom-scroll list-height">
                <!-- <v-card-subtitle class="caps py-0 px-4">Field</v-card-subtitle> -->
                <v-list dense class="padded py-0 mx-0 select-list">
                  <v-list-item-group v-model="curFieldIndex">
                    <v-list-item
                      v-for="(field, index) in curFields"
                      :key="index"
                      active-class="selected"
                      :disabled="isFieldDisabled(field)"
                      @click="curOptionIndex = -1"
                    >
                      <v-list-item-content>
                        <v-list-item-title style="width: 100%">
                          <v-row no-gutters class="d-flex align-center">
                            <v-col cols="8" class="text-truncate">
                              <div class="d-flex align-center">
                                <div v-if="field.sectionId" class="mr-2">
                                  <item-list-chip
                                    :name="field.sectionObj.name"
                                  />
                                </div>
                                {{ field.name }}
                              </div>
                            </v-col>
                            <v-col cols="4" align-self="end">
                              <span class="grey--text">
                                {{ inputType[field.inputType] }}
                              </span>
                            </v-col>
                          </v-row>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list-item-group>
                </v-list>
              </div>
            </v-col>
            <div><v-divider vertical></v-divider></div>
            <v-col class="col-12 col-md-5 col-sm-6 d-flex">
              <div
                class="pt-4 px-4 custom-scroll list-height"
                style="width: 100%"
              >
                <v-card-subtitle class="caps py-0 px-4">Option</v-card-subtitle>
                <v-list dense class="select-list">
                  <v-list-item-group
                    v-model="curOptionIndex"
                    :multiple="isChosen == 3"
                  >
                    <div v-for="(option, index) in curOptions" :key="index">
                      <v-list-item active-class="selected">
                        <!-- <v-list-item-content>
                        </v-list-item-content> -->
                        <v-list-item-content>
                          <v-list-item-title class="d-flex align-center">
                            <v-checkbox
                              :input-value="
                                Array.isArray(curOptionIndex) &&
                                curOptionIndex.indexOf(index) != -1
                              "
                              class="value-checkbox"
                              hide-details
                              color="primary"
                              readonly
                              v-if="isChosen == 3"
                              :ripple="false"
                            ></v-checkbox>
                            <div>{{ option.value }}</div>
                          </v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </div>
                  </v-list-item-group>
                </v-list>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-radio-group
          v-model="isAlwaysVisible"
          dense
          hide-details
          class="mt-5 pt-0"
        >
          <v-radio
            :value="false"
            label="Show or hide this field on the final order depending on the logic conditions"
          ></v-radio>
          <v-radio
            :value="true"
            label="Always show this field on the final order, even when the conditions are false"
          ></v-radio>
        </v-radio-group>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="getLogicString()"
          :disabled="curOptionIndex == -1 || curOptionIndex?.length === 0"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
            $emit('cancelLogic');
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
  import _ from 'lodash';
  import { formInputRules } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import { generateLogicString, parseLogicString } from '@/utils/logicUtils';
  import ItemListChip from './ItemListChip.vue';

  export default {
    components: {
      ItemListChip,
    },
    props: {
      activator: String,
      saveFieldHandler: {
        type: Function,
        default: () => {},
      },
      fields: {
        type: Array,
        default: () => [],
      },
      fieldId: {
        type: Number,
        default: 0,
      },
    },
    filters,
    data() {
      return {
        dialog: false,
        name: '',
        rules: formInputRules,
        field: null,
        visibleItems: [
          { value: false, text: 'Hide' },
          { value: true, text: 'Show' },
        ],
        chosenItems: [
          { value: 1, text: 'is' },
          { value: 2, text: 'is not' },
          { value: 3, text: 'is any of' },
        ],
        inputType: {
          SINGLE_SELECT: 'Select One',
          MULTI_SELECT: 'Select Many',
          BOOLEAN: 'Checkbox',
        },
        booleanOptions: [{ value: 'Yes' }, { value: 'No' }],
        isVisible: false,
        isChosen: 1,
        isAlwaysVisible: false,
        curOptionIndex: -1,
        curFieldIndex: -1,
        isInit: false,
        searchQuery: null,
        type: 'single_logic',
        multipleFields: [],
        hasFocus: false,
      };
    },
    watch: {
      isChosen(v) {
        if (!this.isInit) {
          if (v == 3) {
            this.curOptionIndex = [];
          } else {
            this.curOptionIndex = -1;
          }
        }
        this.isInit = false;
      },
    },
    mounted() {
      document.addEventListener('keydown', this.focusSearch);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.focusSearch);
    },
    computed: {
      ...mapGetters(['storeId']),
      curFields() {
        let result;
        result = this.fields.filter(
          (field) =>
            (field.inputType == 'SINGLE_SELECT' ||
              field.inputType == 'MULTI_SELECT' ||
              field.inputType == 'BOOLEAN') &&
            field.id !== this.fieldId
        );
        result.sort((a, b) => a.sortOrder - b.sortOrder);
        if (this.searchQuery) {
          result = result.filter((field) =>
            field.name.toLowerCase().includes(this.searchQuery.toLowerCase())
          );
          this.curOptionIndex = -1;
          this.curFieldIndex = -1;
        }
        return result;
      },
      curFieldId() {
        const curField = this.curFields[this.curFieldIndex];
        if (!curField) {
          return 0;
        }
        return curField.id;
      },
      curOptions() {
        const curField = this.curFields[this.curFieldIndex];
        if (!curField) {
          return [];
        }
        if (curField.inputType == 'BOOLEAN') {
          return this.booleanOptions;
        }
        return curField.options;
      },
      curOptionName() {
        if (this.isChosen == 3) {
          let options = this.curOptionIndex.map(
            (index) => this.curOptions[index] && this.curOptions[index].value
          );
          return JSON.stringify(options);
        } else {
          const curOption = this.curOptions[this.curOptionIndex];
          if (!curOption) {
            return '';
          }
          return curOption.value;
        }
      },
    },
    methods: {
      open(field, type = 'single_logic') {
        this.resetForm();
        this.type = type;
        let obj;
        if (type == 'single_logic') {
          this.field = field;
          obj = parseLogicString(this.field.logic);
        } else {
          this.field = field[0];
          this.multipleFields = field;
          obj = parseLogicString('');
        }
        // this.curOptionIndex = -1;
        // this.curFieldIndex = -1;

        this.isVisible = obj.isVisible;
        this.isChosen = obj.isChosen;
        this.isAlwaysVisible = obj.isAlwaysVisible;
        this.curFieldIndex = this.curFields.findIndex(
          (field) => field.id == obj.fieldId
        );
        this.isInit = true;
        if (this.isChosen == 3) {
          if (Array.isArray(obj.optionName)) {
            this.curOptionIndex = obj.optionName
              .map((option) =>
                this.curOptions.findIndex((op) => op.value == option)
              )
              .filter((el) => el != -1);
          }
        } else {
          this.curOptionIndex = this.curOptions.findIndex(
            (option) => option.value == obj.optionName
          );
        }
        this.dialog = true;
      },
      resetForm() {
        this.field = null;
        this.name = '';
        this.isVisible = false;
        this.isChosen = true;
        this.isAlwaysVisible = true;
        this.$refs.form && this.$refs.form.reset();
      },
      getLogicString() {
        this.$emit(
          'logic',
          generateLogicString({
            isVisible: this.isVisible,
            isChosen: this.isChosen,
            isAlwaysVisible: this.isAlwaysVisible,
            fieldId: this.curFieldId,
            optionName: this.curOptionName,
          })
        );
        this.field = null;
        this.name = '';
        this.$refs.form && this.$refs.form.reset();
        this.dialog = false;
      },
      isFieldDisabled(curField) {
        if (this.type == 'single_logic') return false;
        return this.multipleFields.some((el) => el.id == curField.id);
      },
      focusSearch(e) {
        if (!this.$refs.searchBar) return;
        const inputText = this.$refs.searchBar.$el.querySelector('input');
        if (!(e.keyCode === 70 && (e.ctrlKey || e.metaKey))) return;
        e.preventDefault();
        this.$refs.searchBar.isMenuActive = true;
        this.$refs.searchBar.focus();
        if (this.$refs.searchBar) inputText.select();
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-select {
    width: 120px;
    flex-grow: 0;
  }
  .select-list::v-deep .v-list-item {
    border-radius: 5px;
    &:before {
      border-radius: 5px;
    }
  }
  .list-height {
    max-height: 280px;
    overflow-y: auto;
  }
  .value-checkbox {
    margin: -6px 4px 0 0;
  }
</style>
