<template>
  <div>
    <v-btn
      color="primary"
      @click="$refs.addOrderMeasurements.open(true)"
      class="btn-xs-100 mr-3 mt-2"
      style="z-index: 2"
    >
      <v-icon size="16" dark left>mdi-plus</v-icon>
      Add Measurements
    </v-btn>

    <!-- master measurement form -->
    <customer-master-measurement-button
      v-if="
        isMasterMeasurementFormEnabled && isMasterMeasurementFormEnabledForStore
      "
      :mmMeasureLoading="mmMeasureLoading"
      @open-mm-form="handleOpenMasterMeasurementForm"
      class="mt-2"
    />

    <!-- Current Customer Photos -->
    <div class="mt-8 d-flex flex-row relative" style="z-index: 1">
      <!-- Customer Photos Component -->
      <customer-photos
        @updateOngoingCustomer="$emit('updateOngoingCustomer')"
        ref="CustomerPhotos"
        :id="id"
      />
    </div>
    <v-card flat width="600" class="mt-2">
      <v-data-table
        data-tour-step="8"
        class="action-icon"
        :headers="headers"
        :items="items"
        item-key="name+showName"
        :sort-by="['name', 'manufacturer.showName']"
        :sort-desc="[false, false]"
        :loading="false"
        no-data-text="No measurements available. Add a new order or click 'Add Measurements' to get started."
        :items-per-page="-1"
        hide-default-footer
        group-by="manufacturer.showName"
        hide-default-header
      >
        <template v-slot:[`group.header`]="{ group }">
          <td>
            <v-card-text class="font-weight-bold pt-10 pl-0 pr-0 pb-2">
              {{ group }}
            </v-card-text>
          </td>
          <td></td>
          <td></td>
        </template>
        <template v-slot:[`item.showName`]="{ item }">
          {{ item.manufacturer.showName }}
        </template>
        <template v-slot:[`item.profileName`]="{ item, index }">
          <div
            v-if="
              isMeasurementProfileEnabled &&
              checkUseFitProfileEnabledForManu(item.manufacturer)
            "
            :class="{ 'custom-profile': item.customerProfile }"
          >
            <!-- <v-icon v-if="item.customerProfile" size="18" class="mr-1"
              >mdi-account-box-multiple-outline</v-icon
            > -->
            {{ getProfileName(item) }}
          </div>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <div class="w-100 text-right">
            <v-btn
              small
              :loading="item.isLoading"
              @click="openEMModal([item], 'item')"
              class="mr-2"
            >
              <v-icon size="14" left>mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
              v-if="
                isMeasurementProfileEnabled &&
                checkUseFitProfileEnabledForManu(item.manufacturer)
              "
              small
              @click="handleClickRename(item)"
            >
              <v-icon size="14" left>mdi-cursor-text</v-icon>
              Rename
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>
    <!-- dialogue / modal for selecting garment-type -->
    <AddOrderMeasurementsModal
      @continue="openEMModal"
      :loadingEMModalForAdd="loadingEMModalForAdd"
      :itemsForMeasurements="itemsForMeasurements"
      ref="addOrderMeasurements"
    />
    <!-- full screen dialog for editing Master Measurements -->
    <edit-measurement-modal
      :customerName="customerFullName"
      :loading="loadingEMModal"
      :garment="childFields"
      @done="addMasterMeasurements"
      @beforeExit="saveIndividual"
      :linearLoading="linearLoading"
      :templates="measurementTemplates"
      :isDisplayPostureField="isDisplayPostureField"
      :activeProfileIds="activeProfileIds"
      @linked-applied="updateChildFields"
      @replace-fields="openEMModal(curSel, 'master-set', true)"
      ref="addMeasurementsModal"
    />
    <customer-measurement-photos-modal
      ref="measurementPhotosModal"
      :measurementImages="measurementImages"
    />
    <select-profile-name
      @update="handleUpdate"
      :manufacturerId="manufacturerId"
      :garmentTypeId="garmentTypeId"
      :customerProfileId="customerProfileId"
      :isDefault="isDefault"
      ref="renameModal"
    />
  </div>
</template>

<script>
  import AddOrderMeasurementsModal from '@/components/store/DialogAddMeasurements.vue';
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import CustomerMeasurementPhotosModal from '@/components/store/customer-detail/customer-photos/CustomerMeasurementPhotosModal';
  import CustomerPhotos from '@/components/store/customer-detail/customer-photos/CustomerPhotos';
  import SelectProfileName from '@/components/store/order/measurement-profiles/SelectProfileName.vue';
  import mBookendTop from '@/utils/mBookendTop.json';
  // import mBookendBottom from "@/utils/mBookendBottom.json";
  import {
    convertMeasurementTemplates,
    parseWriteInContentForMultiSelect,
    globalErrorShow,
  } from '@/utils/utils';
  import { mapActions, mapGetters, mapMutations } from 'vuex';
  import mixin from '@/utils/mixin';
  import _ from 'lodash';
  import CustomerMasterMeasurementButton from '@/components/store/customer-detail/CustomerMasterMeasurementButton.vue';

  const defaultForm = Object.freeze({
    id: null,
    firstName: null,
    lastName: null,
    storeId: null,
    profilePicUrl: null,
  });

  export default {
    name: 'customerMeasurementsListTable',
    mixins: [mixin],
    components: {
      CustomerMasterMeasurementButton,
      SelectProfileName,
      AddOrderMeasurementsModal,
      EditMeasurementModal,
      CustomerMeasurementPhotosModal,
      CustomerPhotos,
    },
    props: {
      id: {
        type: String,
        default: '',
      },
      garmentTypes: {
        type: Array,
        default: () => [],
      },
      tblData: {
        type: Array,
        default: () => [],
      },
      measurementImages: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        form: Object.assign({}, defaultForm),
        stores: null,
        headers: [
          { text: 'Manufacturer', value: 'manufacturer.showName' },
          { text: 'Garment Type', value: 'name', width: '50%' },

          { text: 'Fit Profile', value: 'profileName', width: '50%' },
          { value: 'action', sortable: false, width: '1%' },
        ],
        childFields: [],
        loadingEMModal: false,
        loadingEMModalForAdd: false,
        linearLoading: 0,
        measurementTemplates: [],
        curSel: [],
        isDisplayPostureField: true,
        photos: [1, 2, 3], //?? Remove
        mBookendTop: _.cloneDeep(mBookendTop),
        // mBookendBottom: _.cloneDeep(mBookendBottom),
        customerProfiles: [],
        manufacturerData: [],
        defaultNames: [],
        manufacturerId: null,
        garmentTypeId: null,
        customerProfileId: null,
        isDefault: false,
        activeProfileIds: [],
        mmMeasureLoading: false,
      };
    },
    mounted() {
      if (this.isOpenMeasurement) {
        this.$refs.addOrderMeasurements.open(true);
        this.setOpenMeasurement(false);
      }
      if (this.isOpenMasterMeasurement) {
        setTimeout(() => {
          this.handleOpenMasterMeasurementForm();
          this.setOpenMasterMeasurement(false);
        }, 1000);
      }
      this.getCustomerProfiles();
      this.getDefaultProfileNames();
    },
    computed: {
      ...mapGetters([
        'ongoingCustomer',
        'storeId',
        'isOpenMeasurement',
        'isOpenMasterMeasurement',
        'isMeasurementProfileEnabled',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
      ]),
      customerFullName() {
        if (!this.ongoingCustomer) {
          return '';
        }
        return `${this.ongoingCustomer.firstName} ${this.ongoingCustomer.lastName}`;
      },
      itemsForMeasurements() {
        const vm = this;
        if (vm.garmentTypes && vm.garmentTypes.length) {
          let output = [];
          vm.garmentTypes.filter((element) => {
            if (element.garmentType) {
              output.push({
                id: element.garmentType.id,
                name: element.garmentType.name,
                manufacturer: element.manufacturer,
                garmentType: element.garmentType,
                form: element.garmentType.childFields,
              });
            }
          });
          output.forEach((el) => {
            el['action'] = false;
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
          });
          return output;
        } else {
          return [];
        }
      },
      items() {
        let arr = [];
        if (this.tblData && this.tblData.length) {
          this.tblData.forEach((el) => {
            let obj = {};
            obj['form'] = el.parentGarmentType.childFields;
            if (obj['isLoading'] === undefined) {
              obj['isLoading'] = false;
            }
            obj['id'] = el.parentGarmentType.id;
            obj['manufacturer'] = el.manufacturer;
            obj['name'] = el.parentGarmentType.name;
            obj['parentGarmentType'] = el.parentGarmentType;
            obj['garmentTypeId'] = el.parentGarmentType.id;
            obj['customerProfile'] = el.customerProfile;
            arr.push(obj);
          });
          arr.forEach((el) => {
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
          });
          return arr;
        } else {
          return arr;
        }
      },
      manuIds() {
        const manuIds = this.tblData.map((el) => el.manufacturer.id);
        return [...new Set(manuIds)];
      },
    },
    watch: {
      isOpenMeasurement() {
        if (this.isOpenMeasurement) {
          this.$refs.addOrderMeasurements.open(true);
          this.setOpenMeasurement(false);
        }
      },
      isOpenMasterMeasurement() {
        this.handleOpenMasterMeasurementForm();
        this.setOpenMasterMeasurement(false);
      },
      manuIds() {
        if (this.manuIds.length) {
          this.getShowManuCode(this.manuIds);
        }
      },
    },
    methods: {
      ...mapActions({
        handleImgUpload: 'measurement/handleImgUpload',
        fetchCustomer: 'customer/fetchCustomerWithNoLoading', // will setOngoingCustomer
        setOpenMeasurement: 'setOpenMeasurement',
        setOpenMasterMeasurement: 'setOpenMasterMeasurement',
      }),
      ...mapMutations({
        updateCustomerToStore: 'customer/SET_CUSTOMER',
      }),
      async getForm(item) {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/forms/get/${vm.storeId}/${item.manufacturer.id}/${item.garmentTypeId}`
          );
          vm.isDisplayPostureField = resp.data.isDisplayPostureField;
        } catch (error) {
          console.error(error);
        }
      },
      async openEMModal(item, emFor, bLinked = false, callback) {
        const vm = this;
        vm.isDisplayPostureField = true;
        if (emFor === 'item') {
          item[0].isLoading = true;
          await vm.getForm(item[0]);
        } else if (!bLinked) {
          vm.loadingEMModalForAdd = true;
        }
        let formIds = [];
        let childfieldsData = [];
        let manuIds = [];
        if (item.length) {
          vm.fetchMeasurementTemplates(item[0].manufacturer);
        }
        if (bLinked) {
          item = vm.curSel;
        }
        vm.curSel = _.cloneDeep(item);
        try {
          const customerProfileIds = item
            .filter((el) => el.customerProfile)
            .map((el) => el.customerProfile.id);
          const resp = await vm.$http.post(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`,
            { customerProfileIds }
          );
          vm.activeProfileIds = customerProfileIds;
          if (emFor !== 'item' && !bLinked) {
            vm.activeProfileIds = [0];
          }
          if (item.length) {
            let FormData = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
            if (item.length === 1) {
              FormData.data.forEach((el) => {
                if (el && el.garmentType) {
                  if (
                    el.garmentType.id == item[0].id &&
                    item[0].manufacturer.id == el.manufacturer.id
                  ) {
                    formIds.push(el.id);
                    manuIds.push(el.manufacturer.id);
                    item[0]['garmentType'] = { id: el.garmentType.id };
                  }
                }
              });
            } else {
              FormData.data.forEach((el) => {
                for (const data of item) {
                  if (el && el.garmentType) {
                    if (
                      el.garmentType.id == data.id &&
                      data.manufacturer.id == el.manufacturer.id
                    ) {
                      formIds.push(el.id);
                      manuIds.push(el.manufacturer.id);
                    }
                  }
                }
              });
            }
          }
          const payload = {
            storeId: JSON.stringify(this.storeId),
            formIds: formIds,
          };
          childfieldsData = await vm.$http.post('forms/particular', payload);
          if (item.length === 1) {
            item[0].form = childfieldsData.data[0].garmentType.childFields;
          } else {
            childfieldsData.data.forEach((el) => {
              for (const data of item) {
                if (
                  el.garmentType.id == data.id &&
                  data.manufacturer.id == el.manufacturer.id
                ) {
                  data.form = el.garmentType.childFields;
                }
              }
            });
          }

          const respMeasureSection = await vm.$http.post(
            `/customers/measurement-section/${vm.ongoingCustomer.id}`,
            {
              formIds,
              activeProfileIds: customerProfileIds,
            }
          );

          const { forms, customerMeasurementSections } =
            respMeasureSection.data;
          const mastermeasurement = resp.data;
          if (item && item.length) {
            item.forEach((element) => {
              element.form = element.form
                .filter((el) => el.type === 'MEASUREMENT')
                .map((ele) => {
                  const item = mastermeasurement.find(
                    (elem) =>
                      elem.gtfs.fieldId === ele.id &&
                      elem.manufacturer.name === element.manufacturer.name
                  );
                  if (item) {
                    const { inputType } = item.field;
                    ele.writeInContent = '';
                    if (inputType === 'MULTI_SELECT') {
                      //TODO::Check this part
                      ele.selected = vm.setValueMultiselect(item);
                      ele.gtfsId = item.gtfs.id;
                      parseWriteInContentForMultiSelect(ele, item.gtfs);
                    } else if (inputType === 'SINGLE_SELECT') {
                      //TODO::Check this part
                      ele.selected = vm.setValueSingleselectID(item);
                      ele.gtfsId = item.gtfs.id;
                      ele.writeInContent = item.gtfs.writeInContent;
                      if (
                        typeof ele.selected === 'number' &&
                        ele.selected >= 0
                      ) {
                        const selectedOption = ele.options.find(
                          (option) => option.id === ele.selected
                        );
                        selectedOption.writeInContent =
                          item.gtfs.writeInContent;
                      }
                    } else {
                      ele.selected = item.gtfs.value;
                      ele.gtfsId = item.gtfs.id;
                    }
                    ele.isReadonlyField = item.gtfs.isReadonlyField;
                  }
                  return ele;
                });
              element['sections'] = [];
              element['formObj'] = forms.find(
                (form) =>
                  form.garmentType.id === element.garmentType.id &&
                  form.manufacturer.id === element.manufacturer.id
              );
              element['measurementSection'] = customerMeasurementSections.find(
                (mSection) =>
                  mSection.parentGarmentType.id === element.garmentType.id &&
                  mSection.manufacturer.id === element.manufacturer.id
              );
            });
            const bRet = await vm.createMMFields(item, customerProfileIds);
            if (bRet) {
              vm.openEMModal(item, emFor, bLinked, callback);
              return;
            }
            vm.childFields = item.filter((el) => el); // removes any empty value
            vm.mBookendTop.forEach((el) => {
              el.form.map((mapel) => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  (elem) =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel['gtfsId'] = item.gtfs.id;
                  mapel['fieldId'] = item.field.id;
                  mapel['garmentType'] = item.garmentType;
                } else {
                  mapel.selected = '';
                }
                return mapel;
              });
            });
            // vm.mBookendBottom.forEach((el) => {
            //   el.form.map((mapel) => {
            //     const { type, inputType, name } = mapel;
            //     const item = mastermeasurement.find(
            //       (elem) =>
            //         elem.field.type === type &&
            //         elem.field.inputType === inputType &&
            //         elem.field.name === name
            //     );
            //     if (item) {
            //       mapel.selected = item.gtfs.value;
            //       mapel["gtfsId"] = item.gtfs.id;
            //       mapel["fieldId"] = item.field.id;
            //       mapel["garmentType"] = item.garmentType;
            //     } else {
            //       mapel.selected = "";
            //     }
            //     return mapel;
            //   });
            // });
            vm.childFields = vm.mBookendTop.concat(
              vm.childFields
              // vm.mBookendBottom
            );
            manuIds = [...new Set(manuIds)];
            await vm.fetchMeasurementTemplatesByManuIds(manuIds);
            if (emFor === 'item') {
              item[0].isLoading = false;
            } else {
              vm.loadingEMModalForAdd = false;
            }
            if (!bLinked) {
              vm.$refs.addMeasurementsModal.open(true, manuIds[0]);
            } else {
              setTimeout(() => {
                vm.$refs.addMeasurementsModal.checkMeasurementSections();
              }, 0);
            }
          }
          if (callback) {
            callback();
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${
              error?.response?.statusText || 'Unexpected error occured'
            }`,
            color: 'error',
          };
          if (emFor === 'item') {
            item[0].isLoading = false;
          } else {
            vm.loadingEMModalForAdd = false;
          }
          vm.$root.openSnackbar(obj);
        }
      },
      async createMMFields(items, customerProfileIds) {
        const vm = this;
        try {
          const param = {
            customerId: vm.ongoingCustomer.id,
            update: [],
            create: [],
          };
          items.forEach((item) => {
            if (!item.form) {
              return;
            }
            item.form.forEach((field) => {
              if (field.gtfsId) {
                return;
              }
              param.create.push({
                manufactureId: field.parentManufacturer.id,
                garmentTypeId: field.parentGarmentType
                  ? field.parentGarmentType.id
                  : null,
                fieldId: field.id,
                customerProfileId: customerProfileIds.length
                  ? customerProfileIds[0]
                  : null,
                value: '',
              });
            });
          });
          if (!param.create.length) {
            return false;
          }
          await vm.$http.post('measurement/master', param);
          return true;
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return false;
      },
      async fetchMeasurementTemplatesByManuIds(manuIds) {
        const vm = this;
        if (!manuIds.length) {
          return;
        }
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/${vm.storeId}?manuIds=${manuIds.join(
              ','
            )}`
          );
          vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveIndividual(item) {
        const vm = this;
        if (!item) return;
        const formEl = item.val;
        const itemEl = item.res;
        vm.linearLoading++;
        let payload = [];
        const garmentTypeId = itemEl.garmentType
          ? itemEl.garmentType.id
          : itemEl.id
          ? itemEl.id
          : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
        const customerId = this.ongoingCustomer.id;
        const typeOF = typeof formEl.selected;
        let obj = { writeInContent: '', isWriteInContentField: false };
        if (typeOF !== 'number' && formEl.selected && !formEl.bookendType) {
          obj['fieldId'] = formEl.id;
          obj['value'] = formEl.selected.toString();
        } else if (typeOF !== 'number' && !formEl.bookendType) {
          obj['fieldId'] = formEl.id;
          obj['value'] = '';
        }
        if (
          typeOF === 'object' &&
          formEl.selected &&
          formEl.inputType === 'IMAGE' &&
          !formEl.bookendType
        ) {
          obj['fieldId'] = formEl.id;
          let uploadedImage = await vm.handleImgUpload(formEl.selected);
          obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
        } else if (
          typeOF === 'object' &&
          formEl.inputType === 'IMAGE' &&
          !formEl.bookendType
        ) {
          obj['fieldId'] = formEl.id;
          obj['value'] = '';
        }
        if (
          typeOF === 'number' &&
          formEl.selected >= 0 &&
          !formEl.bookendType
        ) {
          obj['fieldId'] = formEl.id;
          obj['value'] = formEl.selected.toString();
        } else if (typeOF === 'number' && !formEl.bookendType) {
          obj['fieldId'] = formEl.id;
          obj['value'] = '';
        }
        if (typeOF !== 'number' && formEl.selected && formEl.bookendType) {
          obj['fieldId'] = formEl.fieldId;
          obj['value'] = formEl.selected.toString();
        } else if (typeOF !== 'number' && formEl.bookendType) {
          obj['fieldId'] = formEl.fieldId;
          obj['value'] = '';
        }
        if (
          typeOF === 'object' &&
          formEl.selected &&
          formEl.inputType === 'IMAGE' &&
          formEl.bookendType
        ) {
          obj['fieldId'] = formEl.fieldId;
          let uploadedImage = await vm.handleImgUpload(formEl.selected);
          obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
        } else if (
          typeOF === 'object' &&
          formEl.inputType === 'IMAGE' &&
          formEl.bookendType
        ) {
          obj['fieldId'] = formEl.fieldId;
          obj['value'] = '';
        }
        if (typeOF === 'number' && formEl.selected >= 0 && formEl.bookendType) {
          obj['fieldId'] = formEl.fieldId;
          obj['value'] = formEl.selected.toString();
        } else if (typeOF === 'number' && formEl.bookendType) {
          obj['fieldId'] = formEl.fieldId;
          obj['value'] = '';
        }
        if (
          formEl.inputType === 'SINGLE_SELECT' &&
          (formEl.selected || formEl.selected === 0)
        ) {
          const selectedOption = formEl.options.find(
            (option) =>
              option.id == formEl.selected ||
              option.displayOrder == formEl.selected
          );
          obj['value'] = selectedOption.mfCode
            ? `${formEl.selected}->${selectedOption.mfCode}`
            : formEl.selected.toString();
          obj['writeInContent'] = selectedOption?.writeInContent || '';
          if (selectedOption?.itemType === 'WRITE_IN') {
            obj['isWriteInContentField'] = true;
          }
        } else if (
          formEl.inputType === 'MULTI_SELECT' &&
          formEl.selected &&
          formEl.selected.length
        ) {
          let value;
          let selectedItem = [];
          let wrData = [];
          for (let i of formEl.selected) {
            const selectedOption = formEl.options.find(
              (option) => option.id === i || option.displayOrder === i
            );
            if (selectedOption && selectedOption.mfCode) {
              value = `${selectedOption.value}->${selectedOption.mfCode}`;
            } else if (selectedOption && selectedOption.value) {
              value = selectedOption.value;
            }
            selectedItem.push(value);
            if (selectedOption?.itemType === 'WRITE_IN') {
              wrData.push({
                oId: selectedOption.id,
                writeInContent: selectedOption.writeInContent,
              });
            }
          }
          obj['value'] = selectedItem.toString();
          obj['writeInContent'] = JSON.stringify(wrData);
        }
        if (Object.keys(obj).length) {
          const pair = {
            customerId: customerId,
            manufactureId: manufactureId ? manufactureId : null,
            garmentTypeId: garmentTypeId ? garmentTypeId : null,
            gtfsId: gtfsId ? gtfsId : null,
          };
          payload.push({ ...pair, ...obj });
        }
        if (payload && payload.length) {
          const param = {
            customerId: payload[0].customerId,
            update: [],
            create: [],
          };
          if (payload[0].gtfsId) {
            param.update[0] = {
              gtfsId: payload[0].gtfsId,
              value: payload[0].value,
              writeInContent: payload[0].writeInContent,
              isWriteInContentField: payload[0].isWriteInContentField,
            };
          } else {
            param.create[0] = {
              manufactureId: payload[0].manufactureId,
              garmentTypeId: payload[0].garmentTypeId,
              fieldId: payload[0].fieldId,
              value: payload[0].value,
              writeInContent: payload[0].writeInContent,
              isWriteInContentField: payload[0].isWriteInContentField,
            };
          }
          try {
            const resp = await vm.$http.post('measurement/master/solo', param);
          } catch (error) {
            const obj = {
              message: `${
                error.response?.statusText ?? 'Something went wrong'
              }`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
        if (vm.linearLoading > 0) {
          vm.linearLoading--;
        }
      },
      async addMasterMeasurements(item, bSave = false) {
        const vm = this;
        if (!bSave) {
          vm.loadingEMModal = true;
        }
        let payload = [];
        for (const itemEl of item) {
          const garmentTypeId = itemEl.garmentType
            ? itemEl.garmentType.id
            : null;
          const manufactureId = itemEl.manufacturer
            ? itemEl.manufacturer.id
            : null;
          const customerId = this.ongoingCustomer.id;
          for (const formEl of itemEl.form) {
            const typeOF = typeof formEl.selected;
            let obj = {
              isReadonlyField: formEl.isReadonlyField,
              writeInContent: '',
              isWriteInContentField: false,
            };
            if (typeOF !== 'number' && formEl.selected && !formEl.bookendType) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] =
                formEl.selected != '<p></p>' ? formEl.selected.toString() : '';
            } else if (typeOF !== 'number' && !formEl.bookendType) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = '';
            }
            if (
              typeOF === 'object' &&
              formEl.selected &&
              formEl.inputType === 'IMAGE' &&
              !formEl.bookendType
            ) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              let uploadedImage = await vm.handleImgUpload(formEl.selected);
              obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
            } else if (
              typeOF === 'object' &&
              formEl.inputType === 'IMAGE' &&
              !formEl.bookendType
            ) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = '';
            }
            if (
              typeOF === 'number' &&
              formEl.selected >= 0 &&
              !formEl.bookendType
            ) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = formEl.selected.toString();
            } else if (typeOF === 'number' && !formEl.bookendType) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = '';
            }
            if (typeOF !== 'number' && formEl.selected && formEl.bookendType) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = formEl.selected.toString();
            } else if (typeOF !== 'number' && formEl.bookendType) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = '';
            }
            if (
              typeOF === 'object' &&
              formEl.selected &&
              formEl.inputType === 'IMAGE' &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              let uploadedImage = await vm.handleImgUpload(formEl.selected);
              formEl['url'] = uploadedImage ? uploadedImage.imgUrl : '';
              obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
            } else if (
              typeOF === 'object' &&
              formEl.inputType === 'IMAGE' &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = '';
            }
            if (
              typeOF === 'number' &&
              formEl.selected >= 0 &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = formEl.selected.toString();
            } else if (typeOF === 'number' && formEl.bookendType) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = '';
            }
            if (
              formEl.inputType === 'SINGLE_SELECT' &&
              (formEl.selected || formEl.selected === 0)
            ) {
              const selectedOption = formEl.options.find(
                (option) =>
                  option.id === formEl.selected ||
                  option.displayOrder === formEl.selected
              );
              if (selectedOption) {
                obj.value = selectedOption.mfCode
                  ? `${selectedOption.value}->${selectedOption.mfCode}`
                  : selectedOption.value.toString();
                obj.writeInContent = selectedOption?.writeInContent || '';
                if (selectedOption?.itemType === 'WRITE_IN') {
                  obj.isWriteInContentField = true;
                }
              }
            } else if (
              formEl.inputType === 'MULTI_SELECT' &&
              formEl.selected &&
              formEl.selected.length
            ) {
              let value;
              let selectedItem = [];
              let wrData = [];
              for (let i of formEl.selected) {
                const selectedOption = formEl.options.find(
                  (option) => option.id === i || option.displayOrder === i
                );
                if (selectedOption && selectedOption.mfCode) {
                  value = `${selectedOption.value}->${selectedOption.mfCode}`;
                } else if (selectedOption && selectedOption.value) {
                  value = selectedOption.value;
                }
                selectedItem.push(value);
                if (selectedOption?.itemType === 'WRITE_IN') {
                  wrData.push({
                    oId: selectedOption.id,
                    writeInContent: selectedOption.writeInContent,
                  });
                }
              }
              obj['value'] = selectedItem.toString();
              obj['writeInContent'] = JSON.stringify(wrData);
            }
            if (Object.keys(obj).length) {
              const pair = {
                customerId: customerId,
                manufactureId: manufactureId,
                garmentTypeId: garmentTypeId,
              };
              payload.push({ ...pair, ...obj });
            }
            if (
              formEl.inputType === 'IMAGE' &&
              formEl.name === 'Photo 1 (Front)'
            ) {
              if (formEl.url) {
                this.setCustomerImage(formEl.url);
              } else {
                this.setCustomerImage(formEl.selected);
              }
            }
          }
        }
        let EmptyFlag = true;
        for (var i = 0; i < payload.length; i++) {
          if (payload[i].value) {
            EmptyFlag = false;
            break;
          }
        }
        if (payload && payload.length) {
          const param = {
            customerId: payload[0].customerId,
            update: [],
            create: [],
          };
          param.create = payload.filter(
            (el) => el.gtfsId == null && el.gtfsId == undefined
          );
          param.update = payload.filter((el) => el.gtfsId || el.gtfsId === '');
          try {
            const resp = await vm.$http.post('measurement/master', param);
            if (!bSave) {
              let obj;
              if (EmptyFlag) {
                obj = {
                  message: 'Form is empty',
                  color: 'info',
                };
              } else {
                obj = {
                  message: 'Measurements updated',
                  color: 'info',
                };
                //fetch customer data again
                await vm.fetchCustomer({ customerId: vm.ongoingCustomer.id });
              }
              // await vm.$http.post(`garment/save-measurement/${vm.garment.id}`);
              vm.$root.openSnackbar(obj);
              vm.$refs.addMeasurementsModal.close();
              vm.loadingEMModal = false;
            }
          } catch (error) {
            const obj = {
              message: `${
                error.response?.statusText ?? 'Something went wrong'
              }`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            vm.loadingEMModal = false;
          }
          vm.$emit('updateCards');
        } else {
          const obj = {
            message: 'Form is empty',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.addMeasurementsModal.close();
          vm.loadingEMModal = false;
        }
      },

      //set customer avatar using measurement first image
      async setCustomerImage(imageUrl) {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        vm.form.storeId = vm.storeId;
        vm.form.id = vm.ongoingCustomer.id;
        vm.form.firstName = vm.ongoingCustomer.firstName;
        vm.form.lastName = vm.ongoingCustomer.lastName;
        vm.form.profilePicUrl = imageUrl;

        try {
          const resp = await vm.$http.put(
            '/customers/' + vm.form.id,
            vm.form,
            options
          );
          this.updateCustomerToStore(resp);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.$emit('updateOngoingCustomer');
      },
      async fetchMeasurementTemplates(param) {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/${vm.storeId}?manu=${param.id}`
          );
          vm.measurementTemplates = convertMeasurementTemplates(resp.data);
          // if (vm.garment.form.garmentType) {
          //   vm.measurementTemplates = vm.measurementTemplates.filter(
          //     (el) => el.garmentType.name === vm.garment.form.garmentType.name
          //   );
          // }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      updateChildFields({ list, item }) {
        this.childFields.forEach((gr) => {
          gr.form.forEach((el) => {
            const data = list.find((gtfs) => gtfs.id === el.gtfsId);
            if (!data || el === item) {
              return;
            }
            if (
              el.inputType === 'NUMERIC' ||
              el.inputType === 'NUMERIC_ALLOWANCE'
            ) {
              el.selected = data.value;
            }
          });
        });
        this.childFields = [...this.childFields];
      },
      async getCustomerProfiles() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-profile/profile/${vm.id}`
          );
          vm.customerProfiles = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getDefaultProfileNames() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/measurement-profile/default/${vm.id}`
          );
          vm.defaultNames = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      getProfileName(item) {
        if (item.customerProfile) {
          return item.customerProfile.name;
        }
        const defaultProfile = this.defaultNames.find((el) => {
          return (
            el.manufacturer.id === item.manufacturer.id &&
            el.parentGarmentType.id === item.parentGarmentType.id
          );
        });
        if (defaultProfile) {
          return `${defaultProfile.name} (Default)`;
        }
        return 'Default Profile';
      },
      async getShowManuCode(manuIds) {
        const vm = this;
        if (!manuIds.length) {
          return;
        }
        try {
          const resp = await vm.$http.get(
            `garment/get-show-manu-code-batch/${vm.storeId}/${manuIds.join()}`
          );
          if (resp.data) {
            vm.manufacturerData = resp.data;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      checkUseFitProfileEnabledForManu(manufacturer) {
        const data = this.manufacturerData.find(
          (el) => el.manuId === manufacturer.id
        );
        return data && data.isUseFitProfiles;
      },
      handleClickRename(item) {
        this.garmentTypeId = item.parentGarmentType.id;
        this.manufacturerId = item.manufacturer.id;
        this.customerProfileId = item.customerProfile
          ? item.customerProfile.id
          : null;
        this.isDefault = !item.customerProfile;
        this.$nextTick(() => {
          this.$refs.renameModal.open(false);
        });
      },
      async handleUpdate() {
        await this.getDefaultProfileNames();
        this.$emit('updateOngoingCustomer');
      },
      async fetchMasterMeasurementFormFields() {
        const vm = this;

        try {
          const resp = await vm.$http.get(
            `/stores/mm-form-fields/${vm.storeId}`
          );
          vm.measurementFields = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleOpenMasterMeasurementForm() {
        const vm = this;
        vm.mmMeasureLoading = true;
        try {
          const respActiveSection = await this.$http.get(
            `/customers/mmf/activeMMFSectionId/${vm.ongoingCustomer.id}/${vm.storeId}`
          );
          const resp = await this.$http.post('/measurement/master/sections', {
            storeId: this.storeId,
          });
          const activeMMFSectionId = respActiveSection.data;

          const formObj = resp.data[0];
          await vm.fetchMasterMeasurementFormFields();
          const payload = {
            id: 99999,
            form: vm.measurementFields,
            showName: '',
            manufacturer: null,
            garmentType: null,
            name: 'Master Form',
            sections: [],
            activeSectionId: null,
            formObj,
            measurementSection: {
              sectionId: activeMMFSectionId ? activeMMFSectionId : null,
            },
          };
          vm.openEMModalForMasterMeasurementForm([payload]);
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.mmMeasureLoading = false;
        }
      },
      async openEMModalForMasterMeasurementForm(item, bLinked = false) {
        const vm = this;
        let manuIds = [];
        if (bLinked) {
          item = vm.curSel;
        }
        vm.curSel = _.cloneDeep(item);
        try {
          const resp = await vm.$http.post(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`,
            { customerProfileIds: [] }
          );
          if (!bLinked) {
            vm.activeProfileIds = [0];
          }
          const mastermeasurement = resp.data;
          if (item && item.length) {
            item.forEach((element) => {
              element.form = element.form
                .filter((el) => el.type === 'MEASUREMENT')
                .map((ele) => {
                  const item = mastermeasurement.find(
                    (elem) =>
                      elem.gtfs.fieldId === ele.id &&
                      elem.manufacturer === null &&
                      elem.parentGarmentType === null
                  );
                  if (item) {
                    const { inputType } = item.field;
                    if (inputType === 'MULTI_SELECT') {
                      //TODO::check
                      ele.selected = vm.setValueMultiselect(item);
                      ele.gtfsId = item.gtfs.id;
                      parseWriteInContentForMultiSelect(ele, item.gtfs);
                    } else if (inputType === 'SINGLE_SELECT') {
                      //TODO::check
                      ele.selected = vm.setValueSingleselectID(item);
                      ele.gtfsId = item.gtfs.id;
                      ele.writeInContent = item.gtfs.writeInContent;
                      if (
                        typeof ele.selected === 'number' &&
                        ele.selected >= 0
                      ) {
                        const selectedOption = ele.options.find(
                          (option) => option.id === ele.selected
                        );
                        selectedOption.writeInContent =
                          item.gtfs.writeInContent;
                      }
                    } else {
                      ele.selected = item.gtfs.value;
                      ele.gtfsId = item.gtfs.id;
                    }
                    ele.isReadonlyField = item.gtfs.isReadonlyField;
                  }
                  return ele;
                });
            });
            vm.childFields = item.filter((el) => el); // removes any empty value
            vm.mBookendTop.forEach((el) => {
              el.form.map((mapel) => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  (elem) =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel['gtfsId'] = item.gtfs.id;
                  mapel['fieldId'] = item.field.id;
                  mapel['garmentType'] = item.garmentType;
                } else {
                  mapel.selected = '';
                }
                return mapel;
              });
            });
            vm.childFields = vm.mBookendTop.concat(vm.childFields);
            manuIds = [...new Set(manuIds)];
            await vm.fetchMeasurementTemplatesByManuIds(manuIds);
            await vm.fetchMasterMeasurementTemplates();
            if (!bLinked) {
              vm.$refs.addMeasurementsModal.open(true, manuIds, true);
            }
          }
        } catch (error) {
          console.error(error);
          // const obj = {
          //   message: `${error.response.statusText}`,
          //   color: 'error',
          // };
          // vm.$root.openSnackbar(obj);
        }
      },
      async fetchMasterMeasurementTemplates() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/mmf/${vm.storeId}`
          );
          vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  .img-card {
    border-radius: $border-radius-root;
    background-size: 100% 100% !important;
  }
  .custom-profile {
    padding: 2px 10px 2px 8px;
    max-width: fit-content;
    border-radius: 6px;
    color: rgb(70, 140, 152) !important;
    background: #e8faff !important;
    margin-left: -8px;
    i {
      color: rgb(70, 140, 152) !important;
    }
  }
</style>
