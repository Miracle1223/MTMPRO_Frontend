<template>
  <div>
    <v-card-title class="px-0 pt-3 pb-3">
      {{ garmentType }}&nbsp;
      <span v-html="section"></span>
      <v-divider class="ml-3 grey"></v-divider>
    </v-card-title>
    <v-row class="mb-1">
      <v-col
        class="col-12 col-sm-12 col-md-12"
        v-if="section == 'Measurements'"
      >
        <v-row>
          <!-- Height and weight -->
          <v-col
            class="col-12 col-sm-4 col-md-4 pb-0"
            v-for="(i, index) in bookend_measurement_top"
            :key="index"
            :class="{ highlighter: !i.value }"
          >
            <v-list class="py-0">
              <v-list-item>
                <!--Field Name-->
                <v-list-item-content class="field-name align-self-start">
                  {{ i.name }}
                </v-list-item-content>

                <!--Field Value-->
                <v-list-item-content class="field-value">
                  {{ i.value }}
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-col>
      <v-col
        class="col-12 col-sm-6 col-md-6"
        :class="section == 'Measurements' ? 'pt-0' : ''"
        v-for="(cf, key) in columns"
        :key="key"
      >
        <v-list class="py-0">
          <div v-for="(item, index) in cf" :key="index">
            <v-list-item
              :class="{
                highlighter:
                  !item.selectedItem ||
                  (typeof item.selectedItem === 'object' &&
                    !Array.isArray(item.selectedItem) &&
                    !item.selectedItem.value) ||
                  (Array.isArray(item.selectedItem) &&
                    !item.selectedItem.length),
              }"
              v-if="item.inputType !== 'TEXT' && item.inputType !== 'SECTION'"
              class="field"
            >
              <!-- v-on="
                  item.selectedItem
                    ? { click: () => copyVal(item.selectedItem) }
                    : {}
                " -->
              <!-- @click.prevent="copyVal(item.selectedItem)" -->
              <!--Fields-->

              <!--Field Name-->
              <v-list-item-content class="field-name align-self-start">
                {{ item.name }}
                <span v-show="item.mfCode" class="mfCode">
                  {{ item.mfCode }}
                </span>
                <!-- <div
                v-if="
                  item.inputType === 'SINGLE_SELECT' ||
                  item.inputType === 'MULTI_SELECT'
                "
              >
                <span class="mfCode">
                  {{ item.mfCode }}
                </span>
              </div> -->
              </v-list-item-content>

              <!--Field Value-->
              <v-list-item-content
                class="field-value"
                v-if="
                  item.inputType === 'ALPHA_NUM' || item.inputType === 'NUMERIC'
                "
              >
                <template v-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    {{
                      getNumericConv(
                        item.selectedItem,
                        isShowConversions && manufacturerData
                      )
                    }}
                    <template v-if="item.isDividedByTwo">
                      {{
                        getNumericConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ) | dividedByTwo
                      }}
                    </template>
                    <br />
                  </span>
                  <span class="locked-field">
                    {{ getLastLockedField(item) }}
                  </span>
                </template>
                <template v-else>
                  {{
                    getNumericConv(
                      item.selectedItem,
                      isShowConversions && manufacturerData
                    )
                  }}
                  <template v-if="item.isDividedByTwo">
                    {{
                      getNumericConv(
                        item.selectedItem,
                        isShowConversions && manufacturerData
                      ) | dividedByTwo
                    }}
                  </template>
                </template>
              </v-list-item-content>

              <!--Fixed Value-->
              <v-list-item-content
                class="field-value"
                v-if="item.inputType === 'FIXED_VALUE'"
              >
                {{ item.hint || item.value }}
                <span v-show="item.extraMfCode" class="mfCode">
                  {{ item.extraMfCode }}
                </span>
              </v-list-item-content>

              <!--Boolean Value-->
              <v-list-item-content
                class="field-value"
                v-if="item.inputType === 'BOOLEAN'"
              >
                <template v-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    {{ item.selectedItem | boolean }}
                  </span>
                  <br />
                  <span class="locked-field">
                    {{ getLastLockedField(item) }}
                  </span>
                </template>
                <template v-else>
                  {{ item.selectedItem | boolean }}
                </template>
              </v-list-item-content>

              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'NUMERIC_ALLOWANCE'"
              >
                <template v-if="hasLastLockedField(item)">
                  <span
                    class="highlighted-field"
                    v-html="
                      $options.filters.allowance([
                        getNumericAllowanceConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ),
                        item.isDividedByTwo,
                      ])
                    "
                  ></span>
                  <br />
                  <span
                    class="locked-field"
                    v-html="
                      $options.filters.allowance([
                        getLastLockedField(item),
                        item.isDividedByTwo,
                      ])
                    "
                  ></span>
                </template>
                <span
                  v-else
                  v-html="
                    $options.filters.allowance([
                      getNumericAllowanceConv(
                        item.selectedItem,
                        isShowConversions && manufacturerData
                      ),
                      item.isDividedByTwo,
                    ])
                  "
                ></span>
              </v-list-item-content>
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'TRY_ON_ADJUSTMENT'"
              >
                <template v-if="hasLastLockedField(item)">
                  <span
                    class="highlighted-field"
                    v-html="
                      $options.filters.tryon([
                        getTryonSizeConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ),
                        item.isDividedByTwo,
                      ])
                    "
                  ></span>
                  <br />
                  <span
                    class="locked-field"
                    v-html="
                      $options.filters.tryon([
                        getTryonSizeConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ),
                        item.isDividedByTwo,
                      ])
                    "
                  ></span>
                </template>
                <span
                  v-else
                  v-html="
                    $options.filters.tryon([
                      getTryonSizeConv(
                        item.selectedItem,
                        isShowConversions && manufacturerData
                      ),
                      item.isDividedByTwo,
                    ])
                  "
                ></span>
              </v-list-item-content>
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'ALTERATION_TYPE'"
              >
                <template v-if="hasLastLockedField(item)">
                  <span
                    class="highlighted-field"
                    v-html="
                      $options.filters.alteration(
                        getAlterationConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      )
                    "
                  ></span>
                  <br />
                  <span
                    class="locked-field"
                    v-html="
                      $options.filters.alteration(getLastLockedField(item))
                    "
                  ></span>
                </template>
                <span
                  v-else
                  v-html="
                    $options.filters.alteration(
                      getAlterationConv(
                        item.selectedItem,
                        isShowConversions && manufacturerData
                      )
                    )
                  "
                ></span>
              </v-list-item-content>
              <v-list-item-content
                class="field-value multi-select-content"
                v-else-if="item.inputType === 'MULTI_SELECT'"
              >
                <template v-if="hasLastLockedField(item)">
                  <ul>
                    <li
                      v-for="(val, index1) in item.selectedItem"
                      :key="index1"
                      class="highlighted-field"
                    >
                      <span class="d-inline" :class="{ 'mr-1': val.mfCode }">
                        {{ val.value }}
                      </span>
                      <span v-if="val.mfCode" class="mfCode d-inline-block">
                        {{ val.mfCode }}
                      </span>
                    </li>
                  </ul>
                  <ul>
                    <li
                      v-for="(val, index1) in getLastLockedField(item) || []"
                      :key="index1"
                      class="locked-field"
                    >
                      <span
                        class="d-inline"
                        :class="{ 'mr-1': selectMfCode(val) }"
                      >
                        {{ val | selectValue }}
                      </span>
                      <span
                        v-if="selectMfCode(val)"
                        class="mfCode d-inline-block"
                      >
                        {{ val | selectMfCode }}
                      </span>
                    </li>
                  </ul>
                </template>
                <template v-else>
                  <ul>
                    <li
                      v-for="(val, index1) in item.selectedItem"
                      :key="index1"
                    >
                      <template v-if="val.isWriteInContentField">
                        <div class="write-in-value">{{ val.value }}:</div>
                        <div v-if="val.mfCode" class="mfCode">
                          {{ val.mfCode }}
                        </div>
                        <div>
                          {{ val.writeInContent }}
                        </div>
                      </template>
                      <template v-else>
                        <span class="d-inline" :class="{ 'mr-1': val.mfCode }">
                          {{ val ? val.value : '' }}
                        </span>
                        <span v-if="val.mfCode" class="mfCode d-inline-block">
                          {{ val.mfCode }}
                        </span>
                      </template>
                    </li>
                  </ul>
                </template>
              </v-list-item-content>
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'SINGLE_SELECT'"
              >
                <template v-if="item.isWriteInContentField">
                  <div class="write-in-value">
                    {{ item.selectedItem | selectValue }}:
                  </div>
                  <div
                    v-show="item.selectedItem && item.selectedItem.mfCode"
                    class="mfCode"
                  >
                    {{ item.selectedItem | selectMfCode }}
                  </div>
                  <div>
                    {{ item.writeInContent }}
                  </div>
                </template>
                <template v-else-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    <!-- {{ item.selectedItem ? item.selectedItem.value : "" }} -->
                    <div>{{ item.selectedItem | selectValue }}</div>
                    <div
                      v-show="item.selectedItem && item.selectedItem.mfCode"
                      class="mfCode"
                    >
                      {{ item.selectedItem | selectMfCode }}
                    </div>
                  </span>
                  <br />
                  <span class="locked-field">
                    <div>{{ getLastLockedField(item) | selectValue }}</div>
                    <div
                      v-show="item.selectedItem && item.selectedItem.mfCode"
                      class="mfCode"
                    >
                      {{ item.selectedItem | selectMfCode }}
                    </div>
                  </span>
                </template>
                <template v-else>
                  <div>{{ item.selectedItem | selectValue }}</div>
                  <div
                    v-show="item.selectedItem && item.selectedItem.mfCode"
                    class="mfCode"
                  >
                    {{ item.selectedItem | selectMfCode }}
                  </div>
                </template>
              </v-list-item-content>
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
              >
                <template v-if="item.isWriteInContentField">
                  <div class="write-in-value">
                    {{ item | selectTrimmingValue }}:
                  </div>
                  <div v-show="item.selectedItem" class="mfCode">
                    {{ item.selectedItem | selectMfCode }}
                  </div>
                  <div>
                    {{ item.writeInContent }}
                  </div>
                </template>
                <template v-else-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    <!-- {{ item.selectedItem ? item.selectedItem.value : "" }} -->
                    <div>{{ item | selectTrimmingValue }}</div>
                    <div v-show="item.selectedItem" class="mfCode">
                      {{ item.selectedItem | selectMfCode }}
                    </div>
                  </span>
                  <br />
                  <span class="locked-field">
                    <div>{{ getLastLockedField(item) | selectValue }}</div>
                    <div v-show="item.selectedItem" class="mfCode">
                      {{ item.selectedItem | selectMfCode }}
                    </div>
                  </span>
                </template>
                <template v-else>
                  <div>{{ item | selectTrimmingValue }}</div>
                  <div v-show="item.selectedItem" class="mfCode">
                    {{ item.selectedItem | selectMfCode }}
                  </div>
                </template>
              </v-list-item-content>
            </v-list-item>

            <v-list-item
              v-else-if="item.inputType === 'TEXT'"
              class="flex-column text-area-item field"
            >
              <v-list-item-content class="field-name align-self-start">
                <span>{{ item.name }}</span>
                <span v-show="item.mfCode" class="mfCode">
                  {{ item.mfCode }}
                </span>
              </v-list-item-content>
              <template v-if="hasLastLockedField(item)">
                <v-list-item-content
                  class="field-value align-self-start pt-0 text-area-content highlighted-field"
                  v-html="item.selectedItem"
                ></v-list-item-content>
                <v-list-item-content
                  class="field-value align-self-start pt-0 text-area-content locked-field"
                  v-html="getLastLockedField(item)"
                ></v-list-item-content>
              </template>
              <template v-else>
                <v-list-item-content
                  class="field-value align-self-start pt-0 text-area-content"
                  v-html="item.selectedItem"
                ></v-list-item-content>
              </template>
            </v-list-item>

            <v-list-item v-else-if="item.inputType == 'SECTION'" class="header">
              <v-list-item-content
                class="field-name align-self-start section-header"
              >
                <div class="d-flex flex-column">
                  <div>{{ item.name }}</div>
                  <div v-show="item.mfCode" class="mfCode black--text">
                    {{ item.mfCode }}
                  </div>
                </div>
              </v-list-item-content>
            </v-list-item>
          </div>
          <!-- <v-list-item-content v-else class="field-value"
							><span v-html="item.selectedItem"></span
							><span v-if="manfCodeOption" class="mfCode"
								>Code Option</span
							>
						</v-list-item-content> -->

          <!--Icon-->
          <!-- <v-list-item-action v-if="edit" @click="editItem(item)">
                    <v-icon class="edit">mdi-pencil</v-icon>
                  </v-list-item-action> -->
          <!-- <v-list-item-action v-if="item.selectedItem">
                    <v-icon class="copy-ico mfCode" :ripple="false"
                      >mdi-content-copy</v-icon
                    >
                  </v-list-item-action> -->

          <!--<v-divider></v-divider>-->
        </v-list>
      </v-col>
    </v-row>
    <!-- <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" /> -->
  </div>
</template>

<script>
  // import EditPopupReviewLock from "@/components/store/review-and-lock/EditPopupReviewLock";
  import { checkLastSectionField } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    getTryonValues,
    getNumericConv,
    getNumericAllowanceConv,
    getTryonSizeConv,
    getAlterationConv,
    checkEmpty,
  } from '@/utils/pdfUtils';
  import { isVisibleField, checkVisibleFields } from '@/utils/logicUtils';
  import { mapGetters } from 'vuex';
  export default {
    data: function () {
      return {
        cols: 2,
      };
    },
    name: '',
    props: {
      section: {
        type: String,
        default: '',
      },
      childField: {
        type: Array,
        default: () => [],
      },
      garmentType: {
        type: String,
        default: '',
      },
      whFields: {
        type: Array,
        default: () => [],
      },
      // edit: {
      //   type: Boolean,
      //   default: true,
      // },
      status: {
        type: String,
        default: '',
      },
      lockedFields: {
        type: Array,
        default: () => [],
      },
      composite: {
        type: Boolean,
        default: false,
      },
      showHighlight: {
        type: Boolean,
        default: false,
      },
      manufacturerData: {
        type: Object,
        default: null,
      },
      isShowConversions: {
        type: Boolean,
        default: true,
      },
    },
    // components: {
    // 	EditPopupReviewLock,
    // },
    computed: {
      ...mapGetters(['isLogicField']),
      columns() {
        let columns = [];
        this.childField.forEach((field) => {
          let selectedArray = [];
          if (
            field.selectedItem &&
            Array.isArray(field.selectedItem) &&
            field.selectedItem.length
          ) {
            selectedArray = [];
            field.selectedItem.forEach((element) => {
              field.options =
                field.options || (field.field && field.field.options);
              if (!element.value) {
                const selectedVal = element.split('->');
                const option = field.options.find(
                  (op) => op.value === selectedVal[0]
                );
                selectedArray.push({
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                  isWriteInContentField:
                    option && option.itemType === 'WRITE_IN',
                  writeInContent: option ? option.writeInContent : '',
                });
              } else {
                selectedArray.push(element);
              }
            });
            field.selectedItem = selectedArray;
          }
          if (
            field.inputType === 'SINGLE_SELECT' &&
            field.selectedItem &&
            this.status !== 'locked'
          ) {
            const selectedVal =
              field.selectedItem && field.selectedItem.split
                ? field.selectedItem.split('->')
                : '';
            if (field.type == 'MEASUREMENT') {
              // const letterNumber = /^[0-9]+$/;
              // if (selectedVal[0].match(letterNumber)) {
              //   field.selectedItem = {
              //     value:
              //       selectedVal[0] || selectedVal[0] === 0
              //         ? field.options[selectedVal[0]]
              //           ? field.options[selectedVal[0]].value
              //           : ""
              //         : "",
              //     mfCode: selectedVal[1] ? selectedVal[1] : "",
              //   };
              // } else {
              field.selectedItem = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              // }
            } else {
              field.selectedItem = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            }
          } else if (
            field.inputType === 'SINGLE_SELECT' &&
            field.selectedItem &&
            this.status === 'locked'
          ) {
            if (!field.selectedItem.value) {
              const selectedVal = field.selectedItem.split('->');
              let obj = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              field.selectedItem = obj;
            }
          }
        });
        let childFields = [...this.childField];
        if (this.isLogicField) {
          let fields = [...childFields];
          for (const field of fields) {
            field.isVisible = true;
          }
          childFields.forEach((field) => {
            field.isVisible = isVisibleField(
              this.isLogicField,
              field,
              childFields
            );
          });
          checkVisibleFields(fields, true);
          childFields = childFields.filter((field) => field.isVisible);
        }

        childFields = childFields.filter((field) => {
          // Locked garments carry the field on `field.field`, so the draft
          // status lives there; unlocked fields expose it directly.
          const isDraft =
            field.status === 'draft' ||
            (field.field && field.field.status === 'draft');
          const isEmptyAndShouldHide = field.isHideEmpty && checkEmpty(field);
          const isWrapSection = field.inputType === 'WRAP_SECTION';
          if (isEmptyAndShouldHide || isWrapSection || isDraft) return false; // always hide wrapSection, empty fields and draft fields
          return true;
        });
        let mid = Math.ceil(childFields.length / this.cols);
        for (let col = 0; col < this.cols; col++) {
          columns.push(childFields.slice(col * mid, col * mid + mid));
        }
        checkLastSectionField(columns);
        return columns;
      },
      bookend_measurement_top() {
        if (this.whFields && this.whFields.length) {
          const allowed = ['Height', 'Weight'];
          var BMT = this.whFields.filter((el) => allowed.includes(el.name));
          BMT.forEach((item) => {
            item.value = item.selected;
          });
          return BMT;
        } else {
          return [];
        }
      },
    },
    filters,
    methods: {
      getNumericConv,
      getNumericAllowanceConv,
      getTryonSizeConv,
      getAlterationConv,
      selectText(element) {
        var range;
        if (document.selection) {
          range = document.body.createTextRange();
          range.moveToElementText(element);
          range.select();
        } else if (window.getSelection) {
          range = document.createRange();
          range.selectNode(element);
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
        }
      },
      copyVal(val) {
        const tempInput = document.createElement('input');
        tempInput.value = val;
        document.body.appendChild(tempInput);
        this.selectText(tempInput);
        try {
          const status = document.execCommand('copy');
          if (status) {
            const obj = {
              message: 'Copied',
            };
            this.$root.openSnackbar(obj);
          }
        } catch (err) {
          const obj = {
            message: 'Unable to Copy',
          };
          this.$root.openSnackbar(obj);
        }
        document.body.removeChild(tempInput);
      },
      editItem(item) {
        this.$refs.editPopupReviewLock.open(item);
      },
      handleUpdate() {
        this.$emit('update');
      },
      hasLastLockedField(field) {
        if (this.section != 'Measurements' || !this.showHighlight) {
          return false;
        }
        if (field.inputType == 'SINGLE_SELECT') {
          if (!field.selectedItem) {
            return false;
          }
          return this.lockedFields.some(
            (lockedField) =>
              lockedField.name == field.name &&
              this.$options.filters.selectValue(lockedField.value) !=
                this.$options.filters.selectValue(field.selectedItem)
          );
        }
        if (field.inputType == 'TRIMMING_LIBRARY') {
          if (!field.selectedItem) {
            return false;
          }
          console.log('locked fields', this.lockedFields);
          return this.lockedFields.some(
            (lockedField) =>
              lockedField.name == field.name &&
              this.$options.filters.selectTrimmingValue(lockedField) !=
                this.$options.filters.selectTrimmingValue(field)
          );
        }
        if (field.inputType == 'MULTI_SELECT') {
          if (!field.selectedItem) {
            return false;
          }
          return this.lockedFields.some((lockedField) => {
            if (lockedField.name != field.name) {
              return false;
            }
            let values = JSON.parse(lockedField.value);
            if (values.length != field.selectedItem.length) {
              return true;
            }
            return field.selectedItem.some(
              (item, index) =>
                this.$options.filters.selectValue(item) !=
                this.$options.filters.selectValue(values[index])
            );
          });
        }
        if (
          field.inputType == 'TRY_ON_ADJUSTMENT' ||
          field.inputType == 'ALTERATION_TYPE'
        ) {
          const newV = getTryonValues(field.selectedItem);
          return this.lockedFields.some((lockedField) => {
            if (
              lockedField.name != field.name ||
              lockedField.inputType != field.inputType
            ) {
              return false;
            }
            const oldV = getTryonValues(lockedField.value);
            return newV[0] != oldV[0] || newV[1] != oldV[1];
          });
        }

        return this.lockedFields.some(
          (lockedField) =>
            lockedField.name == field.name &&
            lockedField.value != field.selectedItem
        );
      },
      getLastLockedField(field) {
        let curLockedField = this.lockedFields.find(
          (lockedField) => lockedField.name == field.name
        );

        if (!curLockedField) {
          return '';
        }
        if (field.inputType == 'MULTI_SELECT') {
          return JSON.parse(curLockedField.value);
        }
        return curLockedField.value;
      },
    },
  };
</script>
<style lang="scss" scoped src="../../../scss/pdfgen.scss"></style>
<style lang="scss" scoped>
  .col {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
  // .edit:hover {
  //   cursor: pointer;
  // }
</style>
