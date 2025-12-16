<template>
  <v-expansion-panel>
    <v-expansion-panel-header style="background: white">
      <v-card-text
        class="d-flex justify-space-between align-center grey--text text--darken-3 pa-0"
      >
        <div class="d-flex align-center">
          <v-fade-transition hide-on-leave>
            <div
              v-if="item.fieldId && item.fieldId !== 0 && item.fieldId !== -1"
              key="2"
              style="white-space: pre"
            >
              <v-chip small>
                {{ getFieldName(item.fieldId) }}
              </v-chip>

              <span class="ml-1">
                {{ item.isChosen == 1 ? 'is' : 'is not' }}
              </span>
              <span
                v-if="item.fieldId !== 0 && !item.fieldOptions.length"
                class="ml-n1"
              >
                {{ !item.fieldOptions.length ? '...' : '' }}
              </span>
            </div>
            <div v-else key="1">Select a field below</div>
          </v-fade-transition>

          <!-- transition-group handles animating each chip independently -->
          <transition-group name="slide-x-transition" tag="div">
            <div
              v-for="(opt, index) in getSelectedOptions(item.fieldId)"
              :key="`${item.fieldId}-${opt}`"
              class="d-inline-block ml-1"
            >
              <item-list-chip :name="opt" />
              <span v-if="index < item.fieldOptions.length - 1" class="mx-1">
                or
              </span>
            </div>
          </transition-group>
        </div>

        <div class="mr-2" @click.stop="deleteLogic(index)">
          <v-btn color="error" icon small>
            <v-icon size="16">mdi-trash-can-outline</v-icon>
          </v-btn>
        </div>
      </v-card-text>
    </v-expansion-panel-header>
    <v-expansion-panel-content no-gutters class="pa-0 ma-0">
      <v-divider></v-divider>
      <v-row no-gutters>
        <v-col class="col-12 col-md-7 col-sm-6">
          <div class="px-6 custom-scroll list-height">
            <v-text-field
              v-model="searchQuery"
              prepend-inner-icon="mdi-magnify"
              dense
              outlined
              clearable
              hide-details
              ref="searchBar"
              @keydown.ctrl.70="focusSearch"
              @focus="hasFocus = true"
              @blur="hasFocus = false"
              placeholder="Search Fields"
              autoComplete="off"
              autoCorrect="off"
              class="my-4"
            ></v-text-field>
            <v-list dense class="padded py-0 mx-0 select-list field-select">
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
        </v-col>
        <div><v-divider vertical></v-divider></div>
        <v-col class="col-12 col-md-5 col-sm-6">
          <div class="px-6 custom-scroll list-height">
            <!-- is/is not selector -->
            <div class="my-4">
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
            <div style="width: 100%">
              <v-list dense class="select-list py-0">
                <v-list-item-group v-model="item.fieldOptions" multiple>
                  <v-list-item
                    active-class="selected"
                    v-for="(option, index) in getFieldOptions(item.fieldId)"
                    :key="index"
                    :value="
                      option.id === undefined || option.id === null
                        ? option.value
                        : item.fieldOptions.includes(option.value)
                        ? option.value
                        : option.id
                    "
                  >
                    <v-list-item-content>
                      <v-list-item-title class="d-flex align-center">
                        <v-checkbox
                          v-if="option.itemType !== 'HEADER'"
                          :input-value="
                            item.fieldOptions.includes(option.value) ||
                            item.fieldOptions.includes(option.id)
                          "
                          class="value-checkbox"
                          hide-details
                          color="primary"
                          readonly
                          :ripple="false"
                        ></v-checkbox>
                        <div
                          :class="{
                            'font-weight-bold': option.itemType === 'HEADER',
                          }"
                        >
                          {{ option.value }}
                        </div>
                      </v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </v-list-item-group>
              </v-list>
            </div>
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
        console.log(this.item);
        const curField = this.curFields.find((i) => i.id == id);
        return curField
          ? curField.inputType == 'BOOLEAN'
            ? this.booleanOptions
            : curField.options
          : [];
      },
      getSelectedOptions(id) {
        const curField = this.curFields.find((i) => i.id == id);
        if (!curField) return [];

        //  BOOLEAN handling
        if (curField.inputType == 'BOOLEAN') {
          return this.item.fieldOptions.slice(); // ['Yes'] / ['No']
        }

        return this.item.fieldOptions
          .map((fieldOpt) => {
            // support both old (string value) and new (id)
            // find the matching option whether fieldOpt is value or id
            const opt = curField.options.find(
              (o) => o.id === fieldOpt || o.value === fieldOpt
            );
            return opt ? opt.value : null; // always return value for display
          })
          .filter(Boolean); // remove nulls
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
  .select-list.field-select::v-deep .v-list-item {
    &.v-list-item--active {
      background: $highlight-background-color !important;
      // border-left: 6px solid var(--v-primary-base);
      outline: thin solid var(--v-primary-base);

      &::before {
        background: transparent !important;
        opacity: 0 !important;
      }
    }
  }
  .select-list:not(.field-select)::v-deep .v-list-item {
    &.v-list-item--active {
      background: $highlight-background-color !important;

      &::before {
        background: transparent !important;
        opacity: 0 !important;
      }
    }
  }
  .list-height {
    max-height: 340px;
    overflow-y: auto;
  }
  .value-checkbox {
    margin: -6px 4px 0 0;
  }
  ::v-deep(.v-expansion-panel-content__wrap) {
    padding: 0 !important;
  }
  .v-expansion-panel::v-deep {
    border-radius: $border-radius-root;

    .v-expansion-panel-header {
      border-bottom-left-radius: $border-radius-root;
      border-bottom-right-radius: $border-radius-root;
      &.v-expansion-panel-header--active {
        // same as sticky header in data entry
        -webkit-box-shadow:
          rgba(50, 50, 93, 0.03) 0px 6px 12px -2px,
          rgba(0, 0, 0, 0.07) 0px 3px 8px -3px;
        box-shadow:
          rgba(50, 50, 93, 0.03) 0px 6px 12px -2px,
          rgba(0, 0, 0, 0.07) 0px 3px 8px -3px;
        .v-expansion-panel-header__icon .v-icon {
          color: rgba(0, 0, 0, 0.54) !important;
        }
        i {
          color: inherit !important;
        }
      }
    }
  }
</style>
