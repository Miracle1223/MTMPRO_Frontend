<template>
  <div>
    <v-card-title class="px-0 pt-3 pb-3">
      {{ garmentType }}&nbsp;
      <span v-html="section"></span>
      <v-divider class="ml-3 grey"></v-divider>
    </v-card-title>
    <v-row
      class="mb-1"
      :class="{
        'mt-0': !(section === 'Measurements' && showHeightWeightField),
      }"
    >
      <v-col
        v-if="isCustomProfile"
        class="col-12 col-sm-12 col-md-12 mt-3 bg-custom-profile"
      >
        <div>
          <v-icon left size="16">mdi-hazard-lights</v-icon>
          Highlighted measurements on this garment are different than the
          customer's default set of measurements
        </div>
      </v-col>
      <v-col
        class="col-12 col-sm-12 col-md-12"
        v-if="section === 'Measurements' && showHeightWeightField"
      >
        <v-row>
          <!-- Height and weight -->
          <v-col
            class="col-12 col-sm-3 col-md-3 pb-0"
            v-for="(i, index) in bookend_measurement_top"
            v-show="checkShowField(i)"
            :key="index"
            :class="{ highlighter: !i.value }"
          >
            <v-list class="py-0">
              <v-list-item :style="hasTopFields ? 'border-bottom: none' : ''">
                <!-- :style="topFields.length ? 'border-bottom:none' : ''" -->
                <!--Field Name-->
                <v-list-item-content class="field-name align-self-start">
                  {{ i.name }}
                </v-list-item-content>

                <!--Field Value-->
                <v-list-item-content
                  v-if="i.name === 'Height'"
                  class="field-value"
                >
                  <v-fade-transition mode="out-in">
                    <div v-if="i" :key="i | heightField">
                      {{ i | heightField }}
                    </div>
                  </v-fade-transition>
                </v-list-item-content>
                <v-list-item-content
                  v-else-if="i.name === 'Weight'"
                  class="field-value"
                >
                  <v-fade-transition mode="out-in">
                    <div v-if="i" :key="i | weightField">
                      {{ i | weightField }}
                    </div>
                  </v-fade-transition>
                </v-list-item-content>
                <v-list-item-content v-else class="field-value">
                  {{ i.value }}
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-col>
      <v-col
        class="col-12 col-sm-12 col-md-6"
        :class="section === 'Measurements' ? 'pt-0' : ''"
        v-for="(cf, key) in columns"
        :key="key"
      >
        <v-list class="py-0">
          <div
            :class="[
              item.isTopField
                ? item.topIndex === 'start'
                  ? 'start-top-field'
                  : item.topIndex === 'end'
                  ? 'end-top-field'
                  : item.topIndex === 'one'
                  ? 'one-top-field'
                  : item.topIndex === 'middle'
                  ? 'middle-top-field '
                  : ''
                : '',
              item.inputType === 'SECTION' ? 'header' : 'field',
              isDifferentFromDefault(item) ? 'bg-custom-profile' : '',
            ]"
            v-for="(item, index) in cf"
            :key="index"
          >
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
              v-if="
                item.inputType !== 'TEXT' &&
                item.inputType !== 'SECTION' &&
                item.inputType !== 'TRY_ON_SIZE'
              "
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
              <v-list-item-content class="d-flex field-name align-self-start">
                <v-icon
                  style="flex: unset; margin-top: 2px"
                  class="mr-1"
                  v-if="isDifferentFromDefault(item)"
                  size="16"
                >
                  mdi-hazard-lights
                </v-icon>
                {{ item.name }}
                <span
                  v-show="
                    showMeasurementType &&
                    item.inputType === 'NUMERIC' &&
                    item.measurementType &&
                    item.measurementType !== 'Other' &&
                    item.measurementType !== 'Posture'
                  "
                  class="mfCode text-capitalize"
                >
                  {{ item.measurementType }}
                </span>
                <span
                  v-show="
                    showMeasurementType &&
                    item.inputType === 'NUMERIC_ALLOWANCE'
                  "
                  class="mfCode"
                >
                  Skin + Allowance
                </span>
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
                  </span>
                  <br />
                  <span class="locked-field">
                    {{ getLastLockedField(item) }}
                  </span>
                </template>
                <template v-else>
                  <v-fade-transition mode="out-in">
                    <div
                      :key="
                        getNumericConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      "
                      v-if="
                        getNumericConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      "
                    >
                      {{
                        getNumericConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      }}
                    </div>
                  </v-fade-transition>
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

              <!-- Numeric + Allowance -->
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'NUMERIC_ALLOWANCE'"
              >
                <v-fade-transition mode="out-in">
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
                    :key="
                      $options.filters.allowance([
                        getNumericAllowanceConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ),
                        item.isDividedByTwo,
                      ])
                    "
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
                </v-fade-transition>
              </v-list-item-content>
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'TRY_ON_ADJUSTMENT'"
              >
                <v-fade-transition mode="out-in">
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
                          getLastLockedField(item),
                          item.isDividedByTwo,
                        ])
                      "
                    ></span>
                  </template>
                  <span
                    v-else
                    :key="
                      $options.filters.tryon([
                        getTryonSizeConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        ),
                        item.isDividedByTwo,
                      ])
                    "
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
                </v-fade-transition>
              </v-list-item-content>

              <!-- Alteration -->
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'ALTERATION_TYPE'"
              >
                <v-fade-transition mode="out-in">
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
                    :key="
                      $options.filters.alteration(
                        getAlterationConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      )
                    "
                    v-html="
                      $options.filters.alteration(
                        getAlterationConv(
                          item.selectedItem,
                          isShowConversions && manufacturerData
                        )
                      )
                    "
                  ></span>
                </v-fade-transition>
              </v-list-item-content>

              <!-- Multi-Select -->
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
                          {{ val.value }}
                        </span>
                        <div v-if="val.mfCode" class="mfCode d-inline-block">
                          {{ val.mfCode }}
                        </div>
                      </template>
                    </li>
                  </ul>
                </template>
              </v-list-item-content>

              <!-- Single Select -->
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'SINGLE_SELECT'"
              >
                <template v-if="item.isWriteInContentField">
                  <div class="write-in-value">
                    {{ item.selectedItem | selectValue }}:
                  </div>
                  <div>
                    <span>{{ item.writeInContent }}</span>
                    <span
                      v-show="item.selectedItem && item.selectedItem.mfCode"
                      class="mfCode"
                    >
                      {{ item.selectedItem | selectMfCode }}
                    </span>
                  </div>
                </template>
                <template v-else-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    {{ item.selectedItem | selectValue }}
                    <span class="mfCode">
                      {{ item.selectedItem ? item.selectedItem.mfCode : '' }}
                    </span>
                  </span>
                  <br />
                  <span class="locked-field">
                    {{ getLastLockedField(item) | selectValue }}
                    <span class="mfCode">
                      {{ item.selectedItem ? item.selectedItem.mfCode : '' }}
                    </span>
                  </span>
                </template>
                <template v-else>
                  {{ item.selectedItem | selectValue }}
                  <span class="mfCode">
                    {{ item.selectedItem ? item.selectedItem.mfCode : '' }}
                  </span>
                </template>
              </v-list-item-content>

              <!-- Trimming Library -->
              <v-list-item-content
                class="field-value"
                v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
              >
                <template v-if="item.isWriteInContentField">
                  <div class="write-in-value">
                    {{ item | selectTrimmingValue }}:
                  </div>
                  <div>
                    <span>{{ item.writeInContent }}</span>
                    <span v-show="item.selectedItem" class="mfCode">
                      {{ item.selectedItem | selectMfCode }}
                    </span>
                  </div>
                </template>
                <template v-else-if="hasLastLockedField(item)">
                  <span class="highlighted-field">
                    {{ item | selectTrimmingValue }}
                    <span class="mfCode">
                      {{ item.selectedItem | selectMfCode }}
                    </span>
                  </span>
                  <br />
                  <span class="locked-field">
                    {{ getLastLockedField(item) | selectValue }}
                    <span class="mfCode">
                      {{ item.selectedItem | selectMfCode }}
                    </span>
                  </span>
                </template>
                <template v-else>
                  {{ item | selectTrimmingValue }}
                  <span class="mfCode">
                    {{ item.selectedItem | selectMfCode }}
                  </span>
                </template>
              </v-list-item-content>
            </v-list-item>

            <!-- Text -->
            <v-list-item
              v-else-if="item.inputType === 'TEXT'"
              class="flex-column text-area-item field"
            >
              <v-list-item-content class="field-name align-self-start">
                <v-icon
                  style="flex: unset; margin-top: 2px"
                  class="mr-1"
                  v-if="isDifferentFromDefault(item)"
                  size="16"
                >
                  mdi-hazard-lights
                </v-icon>
                {{ item.name }}
                <div>
                  <span class="mfCode">
                    {{ item.mfCode }}
                  </span>
                </div>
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

            <!-- Section Header -->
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

            <!-- Selected Try-on Size -->
            <v-list-item v-else-if="item.inputType == 'TRY_ON_SIZE'">
              <v-list-item-content class="field-name align-self-start d-inline">
                <v-icon
                  style="flex: unset; margin-top: 2px"
                  class="mr-1"
                  v-if="isDifferentFromDefault(item)"
                  size="16"
                >
                  mdi-hazard-lights
                </v-icon>
                <v-icon size="17">mdi-hanger</v-icon>
                <span>{{ item.name }}</span>
              </v-list-item-content>
              <v-list-item-content class="field-value">
                {{ item.selected }}
              </v-list-item-content>
            </v-list-item>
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
          </div>

          <!--<v-divider></v-divider>-->
        </v-list>
      </v-col>
    </v-row>
    <!-- <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" /> -->
  </div>
</template>

<script>
  // import EditPopupReviewLock from "@/components/store/review-and-lock/EditPopupReviewLock";
  import { checkLastSectionField, isNonSelected } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    checkEmpty,
    getTryonValues,
    getNumericConv,
    getNumericAllowanceConv,
    getTryonSizeConv,
    getAlterationConv,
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
      garment: {
        type: Object,
        default: () => {},
      },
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
      garmentTypeId: {
        type: Number,
        default: 0,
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
      showHighlight: {
        type: Boolean,
        default: false,
      },
      isDisplayPostureField: {
        type: Boolean,
        default: true,
      },
      manufacturerData: {
        type: Object,
        default: null,
      },
      isShowConversions: {
        type: Boolean,
        default: true,
      },
      customerProfiles: {
        type: Array,
        default: () => [],
      },
      defaultProfileFields: {
        type: Array,
        default: () => [],
      },
      customerMeasurementSections: {
        type: Array,
        default: () => [],
      },
      forms: {
        type: Array,
        default: () => [],
      },
    },
    // components: {
    // 	EditPopupReviewLock,
    // },
    computed: {
      ...mapGetters(['isMeasurementProfileEnabled', 'isLogicField']),
      hasTopFields() {
        if (!this.isDisplayPostureField) {
          return false;
        }
        const topFields = this.childField.filter((field) => field.isTopField);
        if (topFields.length) {
          return true;
        } else return false;
      },
      activeSection() {
        if (this.garment.garmentStatus === 'locked') {
          return null;
        }
        const form = this.forms.find(
          (el) => el.garmentType && el.garmentType.name === this.garmentType
        );

        if (!form || !form.toggleSection) {
          return null;
        }
        let sections = [];
        try {
          sections = JSON.parse(form.toggleSection);
        } catch (error) {
          console.error('getMeasurementSections =>', form.toggleSection);
        }
        const activeSection = sections.find(
          (el) => el.id == this.customerMeasurementSections[0].sectionId
        );
        if (activeSection) {
          return activeSection;
        }
        return null;
      },
      columns() {
        let columns = [];
        this.childField.forEach((field) => {
          // in case of locked garment
          if (field.field) {
            field.sectionId = field.field.sectionId;
            field.options = field.field.options;
          }
          let selectedArray = [];
          if (
            field.selectedItem &&
            Array.isArray(field.selectedItem) &&
            field.selectedItem.length
          ) {
            selectedArray = [];
            field.selectedItem.forEach((element) => {
              if (!element.value) {
                const selectedVal = element.split('->');
                const option = field.options?.find(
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
            if (field.type === 'MEASUREMENT') {
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                field &&
                field.options.find((el) => el.value === selectedVal[0]);
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                field.selectedItem = {
                  value: selectedVal[0]
                    ? field.options[selectedVal[0]]
                      ? field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                field.selectedItem = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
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
            if (typeof field.selectedItem === 'string') {
              const selectedVal = field.selectedItem.split('->');
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                field.field &&
                field.field.options.find((el) => el.value === selectedVal[0]);
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                field.selectedItem = {
                  value: selectedVal[0]
                    ? field.field.options[selectedVal[0]]
                      ? field.field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                field.selectedItem = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            }
          }
        });
        const topFields = this.childField.filter((field) => field.isTopField);
        const nonTopFields = this.childField.filter(
          (field) => !field.isTopField
        );
        const tryOnSizeFields = this.childField.filter(
          (field) => field.inputType === 'TRY_ON_SIZE'
        );
        const mainFields = nonTopFields.filter(
          (el) =>
            (!el.sectionId || this.garment.garmentStatus === 'locked') &&
            el.inputType !== 'TRY_ON_SIZE'
        );
        let sectionFields = [];
        let bottomFields = [...mainFields];
        if (this.activeSection !== null) {
          console.log('=========', nonTopFields);
          sectionFields = nonTopFields.filter(
            (el) => el.sectionId === this.activeSection.id
          );
          let sectionSortOrder = this.activeSection?.sortOrder || 1;
          bottomFields.splice(sectionSortOrder - 1, 0, ...sectionFields);
        }

        if (topFields.length === 1) {
          topFields[0].topIndex = 'one';
        } else {
          topFields.forEach((field, index) => {
            field.topIndex = null;
            if (index === 0) {
              field.topIndex = 'start';
            } else if (index === topFields.length - 1) {
              field.topIndex = 'end';
            } else {
              field.topIndex = 'middle';
            }
          });
        }
        let childFields = [];
        if (this.isDisplayPostureField) {
          childFields = [...tryOnSizeFields, ...topFields, ...bottomFields];
        } else {
          childFields = [...tryOnSizeFields, ...bottomFields];
        }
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
          if (isEmptyAndShouldHide || isDraft) return false; //hide draft Mode & empty fields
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
            item.manufacturerData = this.manufacturerData;
            item.isShowConversions = this.isShowConversions;
          });
          return BMT;
        } else {
          return [];
        }
      },
      showHeight() {
        return this.garment.showHeight;
      },
      showWeight() {
        return this.garment.showWeight;
      },
      showMeasurementType() {
        return (
          this.garment.showMeasurementType || this.garment.showMeasurementType1
        );
      },
      showHeightWeightField() {
        return this.showHeight || this.showWeight;
      },
      isCustomProfile() {
        return (
          (this.isMeasurementProfileEnabled ||
            this.garment.order.store.isMeasurementProfileEnabled) &&
          this.garment.isUseFitProfiles &&
          this.customerProfiles.some(
            (el) => el.parentGarmentType.name === this.garmentType
          )
        );
      },
    },
    filters,
    methods: {
      getNumericConv,
      getNumericAllowanceConv,
      getTryonSizeConv,
      getAlterationConv,
      checkShowField(item) {
        if (item.name === 'Height') {
          return this.showHeight;
        } else if (item.name === 'Weight') {
          return this.showWeight;
        } else {
          return true;
        }
      },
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
      resolveOptionValue(options, index) {
        if (index == null || index === '' || index === -1) return undefined;
        const opt = options[index] || options.find((o) => o.id === index);
        return opt ? opt.value : undefined;
      },
      isDifferentFromDefault(item) {
        if (!this.isCustomProfile) {
          return false;
        }
        if (this.status === 'locked') {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.fieldId
          );
          if (!el) {
            return false;
          }
          if (el.field.inputType === 'SINGLE_SELECT') {
            if (isNonSelected(el.selected) && isNonSelected(item.selected)) {
              return false;
            } else if (isNonSelected(el.selected)) {
              return true;
            }
            const selVal = this.resolveOptionValue(
              el.field.options,
              el.selected
            );
            return selVal !== undefined ? selVal !== item.selected : false;
          } else if (el.field.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && item.selectedItem.length === 0) {
              return false;
            } else if (
              item.selectedItem.length === 0 ||
              el.selected.length === 0
            ) {
              return true;
            } else if (item.selectedItem.length !== el.selected.length) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const optVal = this.resolveOptionValue(el.field.options, arr[i]);
              if (
                optVal !== undefined &&
                optVal !== item.selectedItem[i]?.value
              ) {
                return true;
              }
            }
            return false;
          }

          return el.selected !== item.selected;
        } else {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.id
          );
          if (!el || item.gtfsId === el.gtfs.id) {
            return false;
          }
          if (el.field.inputType === 'SINGLE_SELECT') {
            if (isNonSelected(el.selected) && isNonSelected(item.selected)) {
              return false;
            }
            return el.selected !== item.selected;
          } else if (el.field.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && !item.value) {
              return false;
            } else if (!item.value || el.selected.length === 0) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const optVal = this.resolveOptionValue(el.field.options, arr[i]);
              if (optVal !== undefined && optVal !== item.value[i]) {
                return true;
              }
            }
            return false;
          }

          return el.selected !== item.selected;
        }
      },
      hasLastLockedField(field) {
        if (this.section !== 'Measurements' || !this.showHighlight) {
          return false;
        }
        if (field.inputType === 'SINGLE_SELECT') {
          if (!field.selectedItem) {
            return false;
          }
          return this.lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectValue(lockedField.value) !=
                this.$options.filters.selectValue(field.selectedItem)
          );
        }
        if (field.inputType === 'TRIMMING_LIBRARY') {
          if (!field.selectedItem) {
            return false;
          }
          return this.lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectTrimmingValue(lockedField) !=
                this.$options.filters.selectTrimmingValue(field)
          );
        }
        if (field.inputType === 'MULTI_SELECT') {
          if (!field.selectedItem) {
            return false;
          }
          return this.lockedFields.some((lockedField) => {
            if (lockedField.name !== field.name) {
              return false;
            }
            let values = JSON.parse(lockedField.value);
            if (values.length !== field.selectedItem.length) {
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
          field.inputType === 'TRY_ON_ADJUSTMENT' ||
          field.inputType === 'ALTERATION_TYPE'
        ) {
          const newV = getTryonValues(field.selectedItem);
          return this.lockedFields.some((lockedField) => {
            if (
              lockedField.name !== field.name ||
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
            lockedField.name === field.name &&
            lockedField.value != field.selectedItem
        );
      },
      getLastLockedField(field) {
        let curLockedField = this.lockedFields.find(
          (lockedField) => lockedField.name === field.name
        );

        if (!curLockedField) {
          return '';
        }
        if (field.inputType === 'MULTI_SELECT') {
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
