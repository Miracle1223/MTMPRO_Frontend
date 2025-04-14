<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="850">
    <v-card>
      <!-- <v-card-title>Add Logic</v-card-title> -->
      <v-card-text class="scrollable" style="max-height: calc(90% - 60px)">
        <div class="d-flex align-center mb-4">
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
          <div class="ml-2 d-flex">
            this field by default, and
            <span style="text-transform: lowercase">
              &nbsp;{{ !isVisible | visible }}&nbsp;
            </span>
            it when:
          </div>
        </div>
        <v-expansion-panels
          accordian
          class="d-flex flex-column"
          v-model="expandedPanels"
        >
          <div v-for="(item, index) in options" :key="index">
            <edit-logic-modal-expansion-panel
              ref="expansionPanelRef"
              :item="item"
              :index="index"
              :fields="fields"
              :isFieldDisabled="isFieldDisabled"
              :focusSearch="focusSearch"
              :isOpened="expandedPanels === index"
              @deleteLogic="deleteLogic"
              @click.native="focusSearchIndex = index"
            ></edit-logic-modal-expansion-panel>
            <!-- relation buttons -->
            <div>
              <div
                class="py-3 btn-relation relative"
                v-if="index < options.length - 1"
              >
                <v-scale-transition hide-on-leave origin="center center">
                  <v-divider
                    class="absolute grey"
                    style="top: 0; bottom: 0; left: 26px; border-width: 1px"
                    v-if="options[index + 1].relation"
                    vertical
                  ></v-divider>
                </v-scale-transition>
                <v-btn
                  depressed
                  class="mr-2"
                  @click="addLogicAnd(index + 1)"
                  :disabled="options[index + 1].relation"
                  small
                  :color="options[index + 1].relation ? 'grey darken-2' : ''"
                >
                  and
                </v-btn>
                <v-btn
                  depressed
                  @click="addLogicOR(index + 1)"
                  :disabled="!options[index + 1].relation"
                  small
                >
                  or
                </v-btn>
              </div>
              <div v-else class="py-3 btn-relation relative">
                <v-btn
                  depressed
                  class="mr-2"
                  @click="addLogicAnd(-1)"
                  small
                  outlined
                  :disabled="!isPrevLogicSelected(options[options.length - 1])"
                  color="primary"
                >
                  <!-- :disable until both field and options are selected-->
                  and
                </v-btn>
                <v-btn
                  depressed
                  @click="addLogicOR(-1)"
                  small
                  outlined
                  :disabled="!isPrevLogicSelected(options[options.length - 1])"
                  color="primary"
                >
                  <!-- :disable until both field and options are selected-->
                  or
                </v-btn>
              </div>
            </div>
          </div>
        </v-expansion-panels>
        <div class="d-flex align-center mt-5">
          <div class="mr-1">On finished orders,</div>
          <v-select
            v-model="isAlwaysVisible"
            :items="[
              {
                value: false,
                text: 'show or hide this field depending on the logic.',
              },
              {
                value: true,
                text: 'always show this field.',
              },
            ]"
            item-value="value"
            item-text="text"
            dense
            hide-details
            outlined
            style="width: 365px"
          ></v-select>
        </div>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="getLogicString()"
          :disabled="isSaveDisabled()"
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
  import EditLogicModalExpansionPanel from './EditLogicModalExpansionPanel.vue';

  export default {
    components: {
      EditLogicModalExpansionPanel,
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
        rules: formInputRules,
        field: null,
        visibleItems: [
          { value: false, text: 'Hide' },
          { value: true, text: 'Show' },
        ],
        options: [
          {
            fieldId: 0,
            fieldOptions: [],
            isChosen: 1,
            relation: false,
          },
        ],
        isVisible: false,
        isAlwaysVisible: false,
        searchQuery: null,
        type: 'single_logic',
        multipleFields: [],
        hasFocus: false,
        expandedPanels: -1,
        focusSearchIndex: null,
      };
    },
    mounted() {
      document.addEventListener('keydown', this.focusSearch);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.focusSearch);
    },
    computed: {
      ...mapGetters(['storeId']),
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
        this.isVisible = obj.isVisible;
        this.isAlwaysVisible = obj.isAlwaysVisible;
        this.options = obj.option;
        if (this.options.length === 1) {
          this.expandedPanels = 0;
        }
        this.dialog = true;
      },
      resetForm() {
        this.field = null;
        this.isVisible = false;
        this.isAlwaysVisible = true;
        this.options = [
          {
            fieldId: 0,
            fieldOptions: [],
            isChosen: 1,
            relation: false,
          },
        ];
        this.expandedPanels = -1;
        this.$refs.form && this.$refs.form.reset();
      },
      getLogicString() {
        this.$emit(
          'logic',
          generateLogicString({
            isVisible: this.isVisible,
            isAlwaysVisible: this.isAlwaysVisible,
            option: this.options,
          })
        );
        this.field = null;
        this.$refs.form && this.$refs.form.reset();
        this.dialog = false;
      },
      isFieldDisabled(curField) {
        if (this.type == 'single_logic') return false;
        return this.multipleFields.some((el) => el.id == curField.id);
      },
      focusSearch(e) {
        if (
          !(
            e.keyCode === 70 &&
            (e.ctrlKey || e.metaKey) &&
            this.focusSearchIndex != null
          )
        )
          return;
        e.preventDefault();
        const searchBar =
          this.$refs.expansionPanelRef?.[
            this.focusSearchIndex
          ]?.getSearchBarRef();
        if (!searchBar) return;
        const inputText = searchBar?.$el.querySelector('input');
        searchBar.isMenuActive = true;
        searchBar?.focus();
        inputText?.select();
      },
      addLogicOR(index) {
        const checkLastOptionSelected = () =>
          this.options[this.options.length - 1].fieldId &&
          this.options[this.options.length - 1].fieldOptions.length;
        if (index === -1) {
          //if options is not selected from last then it will not end new option
          if (checkLastOptionSelected()) {
            this.options.push({
              fieldId: 0,
              fieldOptions: [],
              isChosen: 1,
              relation: false,
            });
            this.expandedPanels = this.options.length - 1;
          } else {
            this.options[this.options.length - 1].relation = false;
          }
        } else {
          this.options[index].relation = false;
        }
      },
      addLogicAnd(index) {
        const checkLastOptionSelected = () =>
          this.options[this.options.length - 1].fieldId &&
          this.options[this.options.length - 1].fieldOptions.length;
        if (index === -1) {
          if (checkLastOptionSelected()) {
            this.options.push({
              fieldId: 0,
              fieldOptions: [],
              isChosen: 1,
              relation: true,
            });
            this.expandedPanels = this.options.length - 1;
          } else {
            this.options[this.options.length - 1].relation = true;
          }
        } else {
          this.options[index].relation = true;
        }
      },
      deleteLogic(index) {
        if (this.options.length > 1) {
          this.options.splice(index, 1);
        } else {
          this.options[index].fieldId = 0;
          this.options[index].fieldOptions = [];
          this.options[index].fieldOptions = 1;
          this.options[index].relation = false;
        }
      },
      isSaveDisabled() {
        return !this.options.every((item) => {
          return item.fieldId && item.fieldOptions.length;
        });
      },
      isPrevLogicSelected(field) {
        return field.fieldId && field.fieldOptions.length;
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
  .btn-relation {
    ::v-deep(.theme--light.v-btn.v-btn--disabled.v-btn--has-bg) {
      background-color: #444 !important;
      color: white !important;
    }
  }
</style>
