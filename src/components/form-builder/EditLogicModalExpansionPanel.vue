<template>
  <v-expansion-panel>
    <v-expansion-panel-header>
      <div class="d-flex justify-space-between align-center">
        <div v-if="item.fieldId !== 0 && item.fieldOptions.length">
          {{ getFieldName(item.fieldId) }}
          {{ item.isChosen == 1 ? 'is' : 'is not' }}
          <span v-for="(opt, index) in item.fieldOptions" :key="index">
            <item-list-chip :name="opt" :color="isOpened ? 'white' : ''" />
            &nbsp;
            <span v-if="index < item.fieldOptions.length - 1">or &nbsp;</span>
          </span>
        </div>
        <div v-else>Select a field below</div>
        <div class="ml-16" @click.stop="deleteLogic(index)">
          <v-icon>mdi-trash-can-outline</v-icon>
        </div>
      </div>
    </v-expansion-panel-header>
    <v-expansion-panel-content no-gutters class="pa-0 ma-0">
      <v-divider></v-divider>
      <v-row no-gutters>
        <v-col class="col-12 col-md-7 col-sm-6">
          <div class="px-4 custom-scroll list-height">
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
            <v-list dense class="padded py-0 mx-0 select-list">
              <v-list-item-group v-model="item.fieldId">
                <v-list-item
                  v-for="(field, index) in curFields"
                  :key="field.id"
                  :value="field.id"
                  active-class="selected"
                  :disabled="isFieldDisabled(field)"
                  @click="item.fieldOptions = []"
                >
                  <v-list-item-content>
                    <v-list-item-title style="width: 100%">
                      <v-row no-gutters class="d-flex align-center">
                        <v-col cols="8" class="text-truncate">
                          <div class="d-flex align-center">
                            <div v-if="field.sectionId" class="mr-2">
                              <item-list-chip :name="field.sectionObj.name" />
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
          <v-divider></v-divider>
        </v-col>
        <div><v-divider vertical></v-divider></div>
        <v-col class="col-12 col-md-5 col-sm-6">
          <div>
            <v-select
              class="mx-2 chosen-select"
              item-text="text"
              item-value="value"
              :items="chosenItems"
              outlined
              dense
              hide-details
              v-model="item.isChosen"
            ></v-select>
          </div>
          <div class="pt-4 px-4 custom-scroll list-height" style="width: 100%">
            <v-list dense class="select-list">
              <v-list-item-group v-model="item.fieldOptions" multiple>
                <v-list-item
                  active-class="selected"
                  v-for="(option, index) in getFieldOptions(item.fieldId)"
                  :key="index"
                  :value="option.value"
                >
                  <v-list-item-content>
                    <v-list-item-title class="d-flex align-center">
                      <v-checkbox
                        :input-value="item.fieldOptions.includes(option.value)"
                        class="value-checkbox"
                        hide-details
                        color="primary"
                        readonly
                        :ripple="false"
                      ></v-checkbox>
                      <div>{{ option.value }}</div>
                    </v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list-item-group>
            </v-list>
          </div>
        </v-col>
      </v-row>
    </v-expansion-panel-content>
  </v-expansion-panel>
</template>

<script lang="ts">
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';

  export default {
    components: {
      ItemListChip,
    },
    props: {
      item: Object,
      index: Number,
      fields: Array,
      isFieldDisabled: Function,
      focusSearch: Function,
      isOpened: Boolean,
    },
    data() {
      return {
        searchQuery: '',
        hasFocus: false,
        chosenItems: [
          { value: 1, text: 'is' },
          { value: 2, text: 'is not' },
        ],
        inputType: {
          SINGLE_SELECT: 'Select One',
          MULTI_SELECT: 'Select Many',
          BOOLEAN: 'Checkbox',
        },
        booleanOptions: [{ value: 'Yes' }, { value: 'No' }],
      };
    },
    computed: {
      curFields() {
        let result;
        result = this.fields
          .filter(
            (field) =>
              (field.inputType == 'SINGLE_SELECT' ||
                field.inputType == 'MULTI_SELECT' ||
                field.inputType == 'BOOLEAN') &&
              field.id !== this.fieldId
          )
          .sort((a, b) => a.sortOrder - b.sortOrder);
        if (this.searchQuery) {
          result = result.filter((field) =>
            field.name.toLowerCase().includes(this.searchQuery.toLowerCase())
          );
        }
        return result;
      },
    },
    methods: {
      getFieldName(id) {
        return this.fields.find((field) => field.id === id)?.name || '';
      },
      getFieldOptions(id) {
        const curField = this.curFields.find((i) => i.id == id);
        return curField
          ? curField.inputType == 'BOOLEAN'
            ? this.booleanOptions
            : curField.options
          : [];
      },
      deleteLogic(index) {
        this.$emit('deleteLogic', index);
      },
      getSearchBarRef() {
        return this.$refs.searchBar;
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
  ::v-deep(.v-expansion-panel-content__wrap) {
    padding: 0 !important;
  }
</style>
