<template>
  <div>
    <v-card flat>
      <v-card-title class="pb-4">Order Forms</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="mb-2" v-if="manu.hasManagedForms">
          <!-- <v-icon size="16" class="mr-1">mdi-information-outline</v-icon> -->
          {{ manu.name }} order forms are preloaded and cannot be customized.
          All available garments are displayed below.
        </div>

        <v-expansion-panels max="650">
          <v-expansion-panel v-for="(item, index) in datafortable" :key="index">
            <!-- Expansion Panel Header -->

            <v-expansion-panel-header>
              <div class="d-flex justify-start">
                <span v-if="item.garmentType">{{ item.garmentType.name }}</span>
                <span v-else>
                  {{ item.compositeGarmentType.name }}
                  (
                  <span
                    v-for="(gar, garIndex) in item.compositeGarmentType
                      .garmentTypeData"
                    :key="garIndex"
                  >
                    {{ gar.name }}
                    <span
                      v-if="
                        garIndex !==
                        item.compositeGarmentType.garmentTypeData.length - 1
                      "
                    >
                      ,&nbsp;
                    </span>
                  </span>
                  )
                </span>
                <v-icon v-if="item.isDisabled" class="my-n1 ml-2" size="17">
                  mdi-eye-off
                </v-icon>
              </div>
            </v-expansion-panel-header>

            <!-- Expansion Panel Content -->
            <v-expansion-panel-content>
              <v-card-text class="pa-0">
                <!-- Show/Hide -->
                <v-row class="my-4">
                  <v-col>
                    <v-card-title class="pt-0 px-0 pb-2">
                      Visibility
                    </v-card-title>
                    <v-card-text class="px-0">
                      Show or hide this garment type on new orders.
                    </v-card-text>
                  </v-col>
                  <v-col>
                    <v-switch
                      :input-value="!item.isDisabled"
                      @click="updateOrderFormDisableStatus(item)"
                      dense
                      inset
                      color="primary"
                      class="pt-0 mt-0"
                      hide-details
                      label="Visible"
                    ></v-switch>

                    <!-- 
                      :label="!item.isDisabled ? 'Visible' : 'Hidden'"
                   -->
                  </v-col>
                </v-row>
                <v-divider></v-divider>
                <v-row class="my-4">
                  <v-col>
                    <v-card-title class="pt-0 px-0 pb-2">
                      Order Forms
                    </v-card-title>
                    <div
                      v-if="
                        item.manufacturer.hasManagedForms && item.garmentType
                      "
                      class="mt-n1"
                    >
                      <v-tooltip bottom max-width="250">
                        <template v-slot:activator="{ on }">
                          <v-chip
                            v-on="on"
                            label
                            class="notice-info notice-info-text"
                          >
                            <v-icon
                              size="15"
                              class="mr-2"
                              style="margin-top: -1px"
                            >
                              mdi-factory
                            </v-icon>
                            Manufacturer Controlled
                          </v-chip>
                        </template>
                        <span>
                          {{ manu.name }} has control of this setting.
                          Controlled settings are disabled (grey).
                        </span>
                      </v-tooltip>
                    </div>
                    <v-card-text class="px-0">
                      Edit style options and measurements.
                    </v-card-text>
                  </v-col>
                  <v-col>
                    <!-- Show last edited info if available -->
                    <div v-if="item.lastEditedBy" class="mb-4 explainer">
                      <v-icon size="19" class="mr-1" style="margin-top: -1px">
                        mdi-history
                      </v-icon>
                      <template v-if="parseLastEdited(item.lastEditedBy)">
                        <span>Last edited by</span>
                        <span>
                          {{ parseLastEdited(item.lastEditedBy).user }} on
                        </span>
                        <DateSpan
                          :date="parseLastEdited(item.lastEditedBy).date"
                        />
                      </template>
                    </div>
                    <v-btn
                      v-if="item.garmentType"
                      @click.stop="
                        manageDefaultTemplate(item.garmentType, item)
                      "
                      :disabled="item.manufacturer.hasManagedForms"
                      color="primary"
                    >
                      <v-icon size="14" left>mdi-tools</v-icon>
                      Customize Form
                    </v-btn>
                    <div v-else class="grey--text">
                      Automatically Generated
                      <v-tooltip bottom max-width="300">
                        <template v-slot:activator="{ on }">
                          <v-icon
                            size="15"
                            class="ml-1"
                            style="margin-top: -2px"
                            v-on="on"
                          >
                            mdi-information-outline
                          </v-icon>
                        </template>
                        <span>
                          This form is automatically generated from the
                          individual garments it uses. For example, a 2 Piece
                          Suit is generated by combining Jacket and Pants forms.
                        </span>
                      </v-tooltip>
                    </div>
                  </v-col>
                </v-row>
                <v-divider></v-divider>
                <v-row class="my-4">
                  <v-col>
                    <v-card-title class="pt-0 px-0 pb-2">
                      Basted Fitting
                    </v-card-title>
                    <div
                      v-if="isDisabledForm(item) || isEnabledForm(item)"
                      class="mt-2"
                    >
                      <v-tooltip bottom max-width="250">
                        <template v-slot:activator="{ on }">
                          <v-chip
                            v-on="on"
                            label
                            class="notice-info notice-info-text"
                          >
                            <v-icon
                              size="15"
                              class="mr-2"
                              style="margin-top: -1px"
                            >
                              mdi-factory
                            </v-icon>
                            Manufacturer Controlled
                          </v-chip>
                        </template>
                        <span>
                          {{ manu.name }} has control of this setting.
                          Controlled settings are disabled (grey).
                        </span>
                      </v-tooltip>
                    </div>
                    <v-card-text class="px-0">
                      Show the option to request a basted or rag fitting.
                    </v-card-text>
                  </v-col>
                  <v-col v-if="isDisabledForm(item)">
                    <v-switch
                      :input-value="false"
                      disabled
                      dense
                      inset
                      color="primary"
                      label="Show basted fitting option"
                      class="pt-0 mt-0"
                      hide-details
                    ></v-switch>
                    <v-switch
                      :input-value="false"
                      disabled
                      dense
                      inset
                      color="primary"
                      label="Make basted fitting selected by default"
                      class="pt-0 mt-2"
                      hide-details
                    ></v-switch>
                  </v-col>
                  <v-col v-else-if="isEnabledForm(item)">
                    <v-switch
                      :input-value="true"
                      disabled
                      dense
                      inset
                      color="primary"
                      label="Show basted fitting option"
                      class="pt-0 mt-0"
                      hide-details
                    ></v-switch>
                    <v-switch
                      :input-value="item.isBastedByDefault"
                      @click="updateOrderFormBastedByDefaultStatus(item)"
                      dense
                      inset
                      color="primary"
                      label="Make basted fitting selected by default"
                      class="pt-0 mt-2"
                      hide-details
                    ></v-switch>
                  </v-col>
                  <v-col v-else>
                    <v-switch
                      :input-value="item.isShowBasted"
                      @click="updateOrderFormShowBastedStatus(item)"
                      dense
                      inset
                      color="primary"
                      label="Show basted fitting option"
                      class="pt-0 mt-0"
                      hide-details
                    ></v-switch>
                    <v-switch
                      :input-value="item.isBastedByDefault"
                      @click="updateOrderFormBastedByDefaultStatus(item)"
                      dense
                      inset
                      color="primary"
                      label="Make basted fitting selected by default"
                      class="pt-0 mt-2"
                      hide-details
                      :disabled="!item.isShowBasted"
                    />
                  </v-col>
                </v-row>
                <v-divider
                  v-if="item.garmentType && !item.manufacturer.hasManagedForms"
                ></v-divider>
                <v-row
                  v-if="item.garmentType && !item.manufacturer.hasManagedForms"
                  class="mt-4 mb-1"
                >
                  <v-col></v-col>
                  <v-col>
                    <v-btn outlined color="error" @click="checkDelete(item)">
                      <v-icon size="15" left>mdi-trash-can-outline</v-icon>
                      Remove Garment
                    </v-btn>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>

        <!-- <v-card outlined class="pa-5 pb-8 mb-3" style="max-width: 600px">
          <v-data-table
            hide-default-header
            :headers="headers"
            :items="datafortable"
            :loading="false"
            no-data-text="'There are currently no forms. Click the 'Add Forms' button to get started.'"
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            sort-by="garmentName"
          >
            <template v-slot:[`item.garmentName`]="{ item }">
              <span v-if="item.garmentType"> {{ item.garmentType.name }}</span>
              <span v-else>
                {{ item.compositeGarmentType.name }}
                <span
                  >(<span
                    v-for="(gar, index) in item.compositeGarmentType
                      .garmentTypeData"
                    :key="index"
                    >{{ gar.name
                    }}<span
                      v-if="
                        index !==
                        item.compositeGarmentType.garmentTypeData.length - 1
                      "
                      >,&nbsp;</span
                    > </span
                  >)</span
                >
              </span>
            </template>
            <template v-slot:[`item.isDisabled`]="{ item }">
              <v-switch
                :input-value="!item.isDisabled"
                @click="updateOrderFormDisableStatus(item)"
                dense
                inset
                color="primary"
                :label="!item.isDisabled ? 'Visible' : 'Hidden'"
                class="pt-0 mt-0"
                hide-details
              ></v-switch>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <div v-if="!item.garmentType" class="float-right grey--text">
                Automatically Generated
                <v-tooltip bottom max-width="300">
                  <template v-slot:activator="{ on }">
                    <v-icon
                      size="15"
                      class="ml-1"
                      style="margin-top: -2px"
                      v-on="on"
                      >mdi-information-outline</v-icon
                    >
                  </template>
                  This form is automatically generated from the individual
                  garments it uses. For example, a 2 Piece Suit is generated by
                  combining Jacket and Pants forms.
                </v-tooltip>
              </div>
              <div
                v-else-if="
                  item.garmentType && !item.manufacturer.hasManagedForms
                "
              >
                <v-btn
                  :small="$vuetify.breakpoint.smAndUp"
                  elevation="1"
                  :disabled="item.manufacturer.hasManagedForms ? true : false"
                  v-if="item.garmentType"
                  @click.stop="manageDefaultTemplate(item.garmentType, item)"
                  id="customize-form"
                >
                  <v-icon size="14" left dark>mdi-tools</v-icon>
                  Customize
                </v-btn>
                <v-btn
                  small
                  v-if="item.garmentType"
                  @click="checkDelete(item)"
                  id="delete-form"
                  color="error"
                  icon
                  class="ml-3 mr-n1"
                >
                  <v-icon size="15">mdi-trash-can-outline</v-icon>
                </v-btn>
              </div>
              <div
                v-else-if="item.manufacturer.hasManagedForms"
                class="float-right grey--text"
                id="preloaded-form"
              >
                Preloaded
              </div>
            </template>
          </v-data-table>
        </v-card> -->
        <div class="mt-5" v-if="!manu.hasManagedForms">
          <v-btn
            id="new-form"
            @click="$refs.createModal.open()"
            :block="$vuetify.breakpoint.xs"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Add More Garments
          </v-btn>
        </div>
      </v-card-text>
      <v-divider class="ml-6 mb-5"></v-divider>

      <!-- Trimming libraries -->

      <v-card-title class="pb-2">Trimming Libraries</v-card-title>
      <v-card-text class="pt-0">
        Trimming libraries provide a way to manage and standardize trimming
        options across your garments. Once created, trimming libraries can be
        added to your order forms using the form builder.
      </v-card-text>
      <v-card-text>
        <v-card width="600" outlined class="pa-5 mb-3">
          <v-data-table
            hide-default-header
            :headers="trimmingHeaders"
            :items="trimmingLibraries"
            hide-default-footer
            :items-per-page="-1"
            no-data-text="No trimming libraries. Click 'Add Library' to create one."
          >
            <template v-slot:[`item.action`]="{ item }">
              <template v-if="isMasterLibrary(item)">
                <v-tooltip bottom>
                  <template #activator="{ on }">
                    <!-- attach events to span rather than disabled btns -->
                    <span v-on="on">
                      <v-btn small elevation="1" disabled>
                        <v-icon left size="13">mdi-pencil</v-icon>
                        Edit
                      </v-btn>
                      <v-btn class="ml-2" icon small disabled>
                        <v-icon size="15" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-btn>
                    </span>
                  </template>
                  <span>This trimming library is managed by admin</span>
                </v-tooltip>
              </template>
              <template v-else>
                <v-btn small elevation="1" @click="editTrimmingLibrary(item)">
                  <v-icon left size="13">mdi-pencil</v-icon>
                  Edit
                </v-btn>
                <v-btn
                  class="ml-2"
                  icon
                  small
                  @click="openDeleteDialog(item)"
                  color="error"
                >
                  <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
            </template>
          </v-data-table>
        </v-card>

        <div class="mt-5 d-flex" style="gap: 8px">
          <v-btn id="new-form" @click="$refs.trimmingLibraryModal.open()">
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Add Library
          </v-btn>
          <v-btn @click="$refs.fieldToTrimmingLibraryModal.open()">
            <v-icon left size="17" dark>mdi-content-duplicate</v-icon>
            Create Library From Field
          </v-btn>
          <v-btn @click="$refs.addLibFromMfrModal.open()">
            <v-icon left size="17" dark>mdi-content-copy</v-icon>
            Create From Another Manufacturer
          </v-btn>
        </div>
      </v-card-text>

      <v-divider class="ml-6 mt-4 mb-4"></v-divider>
      <!-- Try-on Fitting -->
      <v-row class="pt-5 pb-1">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Basted Fitting Name</v-card-title>
          <div v-if="areAnyItemsBastedEnabled" class="mt-n1 mb-4 ml-6">
            <v-tooltip bottom max-width="250">
              <template v-slot:activator="{ on }">
                <v-chip v-on="on" label class="notice-info notice-info-text">
                  <v-icon size="15" class="mr-2" style="margin-top: -1px">
                    mdi-factory
                  </v-icon>
                  Manufacturer Controlled
                </v-chip>
              </template>
              <span>
                {{ manu.name }} has control of this setting. Controlled settings
                are disabled (grey).
              </span>
            </v-tooltip>
          </div>
          <v-card-text class="pt-0 pb-8">
            Rename the fitting type for greater accuracy, if needed. This will
            be displayed when creating orders, and on the finished order forms.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text
            v-if="areAllItemsNotShowBasted && !areAnyItemsBastedEnabled"
          >
            Basted fittings must be enabled on at least one garment type to view
            this setting.
          </v-card-text>
          <v-card
            v-if="!areAllItemsNotShowBasted || areAnyItemsBastedEnabled"
            flat
            tile
            :disabled="areAnyItemsBastedEnabled"
          >
            <v-card-text class="pt-1">
              <v-radio-group
                v-model="tryonFittingType"
                dense
                hide-details
                class="pt-0 mt-4"
              >
                <!-- <v-radio value="tryon" label="Try-On Fitting" color="primary"></v-radio> -->
                <v-radio
                  value="basted"
                  label="Basted Fitting"
                  color="primary"
                  class="mt-0"
                ></v-radio>
                <v-radio
                  value="rag"
                  label="Rag Fitting"
                  color="primary"
                  class="mt-0"
                ></v-radio>
              </v-radio-group>
              <div v-if="!areAnyItemsBastedEnabled" class="mt-10">
                <v-btn
                  depressed
                  @click="updateManufacturer('tryonFittingType')"
                >
                  Save
                </v-btn>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
      <v-divider class="ml-6"></v-divider>
      <!-- ShowManuCode Option -->
      <v-row class="pt-5 pb-1">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Require Fields to Submit</v-card-title>

          <div v-if="manu.isRequiredFieldEnabled" class="mt-n1 mb-4 ml-6">
            <v-tooltip bottom max-width="250">
              <template v-slot:activator="{ on }">
                <v-chip v-on="on" label class="notice-info notice-info-text">
                  <v-icon size="15" class="mr-2" style="margin-top: -1px">
                    mdi-factory
                  </v-icon>
                  Manufacturer Controlled
                </v-chip>
              </template>
              <span>
                {{ manu.name }} has control of this setting. Controlled settings
                are disabled (grey).
              </span>
            </v-tooltip>
          </div>
          <v-card-text class="pt-0 pb-8">
            Prevent users from submitting garments to {{ manu.name }} if any
            required fields on the order forms are empty.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-1">
            <v-switch
              v-if="manu.isRequiredFieldEnabled"
              inset
              color="primary darken-1"
              v-model="manu.isRequiredFieldEnabled"
              dense
              disabled
              :value="true"
              :true-value="true"
              :false-value="false"
              label="Users can not submit garment if required fields are empty"
            ></v-switch>
            <v-switch
              v-else
              inset
              color="primary darken-1"
              dense
              v-model="isRequiredFieldEnabled"
              :true-value="true"
              :false-value="false"
              label="Users can not submit garment if required fields are empty"
              @click="updateManufacturer('requiredField')"
            ></v-switch>
          </v-card-text>
        </v-col>
      </v-row>
      <v-divider class="ml-6"></v-divider>
      <!-- Required Fields -->
      <v-row class="pt-5 pb-1">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Display Manufacturer Codes</v-card-title>
          <v-card-text class="pt-0">
            <p>
              Manufacturer codes provide additional information on your order
              forms, such as option numbers and language translations.
            </p>
            <p>
              Codes will always be displayed on finished garment orders, but can
              optionally be hidden when creating new garments.
            </p>
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-1">
            <v-switch
              inset
              color="primary darken-1"
              dense
              v-model="showManuCode"
              :true-value="true"
              :false-value="false"
              label="Display codes when creating garment orders"
              @click="updateManufacturer"
            ></v-switch>
            <div class="mt-3">
              <v-card elevation="4" height="200" width="160">
                <v-card-text class="pt-2 pb-0 px-4 pb-1 grey--text">
                  Example
                </v-card-text>
                <img
                  v-if="showManuCode"
                  :src="
                    require('../../../../assets/imgs/manfcodes_example.png')
                  "
                  height="160"
                />
                <img
                  v-else
                  :src="
                    require('../../../../assets/imgs/manfcodes_off_example.png')
                  "
                  height="160"
                />
              </v-card>
            </div>
          </v-card-text>
        </v-col>
      </v-row>
      <!-- <v-divider class="ml-6"></v-divider> -->
      <!-- Fractions -->
      <!-- <v-divider></v-divider> -->

      <!-- Fractions -->
      <!-- <v-card-title class=" pt-8 pb-2"
        >Customer Height Format</v-card-title
      >
      <v-card-text class="pt-0 mb-12">
        <div class="pb-0"></div>
        <v-radio-group dense hide-details class="mt-3 pt-0">
          <v-radio
            :value="true"
            label="Show height input as blank field"
          ></v-radio>
          <v-radio
            :value="false"
            label="Show height input as feet and inches"
          ></v-radio>
        </v-radio-group>
      </v-card-text> -->
    </v-card>

    <create-form-modal
      @newForm="addNewForm"
      ref="createModal"
      :existingforms="forms"
      :manu="manu"
    ></create-form-modal>

    <delete-form-modal
      activator="#delete-form"
      ref="deleteFormModal"
      :deleteForm="deleteForm"
      @deleteFormPermanently="deleteFormPermanently"
    ></delete-form-modal>

    <form-builder
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      ref="mt"
      :showManuCode="showManuCode"
      @closed="$router.push('/settings?tab=manufacturers')"
      @formUpdated="updateFormInTable"
    />

    <trimming-library-modal
      ref="trimmingLibraryModal"
      :manu="manu"
      :is-master="false"
      @libraryCreated="
        (newLibrary) => {
          trimmingLibraries.push(newLibrary);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
      @libraryUpdated="(updatedLibrary) => updateLibrary(updatedLibrary)"
    ></trimming-library-modal>

    <dialog-delete-item
      ref="removeModal"
      :isLoading="loadingRemove"
      :item="'library'"
      @remove="removeItem"
    />
    <FieldToTrimmingLibraryModal
      :manu="manu"
      ref="fieldToTrimmingLibraryModal"
      @libraryCreated="
        (newLibrary) => {
          trimmingLibraries.push(newLibrary);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />
    <AddLibFromMfrModal
      :manu="manu"
      ref="addLibFromMfrModal"
      @libraryCreated="
        (newLibraries) => {
          trimmingLibraries.push(...newLibraries);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import CreateFormModal from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerAddOrderFormModal';
  import DeleteFormModal from '@/components/store/admin-settings/DeleteFormModal';
  import FormBuilder from '@/components/form-builder/DialogFormBuilder.vue';
  import { getOptions } from '@/utils/utils';
  import TrimmingLibraryModal from './TrimmingLibraryModal.vue';
  import DialogDeleteItem from '../../DialogDeleteItem.vue';
  import DateSpan from '@/components/utility/DateSpan.vue';
  import FieldToTrimmingLibraryModal from './FieldToTrimmingLibraryModal.vue';
  import AddLibFromMfrModal from './AddLibFromMfrModal.vue';

  export default {
    components: {
      CreateFormModal,
      FormBuilder,
      DeleteFormModal,
      TrimmingLibraryModal,
      DialogDeleteItem,
      DateSpan,
      FieldToTrimmingLibraryModal,
      AddLibFromMfrModal,
    },
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
    },
    async created() {
      this.showManuCode = this.manu.showManuCode;
      this.isRequiredFieldEnabled = this.manu.isRequiredFieldEnabled1;
      this.tryonFittingType = this.manu.tryonFittingType;
      // this.showHighlight = this.manu.showHighlight;
      await this.fetchTrimmingLibraries();
      await this.fetchForms();
      if (this.$route.path != '/settings') {
        this.$router.push('/settings?tab=manufacturers');
      }
    },
    data() {
      return {
        forms: [],
        formsfortable: [],
        headers: [
          { text: '', value: 'garmentName', sortable: false, width: '100%' },
          { text: '', value: 'isDisabled', sortable: false, width: '60px' },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '150px',
          },
        ],
        trimmingHeaders: [
          { text: 'Name', value: 'name' },
          { text: '', value: 'action', align: 'end' },
        ],
        trimmingLibraries: [],

        search: '',
        toggles: {},
        deleteForm: false,
        manufacturer: null,
        garmentType: null,
        showManuCode: true,
        isRequiredFieldEnabled: false,
        tryonFittingType: false,
        itemToBeRemoved: null,
        loadingRemove: false,
        // showHighlight: true,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      datafortable() {
        this.formsfortable.forEach((el) => {
          if (el.garmentType) {
            el.garmentName = el.garmentType.name;
          } else {
            el.garmentName = el.compositeGarmentType.name;
          }
        });
        this.formsfortable.sort((a, b) =>
          a.garmentName.localeCompare(b.garmentName)
        );
        return this.formsfortable;
      },
      areAllItemsNotShowBasted() {
        return this.datafortable.every((item) => !item.isShowBasted);
      },
      areAnyItemsBastedEnabled() {
        return this.datafortable.some((item) => this.isEnabledForm(item));
      },
    },
    methods: {
      ...mapActions(['setLoading']),
      isDisabledForm(item) {
        const options = getOptions(item.manufacturer);
        if (!item.manufacturer.hasManagedForms) {
          return false;
        }
        const gId = item.garmentType ? item.garmentType.id : null;
        const cId = item.compositeGarmentType
          ? item.compositeGarmentType.id
          : null;

        for (const option of options) {
          if (option.gId && option.gId === gId) {
            return option.op === 3;
          } else if (option.cId && option.cId === cId) {
            return option.op === 3;
          }
        }
        return false;
      },
      isEnabledForm(item) {
        const options = getOptions(item.manufacturer);
        if (!item.manufacturer.hasManagedForms) {
          return false;
        }
        const gId = item.garmentType ? item.garmentType.id : null;
        const cId = item.compositeGarmentType
          ? item.compositeGarmentType.id
          : null;

        for (const option of options) {
          if (option.gId && option.gId === gId) {
            return option.op === 2;
          } else if (option.cId && option.cId === cId) {
            return option.op === 2;
          }
        }
        return false;
      },
      async crudForm(param, operation) {
        const payload = {
          formId: '',
          twoPieceId: [],
          threePieceId: [],
        };
        this.formsfortable.forEach((el) => {
          if (
            (param.id === el.id &&
              param.manufacturer.id === el.manufacturer.id) ||
            (el.compositeGarmentType &&
              param.manufacturer.id === el.manufacturer.id)
          ) {
            if (el.compositeGarmentType) {
              const parentLength =
                el.compositeGarmentType.garmentTypeData.length;
              el.compositeGarmentType.garmentTypeData.forEach((ele) => {
                if (ele.id === param.garmentType.id) {
                  if (parentLength === 2) {
                    payload.twoPieceId.push(el.id);
                  } else {
                    payload.threePieceId.push(el.id);
                  }
                }
              });
            } else {
              payload.formId = el.id;
            }
          }
        });
        try {
          const resp = await this.$http.post(`/forms/${operation}`, payload);
          return resp;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      addNewForm(item) {
        item.forEach((item) => {
          this.forms.push(item);
          this.formsfortable.push(item);
        });
        const list = this.forms.map((el) => el.manufacturer.name);
        const dupl = list.reduce((list, item, index, array) => {
          if (
            array.indexOf(item, index + 1) !== -1 &&
            list.indexOf(item) === -1
          ) {
            list.push(item);
          }
          return list;
        }, []);
        if (dupl && dupl.length) {
          this.fetchForms();
        }
      },
      async updateOrderFormDisableStatus(item) {
        const vm = this;
        try {
          await vm.$http.post(`/forms/disable/${vm.storeId}/${item.id}`, {
            isDisabled: !item.isDisabled,
          });
          item.isDisabled = !item.isDisabled;

          const obj = {
            message: `Status updated`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${
              error.response?.data?.message ||
              error?.response?.statusText ||
              error.message
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateOrderFormShowBastedStatus(item) {
        const vm = this;
        try {
          // Toggle `isShowBasted` status
          item.isShowBasted = !item.isShowBasted;
          await vm.$http.post(`/forms/show-basted/${vm.storeId}/${item.id}`, {
            isShowBasted: item.isShowBasted,
          });

          // Set `isBastedByDefault` to false if `isShowBasted` is now false
          if (!item.isShowBasted) {
            item.isBastedByDefault = false;
            await vm.$http.post(
              `/forms/basted-by-default/${vm.storeId}/${item.id}`,
              {
                isBastedByDefault: false,
              }
            );
          }

          const obj = {
            message: `Status updated`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${
              error.response?.data?.message ||
              error?.response?.statusText ||
              error.message
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateOrderFormBastedByDefaultStatus(item) {
        const vm = this;
        try {
          await vm.$http.post(
            `/forms/basted-by-default/${vm.storeId}/${item.id}`,
            {
              isBastedByDefault: !item.isBastedByDefault,
            }
          );
          item.isBastedByDefault = !item.isBastedByDefault;

          const obj = {
            message: `Status updated`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${
              error.response?.data?.message ||
              error?.response?.statusText ||
              error.message
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      manageDefaultTemplate(gt, item) {
        this.$router.push('/settings?tab=manufacturers&edit_form=true');
        this.garmentType = item.garmentName;
        this.manufacturer = item.manufacturer;
        this.$refs.mt.open(gt, item);
      },
      async checkDelete(param) {
        this.deleteForm = false;
        const data = await this.crudForm(param, 'check');
        let response = null;
        if (data.data === 'Success') {
          this.deleteForm = true;
        } else if (
          data.data === 'Active Forms' ||
          data.data === 'Active Templates'
        ) {
          response = data.data;
        }
        this.$refs.deleteFormModal.open(param, response);
      },
      async deleteFormPermanently(param) {
        const data = await this.crudForm(param, 'delete');
        const obj = {
          message: `${data.data}`,
          color: 'success',
        };
        this.$root.openSnackbar(obj);
        await this.fetchForms();
      },
      async fetchForms() {
        const vm = this;
        // vm.setLoading(true);
        try {
          const resp = await vm.$http.get(
            `/forms?storeId=${vm.storeId}&manufacturerId=${vm.manu.id}`
          );
          vm.forms = resp.data.filter((el) => {
            return el.garmentType;
          });
          vm.formsfortable = resp.data;
          // vm.setLoading(false);
          vm.update();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      update() {
        this.$forceUpdate();
      },
      async updateManufacturer(field = 'manuCode') {
        const vm = this;
        try {
          const payload = {
            showManuCode: vm.showManuCode,
            isRequiredFieldEnabled: vm.isRequiredFieldEnabled,
            tryonFittingType: vm.tryonFittingType,
            storeId: vm.storeId,
          };
          vm.$http.put('/manufacturers/update/' + vm.manu.id, payload);

          if (field === 'manuCode') {
            const obj = {
              message: vm.showManuCode
                ? 'Manufacturer code activated'
                : 'Manufacturer code deactivated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          } else if (field === 'requiredField') {
            const obj = {
              message: vm.isRequiredFieldEnabled
                ? 'Enabled required field'
                : 'Disabled required field',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          } else if (field === 'tryonFittingType') {
            const obj = {
              message: 'Updated try-on settings',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchTrimmingLibraries() {
        const vm = this;
        const payload = {
          storeId: vm.storeId,
          manufacturerId: vm.manu.id,
          includeTemplates: true,
        };
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
          vm.trimmingLibraries = resp.data.sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      editTrimmingLibrary(item) {
        this.$refs.trimmingLibraryModal.open(item);
      },
      updateLibrary(library) {
        const index = this.trimmingLibraries.findIndex(
          (el) => el.id === library.id
        );
        if (index !== -1) {
          this.trimmingLibraries.splice(index, 1, library);
          this.trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      },
      openDeleteDialog(item) {
        // Set the field to be removed
        this.itemToBeRemoved = item;
        // Open the delete modal and pass the field name to show in the dialog
        this.$refs.removeModal.open(item.name);
      },
      isMasterLibrary(lib) {
        // master libraries have neither store nor manufacturer set
        return !lib.store && !lib.manufacturer;
      },
      async removeItem() {
        const vm = this;
        this.loadingRemove = true;
        try {
          await vm.$http.delete(`/trimming-library/${this.itemToBeRemoved.id}`);
          const obj = {
            message: `Deleted`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          await this.fetchTrimmingLibraries();
          this.loadingRemove = false;
          this.$refs.removeModal.cancel();
          this.itemToBeRemoved = null;
        } catch (error) {
          this.loadingRemove = false;
          this.itemToBeRemoved = null;
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      parseLastEdited(lastEditedBy) {
        if (!lastEditedBy) return null;
        const [user, dateStr] = lastEditedBy.split('|');
        if (!user || !dateStr) return null;
        return { user, date: dateStr };
      },
      updateFormInTable(updatedForm) {
        const index = this.formsfortable.findIndex(
          (f) => f.id === updatedForm.id
        );
        if (index !== -1) {
          // Replace the old form with the new updated one
          this.$set(this.formsfortable, index, updatedForm);
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  // @media only screen and (max-width: 600px) {
  //   .theme--light.v-data-table
  //     > .v-data-table__wrapper
  //     > table
  //     > tbody
  //     > tr:not(:last-child)
  //     > td:last-child {
  //     display: none;
  //   }
  //   .v-data-table::v-deep
  //     > .v-data-table__wrapper
  //     .v-data-table__mobile-row:last-child {
  //     padding: 24px 0 22px;
  //     margin-bottom: 0px;
  //   }
  // }
</style>
