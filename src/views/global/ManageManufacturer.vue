<template>
  <v-container>
    <v-card-text class="pb-0">
      <div class="relative">
        <router-link to="/manufacturers" class="back-link">
          <v-icon>mdi-chevron-left</v-icon>
          <span>Manufacturers</span>
        </router-link>
      </div>
    </v-card-text>
    <v-card-title class="headline">Manufacturer Settings</v-card-title>
    <v-card-text class="pt-4">
      <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
        <v-row class="mb-4">
          <v-col>
            <v-text-field
              label="Name"
              :rules="[rules.required]"
              v-model="form.name"
              required
              outlined
              hide-details
              class="mt-2"
              persistent-hint
              hint="Name as it is displayed in MTMPRO"
              style="max-width: 280px"
            ></v-text-field>
          </v-col>
          <v-col>
            <v-switch
              inset
              dense
              color="primary"
              v-model="form.isSearchable"
              @change="isGlobalSwitched"
              :true-value="true"
              :false-value="false"
              label="Searchable"
              hide-details
              class="mt-0"
            ></v-switch>
            <v-switch
              inset
              dense
              color="primary"
              v-model="form.isGlobal"
              :true-value="true"
              :false-value="false"
              label="Global"
              hide-details
              class="mt-0"
            ></v-switch>
          </v-col>
          <v-col v-show="!form.isGlobal" cols="12">
            <v-autocomplete
              multiple
              outlined
              label="Store"
              :items="stores"
              :rules="[rules.conditionallyRequired]"
              item-text="name"
              item-value="id"
              v-model="form.storeId"
              small-chips
            ></v-autocomplete>
          </v-col>
        </v-row>
        <v-tabs>
          <v-tab href="#retailers">Retailers</v-tab>
          <v-tab href="#orders">Orders</v-tab>
          <v-tab href="#shipping">Shipping Address</v-tab>
          <v-tab href="#portal">Portal</v-tab>
          <v-tab href="#managed-form">Order Forms</v-tab>
          <v-tab href="#managed-tryons">Managed Try-Ons</v-tab>
          <v-tab-item value="retailers" :transition="false">
            <v-data-table
              :headers="retailerListHeaders"
              :items="retailerList"
              :items-per-page="5"
              :sort-by="['status', 'name']"
              :sort-desc="[false, false]"
              class="elevation-1"
            ></v-data-table>
          </v-tab-item>
          <v-tab-item value="orders" :transition="false">
            <v-card-subtitle class="caps px-0">
              Required Email Recipient
            </v-card-subtitle>
            <v-text-field
              placeholder="Email Address"
              class="mb-5"
              v-model="fixedMail"
              outlined
              hide-details
              style="max-width: 300px"
            ></v-text-field>
            <v-card-subtitle class="caps px-0 pb-0">
              Order Options
            </v-card-subtitle>
            <v-switch
              inset
              dense
              color="primary"
              v-model="form.isRequiredFieldEnabled"
              @change="isGlobalSwitched"
              :true-value="true"
              :false-value="false"
              label="Users can not submit garment is required fields are empty"
              hide-details
              class="mt-2 ml-n1"
            ></v-switch>
            <v-switch
              inset
              dense
              color="primary"
              v-model="form.showMeasurementType"
              @change="isGlobalSwitched"
              :true-value="true"
              :false-value="false"
              label="Always print measurement type on finished"
              hide-details
              class="mt-2 ml-n1"
            ></v-switch>
            <v-card-subtitle class="caps px-0 pb-0 pt-6">
              Conversion
            </v-card-subtitle>
            <v-radio-group
              v-model="form.isUserOption"
              dense
              hide-details
              class="mb-4 mt-2"
            >
              <v-radio :value="1" label="User Selects" color="black"></v-radio>
              <v-radio
                :value="2"
                label="Imperial (feet and Inches)"
                color="black"
              ></v-radio>
              <v-radio
                :value="3"
                label="Imperial (total inches)"
                color="black"
              ></v-radio>
              <v-radio :value="4" label="Metric" color="black"></v-radio>
            </v-radio-group>
          </v-tab-item>
          <v-tab-item value="portal" :transition="false">
            <v-card-text
              class="pt-3"
              :class="$vuetify.breakpoint.smAndUp ? 'd-flex gap' : ''"
              style="gap: 10px"
            >
              <v-autocomplete
                label="Portal"
                :items="portals"
                item-text="name"
                item-value="id"
                v-model="form.portalId"
                outlined
                style="max-width: 300px"
              ></v-autocomplete>
              <v-btn
                color="primary"
                id="new-form"
                v-if="form.portalId"
                class="btn-xs-100 mt-1"
                :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : ''"
                @click="openDisconnectModal"
              >
                Disconnect
              </v-btn>
            </v-card-text>
          </v-tab-item>
          <v-tab-item value="shipping" :transition="false">
            <v-textarea
              v-model="form.shippingAddress"
              outlined
              placeholder="Shipping address"
              hide-details
            />
          </v-tab-item>
          <v-tab-item value="managed-form" :transition="false">
            <div>
              <v-card-text>
                <v-card max-width="650" class="mb-4" flat>
                  <v-card-subtitle class="caps px-0 pt-0">
                    Loading Method
                  </v-card-subtitle>
                  <v-row>
                    <v-col>
                      <v-select
                        v-model="orderFormType"
                        :items="orderFormTypes"
                        item-text="name"
                        item-value="id"
                        label="Order Form Loading Method"
                        :disabled="datafortable.length > 0"
                      ></v-select>
                    </v-col>
                    <!-- Save Button -->
                    <div class="d-flex align-center">
                      <v-btn
                        color="primary"
                        :disabled="!orderFormType || datafortable.length > 0"
                        @click="updateFormType()"
                      >
                        Save
                      </v-btn>
                    </div>
                  </v-row>
                </v-card>
              </v-card-text>
            </div>
            <!-- <v-divider></v-divider> -->
            <div v-if="orderFormType === 2">
              <v-card-text
                :class="
                  $vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''
                "
              >
                <v-btn
                  color="primary"
                  id="new-form"
                  @click="$refs.addManagedFormsModal.open()"
                  class="btn-xs-100"
                  :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : ''"
                >
                  <v-icon left size="18" dark class="mr-2">mdi-plus</v-icon>
                  Add Managed Forms
                </v-btn>
                <v-text-field
                  placeholder="Search Forms"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-magnify"
                  dense
                  :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
                ></v-text-field>
              </v-card-text>
              <v-card-text>
                <v-card max-width="650" flat>
                  <v-expansion-panels>
                    <v-expansion-panel
                      v-for="(item, index) in datafortable"
                      :key="index"
                    >
                      <!-- Expansion Panel Header -->
                      <v-expansion-panel-header>
                        <span v-if="item.garmentType">
                          {{ item.garmentType.name }}
                        </span>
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
                                item.compositeGarmentType.garmentTypeData
                                  .length -
                                  1
                              "
                            >
                              ,&nbsp;
                            </span>
                          </span>
                          )
                        </span>
                      </v-expansion-panel-header>
                      <!-- Expansion Panel Content -->
                      <v-expansion-panel-content>
                        <v-card-text class="pa-0">
                          <v-row class="my-4">
                            <v-col>Edit style options and measurements.</v-col>
                            <v-col>
                              <v-btn
                                v-if="item.garmentType"
                                @click.stop="
                                  manageDefaultTemplate(item.garmentType, item)
                                "
                                color="primary"
                              >
                                <v-icon size="14" left>mdi-tools</v-icon>
                                Customize Form
                              </v-btn>
                            </v-col>
                          </v-row>
                          <v-divider></v-divider>
                          <!-- <v-card
                            v-if="item.garmentType && !item.manufacturer.hasManagedForms"
                            class="hover-card-outline"
                            @click.stop="manageDefaultTemplate(item.garmentType, item)"
                            :disabled="item.manufacturer.hasManagedForms ? true : false"
                          >
                            <v-card-text>
                              Edit order form
                            </v-card-text>
                          </v-card> -->
                          <!-- Action Buttons -->
                          <div v-if="!item.garmentType" class="grey--text">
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
                                individual garments it uses. For example, a 2
                                Piece Suit is generated by combining Jacket and
                                Pants forms.
                              </span>
                            </v-tooltip>
                          </div>
                          <v-divider></v-divider>
                          <v-row class="my-4">
                            <v-col>
                              Show an option to request a basted fitting.
                            </v-col>
                            <v-col>
                              <v-radio-group
                                v-model="item.tryonFittingOption"
                                @change="
                                  updateOrderFormTryonFittingOption(item, index)
                                "
                                dense
                                hide-details
                                class="mb-4 mt-2"
                              >
                                <v-radio
                                  :value="1"
                                  label="User decides to show"
                                  color="black"
                                ></v-radio>
                                <v-radio
                                  :value="2"
                                  label="Show"
                                  color="black"
                                ></v-radio>
                                <v-radio
                                  :value="3"
                                  label="Do not show"
                                  color="black"
                                ></v-radio>
                              </v-radio-group>
                            </v-col>
                          </v-row>
                          <v-divider></v-divider>
                          <v-row class="mt-4 mb-1">
                            <v-col></v-col>
                            <v-col>
                              <v-btn
                                v-if="item.garmentType"
                                outlined
                                color="error"
                                @click="checkDelete(item)"
                              >
                                <v-icon size="15" left>
                                  mdi-trash-can-outline
                                </v-icon>
                                Remove Garment
                              </v-btn>
                            </v-col>
                          </v-row>
                        </v-card-text>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </v-card>

                <!-- Trimming libraries -->
                <v-card max-width="650" elevation="0">
                  <v-card-title>Trimming Libraries</v-card-title>
                  <v-card-text>
                    <v-data-table
                      :headers="trimmingHeaders"
                      :items="trimmingLibraries"
                      hide-default-footer
                      :items-per-page="-1"
                      no-data-text="No trimming libraries. Click 'Add Library' to create one."
                    >
                      <template v-slot:[`item.action`]="{ item }">
                        <v-btn
                          small
                          elevation="1"
                          @click="editTrimmingLibrary(item)"
                        >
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
                          <v-icon size="15" color="error">
                            mdi-trash-can-outline
                          </v-icon>
                        </v-btn>
                      </template>
                    </v-data-table>

                    <div class="mt-5 d-flex" style="gap: 8px">
                      <v-btn
                        class="primary--text"
                        id="new-form"
                        @click="$refs.trimmingLibraryModal.open()"
                      >
                        <v-icon left size="17" dark>mdi-plus</v-icon>
                        Add Library
                      </v-btn>
                      <v-btn @click="$refs.fieldToTrimmingLibraryModal.open()">
                        <v-icon left size="17" dark>
                          mdi-content-duplicate
                        </v-icon>
                        Create Library From Field
                      </v-btn>
                      <v-btn @click="$refs.addLibFromMfrModal.open()">
                        <v-icon left size="17" dark>mdi-content-copy</v-icon>
                        Create From Another Manufacturer
                      </v-btn>
                    </div>
                  </v-card-text>
                </v-card>
                <!-- Basted Fitting Name -->
                <div>
                  <v-radio-group
                    v-if="isShowTryFittingType"
                    v-model="form.tryonFittingType"
                    dense
                    hide-details
                    class="pt-0 mt-4"
                  >
                    <!-- <v-radio
                      value="tryon"
                      label="Try-On Fitting"
                      color="primary"
                    >
                    </v-radio> -->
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
                </div>
              </v-card-text>
            </div>
            <div v-if="orderFormType === 3">
              <v-card-text
                :class="
                  $vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''
                "
              >
                <v-btn
                  color="primary"
                  id="new-form"
                  @click="$refs.addManagedFormsModal.open()"
                  class="btn-xs-100"
                  :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : ''"
                >
                  <v-icon left size="18" dark class="mr-2">mdi-plus</v-icon>
                  Add Preload Custom Forms
                </v-btn>
                <v-text-field
                  placeholder="Search Forms"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-magnify"
                  dense
                  :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
                ></v-text-field>
              </v-card-text>
              <v-card-text>
                <v-card max-width="650" flat>
                  <v-expansion-panels>
                    <v-expansion-panel
                      v-for="(item, index) in datafortable"
                      :key="index"
                    >
                      <!-- Expansion Panel Header -->
                      <v-expansion-panel-header>
                        <span v-if="item.garmentType">
                          {{ item.garmentType.name }}
                        </span>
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
                                item.compositeGarmentType.garmentTypeData
                                  .length -
                                  1
                              "
                            >
                              ,&nbsp;
                            </span>
                          </span>
                          )
                        </span>
                      </v-expansion-panel-header>
                      <!-- Expansion Panel Content -->
                      <v-expansion-panel-content>
                        <v-card-text class="pa-0">
                          <v-row class="my-4">
                            <v-col>Edit style options and measurements.</v-col>
                            <v-col>
                              <v-btn
                                v-if="item.garmentType"
                                @click.stop="
                                  manageDefaultTemplate(item.garmentType, item)
                                "
                                color="primary"
                              >
                                <v-icon size="14" left>mdi-tools</v-icon>
                                Customize Form
                              </v-btn>
                            </v-col>
                          </v-row>
                          <v-divider></v-divider>
                          <!-- <v-card
                            v-if="item.garmentType && !item.manufacturer.hasManagedForms"
                            class="hover-card-outline"
                            @click.stop="manageDefaultTemplate(item.garmentType, item)"
                            :disabled="item.manufacturer.hasManagedForms ? true : false"
                          >
                            <v-card-text>
                              Edit order form
                            </v-card-text>
                          </v-card> -->
                          <!-- Action Buttons -->
                          <div v-if="!item.garmentType" class="grey--text">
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
                                individual garments it uses. For example, a 2
                                Piece Suit is generated by combining Jacket and
                                Pants forms.
                              </span>
                            </v-tooltip>
                          </div>
                          <v-divider></v-divider>
                          <v-row class="my-4">
                            <v-col>
                              Show an option to request a basted fitting.
                            </v-col>
                            <v-col>
                              <v-radio-group
                                v-model="item.tryonFittingOption"
                                @change="
                                  updateOrderFormTryonFittingOption(item, index)
                                "
                                dense
                                hide-details
                                class="mb-4 mt-2"
                              >
                                <v-radio
                                  :value="1"
                                  label="User decides to show"
                                  color="black"
                                ></v-radio>
                                <v-radio
                                  :value="2"
                                  label="Show"
                                  color="black"
                                ></v-radio>
                                <v-radio
                                  :value="3"
                                  label="Do not show"
                                  color="black"
                                ></v-radio>
                              </v-radio-group>
                            </v-col>
                          </v-row>
                          <v-divider></v-divider>
                          <v-row class="mt-4 mb-1">
                            <v-col></v-col>
                            <v-col>
                              <v-btn
                                v-if="item.garmentType"
                                outlined
                                color="error"
                                @click="checkDelete(item)"
                              >
                                <v-icon size="15" left>
                                  mdi-trash-can-outline
                                </v-icon>
                                Remove Garment
                              </v-btn>
                            </v-col>
                          </v-row>
                        </v-card-text>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </v-card>

                <!-- Trimming libraries -->
                <v-card max-width="650" elevation="0">
                  <v-card-title>Trimming Libraries</v-card-title>
                  <v-card-text>
                    <v-data-table
                      :headers="trimmingHeaders"
                      :items="trimmingLibraries"
                      hide-default-footer
                      :items-per-page="-1"
                      no-data-text="No trimming libraries. Click 'Add Library' to create one."
                    >
                      <template v-slot:[`item.action`]="{ item }">
                        <v-btn
                          small
                          elevation="1"
                          @click="editTrimmingLibrary(item)"
                        >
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
                          <v-icon size="15" color="error">
                            mdi-trash-can-outline
                          </v-icon>
                        </v-btn>
                      </template>
                    </v-data-table>

                    <div class="mt-5 d-flex" style="gap: 8px">
                      <v-btn
                        class="primary--text"
                        id="new-form"
                        @click="$refs.trimmingLibraryModal.open()"
                      >
                        <v-icon left size="17" dark>mdi-plus</v-icon>
                        Add Library
                      </v-btn>
                      <v-btn @click="$refs.fieldToTrimmingLibraryModal.open()">
                        <v-icon left size="17" dark>
                          mdi-content-duplicate
                        </v-icon>
                        Create Library From Field
                      </v-btn>
                      <v-btn @click="$refs.addLibFromMfrModal.open()">
                        <v-icon left size="17" dark>mdi-content-copy</v-icon>
                        Create From Another Manufacturer
                      </v-btn>
                    </div>
                  </v-card-text>
                </v-card>
                <!-- Basted Fitting Name -->
                <div>
                  <v-radio-group
                    v-if="isShowTryFittingType"
                    v-model="form.tryonFittingType"
                    dense
                    hide-details
                    class="pt-0 mt-4"
                  >
                    <!-- <v-radio
                      value="tryon"
                      label="Try-On Fitting"
                      color="primary"
                    >
                    </v-radio> -->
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
                </div>
              </v-card-text>
            </div>
            <div v-if="orderFormType == 1">
              <v-card-text>Default forms are selected.</v-card-text>
            </div>
          </v-tab-item>
          <v-tab-item value="managed-tryons" :transition="false">
            <manage-tryon-sizes :manu="form"></manage-tryon-sizes>
          </v-tab-item>
        </v-tabs>
      </v-form>
      <v-card-actions>
        <v-btn
          color="primary"
          @click="saveManufacturer()"
          :loading="savingManufacturer"
          depressed
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card-text>

    <add-managed-forms-with-id-modal
      @newForm="addNewForm"
      ref="addManagedFormsModal"
      :existingforms="forms"
      :manufacturer-id="id"
      :orderFormType="orderFormType"
    ></add-managed-forms-with-id-modal>

    <delete-form-modal
      activator="#delete-form"
      ref="deleteFormModal"
      :deleteForm="deleteForm"
      @deleteFormPermanently="deleteFormPermanently"
    ></delete-form-modal>

    <manage-template
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      @closed="handleClose"
      ref="mt"
    />

    <dialog-disconnect-portal
      :item="'portal'"
      :isLoading="loadingDisconnect"
      @disconnect="disconnectPortal"
      ref="disconnetModal"
    />
    <trimming-library-modal
      ref="trimmingLibraryModal"
      :manu="form"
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
      :manu="form"
      ref="fieldToTrimmingLibraryModal"
      @libraryCreated="
        (newLibrary) => {
          trimmingLibraries.push(newLibrary);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />
    <AddLibFromMfrModal
      :manu="form"
      ref="addLibFromMfrModal"
      @libraryCreated="
        (newLibraries) => {
          trimmingLibraries.push(...newLibraries);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />
  </v-container>
</template>

<script lang="ts">
  import { formInputRules, getOptions } from '@/utils/utils';
  import DeleteFormModal from '@/components/store/admin-settings/DeleteFormModal.vue';
  import ManageTemplate from '@/components/form-builder/DialogFormBuilder.vue';
  import AddManagedFormsWithIdModal from '@/components/global/managed-forms/AddManagedFormsWithIdModal.vue';
  import ManageTryonSizes from '@/components/global/managed-tryons/ManageTryonSizes.vue';
  import DialogDisconnectPortal from '@/components/store/DialogDisconnectPortal.vue';
  import TrimmingLibraryModal from '@/components/store/admin-settings/manufacturer-options/TrimmingLibraryModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import FieldToTrimmingLibraryModal from '@/components/store/admin-settings/manufacturer-options/FieldToTrimmingLibraryModal.vue';
  import AddLibFromMfrModal from '@/components/store/admin-settings/manufacturer-options/AddLibFromMfrModal.vue';

  const defaultForm = Object.freeze({
    name: '',
    image: null,
    isSearchable: true,
    isGlobal: true,
    isRequiredFieldEnabled: false,
    showMeasurementType: false,
    shippingAddress: '',
    storeId: [],
    isUserOption: 1,
    tryonFittingOption: '',
    tryonFittingType: '',
    portalId: null,
  });
  export default {
    components: {
      AddManagedFormsWithIdModal,
      ManageTemplate,
      DeleteFormModal,
      AddLibFromMfrModal,
      ManageTryonSizes,
      DialogDisconnectPortal,
      TrimmingLibraryModal,
      DialogDeleteItem,
      FieldToTrimmingLibraryModal,
    },
    data() {
      return {
        valid: true,
        form: Object.assign({}, defaultForm),
        stores: null,
        editing: false,
        savingManufacturer: false,
        emails: null,
        allStores: null,
        emailArray: [],
        fixedMail: '',
        manufName: '',
        portals: [],
        tryonFittingOptions: [],
        loadingDisconnect: false,

        retailerListHeaders: [
          { text: 'Retailer', value: 'name' },
          { text: 'Status', value: 'status', align: 'left' },
        ],
        retailerList: [],
        headers: [
          { text: 'Garment Form', value: 'garmentName' },
          { text: '', value: 'action', sortable: false, align: 'right' },
        ],
        trimmingHeaders: [
          { text: 'Name', value: 'name' },
          { text: '', value: 'action', align: 'end' },
        ],
        trimmingLibraries: [],
        itemToBeRemoved: null,
        loadingRemove: false,
        orderFormTypes: [
          { id: 1, name: 'Default' },
          { id: 2, name: 'Managed' },
          { id: 3, name: 'Preloaded Custom' },
        ],
        orderFormType: null,
        search: '',
        deleteForm: false,
        manufacturer: null,
        garmentType: null,
        forms: [],
        formsfortable: [],
        scrollTop: 0,
      };
    },
    async created() {
      if (this.$auth.isGlobalAdmin) {
        const vm = this;
        if (this.$route.path != `/manufacturers/${vm.id}`) {
          this.$router.push(`/manufacturers/${vm.id}`);
        }
        try {
          const resp = await vm.$http.get('/stores');
          this.stores = resp.data.sort((a, b) => a.name.localeCompare(b.name));

          const manuResp = await vm.$http.get(`/manufacturers/${vm.id}`);
          const manu = manuResp.data;
          const usedStoresResp = await vm.$http.get(
            `/forms/getUsedStoresByManu/${vm.id}`
          );
          vm.retailerList = usedStoresResp.data;

          const storeId = manu.store ? manu.store.id : null;
          await this.getEmails(storeId, manu.id);
          await this.getAllStores(manu.id);

          if (this.emails && this.emails.length) {
            this.fixedMail = this.emails[0].email;
          }
          manu.portalId = manu.portal?.id || null;
          this.form = manu;
          this.orderFormType = this.getOrderFormType(this.form);
          if (this.allStores.length) {
            let ids = [];
            this.allStores.forEach((el: { store: { id: any } }) => {
              ids.push(el.store.id);
            });
            this.form.storeId = ids;
          }
          this.manufName = this.form.name;
          this.getPortals();
          this.fetchTrimmingLibraries();

          this.fetchForms();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    methods: {
      async getEmails(storeId, param) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/email/${storeId}/${param}`
          );
          this.emails = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      getOrderFormType(manufacturer) {
        if (manufacturer.hasPreloadCustomForm) {
          return 3;
        } else if (manufacturer.hasManagedForms) {
          return 2;
        } else {
          return 1;
        }
      },
      openDisconnectModal() {
        this.$refs.disconnetModal.open();
      },
      async disconnectPortal() {
        try {
          const resp = await this.$http.post(
            `/manufacturers/disconnect/${this.id}`
          );
          this.form.portalId = null;
          const obj = {
            message: 'Portal disconnected',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
          this.loadingDisconnect = false;
          this.$refs.disconnetModal.cancel();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getAllStores(payload) {
        try {
          const resp = await this.$http.get(`manufacturers/stores/${payload}`);
          this.allStores = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getPortals() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/m/portals');
          vm.portals = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      isGlobalSwitched(val: boolean) {
        if (!val && this.selectedStores && this.selectedStores.length) {
          let ids = [];
          this.selectedStores.forEach((el: { store: { id: any } }) => {
            ids.push(el.store.id);
          });
          this.form.storeId = ids;
        }
      },
      async saveManufacturer() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingManufacturer = true;
          try {
            if (this.fixedMail) {
              this.emailArray[0] = this.fixedMail;
            } else {
              this.emailArray = [];
            }
            let formData: {
              [x: string]: any;
              manuId?: any;
              storeId?: null;
              //            ActiveStatus?: any;
              email?: any;
              name?: any;
            };

            if (this.manufName !== this.form.name) {
              formData = {
                manuId: vm.form.id,
                storeId: null,
                //              ActiveStatus: vm.form.ActiveStatus,
                email: this.emailArray,
                name: this.form.name,
                portalId: this.form.portalId,
              };
            } else {
              formData = {
                manuId: vm.form.id,
                storeId: null,
                //              ActiveStatus: vm.form.ActiveStatus,
                email: this.emailArray,
                portalId: this.form.portalId,
              };
            }
            if (!this.form.isGlobal) {
              formData['manuStoresIds'] = this.form.storeId;
            }
            formData['isUserOption'] = this.form.isUserOption;
            formData['isSearchable'] = this.form.isSearchable;
            formData['shippingAddress'] = this.form.shippingAddress;
            formData['isRequiredFieldEnabled'] =
              this.form.isRequiredFieldEnabled;
            formData['showMeasurementType'] = this.form.showMeasurementType;
            formData['tryonFittingOption'] = this.form.tryonFittingOption;
            formData['tryonFittingType'] = this.form.tryonFittingType;
            const resp = await vm.$http.put(`/manufacturers/email`, formData);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.savingManufacturer = false;
        }
      },
      async updateFormType() {
        const vm = this;
        try {
          const resp = await this.$http.put(
            `/manufacturers/formType/${vm.id}/${vm.orderFormType}`
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchForms() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/forms?manufacturerId=${vm.id}`);
          vm.forms = resp.data.filter((el) => el.garmentType);
          vm.formsfortable = resp.data;
          vm.tryonFittingOptions = getOptions(this.form);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
      manageDefaultTemplate(gt, item) {
        this.scrollTop = window.document.documentElement.scrollTop;
        this.$router.push(`/manufacturers/${this.id}/edit`);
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
      handleClose() {
        this.$router.push(`/manufacturers/${this.id}`);
        this.fetchForms();
        this.$nextTick(() => {
          window.document.documentElement.scrollTop = this.scrollTop;
        });
      },
      async updateOrderFormTryonFittingOption(item, index) {
        const vm = this;
        try {
          await vm.$http.put(
            `/manufacturers/tryon-fitting-option/${vm.form.id}`,
            {
              gId: item.garmentType ? item.garmentType.id : null,
              cId: !item.garmentType ? item.compositeGarmentType.id : null,
              op: item.tryonFittingOption,
            }
          );
          if (!this.tryonFittingOptions[index]) {
            this.tryonFittingOptions[index] = {
              gId: item.garmentType ? item.garmentType.id : null,
              cId: !item.garmentType ? item.compositeGarmentType.id : null,
              op: item.tryonFittingOption,
            };
          } else {
            this.tryonFittingOptions[index].op = item.tryonFittingOption;
          }
          const obj = {
            message: `Option updated`,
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
      editTrimmingLibrary(item) {
        this.$refs.trimmingLibraryModal.open(item);
      },
      openDeleteDialog(item) {
        // Set the field to be removed
        this.itemToBeRemoved = item;
        // Open the delete modal and pass the field name to show in the dialog
        this.$refs.removeModal.open(item.name);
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
      async fetchTrimmingLibraries() {
        const vm = this;
        const payload = {
          manufacturerId: vm.form.id,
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
    },
    computed: {
      id() {
        return Number(this.$route.params.id);
      },
      rules() {
        const vm = this;
        return {
          ...formInputRules,

          conditionallyRequired: true,
        };
      },
      datafortable() {
        const options = getOptions(this.form);
        this.formsfortable.forEach((el) => {
          el.tryonFittingOption = 1;
          if (el.garmentType) {
            el.garmentName = el.garmentType.name;
            const option = options.find((e) => e.gId === el.garmentType.id);
            if (option) {
              el.tryonFittingOption = option.op;
            }
          } else {
            el.garmentName = el.compositeGarmentType.name;
            const option = options.find(
              (e) => e.cId === el.compositeGarmentType.id
            );
            if (option) {
              el.tryonFittingOption = option.op;
            }
          }
        });
        this.formsfortable.sort((a, b) =>
          a.garmentName.localeCompare(b.garmentName)
        );
        return this.formsfortable;
      },
      isShowTryFittingType() {
        return this.tryonFittingOptions.some((fo) => fo.op === 2);
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-tabs::v-deep .v-slide-group__content {
    margin-left: 0;
  }
  .theme--light.v-chip:not(.v-chip--active) {
    background: #f6f6f6;
  }
  .v-window__container {
    overflow: visible;
  }
</style>
