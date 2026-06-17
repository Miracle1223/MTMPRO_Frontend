<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="1185"
    :fullscreen="bFullScreenMeasurement || $vuetify.breakpoint.smAndDown"
    @keydown.esc="handleDone({ loading: true })"
    no-click-animation
  >
    <v-card>
      <v-toolbar dark color="grey darken-4" elevation="0" height="46">
        <v-toolbar-title
          v-if="!templateMode && $vuetify.breakpoint.smAndUp"
          class="white--text"
          :class="{ 'ml-3': $vuetify.breakpoint.mdAndUp }"
        >
          <div v-if="previewMode">Measurements Preview</div>
          <div v-else>Measurements</div>
        </v-toolbar-title>
        <v-toolbar-title
          class="white--text"
          :class="{ 'ml-3': $vuetify.breakpoint.smAndUp }"
          v-if="templateMode && templateDetail"
        >
          Template: {{ templateDetail.name }}
        </v-toolbar-title>
        <!-- Toolbar Customer Info -->
        <v-sheet
          flat
          :class="$vuetify.breakpoint.xsOnly ? 'px-0' : 'px-5'"
          style="background: transparent"
          v-if="!templateMode && !previewMode"
        >
          <v-card-text class="pa-0 customerDetailDesign">
            <div>{{ customerName }}</div>
          </v-card-text>
        </v-sheet>
        <v-spacer></v-spacer>
        <!-- Autosave -->
        <div
          class="autosave mr-4"
          v-if="!templateMode && !previewMode && $vuetify.breakpoint.smAndUp"
        >
          <span
            v-if="saveQueueHasErrors"
            class="error--text"
            style="cursor: pointer"
            @click="$emit('retry-failed-saves')"
          >
            <v-icon small color="error" class="mr-1">mdi-alert-circle</v-icon>
            {{ saveQueueFailedCount }} failed — Retry
          </span>
          <span v-else-if="linearLoading > 0">
            <v-progress-circular
              indeterminate
              size="14"
              width="2"
              class="mr-1"
            />
            Saving...
          </span>
          <span v-else>All changes are saved</span>
        </div>
        <!-- Options Menu -->
        <v-menu
          :close-on-content-click="false"
          left
          offset-y
          transition="slide-y-transition"
          max-width="400px"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn dark depressed v-bind="attrs" v-on="on" class="mr-2">
              <v-icon left size="15">mdi-cog</v-icon>
              Settings
            </v-btn>
          </template>
          <v-card flat>
            <v-card-text class="font-weight-bold">
              Measurement Form Settings
            </v-card-text>
            <v-card-text class="pt-2 pb-8">
              <!-- Show Height and Weight -->
              <div v-if="showHeight || showWeight">
                <v-switch
                  color="primary darken-1"
                  class="ma-0 pa-0 options-switch"
                  dense
                  inset
                  hide-details
                  v-model="bHideHeightWeight"
                  @change="saveHideHeightWeight"
                >
                  <template v-slot:label>
                    <div class="d-flex flex-column">
                      <div>Hide Height and Weight</div>
                      <div class="caption">
                        Automatically hide height and weight fields on all
                        garments to avoid redundant display
                      </div>
                    </div>
                  </template>
                </v-switch>
              </div>
              <!-- Linked Measurements -->
              <div class="mt-6" v-if="isLinkedEnabled">
                <v-switch
                  color="primary darken-1"
                  class="ma-0 pa-0 options-switch"
                  dense
                  inset
                  hide-details
                  v-model="bAutoLink"
                  @change="saveAutoLink"
                >
                  <template v-slot:label>
                    <div class="d-flex flex-column">
                      <div>Push Connected Measurements</div>
                      <div class="caption">
                        Automatically pushes values for connected measurements,
                        when the first measurement in the connection is entered
                      </div>
                    </div>
                  </template>
                </v-switch>
              </div>
              <!-- Auto Advance -->
              <div class="mt-6">
                <v-switch
                  color="primary darken-1"
                  class="ma-0 pa-0 options-switch"
                  dense
                  inset
                  hide-details
                  v-model="bAutoNextMeasurement"
                  @change="saveAutoNextMeasurement"
                >
                  <template v-slot:label>
                    <div class="d-flex flex-column">
                      <div>Auto Advance</div>
                      <div class="caption">
                        Automatically advance to the next field after selecting
                        a value on single-select fields
                      </div>
                    </div>
                  </template>
                </v-switch>
              </div>
              <!-- Fullscreen -->
              <div class="mt-6">
                <v-switch
                  color="primary darken-1"
                  class="ma-0 pa-0 options-switch"
                  dense
                  inset
                  hide-details
                  v-model="bFullScreenMeasurement"
                  @change="saveFullScreenMeasurement"
                >
                  <template v-slot:label>
                    <div class="d-flex flex-column">
                      <div>Fullscreen Display</div>
                      <div class="caption">
                        Opens both style and measurement form windows in
                        fullscreen view
                      </div>
                    </div>
                  </template>
                </v-switch>
              </div>
            </v-card-text>
          </v-card>
        </v-menu>
        <!-- Done Button -->
        <v-btn
          v-if="!previewMode && !templateMode"
          color="primary"
          @click="handleDone({ loading: true })"
          :loading="loading"
          depressed
        >
          Done
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-2 white--text"
            x-small
            label
          >
            ESC
          </v-chip>
        </v-btn>
        <v-btn
          v-if="previewMode"
          depressed
          color="primary"
          @click="closeModalPreview"
        >
          Exit Preview
        </v-btn>
        <v-btn
          v-if="templateMode"
          color="primary"
          @click="closeModalTemplate({ loading: true })"
          :loading="handleDoneLoading"
          depressed
        >
          Save Template
        </v-btn>
      </v-toolbar>
      <v-row no-gutters>
        <!--Left Container-->
        <v-col class="col-12 col-sm-5 col-md-5 container-left measurements">
          <!-- Search Bar -->
          <div
            class="search-wrapper d-flex align-center flex-row"
            :class="[
              $vuetify.breakpoint.xsOnly && !isIos
                ? 'pl-6 pr-3'
                : $vuetify.breakpoint.xsOnly && isIos
                ? 'px-6 ios-full-width'
                : $vuetify.breakpoint.smOnly && !isIos
                ? 'pl-4 pr-3'
                : $vuetify.breakpoint.smOnly && isIos
                ? 'px-4 ios-full-width'
                : $vuetify.breakpoint.mdAndUp && !isIos
                ? 'px-6 pr-5'
                : $vuetify.breakpoint.mdAndUp && isIos
                ? 'px-6 ios-full-width'
                : 'pl-6 pr-5',
            ]"
          >
            <div class="d-flex mr-auto">
              <form autocomplete="off" class="d-flex">
                <v-text-field
                  dense
                  solo
                  flat
                  clearable
                  ref="searchFields"
                  class="search"
                  prepend-inner-icon="mdi-magnify"
                  @keydown.ctrl.70="focusSearch"
                  @focus="hasFocus = true"
                  @blur="hasFocus = false"
                  hide-details
                  v-model="searchFields"
                  v-on:keydown.enter.prevent
                  id="search-fields"
                  autoComplete="off"
                  autoCorrect="off"
                ></v-text-field>
              </form>
              <v-chip
                v-if="
                  !hasFocus &&
                  displaySearchHint &&
                  !searchFields &&
                  $vuetify.breakpoint.mdAndUp
                "
                small
                disabled
                color="white"
                class="hint-chip"
              >
                Ctrl + F
              </v-chip>
            </div>

            <!-- Check Missing Fields Switch -->
            <v-switch
              v-if="!templateMode"
              class="required-switch"
              :value="checkForm"
              @change="
                checkForm = !checkForm;
                checkFormChanged = true;
              "
              small
              color="error"
              inset
              dense
              hide-details
              :disabled="!checkFormRequired && !checkForm"
            >
              <template v-slot:label>
                <div class="d-flex align-center label required-label">
                  <div class="text">Required Fields</div>
                  <template v-if="requiredReady">
                    <span
                      class="required-icon-wrap ml-2"
                      :class="
                        requiredIconPulse ? `pulse-${requiredIconPulse}` : ''
                      "
                    >
                      <v-icon
                        size="18"
                        :color="
                          !checkFormRequired ? 'success lighten-1' : 'error'
                        "
                      >
                        {{
                          !checkFormRequired ? 'mdi-check-circle' : 'mdi-alert'
                        }}
                      </v-icon>
                    </span>
                    <transition name="req-gradient">
                      <div
                        v-if="!checkFormRequired"
                        class="required-complete-gradient"
                      ></div>
                    </transition>
                  </template>
                </div>
              </template>
            </v-switch>
          </div>
          <v-divider></v-divider>
          <!-- List -->
          <div class="scrollbox custom-scroll" ref="scrollbox">
            <div>
              <v-list
                class="pt-0"
                :class="
                  cf.name === 'Height & Weight' &&
                  checkHeightWeightCompleted &&
                  hasHeightWeightField &&
                  bHideHeightWeight &&
                  heightWeightFieldStatus
                    ? 'pb-0'
                    : 'pb-8'
                "
                flat
                v-for="(cf, index) in filteredChildFields"
                :key="'form' + index"
              >
                <template
                  v-if="
                    cf.name === 'Height & Weight' &&
                    checkHeightWeightCompleted &&
                    hasHeightWeightField &&
                    bHideHeightWeight &&
                    heightWeightFieldStatus
                  "
                >
                  <div
                    v-if="isCompleting"
                    class="completed-field-section grey--text"
                    :class="
                      oneField ? 'one-field' : twoFields ? 'two-fields' : ''
                    "
                  >
                    <!-- :class="oneField ? 'one-field' : twoFields ? 'two-fields' : ''" -->
                    <!-- v-if="isCompleting" -->
                    <v-icon color="grey lighten-1" size="28" class="mb-2">
                      mdi-eye-off-outline
                    </v-icon>
                    <v-card-text class="pa-0 text-center">
                      <div>Hiding height and weight</div>
                      <div class="explainer grey--text">
                        View in the settings
                      </div>
                    </v-card-text>

                    <v-progress-linear class="progress-bar" :value="timer" />
                  </div>
                </template>
                <!-- property added in childFields to determine if section contains any fields that match search condition -->
                <template
                  v-else-if="cf.sectionContainsRequiredFields || !checkForm"
                >
                  <!--sticky header-->
                  <div
                    class="stickyHeader d-flex flex-column"
                    :class="
                      $vuetify.breakpoint.xsOnly && !isIos
                        ? 'pl-6 pr-2'
                        : $vuetify.breakpoint.xsOnly && isIos
                        ? 'px-6'
                        : $vuetify.breakpoint.smOnly && !isIos
                        ? 'pl-4 pr-2'
                        : $vuetify.breakpoint.smOnly && isIos
                        ? 'px-4'
                        : $vuetify.breakpoint.mdAndUp && !isIos
                        ? 'pl-6 pr-4'
                        : $vuetify.breakpoint.mdAndUp && isIos
                        ? 'px-6'
                        : 'pl-6 pr-4'
                    "
                  >
                    <div
                      class="d-flex"
                      :class="
                        $vuetify.breakpoint.smAndDown
                          ? 'flex-column'
                          : 'flex-row justify-space-between'
                      "
                    >
                      <!-- Garment Type -->
                      <div
                        class="d-flex flex-column"
                        :style="{
                          marginTop: isMasterMeasurementForm ? '10px' : '-4px',
                        }"
                      >
                        <!-- Manufacturer Name -->
                        <v-card-text
                          class="pa-0 manf-name caption"
                          v-if="cf.showName || cf.manufacturer"
                        >
                          {{ cf.showName || cf.manufacturer.showName }}
                        </v-card-text>
                        <!-- Garment Type -->
                        <v-card-title class="pa-0" style="line-height: 1.3rem">
                          {{ cf.name }}
                        </v-card-title>
                      </div>
                      <!-- Buttons -->
                      <div
                        class="d-flex flex-row"
                        :class="[
                          $vuetify.breakpoint.smAndDown
                            ? 'justify-space-between mt-2'
                            : '',
                          hasMeasurementSections(cf)
                            ? 'align-start'
                            : 'align-center',
                        ]"
                      >
                        <!-- Fit Profile -->
                        <div
                          v-if="
                            !templateMode &&
                            cf.manufacturer &&
                            cf.garmentType &&
                            isUseFitProfiles(cf.manufacturer)
                          "
                          class="mr-2"
                        >
                          <measurement-profile-chip
                            @update="
                              getDefaultProfileNamesByFilter();
                              getCustomerProfilesByFilter();
                            "
                            @update-profile="
                              profileChanged = true;
                              getCustomerProfilesByFilter();
                              getDefaultCustomerProfilesByFilter();
                              $emit('replace-fields');
                            "
                            @checkFieldsClicked="
                              checkForm = !checkForm;
                              checkFormChanged = true;
                            "
                            :defaultName="
                              getDefaultName(cf.manufacturer, cf.garmentType)
                            "
                            :customerProfiles="
                              getFilteredCustomerProfiles(
                                cf.manufacturer,
                                cf.garmentType
                              )
                            "
                            :profileCompleted="checkProfileCompleted(cf)"
                            :manufacturerId="cf.manufacturer.id"
                            :garmentTypeId="cf.garmentType.id"
                            :garmentId="garmentId"
                            :activeProfileIds="activeProfileIds"
                          />
                        </div>
                        <!-- measurement template -->
                        <v-menu
                          left
                          offset-y
                          transition="slide-y-transition"
                          max-width="300px"
                          v-if="
                            cf.name !== 'Height & Weight' &&
                            cf.name !== 'fabric' &&
                            cf.name !== 'customer photos' &&
                            !templateMode &&
                            !previewMode &&
                            !searchFields &&
                            !checkForm &&
                            cf.manufacturer &&
                            cf.garmentType &&
                            getMeasurementTemplates(
                              cf.manufacturer.id,
                              cf.garmentType.id
                            ).length
                          "
                        >
                          <template v-slot:activator="{ on, attrs }">
                            <v-btn
                              v-bind="attrs"
                              v-on="on"
                              :class="
                                getTryonSizeTemplates(
                                  cf.manufacturer.id,
                                  cf.garmentType.id
                                ).length
                                  ? 'mr-2'
                                  : ''
                              "
                            >
                              <v-icon left>mdi-menu-down</v-icon>
                              Templates
                            </v-btn>
                          </template>
                          <v-card
                            flat
                            v-if="
                              cf.manufacturer &&
                              cf.garmentType &&
                              getMeasurementTemplates(
                                cf.manufacturer.id,
                                cf.garmentType.id
                              ).length
                            "
                          >
                            <div>
                              <form autocomplete="off">
                                <v-text-field
                                  v-model="searchTemplates[index]"
                                  autofocus
                                  clearable
                                  hide-details
                                  solo
                                  flat
                                  prepend-inner-icon="mdi-magnify"
                                  placeholder="Search"
                                  autoComplete="off"
                                  autoCorrect="off"
                                ></v-text-field>
                              </form>
                            </div>
                            <v-divider></v-divider>
                            <v-list
                              dense
                              class="scrollable custom-scroll padded"
                              style="max-height: 306px"
                            >
                              <v-list-item
                                class="pl-4 pr-10"
                                v-for="(
                                  template, index1
                                ) in getMeasurementTemplateForManu(cf, index)"
                                :key="'template' + index1"
                                @click="selectedTemplate(template, index, cf)"
                              >
                                <v-list-item-title>
                                  {{ template.name }}
                                </v-list-item-title>
                              </v-list-item>
                            </v-list>
                          </v-card>
                          <v-card flat v-else class="py-1">
                            <v-card-text v-if="!$auth.isStoreUser">
                              There are no templates available for this garment.
                              <div class="mt-2">
                                <router-link
                                  :to="'/settings?tab=measurement_template'"
                                  target="_blank"
                                  class="underlined"
                                >
                                  Create a template
                                </router-link>
                                <v-icon size="16" color="grey" class="ml-1">
                                  mdi-open-in-new
                                </v-icon>
                              </div>
                            </v-card-text>
                            <v-card-text v-else-if="$auth.isStoreUser">
                              No template available. Please ask your
                              Administrator to create a template for this
                              garment.
                            </v-card-text>
                          </v-card>
                        </v-menu>
                        <!-- try-on size -->
                        <v-menu
                          left
                          offset-y
                          transition="slide-y-transition"
                          max-width="300px"
                          :close-on-content-click="false"
                          v-if="
                            cf.name !== 'Height & Weight' &&
                            cf.name !== 'fabric' &&
                            cf.name !== 'customer photos' &&
                            !previewMode &&
                            !searchFields &&
                            (!isMasterMeasurementForm
                              ? cf.manufacturer &&
                                cf.garmentType &&
                                getTryonSizeTemplates(
                                  cf.manufacturer.id,
                                  cf.garmentType.id
                                ).length
                              : tryonSizeMMTemplates.length)
                          "
                          v-model="showTryonSize[index]"
                        >
                          <template v-slot:activator="{ on, attrs }">
                            <v-btn v-bind="attrs" v-on="on">
                              <v-icon left color="grey darken-1">
                                mdi-menu-down
                              </v-icon>
                              Try-On Size
                            </v-btn>
                          </template>
                          <v-card
                            v-if="
                              !isMasterMeasurementForm
                                ? cf.manufacturer &&
                                  cf.garmentType &&
                                  getTryonSizeTemplates(
                                    cf.manufacturer.id,
                                    cf.garmentType.id
                                  ).length
                                : tryonSizeMMTemplates.length
                            "
                          >
                            <div>
                              <form autocomplete="off">
                                <v-text-field
                                  v-model="searchSize[index]"
                                  autofocus
                                  clearable
                                  hide-details
                                  solo
                                  flat
                                  prepend-inner-icon="mdi-magnify"
                                  placeholder="Search Sizes"
                                  autoComplete="off"
                                  autoCorrect="off"
                                ></v-text-field>
                              </form>
                              <!-- only show btn below if try-on size is applied -->
                              <div
                                v-if="cf.form.some((el) => el.tryonSizeField)"
                                class="pb-2 px-2"
                              >
                                <v-btn
                                  depressed
                                  block
                                  class="error--text justify-center"
                                  @click="removeTryonSize(cf, index)"
                                >
                                  Remove Try-On Size
                                </v-btn>
                              </div>
                            </div>
                            <v-divider></v-divider>
                            <!-- Split List -->
                            <div
                              class="d-flex flex-row"
                              v-if="
                                getTryonSizeMode(cf, index) === 'size-length'
                              "
                            >
                              <div
                                class="d-flex"
                                style="
                                  width: 50%;
                                  border-right: 1px solid lightgray;
                                "
                              >
                                <v-list
                                  dense
                                  class="padded scrollable custom-scroll select-list"
                                  style="max-height: 298px; width: 100%"
                                >
                                  <v-list-item-group v-model="sizeIndex">
                                    <v-list-item
                                      active-class="selected"
                                      v-for="(
                                        size, index1
                                      ) in getTryonSizeTemplateForManu(
                                        cf,
                                        index
                                      )"
                                      :key="'tryon' + index1"
                                      @click="
                                        selectSize(size, cf?.garmentType?.id)
                                      "
                                    >
                                      <!-- class="pl-4 pr-10" -->
                                      <v-list-item-title>
                                        {{ size }}
                                      </v-list-item-title>
                                    </v-list-item>
                                  </v-list-item-group>
                                </v-list>
                              </div>
                              <div class="d-flex" style="width: 50%">
                                <v-list
                                  dense
                                  class="padded scrollable custom-scroll select-list"
                                  style="max-height: 298px; width: 100%"
                                >
                                  <v-list-item-group v-model="lengthIndex">
                                    <v-list-item
                                      v-for="obj in filteredLengths"
                                      :key="'length' + obj.text"
                                      @click="selectLength(obj.text, index, cf)"
                                      active-class="selected"
                                      :disabled="obj.disabled"
                                    >
                                      <v-list-item-title>
                                        {{ obj.text }}
                                      </v-list-item-title>
                                    </v-list-item>
                                    <!-- class="pl-4 pr-10" -->
                                  </v-list-item-group>
                                </v-list>
                              </div>
                            </div>
                            <!-- Single List -->
                            <div v-else>
                              <v-list
                                dense
                                class="padded scrollable custom-scroll select-list"
                                style="max-height: 306px"
                              >
                                <v-list-item-group v-model="customSizeIndex">
                                  <v-list-item
                                    active-class="selected"
                                    class="pl-4 pr-10"
                                    v-for="(
                                      size, index1
                                    ) in getTryonSizeTemplateForManu(cf, index)"
                                    :key="'tryon' + index1"
                                    @click="selectCustomSize(size, index, cf)"
                                  >
                                    <v-list-item-title>
                                      {{ size }}
                                    </v-list-item-title>
                                  </v-list-item>
                                </v-list-item-group>
                              </v-list>
                            </div>
                          </v-card>
                          <v-sheet v-else class="py-1">
                            <v-card-text v-if="!$auth.isStoreUser">
                              There are no templates available for this garment.
                              <div class="mt-2">
                                <router-link
                                  :to="'/settings?tab=measurement_template'"
                                  target="_blank"
                                >
                                  Click here to create a template
                                </router-link>
                                <v-icon size="16" color="grey" class="ml-1">
                                  mdi-open-in-new
                                </v-icon>
                              </div>
                            </v-card-text>
                            <v-card-text v-else-if="$auth.isStoreUser">
                              No template available. Please ask your
                              Administrator to create a template to
                              automatically fill measurements for this garment.
                            </v-card-text>
                          </v-sheet>
                        </v-menu>
                      </div>
                    </div>

                    <!-- Tabs Sections -->
                    <div v-if="hasMeasurementSections(cf)" class="mt-3">
                      <v-btn-toggle
                        v-model="cf.activeSectionId"
                        class="ml-0 mr-2"
                        color="section"
                        mandatory
                      >
                        <v-btn
                          height="38"
                          v-for="section in cf.sections"
                          :key="section.id"
                          :value="section.id"
                          @click="handleClickMeasurementSection(cf, section)"
                          :style="
                            section.id === cf.activeSectionId
                              ? { color: '#fff' }
                              : {}
                          "
                          :depressed="section.id === cf.activeSectionId"
                          :outlined="section.id !== cf.activeSectionId"
                        >
                          {{ section.name }}
                        </v-btn>
                      </v-btn-toggle>
                    </div>
                  </div>

                  <!-- LIST ITEM -->
                  <!-- <transition-group tag="div"> -->
                  <!-- name="field" -->
                  <template v-for="cfsubitem in cf.form">
                    <template v-if="cfsubitem.toShow">
                      <!-- <transition :key="cfsubitem.tid" :name="cfsubitem.logic ? 'field' : 'none'"> -->
                      <v-list-item
                        class="d-block"
                        :class="[
                          cfsubitem.tid === item &&
                          cfsubitem.inputType !== 'SECTION' &&
                          cfsubitem.inputType !== 'TRY_ON_SIZE' &&
                          cfsubitem.inputType !== 'FIXED_VALUE'
                            ? 'active-form-item'
                            : '',
                          !isValidField(cfsubitem) &&
                          cfsubitem.required &&
                          checkForm === true
                            ? 'missing-field-background'
                            : '',
                          $vuetify.breakpoint.xsOnly && !isIos
                            ? 'pl-6 pr-3'
                            : $vuetify.breakpoint.xsOnly && isIos
                            ? 'px-6'
                            : $vuetify.breakpoint.smOnly && !isIos
                            ? 'pl-4 pr-3'
                            : $vuetify.breakpoint.smOnly && isIos
                            ? 'px-4'
                            : $vuetify.breakpoint.mdAndUp && !isIos
                            ? 'px-6 pr-5'
                            : $vuetify.breakpoint.mdAndUp && isIos
                            ? 'px-6'
                            : 'pl-6 pr-5',
                          cfsubitem.inputType === 'SECTION'
                            ? 'section-header'
                            : '',
                        ]"
                        @click="selectedItem(cfsubitem)"
                        :key="cfsubitem.id + cfsubitem.name"
                        :disabled="
                          cfsubitem.inputType === 'SECTION' ||
                          cfsubitem.inputType === 'TRY_ON_SIZE' ||
                          cfsubitem.inputType === 'FIXED_VALUE' ||
                          !!cfsubitem.isReadonlyField
                        "
                        :ripple="false"
                        :ref="'scroll-to-' + cfsubitem.tid"
                      >
                        <!-- field content -->
                        <div class="d-flex align-center">
                          <!-- Required field error color div -->
                          <v-slide-x-transition>
                            <div
                              v-if="
                                !isValidField(cfsubitem) &&
                                cfsubitem.required &&
                                checkForm === true
                              "
                              class="check-error-block"
                            ></div>
                          </v-slide-x-transition>
                          <!-- Out of boundary notification color div -->
                          <v-slide-x-transition>
                            <div
                              v-if="isOutOfBoundary(cfsubitem)"
                              class="boundary-error-block"
                            ></div>
                          </v-slide-x-transition>
                          <v-list-item-content class="align-self-start">
                            <div
                              class="text-capitalize label"
                              :class="
                                cfsubitem.inputType === 'SECTION'
                                  ? 'v-card__subtitle caps pt-8 pl-0 pb-0 pr-0'
                                  : cfsubitem.inputType === 'TRY_ON_SIZE' ||
                                    cfsubitem.inputType === 'FIXED_VALUE' ||
                                    cfsubitem.isReadonlyField
                                  ? 'grey--text'
                                  : !isValidField(cfsubitem) &&
                                    cfsubitem.required &&
                                    checkForm === true
                                  ? 'error--text'
                                  : ''
                              "
                            >
                              <v-icon
                                v-if="cfsubitem.inputType === 'TRY_ON_SIZE'"
                                style="position: absolute; margin-top: -1px"
                                color="grey"
                              >
                                mdi-hanger
                              </v-icon>
                              <span
                                :class="{
                                  'mr-1': cfsubitem.status === 'draft',
                                }"
                              >
                                <span
                                  v-if="cfsubitem.inputType === 'TRY_ON_SIZE'"
                                  class="mr-6"
                                ></span>
                                {{ cfsubitem.name }}
                                <span
                                  v-if="cfsubitem.required"
                                  class="asterisk"
                                >
                                  *
                                </span>
                              </span>
                              <ItemListChip
                                v-if="cfsubitem.status === 'draft'"
                                name="Draft Preview"
                                color="draft"
                              />
                              <!-- measurement type in list -->
                              <div
                                class="caption grey--text list-measurement-type"
                                v-if="
                                  cfsubitem.inputType === 'NUMERIC' &&
                                  cfsubitem.measurementType &&
                                  cfsubitem.measurementType !== 'Other'
                                "
                              >
                                {{ cfsubitem.measurementType }}
                              </div>
                              <div
                                v-else-if="
                                  cfsubitem.inputType === 'NUMERIC_ALLOWANCE'
                                "
                                class="caption grey--text list-measurement-type"
                              >
                                Skin + Allowance
                              </div>
                            </div>
                          </v-list-item-content>
                          <v-list-item-content
                            v-if="
                              cfsubitem.inputType !== 'SECTION' &&
                              cfsubitem.inputType !== 'TRY_ON_SIZE' &&
                              cfsubitem.inputType !== 'FIXED_VALUE'
                            "
                            class="form-value"
                            :class="
                              cf.garmentId && enableDeviation
                                ? 'text-center'
                                : ''
                            "
                          >
                            <!-- align-self-start -->
                            <!-- Old Measurement (If profile overwrite) -->
                            <div
                              v-if="
                                cf.manufacturer &&
                                cf.manufacturer.isUseFitProfiles &&
                                isDifferentFromDefault(cfsubitem)
                              "
                              class="grey--text mb-0"
                              :style="
                                cfsubitem.inputType === 'NUMERIC'
                                  ? 'max-width: 50%'
                                  : ''
                              "
                              style="text-decoration: line-through"
                            >
                              <span
                                v-if="
                                  cfsubitem.inputType === 'NUMERIC_ALLOWANCE' ||
                                  cfsubitem.inputType === 'TRY_ON_ADJUSTMENT' ||
                                  cfsubitem.inputType === 'ALTERATION_TYPE'
                                "
                                v-html="
                                  $options.filters.isSelected(
                                    getDefaultField(cfsubitem)
                                  )
                                "
                              ></span>
                              <span
                                style="text-decoration: line-through"
                                class="grey--text"
                                v-else-if="cfsubitem.inputType !== 'TEXT'"
                              >
                                {{ getDefaultField(cfsubitem) | isSelected }}
                              </span>
                              <span
                                style="text-decoration: line-through"
                                class="grey--text"
                                v-else
                                v-html="getDefaultFieldValue(cfsubitem)"
                              ></span>
                            </div>

                            <!-- Form Values -->
                            <div
                              :style="
                                cfsubitem.inputType === 'NUMERIC'
                                  ? 'max-width:50%'
                                  : (isMasterMeasurementForm ||
                                      (cf.manufacturer &&
                                        cf.manufacturer.isUseFitProfiles)) &&
                                    isDifferentFromDefault(cfsubitem)
                                  ? 'margin-top: 8px;'
                                  : ''
                              "
                            >
                              <span
                                v-if="
                                  cfsubitem.isReadonlyField === 2 &&
                                  cfsubitem.inputType === 'TRY_ON_ADJUSTMENT'
                                "
                              >
                                Select a try-on size
                              </span>
                              <span
                                v-if="
                                  cfsubitem.inputType === 'IMAGE' &&
                                  cfsubitem.selected
                                "
                              >
                                <v-icon
                                  size="18"
                                  class="checkbox-marker"
                                  :class="{
                                    'float-right': $vuetify.breakpoint.xs,
                                  }"
                                >
                                  mdi-checkbox-marked-outline
                                </v-icon>
                              </span>
                              <span
                                v-else-if="
                                  cfsubitem.inputType === 'NUMERIC_ALLOWANCE' ||
                                  cfsubitem.inputType === 'TRY_ON_ADJUSTMENT' ||
                                  cfsubitem.inputType === 'ALTERATION_TYPE' ||
                                  cfsubitem.inputType === 'SINGLE_SELECT' ||
                                  cfsubitem.inputType === 'MULTI_SELECT' ||
                                  cfsubitem.inputType === 'TRIMMING_LIBRARY'
                                "
                                v-html="$options.filters.isSelected(cfsubitem)"
                              ></span>
                              <span
                                v-else-if="cfsubitem.inputType !== 'TEXT'"
                                :key="JSON.stringify(cfsubitem)"
                                :class="{
                                  'profile-blue':
                                    cf.manufacturer &&
                                    cf.manufacturer.isUseFitProfiles &&
                                    isDifferentFromDefault(cfsubitem),
                                }"
                              >
                                {{ cfsubitem | isSelected }}
                              </span>
                              <span
                                v-else
                                v-html="cfsubitem.selected"
                                :class="{
                                  'profile-blue':
                                    cf.manufacturer &&
                                    cf.manufacturer.isUseFitProfiles &&
                                    isDifferentFromDefault(cfsubitem),
                                }"
                              ></span>
                              <!-- boundary chip -->
                              <!-- <v-slide-x-transition>
                                <v-chip
                                  label
                                  v-if="isOutOfBoundary(cfsubitem)"
                                  class="d-inline-block out-of-boundary-icon"
                                >
                                  <v-icon
                                    size="18"
                                    color="measurementBoundary darken-3"
                                  >
                                    mdi-arrow-expand-horizontal
                                  </v-icon>
                                </v-chip>
                              </v-slide-x-transition> -->
                            </div>
                          </v-list-item-content>
                          <v-list-item-content
                            v-else
                            :style="
                              $vuetify.breakpoint.smOnly ? 'max-width: 45%' : ''
                            "
                            class="align-self-end form-value"
                            :class="
                              cf.garmentId && enableDeviation
                                ? 'text-center'
                                : ''
                            "
                          >
                            <span
                              v-html="cfsubitem.hint"
                              v-if="cfsubitem.inputType === 'FIXED_VALUE'"
                            ></span>
                            <span v-html="cfsubitem.selected" v-else></span>
                          </v-list-item-content>
                          <!-- Show Try-on Deviation -->
                          <v-list-item-content
                            class="align-self-start text-center"
                            v-if="cf.garmentId && enableDeviation"
                          >
                            <template v-if="isTemplateField(cfsubitem)">
                              <span
                                :class="[
                                  getDeviation(cfsubitem).class,
                                  'form-value',
                                ]"
                              >
                                {{ getDeviation(cfsubitem).text }}
                              </span>
                            </template>
                          </v-list-item-content>
                          <v-list-item-action
                            class="my-0 ml-1 mr-n4"
                            v-if="
                              templateMode &&
                              cfsubitem.inputType !== 'SECTION' &&
                              cfsubitem.inputType !== 'FIXED_VALUE' &&
                              cfsubitem.inputType !== 'TRY_ON_ADJUSTMENT'
                            "
                          >
                            <v-btn
                              icon
                              small
                              @click.stop="
                                cfsubitem.isReadonlyField =
                                  !cfsubitem.isReadonlyField;
                                cfsubitem.isReadonlyField &&
                                  setCurrentComponent(cfsubitem.tid, true);
                              "
                            >
                              <v-icon
                                v-if="cfsubitem.isReadonlyField"
                                size="16"
                                style="pointer-events: all"
                              >
                                mdi-lock
                              </v-icon>
                              <v-icon v-else size="16" color="grey lighten-1">
                                mdi-lock-open-outline
                              </v-icon>
                            </v-btn>
                          </v-list-item-action>
                        </div>
                      </v-list-item>
                      <!-- </transition> -->
                    </template>
                  </template>
                  <!-- </transition-group> -->
                </template>
              </v-list>
            </div>
          </div>
        </v-col>

        <!-- Right Container -->
        <v-col
          class="container-right col-md-7 custom-scroll white"
          :class="{ relative: $vuetify.breakpoint.smAndUp }"
        >
          <div
            v-if="selectedChildElement"
            class="child-section-wrapper"
            :class="$vuetify.breakpoint.smAndUp ? 'smAndUp' : 'xs'"
          >
            <!--field card-->
            <v-fade-transition hide-on-leave>
              <v-card
                id="child-card-wrapper"
                :disabled="false"
                style="height: 100%"
                :key="selectedChildElement.name"
                flat
                class="pa-0"
                :class="
                  $vuetify.breakpoint.xs
                    ? 'ma-0 rounded-0'
                    : $vuetify.breakpoint.sm
                    ? 'mt-5 mx-5 pl-8 pr-2'
                    : 'mt-6 mx-10 pl-4'
                "
              >
                <v-row>
                  <!-- Child Header -->
                  <v-col
                    cols="12"
                    :class="
                      isDisplaySearch(selectedChildElement)
                        ? 'col-sm-7'
                        : isGalleryItem
                        ? 'col-sm-10'
                        : 'col-sm-12'
                    "
                  >
                    <!-- title -->
                    <v-card-title
                      class="headline"
                      :class="
                        $vuetify.breakpoint.xs
                          ? 'pt-4 pb-1 px-5'
                          : $vuetify.breakpoint.sm
                          ? 'pa-0'
                          : 'pb-0 pl-2 pr-0'
                      "
                    >
                      <div
                        class="text-capitalize"
                        :key="selectedChildElement.name"
                      >
                        {{ selectedChildElement.name }}
                      </div>
                    </v-card-title>

                    <!-- measurement type -->
                    <v-card-subtitle
                      v-if="
                        selectedChildElement.inputType === 'NUMERIC' &&
                        selectedChildElement.measurementType &&
                        selectedChildElement.measurementType !== 'Other'
                      "
                      :class="
                        $vuetify.breakpoint.xs
                          ? 'pt-2 pb-0 px-5'
                          : 'pt-4 pb-0 px-2'
                      "
                      class="manf-code"
                    >
                      <div style="margin-left: 3px" class="text-capitalize">
                        {{ selectedChildElement.measurementType }}
                      </div>
                    </v-card-subtitle>
                    <v-card-subtitle
                      v-else-if="
                        selectedChildElement.inputType === 'NUMERIC_ALLOWANCE'
                      "
                      :class="
                        $vuetify.breakpoint.xs
                          ? 'pt-2 pb-0 px-5'
                          : 'pt-4 pb-0 px-2'
                      "
                      class="manf-code"
                    >
                      <div style="margin-left: 3px">Skin + Allowance</div>
                    </v-card-subtitle>
                    <!-- manf code -->

                    <v-card-subtitle
                      v-if="(garment && garment.showManuCode) || showManuCode"
                      :class="
                        $vuetify.breakpoint.xs
                          ? 'pt-2 pb-0 px-5'
                          : 'pt-4 pb-0 px-2'
                      "
                      class="manf-code"
                    >
                      <div style="margin-left: 3px">
                        {{ selectedChildElement.mfCode }}
                      </div>
                    </v-card-subtitle>
                  </v-col>

                  <!-- Gallery and Search -->
                  <v-col
                    v-if="
                      isDisplaySearch(selectedChildElement) ||
                      (isGalleryItem && $vuetify.breakpoint.smAndUp)
                    "
                    cols="12"
                    class="flex-row d-flex pl-0"
                    :class="
                      isDisplaySearch(selectedChildElement) &&
                      $vuetify.breakpoint.xs
                        ? 'pt-0 mt-n2 pb-5'
                        : isDisplaySearch(selectedChildElement) &&
                          $vuetify.breakpoint.smAndUp
                        ? 'col-sm-5'
                        : isDisplaySearch(selectedChildElement) &&
                          isGalleryItem &&
                          $vuetify.breakpoint.smAndUp
                        ? 'col-sm-5'
                        : isGalleryItem &&
                          !isDisplaySearch(selectedChildElement) &&
                          $vuetify.breakpoint.smAndUp
                        ? 'col-sm-2'
                        : ''
                    "
                  >
                    <v-card-text
                      class="py-0 d-flex flex-row align-end justify-end pb-2"
                      :class="
                        $vuetify.breakpoint.xs
                          ? 'px-5'
                          : $vuetify.breakpoint.sm
                          ? 'px-0'
                          : 'px-3'
                      "
                    >
                      <!-- Expand gallery button -->
                      <div
                        v-if="isGalleryItem && $vuetify.breakpoint.smAndUp"
                        class="d-flex"
                        :class="
                          isDisplaySearch(selectedChildElement) &&
                          $vuetify.breakpoint.smAndDown
                            ? 'mr-2'
                            : isDisplaySearch(selectedChildElement)
                            ? 'mr-5'
                            : ''
                        "
                      >
                        <v-btn
                          icon
                          plain
                          @click="openGallery()"
                          style="margin-bottom: 2px"
                        >
                          <v-icon size="32">mdi-overscan</v-icon>
                        </v-btn>
                      </div>
                      <!-- Search Option Field -->
                      <div
                        :class="
                          $vuetify.breakpoint.xsOnly
                            ? 'pt-4 pb-0'
                            : $vuetify.breakpoint.smAndUp &&
                              selectedChildElement.mfCode !== ''
                            ? 'justify-end'
                            : 'justify-end'
                        "
                        class="d-flex align-end h-100"
                        v-if="isDisplaySearch(selectedChildElement)"
                      >
                        <v-text-field
                          :dense="$vuetify.breakpoint.xsOnly"
                          :style="
                            $vuetify.breakpoint.xs
                              ? 'min-width:100%'
                              : 'max-width:180px'
                          "
                          outlined
                          :autofocus="!isIos && !isMobile"
                          :placeholder="
                            $vuetify.breakpoint.mdAndUp
                              ? 'Search Options'
                              : 'Search'
                          "
                          v-model="search"
                          hide-details
                          class="search-options d-flex"
                          prepend-inner-icon="mdi-magnify"
                        ></v-text-field>
                      </div>
                    </v-card-text>
                  </v-col>
                </v-row>

                <!-- Hint -->
                <v-card-text
                  v-if="selectedChildElement.hint"
                  :class="
                    $vuetify.breakpoint.xs
                      ? 'pt-1 px-5 pb-4'
                      : 'pt-7 px-3 pb-0 mb-n1'
                  "
                >
                  <v-icon size="18" class="mr-2" style="margin-top: -2px">
                    mdi-information-outline
                  </v-icon>
                  {{ selectedChildElement.hint }}
                </v-card-text>
                <!-- Child Field -->
                <v-card-text
                  v-if="!manuId || isLoadedManuInfo"
                  :class="
                    $vuetify.breakpoint.xs
                      ? 'px-6 pt-0'
                      : $vuetify.breakpoint.sm
                      ? 'px-0 pt-2'
                      : 'px-3 pt-3'
                  "
                >
                  <component
                    v-if="showComponent"
                    ref="curComponent"
                    :is="isComponent"
                    :item="selectedChildElement"
                    :trimmingLibraries="trimmingLibraries"
                    :checkBoundary="isOutOfBoundary(selectedChildElement)"
                    @update="updateItem"
                    @beforeExit="saveIndividual"
                    @focus="istaf = true"
                    @blur="istaf = false"
                    @next="nextItem()"
                    @update-option="
                      refreshRequired = !refreshRequired;
                      $forceUpdate();
                    "
                    :showManuCode="showManuCode"
                    :search="search"
                    :linked="linkedMeasurements"
                    :garmentId="garmentId"
                    :bAutoLink="bAutoLink"
                    :bAutoNext="bAutoNextMeasurement"
                    @linked-applied="handleLinkApplied"
                    :isMobile="isMobile"
                    :isIos="isIos"
                    :bTemplate="templateMode"
                    :previewMode="previewMode"
                    :measurementUnit="measurementUnit(selectedChildElement)"
                    :heightUnit="heightUnit(selectedChildElement)"
                  />
                </v-card-text>
              </v-card>
            </v-fade-transition>
          </div>
          <div v-else>Please select an item</div>
        </v-col>

        <!-- Floating Nav Buttons -->
        <div
          class="floating-btn"
          :class="
            $vuetify.breakpoint.sm
              ? 'sm'
              : $vuetify.breakpoint.mdAndUp
              ? 'lg'
              : 'xs'
          "
        >
          <v-btn
            class="prev"
            large
            color="white"
            elevation="1"
            @click="previousItem()"
            v-ripple="{ class: `primary--text`, center: true }"
          >
            <v-icon size="28">mdi-chevron-up</v-icon>
          </v-btn>
          <v-btn
            class="next"
            large
            color="white"
            elevation="1"
            @click="nextItem()"
            v-ripple="{ class: `primary--text`, center: true }"
          >
            <v-icon size="28">mdi-chevron-down</v-icon>
          </v-btn>
        </div>
      </v-row>
    </v-card>
    <dialog-apply-template
      ref="dialogapplytemplate"
      @continueAddTemplateValues="continueAddTemplateValues"
      :garmentData="childFields"
      :is-measurement="true"
    />
    <dialog-gallery
      ref="dialoggallery"
      @update="updateItem"
      :showManuCode="(garment && garment.showManuCode) || showManuCode"
    />
  </v-dialog>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import EditDesignHeightField from '@/components/store/edit-form/child-fields/HeightField.vue';
  import EditDesignWeightField from '@/components/store/edit-form/child-fields/WeightField.vue';
  import MeasurementProfileChip from '@/components/store/order/measurement-profiles/MeasurementProfileChip.vue';
  import EditDesignSelectField from '@/components/store/edit-form/child-fields/SelectSingle.vue';
  import EditDesignMultipleSelectField from '@/components/store/edit-form/child-fields/SelectMulti.vue';
  import EditDesignSingleLineTextField from '@/components/store/edit-form/child-fields/TextSingleLine.vue';
  import EditDesignTextArea from '@/components/store/edit-form/child-fields/TextArea.vue';
  import EditDesignUploadPhoto from '@/components/store/edit-form/child-fields/UploadPhoto.vue';
  import EditDesignSelectBoolean from '@/components/store/edit-form/child-fields/Boolean.vue';
  import EditDesignSelectNumeric from '@/components/store/edit-form/child-fields/Numeric.vue';
  import EditDesignSelectNumericAllowance from '@/components/store/edit-form/child-fields/NumericAllowance.vue';
  import EditDesignSelectNumericTryOn from '@/components/store/edit-form/child-fields/NumericTryOn.vue';
  import EditDesignAlterationField from '@/components/store/edit-form/child-fields/AlterationType.vue';
  import DialogGallery from '@/components/store/edit-form/child-fields/DialogGallery.vue';
  import DialogApplyTemplate from '@/components/store/order/DialogApplyTemplate.vue';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import {
    getValues,
    isHideFixed,
    getAllowance,
    filterSectionFields,
    isHeightEmpty,
    isWeightEmpty,
    compareArray,
    clearWriteInCache,
  } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    checkVisibleFields,
    isVisibleFieldForForm,
  } from '@/utils/logicUtils';
  import { mapActions, mapGetters } from 'vuex';
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';
  import EditTrimmingSelectField from './child-fields/SelectTrimming.vue';

  let _sectionSaveTimer = null;
  let _skipSectionApiCall = false;

  export default {
    name: 'EditMeasurementModal',
    mixins: [mixin, checkApp],
    props: {
      activator: String,
      customerName: String,
      garment: {
        type: Array,
        default: () => [],
      },
      loading: {
        type: Boolean,
        default: false,
      },
      linearLoading: {
        type: Number,
        default: 0,
      },
      saveQueueHasErrors: {
        type: Boolean,
        default: false,
      },
      saveQueueFailedCount: {
        type: Number,
        default: 0,
      },
      previewMode: {
        type: Boolean,
        default: false,
      },
      activeField: {
        type: Object,
        default: null,
      },
      templates: {
        type: Array,
        default: () => [],
      },
      garmentId: {
        type: Number,
        default: 0,
      },
      templateMode: {
        type: Boolean,
        default: false,
      },
      templateDetail: {
        type: Object,
        default: () => {},
      },
      tryonTemplate: {
        type: Boolean,
        default: false,
      },
      isDisplayPostureField: {
        type: Boolean,
        default: true,
      },
      activeProfileIds: {
        type: Array,
        default: () => [],
      },
      trimmingLibraries: {
        type: Array,
        default: () => [],
      },
    },
    components: {
      EditDesignHeightField,
      EditDesignWeightField,
      EditDesignSelectField,
      EditDesignMultipleSelectField,
      EditDesignSingleLineTextField,
      EditDesignUploadPhoto,
      EditDesignSelectBoolean,
      EditDesignSelectNumeric,
      EditDesignTextArea,
      DialogApplyTemplate,
      DialogGallery,
      EditDesignSelectNumericAllowance,
      EditDesignSelectNumericTryOn,
      EditDesignAlterationField,
      MeasurementProfileChip,
      ItemListChip,
      EditTrimmingSelectField,
    },
    data() {
      return {
        checkForm: false,
        checkFormChanged: false,
        requiredShake: false,
        requiredIconPulse: null,
        requiredReady: false,
        isOpen: false,
        isMasterMeasurementForm: false,
        item: 0,
        selectedChildElement: null,
        isComponent: null,
        tcounter: 0,
        showComponent: true,
        istaf: false,
        searchFields: '',
        displaySearchHint: true,
        clickedSelected: false,
        searchTemplates: new Array(100).fill(''),
        searchSize: new Array(100).fill(''),
        searchLength: '',
        curTryonSize: null,
        curTryonLength: null,
        curGarmentTypeId: null,
        manufacturerData: [],
        // showMeasurement: new Array(100).fill(false),
        showTryonSize: new Array(100).fill(false),
        templateData: [],
        useTemplate: false,
        templateGarmentName: null,
        refreshRequired: false,
        refreshRequired1: false,
        enableDeviation: false,
        hasFocus: false,
        showManuCode: true,
        bDisableSetDefault: false,
        search: '',
        linkedMeasurements: [],
        bHideHeightWeight: true,
        bAutoLink: false,
        bAutoNextMeasurement: true,
        bFullScreenMeasurement: false,
        lengths: ['X-Short', 'Short', 'Reg', 'Long', 'X-Long'],
        length: '',
        sizeIndex: -1,
        lengthIndex: -1,
        customSizeIndex: -1,
        manuId: null,
        tryonSizeFields: [],
        isClearAll: false,
        handleDoneLoading: false,
        dataChanged: false,
        isLoadedManuInfo: false,
        showHeight: true,
        showWeight: true,
        heightWeightFieldStatus: false,
        isCompleting: false,
        timer: 0,
        oneField: false,
        twoFields: false,
        defaultNames: [],
        customerProfiles: [],
        defaultProfileFields: [],
        profileChanged: false,
        switchingSection: false,
        curTemplate: null,
        curSelectedGarmentGroup: null,
        initialLoad: true,
        unit: 0, //imperial by default
        boundaryDelayTimers: {},
        delayedBoundaryState: {},
      };
    },
    watch: {
      item(index) {
        if (this.initialLoad) {
          setTimeout(() => {
            this.initialLoad = false;
          }, 3000);
          return;
        }
        this.setCurrentComponent(index);
      },
      isOpen(val) {
        if (val) {
          // open: lock scroll + attach listeners
          document.body.style.overflow = 'hidden';
          this.preventDocScroll?.();

          document.addEventListener('keydown', this.focusSearch);
          document.addEventListener('keydown', this.keyNav);

          // hide required indicator until data settles, then mount fresh w/ correct state
          this.requiredReady = false;
          clearTimeout(this._readyTimer);
          this._readyTimer = setTimeout(() => {
            this.requiredReady = true;
          }, 700);
        } else {
          // closed: unlock scroll + detach listeners
          document.body.style.overflow = '';
          this.resetDocScroll?.();

          document.removeEventListener('keydown', this.focusSearch);
          document.removeEventListener('keydown', this.keyNav);

          clearTimeout(this._pulseTimer);
          clearTimeout(this._readyTimer);
          this.requiredIconPulse = null;
          this.requiredReady = false;
        }
      },
      checkFormRequired(newVal, oldVal) {
        if (!this.requiredReady) return;
        clearTimeout(this._pulseTimer);
        if (!newVal && oldVal) {
          this.requiredIconPulse = 'success';
        } else if (newVal && !oldVal) {
          this.requiredIconPulse = 'error';
        }
        this._pulseTimer = setTimeout(() => {
          this.requiredIconPulse = null;
        }, 1500);
      },
      // searchSize(v) {
      //   this.sizeIndex = null;
      //   this.lengthIndex = null;
      // },
      // searchLength(v) {
      //   this.lengthIndex = null;
      // },
      sizeIndex(v) {
        this.lengthIndex = null;
      },
      showTryonSize(v) {
        if (v) {
          this.customSizeIndex = null;
          this.sizeIndex = null;
          this.lengthIndex = null;
        }
      },
    },
    mounted() {
      setTimeout(() => {
        this.initialLoad = false;
      }, 3000);
      if (this.isOpen) {
        document.body.style.overflow = 'hidden';
        this.preventDocScroll?.();
        document.addEventListener('keydown', this.focusSearch);
        document.addEventListener('keydown', this.keyNav);
        this._readyTimer = setTimeout(() => {
          this.requiredReady = true;
        }, 700);
      }
    },
    beforeDestroy() {
      document.body.style.overflow = '';
      this.resetDocScroll();
      document.removeEventListener('keydown', this.focusSearch);
      document.removeEventListener('keydown', this.keyNav);
    },
    computed: {
      ...mapGetters([
        'storeId',
        'mmUnit',
        'isApplying',
        'isLogicField',
        'isLinkedEnabled',
        'ongoingCustomer',
        'isGalleryEnabled',
        'isMeasurementBoundary',
        'isMeasurementProfileEnabled',
      ]),
      filteredChildFields() {
        const fields = this.childFields.filter((cf) => {
          return (
            (cf.name === 'Height & Weight' &&
              this.checkHeightWeightCompleted &&
              this.hasHeightWeightField &&
              this.bHideHeightWeight &&
              this.heightWeightFieldStatus) ||
            cf.sectionContainsRequiredFields ||
            !this.checkForm
          );
        });

        return fields.filter((cf) => {
          const hasVisibleFields =
            cf.form.filter((cfsubitem) => {
              return cfsubitem.toShow;
            }).length > 0;

          // Keep the garment visible if it has measurement sections
          // This allows users to switch sections even if current section is empty
          const hasMeasurementSections = this.hasMeasurementSections(cf);

          return hasVisibleFields || hasMeasurementSections;
        });
      },
      hasHeightWeightField() {
        return this.showHeight || this.showWeight;
      },
      hasCompletedField() {
        return (
          this.childFields.length &&
          this.childFields[0].name === 'Height & Weight' &&
          this.hasHeightWeightField &&
          this.checkHeightWeightCompleted &&
          this.bHideHeightWeight
        );
      },
      filteredLengths() {
        // const searchLength = this.searchLength.toLowerCase();
        // const lengths = this.lengths.filter((length) => {
        //   return length.toLowerCase().includes(searchLength);
        // });
        if (
          !this.curTryonSize ||
          this.sizeIndex == null ||
          this.sizeIndex === -1
        ) {
          return [];
        }
        const templates = this.isMasterMeasurementForm
          ? this.tryonSizeMMTemplates
          : this.tryonSizeTemplates;

        return this.lengths
          .filter((item) => {
            return templates.some((el) => {
              const isSizeAndLengthMatch =
                el.size === this.curTryonSize && el.length === item;
              if (this.isMasterMeasurementForm) {
                // Skip garmentType check
                return isSizeAndLengthMatch;
              } else {
                // Include garmentType check
                return (
                  isSizeAndLengthMatch &&
                  el.garmentType?.id === this.curGarmentTypeId
                );
              }
            });
          })
          .map((item) => {
            return {
              text: item,
              disabled: false,
            };
          });
      },
      isGalleryItem() {
        const field = this.selectedChildElement;
        if (!field || !this.isGalleryEnabled) {
          return false;
        }
        if (
          field.inputType !== 'SINGLE_SELECT' &&
          field.inputType !== 'MULTI_SELECT'
        ) {
          return false;
        }
        const arr = (field.extra || '').split(',');
        return arr[0] === 'gallery';
      },
      checkFormRequired() {
        this.refreshRequired;
        return this.childFields.some((cf) => {
          return cf.form.some((field) => {
            if (!field.required) {
              return false;
            }
            if (!this.isValidField(field)) {
              return true;
            }
            return false;
          });
        });
      },
      measurementTemplates() {
        return this.templates.filter((el) => !el.tid.startsWith('tryon'));
      },
      tryonSizeMMTemplates() {
        return this.templates;
      },
      tryonSizeTemplates() {
        return this.templates.filter((el) => el.tid.startsWith('tryon'));
      },
      childFields() {
        this.refreshRequired;
        const vm = this;
        if (this.garment && this.garment.length) {
          // this detaches objects.. with the way the rest of the component is written, this cant happen
          // let measurementData = JSON.parse(JSON.stringify(vm.garment));
          let measurementData = [];
          this.garment.forEach((el) => {
            const filteredForm = el.form.filter((field) => {
              return field.status !== 'draft' || this.previewMode;
            });
            filteredForm.forEach((field) => {
              if (Array.isArray(field.options)) {
                field.options = field.options.filter((option) => {
                  return option.status !== 'draftItem' || this.previewMode;
                });

                field.options = this.expandTrimmingLibraries(
                  field.options,
                  this.trimmingLibraries
                );
              }
            });
            measurementData.push({
              ...el,
              form: filteredForm,
            });
          });

          const topFieldsParts = [];

          if (
            measurementData[0] &&
            measurementData[0].name === 'Height & Weight'
          ) {
            // check master form
            if (this.isMasterMeasurementForm) {
              const form = measurementData[0].form;
              for (const field of form) {
                field.isMMItem = true;
                field.mmUnit = this.mmUnit;
              }
            }
            for (let i = 1; i < measurementData.length; i++) {
              const data = measurementData[i];
              const topFieldsPart = {
                emFor: 'master-set',
                form: [],
                garmentId: this.garmentId,
                garmentType: null,
                manufacturer: data.manufacturer || null,
                name: 'body profile',
                showName: '',
              };
              const topFields = data.form.filter((el) => el.isTopField);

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
              const nonTopFields = data.form.filter((el) => !el.isTopField);
              let sectionFields = [];
              if (
                data.sections &&
                data.sections.length &&
                typeof data.activeSectionId === 'number'
              ) {
                sectionFields = nonTopFields.filter(
                  (el) => el.sectionId === data.activeSectionId
                );
              }
              const mainFields = nonTopFields.filter((el) => !el.sectionId);
              if (vm.isDisplayPostureField) {
                if (topFields.length) {
                  if (measurementData[i].manufacturer) {
                    topFieldsPart.showName =
                      measurementData[i].manufacturer.showName;
                  }
                  topFieldsPart.form.push(...topFields);
                  topFieldsParts.unshift({
                    index: i,
                    topFieldsPart,
                  });
                }
                const bottomFields = [...mainFields].sort(
                  (a, b) => a.sortOrder - b.sortOrder
                );
                if (sectionFields.length) {
                  const sortOrderActiveSection =
                    data.sections.find((sec) => sec.id == data.activeSectionId)
                      ?.sortOrder || 1;
                  bottomFields.splice(
                    sortOrderActiveSection - 1,
                    0,
                    ...sectionFields
                  );
                }
                data.form = bottomFields;
              } else {
                const bottomFields = [...mainFields].sort(
                  (a, b) => a.sortOrder - b.sortOrder
                );
                if (sectionFields.length) {
                  const sortOrderActiveSection =
                    data.sections.find((sec) => sec.id == data.activeSectionId)
                      ?.sortOrder || 1;
                  bottomFields.splice(
                    sortOrderActiveSection - 1,
                    0,
                    ...sectionFields
                  );
                }
                data.form = bottomFields;
              }
            }

            topFieldsParts.forEach(({ topFieldsPart, index }, i) => {
              measurementData.splice(index, 0, topFieldsPart);
            });

            const data = measurementData[0];
            if (!vm.showHeight) {
              data.form = data.form.filter((el) => el.name !== 'Height');
            }
            if (!vm.showWeight) {
              data.form = data.form.filter((el) => el.name !== 'Weight');
            }
            if (!data.form.length) {
              measurementData = measurementData.slice(1);
            }
          } else if (vm.templateMode) {
            for (let i = 0; i < measurementData.length; i++) {
              const data = measurementData[i];

              const nonTopFields = data.form.filter((el) => !el.isTopField);
              let sectionFields = [];
              if (
                data.sections &&
                data.sections.length &&
                typeof data.activeSectionId === 'number'
              ) {
                sectionFields = nonTopFields.filter(
                  (el) => el.sectionId === data.activeSectionId
                );
              }
              const mainFields = nonTopFields.filter((el) => !el.sectionId);
              data.form = [...sectionFields, ...mainFields];
            }
          }

          measurementData.forEach((el) => {
            if (
              !this.previewMode &&
              !this.templateMode &&
              this.ongoingCustomer &&
              (!this.isMasterMeasurementForm
                ? el.manufacturer &&
                  el.garmentType &&
                  el.manufacturer.id &&
                  el.garmentType.id
                : true)
            ) {
              const tryonSizeField = this.tryonSizeFields.find((field) => {
                const isProfileMatch =
                  this.activeProfileIds.length === 0 ||
                  field.customerProfileId === null ||
                  this.activeProfileIds.includes(field.customerProfileId);

                if (this.isMasterMeasurementForm) {
                  // Skip garmentTypeId and manufacturerId checks
                  return (
                    field.customerId == this.ongoingCustomer.id &&
                    isProfileMatch
                  );
                } else {
                  // Include garmentTypeId and manufacturerId checks
                  return (
                    field.customerId == this.ongoingCustomer.id &&
                    field.garmentTypeId == el.garmentType?.id &&
                    field.manufacturerId == el.manufacturer?.id &&
                    isProfileMatch
                  );
                }
              });

              if (tryonSizeField) {
                if (
                  !(
                    this.isMasterMeasurementForm &&
                    el.name === 'Height & Weight'
                  )
                ) {
                  el.form.unshift({
                    adminSnapshot: true,
                    createdBy: 'managedForm',
                    extra: 'list,md,none,none',
                    // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
                    globalField: null,
                    globalStatus: true,
                    header: 'Custom form',
                    hint: '',
                    id: 0,
                    inputType: 'TRY_ON_SIZE',
                    tryonSizeField: true,
                    isGlobal: true,
                    isTopField: false,
                    isVisible: true,
                    logic: '',
                    mfCode: null,
                    name: 'Try-on Size',
                    options: [],
                    parentGarmentType: {},
                    parentManufacturer: {},
                    required: false,
                    selectStatus: true,
                    selected: `${tryonSizeField.size} ${tryonSizeField.length}`,
                    sortOrder: 0,
                    store: null,
                    tid: -1,
                    toShow: true,
                    type: 'MEASUREMENT',
                  });
                }
              }
            }
          });

          if (!vm.templateMode && !vm.previewMode) {
            // check try-on size field is existing
            measurementData.forEach((el) => {
              const hasTryonSize = el.form.some((field) => {
                return field.tryonSizeField;
              });
              el.form.forEach((field) => {
                if (field.inputType === 'TRY_ON_ADJUSTMENT') {
                  const values = getValues(field.selected);
                  field.isReadonlyField = !hasTryonSize;
                  if (field.isReadonlyField) {
                    if (!values[0]) {
                      field.isReadonlyField = 2;
                    } else {
                      field.isReadonlyField = false;
                    }
                  }
                }
              });
            });
          }

          const lowerSearch = vm.searchFields
            ? vm.searchFields.toLowerCase()
            : null;
          let tcounter = 0;

          if (vm.useTemplate) {
            const sections = vm.curSelectedGarmentGroup?.sections;
            const getSection = (id = null) => {
              return sections.find((el) => (id ? el.id === id : el.selected));
            };
            if (
              !_skipSectionApiCall &&
              vm.curTemplate &&
              vm.curTemplate.id &&
              sections &&
              sections.length
            ) {
              const templateActiveTab = getSection(
                vm.curTemplate.activeSectionId
              );
              vm.isMasterMeasurementForm
                ? vm.handleUpdateSelectedMeasurementSectionForMasterForm(
                    vm.curSelectedGarmentGroup,
                    templateActiveTab
                  )
                : vm.handleUpdateSelectedMeasurementSection(
                    vm.curSelectedGarmentGroup,
                    templateActiveTab
                  );
            }
            measurementData.forEach((el) => {
              if (!this.isMasterMeasurementForm) {
                if (el.name != this.templateGarmentName) {
                  return;
                }
              }

              el.form.forEach((field) => {
                const curField = vm.templateData.find((data) => {
                  return data.field.id == field.id;
                });

                if (!curField) {
                  return;
                }

                field.isReadonlyField = curField.isReadonlyField;
                if (
                  !this.isClearAll &&
                  (!curField.value || curField.value === '#')
                ) {
                  return;
                }

                if (field.inputType === 'SINGLE_SELECT') {
                  field.selected = field.options.findIndex(
                    (op) => op.value == curField.value
                  );
                  if (field.selected === -1) {
                    field.selected = null;
                  }
                } else if (field.inputType === 'TRIMMING_LIBRARY') {
                  field.selected = field.libraryOptions.findIndex(
                    (op) => op.value == curField.value
                  );
                  if (field.selected === -1) {
                    field.selected = null;
                  }
                } else if (field.inputType === 'MULTI_SELECT') {
                  let values = (curField.value || '').split(',');
                  field.selected = values.map((v) => {
                    return field.options.findIndex((op) => op.value == v);
                  });
                } else if (field.inputType === 'NUMERIC_ALLOWANCE') {
                  const arr = getAllowance(curField.value);
                  const org = getAllowance(field.selected);
                  if (arr[0] || this.isClearAll) {
                    org[0] = arr[0];
                  }
                  if (arr[1] || this.isClearAll) {
                    org[1] = arr[1];
                  }
                  field.selected = `${org[0]}#${org[1]}`;
                } else {
                  field.selected = curField.value;
                }
              });
            });
            this.saveData();
            this.setComponent();
            vm.useTemplate = false;
          }

          measurementData.forEach((el) => {
            let sectionContainsRequiredFields = false;
            if (vm.searchFields) {
              el.form.forEach((field) => {
                field.toShow = field.name.toLowerCase().includes(lowerSearch);
                if (vm.checkForm && this.isValidField(field)) {
                  field.toShow = false;
                }
                if (
                  field.inputType === 'SECTION' ||
                  field.inputType === 'TRY_ON_SIZE' ||
                  field.inputType === 'FIXED_VALUE' ||
                  field.isReadonlyField
                ) {
                  field.toShow = true;
                  field.tid = -1;
                } else if (field.toShow) {
                  sectionContainsRequiredFields = true;
                  field.tid = tcounter;
                  tcounter += 1;
                }
              });
            } else {
              el.form.forEach((field) => {
                if (vm.checkFormChanged || !vm.checkForm) {
                  field.toShow = true;
                }
                if (field.inputType === 'MULTI_SELECT') {
                  if (vm.checkForm && field.selected.length > 0) {
                    if (vm.checkFormChanged) {
                      field.toShow = false;
                    }
                  }
                } else if (vm.checkForm && this.isValidField(field)) {
                  if (vm.checkFormChanged) {
                    field.toShow = false;
                  }
                }
                // if (field.toShow) {
                //   sectionContainsRequiredFields = true;
                //   field.tid = tcounter;
                //   tcounter += 1;
                // }
                if (
                  field.inputType === 'SECTION' ||
                  field.inputType === 'TRY_ON_SIZE' ||
                  field.inputType === 'FIXED_VALUE' ||
                  field.isReadonlyField
                ) {
                  field.toShow = true;
                  field.tid = -1;
                } else if (field.toShow) {
                  sectionContainsRequiredFields = true;
                  field.tid = tcounter;
                  tcounter += 1;
                }
              });
            }
            el.form.forEach((field) => {
              if (field.inputType === 'FIXED_VALUE' && isHideFixed(field)) {
                field.toShow = false;
              }
            });
            if (this.isLogicField) {
              let fields = [...el.form];
              for (const field of fields) {
                field.isVisible = true;
              }
              el.form.forEach((field) => {
                field.isVisible = isVisibleFieldForForm(
                  this.isLogicField,
                  field,
                  el.form
                );
              });
              checkVisibleFields(fields);
              el.form = el.form.filter((field) => field.isVisible);
              if (this.searchFields || this.checkForm) {
                el.form = filterSectionFields(el.form, true);
              }
            }

            el.sectionContainsRequiredFields = sectionContainsRequiredFields;
          });

          // old code -- need to delete at some point

          // if (el.form && el.form.length) {
          //   filteredData.push(el);
          // }
          // el.form = el.form.filter(field =>
          //   field.name.toLowerCase().includes(lowerSearch)
          // );
          // if (el.form && el.form.length) {
          //   filteredData.push(el);
          // }

          // old code -- need to delete at some point
          // let tcounter = 0;
          // measurementData.forEach(element => {
          //   return element.form.map(el => {
          //     el["tid"] = tcounter++;
          //   });
          // });
          vm.tcounter = tcounter;
          vm.checkFormChanged = false;
          return measurementData;
        } else {
          return [];
        }
      },
      checkHeightWeightCompleted() {
        this.refreshRequired1;
        if (
          this.childFields &&
          this.childFields.length &&
          this.childFields[0].name === 'Height & Weight'
        ) {
          const form = this.childFields[0].form;
          const heightField = form.find((el) => el.name === 'Height');
          const weightField = form.find((el) => el.name === 'Weight');

          if (this.showHeight && this.showWeight) {
            return (
              heightField &&
              weightField &&
              !isHeightEmpty(heightField.selected) &&
              !isWeightEmpty(weightField.selected)
            );
          } else if (this.showHeight) {
            return heightField && !isHeightEmpty(heightField.selected);
          } else if (this.showWeight) {
            return weightField && !isWeightEmpty(weightField.selected);
          }
        }
        return false;
      },
    },
    // created() {
    // window.addEventListener("keydown", this.keyNav);
    // },

    methods: {
      ...mapActions(['setIsApplying']),
      isValidField(field) {
        // Check if the field is required
        if (field.required) {
          if (
            (!field.selected && field.selected !== 0) ||
            (field.selected && field.selected.length === 0)
          ) {
            return false;
          }
          if (
            (field.inputType === 'NUMERIC_ALLOWANCE' ||
              field.inputType === 'TRY_ON_ADJUSTMENT' ||
              field.inputType === 'ALTERATION_TYPE') &&
            field.selected === '#'
          ) {
            return false;
          }
          if (
            field.inputType === 'NUMERIC_ALLOWANCE' &&
            field.selected.split('#').some((num) => !num.length)
          ) {
            return false;
          }
        }
        return true;
      },
      openGallery() {
        this.$refs.dialoggallery.open(this.selectedChildElement);
      },
      getMeasurementTemplates(manufacturerId, garmentTypeId) {
        return this.measurementTemplates.filter((el) => {
          return (
            el.manufacturer.id == manufacturerId &&
            el.garmentType.id == garmentTypeId
          );
        });
      },
      getTryonSizeTemplates(manufacturerId, garmentTypeId) {
        return this.tryonSizeTemplates.filter((el) => {
          return (
            el.manufacturer.id == manufacturerId &&
            el.garmentType.id == garmentTypeId
          );
        });
      },
      selectedTemplate(param, index, cf) {
        this.curTemplate = param;
        this.curSelectedGarmentGroup = cf;
        setTimeout(() => {
          this.$refs.dialogapplytemplate.open(param);
        }, 0);
      },
      setCurrentComponent(index, fromReadonly = false) {
        if (fromReadonly) {
          if (this.item != index) {
            this.item = index;
            return;
          }
        }
        let dataArray = this.childFields;

        if (!this.clickedSelected) {
          dataArray.forEach((element) => {
            let founditem = element.form.find(
              (el) => el.toShow && el.tid === index && !el.isReadonlyField
            );
            if (founditem) {
              if (
                founditem.inputType ===
                  ('MULTI_SELECT' || 'SINGLE_SELECT' || 'TRIMMING_LIBRARY') &&
                founditem.selected
              ) {
                founditem.selected = founditem.selected.filter(
                  (value) => !Number.isNaN(value)
                );
              }
              this.selectedChildElement = founditem;
            }
          });
          this.setComponent();
          const offset = this.getLeftPanelScrollOffset();
          const container = this.$refs.scrollbox;

          if (index < this.tcounter - 1) {
            setTimeout(() => {
              if (
                this.$refs[`scroll-to-${index}`] &&
                this.$refs[`scroll-to-${index}`].length
              ) {
                if (this.activeField) {
                  // Case: activeField is present
                  this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
                    container,
                    easing: 'easeInOutQuad',
                    offset,
                    duration: 400,
                  });
                } else {
                  // Case: no activeField
                  this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
                    container,
                    easing: 'easeInOutQuad',
                    offset,
                    duration: 400,
                  });
                }
              }
            }, 0);
          }
        } else {
          const offset = this.getLeftPanelScrollOffset();
          const container = this.$refs.scrollbox;
          if (index < this.tcounter - 1) {
            this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
              container,
              easing: 'easeInOutQuad',
              offset,
              duration: 400,
            });
          }
          this.clickedSelected = false;
        }
      },
      getLeftPanelScrollOffset() {
        if (window.innerWidth <= 600) {
          return 86; //  mobile offset
        }
        return 91; //  desktop offset
      },
      keyNav(e) {
        // ignore when the template dialog is open
        if (
          this.$refs.dialogapplytemplate &&
          this.$refs.dialogapplytemplate.isOpen
        )
          return;
        // ignore when we're in a text/alpha/numeric field or similar focus trap
        if (this.istaf) return;
        if (!this.isOpen) return;
        let handled = false;
        switch (e.key) {
          case 'ArrowDown':
            this.nextItem();
            handled = true;
            break;
          case 'ArrowUp':
            this.previousItem();
            handled = true;
            break;
          case 'Enter':
          case 'NumpadEnter':
            this.nextItem();
            handled = true;
            break;
          case 'Tab':
            if (this.isOpen) {
              e.preventDefault(); // trap tab inside modal
              if (e.shiftKey) this.previousItem();
              else this.nextItem();
              handled = true;
            }
            break;
          default:
            break;
        }
        if (handled) {
          e.preventDefault(); // stop browser/Vuetify list nav
          e.stopPropagation(); // stop other handlers from firing
        }
      },
      expandTrimmingLibraries(options, libraries) {
        const expanded = [];

        const sortedInputOptions = [...options].sort(
          (a, b) => a.displayOrder - b.displayOrder
        );

        for (const opt of sortedInputOptions) {
          if (opt.itemType === 'TRIMMING_LIBRARY') {
            const library = libraries.find((l) => l.id === opt.appendLibraryId);
            if (!library || !Array.isArray(library.options)) continue;

            const sortedLibOptions = [...library.options].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );

            for (const libOpt of sortedLibOptions) {
              expanded.push({
                ...libOpt,
              });
            }
            continue;
          }
          expanded.push(opt);
        }

        return expanded.map((item, index) => ({
          ...item,
          displayOrder: index,
        }));
      },
      async closeModalTemplate(status) {
        const vm = this;
        const { loading } = status;
        if (loading) {
          vm.handleDoneLoading = true;
        }
        let data = [];
        if (vm.garment && vm.garment[0] && vm.garment[0].form) {
          vm.garment[0].form.forEach((el) => {
            let obj = {
              value: '',
              id: '',
              isReadonlyField: el.isReadonlyField,
            };
            if (el.inputType === 'MULTI_SELECT') {
              let selectedItem = [];
              if (el.selected) {
                for (let i of el.selected) {
                  const selectedOption = el.options.find(
                    (option) => option.id === i
                  );
                  selectedItem.push(selectedOption.value);
                }
                obj.value = selectedItem.toString();
              } else {
                obj.value = '';
              }
            } else if (el.inputType === 'SINGLE_SELECT') {
              if ((el.selected || el.selected === 0) && el.selected != -1) {
                const selectedOption = el.options.find(
                  (option) =>
                    option.id === el.selected || option.value == el.selected
                );
                if (selectedOption) {
                  obj.value = selectedOption.value.toString();
                } else {
                  obj.value = '';
                }
              } else {
                obj.value = '';
              }
            } else if (el.inputType === 'TRIMMING_LIBRARY') {
              if ((el.selected || el.selected === 0) && el.selected != -1) {
                const selectedOption = el.libraryOptions.find(
                  (option) =>
                    option.id === el.selected || option.value == el.selected
                );
                if (selectedOption) {
                  obj.value = selectedOption.value.toString();
                } else {
                  obj.value = '';
                }
              } else {
                obj.value = '';
              }
            } else {
              obj.value = el.selected ? el.selected.toString() : '';
            }
            obj.id = el.mid;
            if (!el.mid) {
              console.log(el);
            } else {
              data.push(obj);
            }
          });
        }
        // data = data.filter((el) => el.value);
        const payload = {
          data: data,
        };
        try {
          let resp;
          if (vm.tryonTemplate) {
            if (vm.garment[0].manufacturer) {
              resp = await vm.$http.put('/tryon-size-template/field', payload);
            } else {
              resp = await vm.$http.put(
                '/tryon-size-template/mmf/field',
                payload
              );
            }
          } else {
            resp = await vm.$http.put('/measurement-template/field', payload);
          }
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.close();
        } catch (error) {
          console.error(error);
          globalErrorShow(vm, error);
        }
        vm.handleDoneLoading = false;
      },
      focusSearch(e) {
        if (!this.$refs.searchFields) return;
        const inputText = this.$refs.searchFields.$el.querySelector('input');
        if (!(e.keyCode === 70 && (e.ctrlKey || e.metaKey))) return;
        e.preventDefault();
        this.$refs.searchFields.focus();
        if (this.$refs.searchFields) inputText.select();
      },
      async open(showManuCode = true, manuId, isMasterMeasurementForm) {
        clearWriteInCache();
        this.isOpen = true;
        this.dataChanged = false;
        this.profileChanged = false;
        this.enableDeviation = false;
        this.templateData = [];
        this.templateGarmentName = null;
        this.showManuCode = showManuCode;
        this.bDisableSetDefault = false;
        this.bAutoLink = false;
        this.bHideHeightWeight = true;
        this.curTryonSize = null;
        this.curTryonLength = null;
        this.curGarmentTypeId = null;
        this.customSizeIndex = null;
        this.sizeIndex = null;
        this.lengthIndex = null;
        this.manufacturerData = [];
        this.manuId = manuId;
        this.tryonSizeFields = [];
        this.searchTemplates.fill('');
        this.searchSize.fill('');
        // this.showMeasurement.fill(false);
        this.showTryonSize.fill(false);
        this.isLoadedManuInfo = false;
        this.isCompleting = false;
        this.timer = 0;
        this.switchingSection = false;
        if (!this.templateMode) {
          this.checkMeasurementSections();
        }
        if (isMasterMeasurementForm) {
          this.isMasterMeasurementForm = true;
        } else {
          this.isMasterMeasurementForm = false;
        }

        if (manuId && this.storeId) {
          const manuIds = [];
          if (Array.isArray(manuId)) {
            manuIds.push(...manuId);
          } else {
            manuIds.push(manuId);
          }
          await this.getShowManuCode(manuIds);
        }
        this.setDefault();
        this.heightWeightFieldStatus = this.hasCompletedField;
        this.isLoadedManuInfo = true;
        if (this.ongoingCustomer) {
          this.fetchAllLinkedMeasurements();
        }
        this.fetchAutoLinkOption();
        if (!this.previewMode && !this.templateMode && this.ongoingCustomer) {
          await this.getDefaultProfileNamesByFilter();
          await this.getCustomerProfilesByFilter();
          await this.getDefaultCustomerProfilesByFilter();
          if (
            (manuId && manuId.length) ||
            (typeof manuId === 'number' && +manuId) ||
            isMasterMeasurementForm
          ) {
            this.fetchTryonFields();
          }
        }
      },
      close() {
        this.isOpen = false;
        setTimeout(() => {
          this.item = 0;
          this.searchFields = '';
          this.checkForm = false;
          if (this.$refs.scrollbox) {
            this.$refs.scrollbox.scrollTop = 0;
          }
        }, 100);
        this.$emit('close');
        this.isComponent = null;
      },
      selectedItem(val) {
        this.item = val.tid;
        this.selectedChildElement = val;
        this.setComponent();
        this.clickedSelected = true;
      },
      nextItem() {
        if (this.isCompleting) {
          return;
        }
        if (
          (this.isComponent === 'EditDesignSelectNumericAllowance' ||
            this.isComponent === 'EditDesignHeightField') &&
          this.$refs.curComponent &&
          this.$refs.curComponent.next &&
          !this.$refs.curComponent.next()
        ) {
          return;
        }

        this.refreshRequired1 = !this.refreshRequired1;

        this.$nextTick(() => {
          // in case of completed
          if (this.hasCompletedField && !this.heightWeightFieldStatus) {
            this.isCompleting = true;
            this.heightWeightFieldStatus = true;
            this.timer = 0;
            const tHandle = setInterval(() => {
              this.timer += 2.1;
              if (this.timer > 100) {
                clearInterval(tHandle);
              }
            }, 100);
            setTimeout(() => {
              let index = this.item;
              while (index < this.tcounter - 1) {
                index++;
                if (this.hasItem(index) && this.findItemIndex(index) > 0) {
                  this.item = index;
                  break;
                }
              }
              this.isCompleting = false;
            }, 5000);
            return;
          }

          let index = this.item;
          while (index < this.tcounter - 1) {
            index++;
            if (this.hasItem(index)) {
              this.item = index;
              break;
            }
          }
        });
      },
      hasItem(index) {
        return this.childFields.some((element) => {
          return element.form.some((el) => el.toShow && el.tid === index);
        });
      },
      findItem(index) {
        return this.childFields.find((element) => {
          return element.form.some((el) => el.toShow && el.tid === index);
        });
      },
      findItemIndex(index) {
        return this.childFields.findIndex((element) => {
          return element.form.some((el) => el.toShow && el.tid === index);
        });
      },
      previousItem() {
        if (this.isCompleting) {
          return;
        }
        if (
          (this.isComponent === 'EditDesignSelectNumericAllowance' ||
            this.isComponent === 'EditDesignHeightField') &&
          this.$refs.curComponent &&
          this.$refs.curComponent.prev &&
          !this.$refs.curComponent.prev()
        ) {
          return;
        }
        let index = this.item;
        while (index > 0) {
          index--;
          if (this.hasItem(index)) {
            const selForm = this.findItem(index);
            if (selForm.name === 'Height & Weight' && this.hasCompletedField) {
              break;
            }
            this.item = index;
            break;
          }
        }
      },
      setDefault() {
        if (this.bDisableSetDefault) {
          this.bDisableSetDefault = false;
          return;
        }
        if (this.childFields && this.childFields.length) {
          if (this.activeField) {
            let cf = null;
            for (const group of this.childFields) {
              cf = group.form.find((f) => f.id === this.activeField.id);
              if (cf) {
                break;
              }
            }
            this.selectedChildElement = this.activeField;
            this.item = cf.tid;
          } else if (this.hasCompletedField) {
            if (
              this.childFields.length > 1 &&
              this.childFields[1].form.length
            ) {
              this.selectedChildElement = this.childFields[1].form[0];
              const selElement = this.childFields[1].form.find(
                (el) => el.tid !== -1
              );

              if (selElement) {
                this.selectedChildElement = selElement;
                this.item = selElement.tid;
              } else {
                this.selectedChildElement = this.childFields[0].form[0];
                this.item = 0;
              }
            }
          } else {
            this.selectedChildElement = this.childFields[0].form[0];
            this.item = 0;
          }
          this.setComponent();
        }
        this.setCurrentComponent(this.item);
      },
      setComponent() {
        this.showComponent = false;
        this.search = '';
        if (this.selectedChildElement) {
          if (
            this.selectedChildElement.bookendType === 'BOOKEND_MEASUREMENT_TOP'
          ) {
            if (this.selectedChildElement.name === 'Height') {
              this.isComponent = 'EditDesignHeightField';
            } else if (this.selectedChildElement.name === 'Weight') {
              this.isComponent = 'EditDesignWeightField';
            }
          } else {
            switch (this.selectedChildElement.inputType) {
              case 'BOOLEAN':
                this.isComponent = 'EditDesignSelectBoolean';
                break;
              case 'MULTI_SELECT':
                this.isComponent = 'EditDesignMultipleSelectField';
                break;
              case 'SINGLE_SELECT':
                this.isComponent = 'EditDesignSelectField';
                break;
              case 'TRIMMING_LIBRARY':
                this.isComponent = 'EditTrimmingSelectField';
                break;
              case 'TEXT':
                this.isComponent = 'EditDesignTextArea';
                break;
              case 'ALPHA_NUM':
                this.isComponent = 'EditDesignSingleLineTextField';
                break;
              case 'IMAGE':
                this.isComponent = 'EditDesignUploadPhoto';
                break;
              case 'NUMERIC':
                this.isComponent = 'EditDesignSelectNumeric';
                break;
              case 'NUMERIC_ALLOWANCE':
                this.isComponent = 'EditDesignSelectNumericAllowance';
                break;
              case 'TRY_ON_ADJUSTMENT':
                this.isComponent = 'EditDesignSelectNumericTryOn';
                break;
              case 'ALTERATION_TYPE':
                this.isComponent = 'EditDesignAlterationField';
                break;
              default:
                this.isComponent = null;
                break;
            }
          }
        }
        setTimeout(() => {
          this.showComponent = true;
        }, 0);
      },
      getModalMeasurementStatus() {
        if (this.checkFormRequired) {
          return 'REQUIRED';
        }
        const hasAnyValue = this.childFields.some((cf) =>
          cf.form.some(
            (field) =>
              field.inputType !== 'SECTION' &&
              field.inputType !== 'TRY_ON_SIZE' &&
              field.inputType !== 'FIXED_VALUE' &&
              !field.isReadonlyField &&
              field.selected !== null &&
              field.selected !== undefined &&
              field.selected !== '' &&
              field.selected !== '#' &&
              !(Array.isArray(field.selected) && field.selected.length === 0)
          )
        );
        return hasAnyValue ? 'AVAILABLE' : 'NONE';
      },
      handleDone() {
        // in case of customermeasurement
        if (!this.garmentId && !this.templateMode && !this.previewMode) {
          this.$emit('done', this.garment);
          return;
        } else if (
          !this.profileChanged &&
          !this.dataChanged &&
          this.$refs.curComponent &&
          !this.$refs.curComponent.checkValueChanged()
        ) {
          this.$emit('status-check', this.getModalMeasurementStatus());
          this.close();
          return;
        }
        this.$emit('done', this.garment);
      },
      saveData() {
        this.$emit('done', this.garment, true);
      },
      updateItem(val, fromGallery = false) {
        if (val && val.bookendType === 'BOOKEND_MEASUREMENT_BOTTOM') {
          if (val.name === 'Photo 1 (Front)') {
            val.url = val.selected ? val.url : '';
          }
        }
        this.garment.forEach((ele) => {
          if (
            ele.bookendType &&
            val.bookendType &&
            ele.bookendType === val.bookendType
          ) {
            ele.form.forEach((el) => {
              if (el.name === val.name) {
                el.selected = val.selected;
              }
            });
          } else {
            ele.form.forEach((el) => {
              if (el.name == val.name && el.id == val.id) {
                el.selected = val.selected;
              }
            });
          }
        });
        if (
          fromGallery &&
          (this.selectedChildElement.inputType === 'SINGLE_SELECT' ||
            this.selectedChildElement.inputType === 'MULTI_SELECT' ||
            this.selectedChildElement?.inputType === 'TRIMMING_LIBRARY')
        ) {
          this.$refs.curComponent.setValue(this.selectedChildElement.selected);
        }
        this.refreshRequired = !this.refreshRequired;
        this.$forceUpdate();
      },
      saveIndividual(val) {
        if (!this.previewMode && !this.templateMode) {
          if (!this.isOpen) return;
          const res = this.garment.find((el) => {
            if (el.form && el.form.length) {
              return el.form.find((el) => {
                if (el.id === val.id && el.name === val.name) return el;
              });
            }
          });
          this.dataChanged = true;

          setTimeout(() => {
            this.$emit('beforeExit', { val, res });
          }, 0);
        }
      },
      closeModalPreview() {
        if (this.$refs.scrollbox) {
          this.$refs.scrollbox.scrollTop = 0;
        }
        this.isOpen = false;
        this.isComponent = null;
        this.$emit('closePreviewMode');
      },
      async continueAddTemplateValues(param, isClearAll = false) {
        const vm = this;
        try {
          vm.isClearAll = isClearAll;
          if (param.tid.startsWith('tryon')) {
            let resp;
            if (this.isMasterMeasurementForm) {
              resp = await vm.$http.get(`/tryon-size-template/mmf/${param.id}`);
            } else {
              resp = await vm.$http.get(
                `/tryon-size-template/single/${param.id}`
              );
            }

            const sections = this.curSelectedGarmentGroup?.sections;
            if (sections && sections.length) {
              const getSection = (id = null) => {
                return sections.find((el) => (id ? el.id === id : el.selected));
              };
              const templateActiveSection = getSection(
                resp.data[0].templateDetail.activeSectionId
              );
              if (templateActiveSection) {
                this.handleClickMeasurementSection(
                  this.curSelectedGarmentGroup,
                  templateActiveSection
                );
              }
            }
            await vm.updateTryonSizeField(param);
            vm.templateData = resp.data;
          } else {
            const resp = await vm.$http.get(
              `/measurement-template/single/${param.id}`
            );
            vm.templateData = resp.data;
          }
          // vm.enableDeviation = enableDeviation;
          vm.enableDeviation = false;
          vm.useTemplate = true;
          vm.templateGarmentName = param?.garmentType?.name;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      isTemplateField(field) {
        if (
          field.inputType !== 'NUMERIC' &&
          field.inputType !== 'SINGLE_SELECT' &&
          field.inputType !== 'TRIMMING_LIBRARY'
        ) {
          return false;
        }

        const fieldId = field.id;
        const fieldData = this.templateData.find(
          (item) => item.field.id == fieldId
        );

        if (!fieldData) {
          return false;
        }

        if (fieldData.value === '') {
          return false;
        }

        return true;
      },
      getDeviation(field) {
        const fieldId = field.id;
        const fieldData = this.templateData.find(
          (item) => item.field.id == fieldId
        );
        if (!fieldData) {
          return { text: '', class: '' };
        }

        if (field.inputType === 'SINGLE_SELECT') {
          let v = field.options.find((option) => option.id === field.selected);
          let value = null;
          if (v) {
            value = v.value;
          }
          if (value == fieldData.value) {
            return { text: '', class: '' };
          } else {
            return { text: fieldData.value, class: 'red-text' };
          }
        }

        if (field.inputType === 'TRIMMING_LIBRARY') {
          let v = field.libraryOptions.find(
            (option) => option.id === field.selected
          );
          let value = null;
          if (v) {
            value = v.value;
          }
          if (value == fieldData.value) {
            return { text: '', class: '' };
          } else {
            return { text: fieldData.value, class: 'red-text' };
          }
        }

        if (field.inputType === 'NUMERIC') {
          const value = field.selected;
          if (value == fieldData.value) {
            return { text: '', class: '' };
          } else if (value > fieldData.value) {
            return {
              text: `+${this.removeZero(value - fieldData.value)}`,
              class: 'green-text',
            };
          } else {
            return {
              text: `-${this.removeZero(value - fieldData.value)}`,
              class: 'red-text',
            };
          }
        }
        return { text: '', class: '' };
      },
      removeZero(v) {
        const str = `${v}`;
        if (v < 1 && v > 0) {
          return str.substring(1);
        } else if (v < 0 && v > -1) {
          return str.substring(2);
        }
        return str;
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
            vm.showManuCode = resp.data[0].showManuCode;
            vm.unit = resp.data[0]?.unit;
            vm.showHeight = resp.data.some((el) => el.showHeight);
            vm.showWeight = resp.data.some((el) => el.showWeight);
            if (vm.showHeight && vm.showWeight) {
              vm.oneField = false;
              vm.twoFields = true;
            } else if (vm.showHeight || vm.showWeight) {
              vm.oneField = true;
              vm.twoFields = false;
            } else {
              vm.oneField = false;
              vm.twoFields = false;
            }
          }
          if (vm.manuId && vm.childFields.length) {
            vm.childFields[0].form.forEach((item) => {
              item.manufacturerData = vm.manufacturerData[0];
            });
          }
        } catch (error) {
          console.error(error);
          globalErrorShow(vm, error);
        }
      },
      isDisplaySearch(field) {
        const arr = (field.extra || '').split(',');
        return arr[2] === 'display';
      },
      getMeasurementTemplateForManu(cf, index) {
        const lowerSearchString = this.searchTemplates[index].toLowerCase();
        const arr = this.getMeasurementTemplates(
          cf.manufacturer.id,
          cf.garmentType.id
        ).filter((template) => {
          return template.name.toLowerCase().includes(lowerSearchString);
        });
        arr.sort((a, b) => {
          if (a.name < b.name) return -1;
          if (a.name > b.name) return 1;
          return 0;
        });
        return arr;
      },
      sortedTryonSizeTemplates(index) {
        let filteredArray;
        if (this.isMasterMeasurementForm) {
          filteredArray = this.tryonSizeMMTemplates;
        } else {
          filteredArray = this.tryonSizeTemplates;
        }
        if (this.searchSize[index]) {
          const lowerSearchString = this.searchSize[index].toLowerCase();
          filteredArray = filteredArray.filter((template) => {
            return template.name.toLowerCase().includes(lowerSearchString);
          });
        }
        function compare(a, b) {
          if (a.name < b.name) return -1;
          if (a.name > b.name) return 1;
          return 0;
        }
        return filteredArray.slice().sort(compare);
      },
      getTryonSizeMode(cf, index) {
        let arr;
        if (this.isMasterMeasurementForm) {
          arr = this.sortedTryonSizeTemplates(index);
        } else {
          arr = this.sortedTryonSizeTemplates(index).filter((template) => {
            return (
              template.garmentType.id === cf.garmentType.id &&
              template.manufacturer.id == cf.manufacturer.id
            );
          });
        }

        if (!arr.length) return 'size-length';
        if (arr[0].length) return 'size-length';
        return 'custom';
      },
      getTryonSizeTemplateForManu(cf, index) {
        let arr;
        if (this.isMasterMeasurementForm) {
          arr = this.sortedTryonSizeTemplates(index).map(
            (template) => template.size
          );
        } else {
          arr = this.sortedTryonSizeTemplates(index)
            .filter((template) => {
              return (
                template.garmentType.id === cf.garmentType.id &&
                template.manufacturer.id == cf.manufacturer.id
              );
            })
            .map((template) => template.size);
        }
        arr.sort();
        return [...new Set(arr)];
      },
      async fetchAllLinkedMeasurements() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/linked-measurement/get-all?storeId=${vm.storeId}`
          );
          vm.linkedMeasurements = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchAutoLinkOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          vm.bHideHeightWeight = resp.data.bHideHeightWeight;
          vm.bAutoLink = resp.data.bAutoLink;
          vm.bAutoNextMeasurement = resp.data.bAutoNextMeasurement;
          vm.bFullScreenMeasurement = resp.data.bFullScreenStyle;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveAutoNextMeasurement() {
        const vm = this;
        try {
          await vm.$http.post(
            `/stores/auto-next-measurement/${vm.$auth.user.sub}`,
            {
              value: vm.bAutoNextMeasurement,
            }
          );
          const obj = {
            message: 'Setting updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveAutoLink() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/auto-link/${vm.$auth.user.sub}`, {
            value: vm.bAutoLink,
          });
          const obj = {
            message: 'Setting updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveHideHeightWeight() {
        const vm = this;
        try {
          await vm.$http.post(
            `/stores/hide-height-weight/${vm.$auth.user.sub}`,
            {
              value: vm.bHideHeightWeight,
            }
          );
          const obj = {
            message: 'Setting updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchTryonFields() {
        const vm = this;
        try {
          const customerId = vm.ongoingCustomer.id;
          const garmentTypeIds = [];
          const manufacturerIds = [];

          for (const data of vm.garment) {
            const manufacturer = data.manufacturer;
            const garmentType = data.garmentType;

            if (
              !manufacturer ||
              !manufacturer.id ||
              !garmentType ||
              !garmentType.id
            ) {
              continue;
            }
            manufacturerIds.push(manufacturer.id);
            garmentTypeIds.push(garmentType.id);
          }
          const customerProfileId =
            this.customerProfiles.find(
              (el) => this.activeProfileIds.indexOf(el.id) > -1
            )?.id ?? null;
          let resp;
          if (this.isMasterMeasurementForm) {
            resp = await vm.$http.post(`/tryon-size-template/mmf/field/get`, {
              customerId,
              customerProfileId,
            });
          } else {
            resp = await vm.$http.post(`/tryon-size-template/field/get`, {
              customerId,
              customerProfileId,
              manufacturerIds,
              garmentTypeIds,
            });
          }
          vm.tryonSizeFields = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async updateTryonSizeField(tryonTemplate) {
        const vm = this;
        try {
          const garmentTypeId = tryonTemplate?.garmentType?.id || null;
          const manufacturerId = tryonTemplate?.manufacturer?.id || null;
          const customerId = vm.ongoingCustomer.id;
          const customerProfileId =
            this.customerProfiles.find(
              (el) => this.activeProfileIds.indexOf(el.id) > -1
            )?.id ?? null;
          if (this.isMasterMeasurementForm) {
            await vm.$http.post(`/tryon-size-template/mmf/field`, {
              customerId,
              customerProfileId,
              size: tryonTemplate.size,
              length: tryonTemplate.length,
            });
          } else {
            await vm.$http.post(`/tryon-size-template/field`, {
              garmentTypeId,
              manufacturerId,
              customerId,
              customerProfileId,
              size: tryonTemplate.size,
              length: tryonTemplate.length,
            });
          }
          await vm.fetchTryonFields();
        } catch (e) {
          this.$root.openSnackbar({
            message: `${e.response?.statusText || e.message}`,
            color: 'error',
          });
        }
      },
      selectCustomSize(template, index, cf) {
        let tryonTemplate;
        if (this.isMasterMeasurementForm) {
          tryonTemplate = this.tryonSizeMMTemplates.find((el) => {
            return el.size == template && !el.length;
          });
        } else {
          tryonTemplate = this.tryonSizeTemplates.find((el) => {
            return (
              el.size == template &&
              !el.length &&
              el.garmentType.id == cf.garmentType.id &&
              el.manufacturer.id === cf.manufacturer.id
            );
          });
        }
        this.showTryonSize[index] = false;
        this.curTemplate = template;
        this.curSelectedGarmentGroup = cf;
        this.$refs.dialogapplytemplate.open(tryonTemplate, true);
      },
      selectSize(template, curGarmentTypeId) {
        this.curTryonSize = template;
        if (curGarmentTypeId) {
          this.curGarmentTypeId = curGarmentTypeId;
        }
      },
      selectLength(length, index, cf) {
        let tryonTemplate;
        if (this.isMasterMeasurementForm) {
          tryonTemplate = this.tryonSizeMMTemplates.find((el) => {
            return el.size == this.curTryonSize && el.length == length;
          });
        } else {
          tryonTemplate = this.tryonSizeTemplates.find((el) => {
            return (
              el.size == this.curTryonSize &&
              el.length == length &&
              el.garmentType.id == this.curGarmentTypeId
            );
          });
        }
        this.showTryonSize[index] = false;
        this.curTemplate = tryonTemplate;
        this.curSelectedGarmentGroup = cf;
        this.$refs.dialogapplytemplate.open(tryonTemplate, true);
      },
      async removeTryonSize(cf, index) {
        const vm = this;

        try {
          let tryonSizeField;
          let tryonSizeTemplate;
          const manufacturerId = cf?.manufacturer?.id;
          const garmentTypeId = cf?.garmentType?.id;
          if (this.isMasterMeasurementForm) {
            tryonSizeField = vm.tryonSizeFields[0];
          } else {
            tryonSizeField = vm.tryonSizeFields.find(
              (field) =>
                field.garmentTypeId === garmentTypeId &&
                field.manufacturerId === manufacturerId
            );
          }
          vm.showTryonSize[index] = false;
          if (!tryonSizeField) {
            return false;
          }
          if (this.isMasterMeasurementForm) {
            await vm.$http.delete(
              `/tryon-size-template/mmf/field/${tryonSizeField.id}`
            );
            tryonSizeTemplate = vm.tryonSizeTemplates.find(
              (el) =>
                el.size === tryonSizeField.size &&
                el.length === tryonSizeField.length
            );
          } else {
            await vm.$http.delete(
              `/tryon-size-template/field/${tryonSizeField.id}`
            );
            tryonSizeTemplate = vm.tryonSizeTemplates.find(
              (el) =>
                el.manufacturer.id === manufacturerId &&
                el.garmentType.id === garmentTypeId &&
                el.size === tryonSizeField.size &&
                el.length === tryonSizeField.length
            );
          }
          if (tryonSizeTemplate) {
            let resp;
            if (this.isMasterMeasurementForm) {
              resp = await vm.$http.get(
                `/tryon-size-template/mmf/${tryonSizeTemplate.id}`
              );
            } else {
              resp = await vm.$http.get(
                `/tryon-size-template/single/${tryonSizeTemplate.id}`
              );
            }
            for (const curField of resp.data) {
              const data = curField.field;
              if (!curField.value) {
                continue;
              }
              const field = cf.form.find(
                // (el) => el.name == data.name && el.inputType == data.inputType
                (el) => el.id === data.id
              );
              if (field) {
                field.selected = '';
                field.isReadonlyField = false;
              }
            }
          }
          cf.form = cf.form.filter((el) => !el.tryonSizeField);
          vm.tryonSizeFields = vm.tryonSizeFields.filter(
            (el) => el !== tryonSizeField
          );
          vm.saveData();
          vm.$forceUpdate();
        } catch (error) {
          console.error(error);
          globalErrorShow(vm, error);
        }
      },
      measurementUnit(curItem) {
        if (this.isMasterMeasurementForm) {
          return this.mmUnit;
        }
        const headerItem = this.childFields.find((el) => {
          if (el.form.indexOf(curItem) >= 0) {
            return true;
          }
          return false;
        });
        if (
          !this.manuId &&
          (!headerItem ||
            !headerItem.manufacturer ||
            !headerItem.manufacturer.id)
        ) {
          return 0;
        }
        let manuId =
          (headerItem &&
            headerItem.manufacturer &&
            headerItem.manufacturer.id) ||
          this.manuId;
        const data = this.manufacturerData.find((el) => el.manuId === manuId);
        if (!data) {
          return 0;
        }
        return data.unit;
      },
      heightUnit(curItem) {
        const headerItem = this.childFields.find((el) => {
          if (el.form.indexOf(curItem) >= 0) {
            return true;
          }
          return false;
        });
        if (
          !this.manuId &&
          (!headerItem ||
            !headerItem.manufacturer ||
            !headerItem.manufacturer.id)
        ) {
          return 0;
        }
        let manuId =
          (headerItem &&
            headerItem.manufacturer &&
            headerItem.manufacturer.id) ||
          this.manuId;
        const data = this.manufacturerData.find((el) => el.manuId === manuId);
        if (!data) {
          return 0;
        }
        return data.heightUnit;
      },
      computeBoundary(field, unit) {
        if (
          !this.isMeasurementBoundary ||
          !field.isBoundaryEnabled ||
          !field.selected
        ) {
          return false;
        }

        let min = +field.minValue;
        let max = +field.maxValue;

        if (this.unit === 1) {
          // imperial → metric
          min = min * 2.54;
          max = max * 2.54;
        }

        if (field.inputType === 'NUMERIC') {
          const v = +field.selected;
          return v < min || v > max;
        }
        if (field.inputType === 'NUMERIC_ALLOWANCE') {
          const a = getValues(field.selected);
          const v = +a[0] + +a[1];
          return v < min || v > max;
        }
        return false;
      },
      isOutOfBoundary(field) {
        const result = this.computeBoundary(field, this.unit);

        const val = field.selected?.toString() || '';
        let isSingleDigit = false;

        if (field.inputType === 'NUMERIC_ALLOWANCE') {
          const a = getValues(field.selected);
          const totalValue = +a[0] + +a[1];

          isSingleDigit =
            Math.abs(totalValue) >= 0 && Math.abs(totalValue) <= 9;
        } else {
          isSingleDigit = val.length === 1;
        }
        //  Initialize trackers if missing
        if (!this.boundaryLastChecked) this.boundaryLastChecked = {};
        if (!this.delayedBoundaryState) this.delayedBoundaryState = {};

        // Check if value changed
        if (this.boundaryLastChecked[field.id] === val) {
          return this.delayedBoundaryState[field.id] === true;
        }

        // Value changed, update tracker
        this.boundaryLastChecked[field.id] = val;

        // If NOT out of boundary
        if (!result) {
          clearTimeout(this.boundaryDelayTimers[field.id]);
          this.$set(this.delayedBoundaryState, field.id, false);
          return false;
        }

        //  If multiple digits (or sum > 9)
        if (!isSingleDigit) {
          clearTimeout(this.boundaryDelayTimers[field.id]);
          this.$set(this.delayedBoundaryState, field.id, true);
          return true;
        }

        // 3. If single digit (or sum is 0-9)
        clearTimeout(this.boundaryDelayTimers[field.id]);

        this.$set(this.delayedBoundaryState, field.id, false);

        this.boundaryDelayTimers[field.id] = setTimeout(() => {
          this.$set(this.delayedBoundaryState, field.id, true);
        }, 2000);

        return false;
      },
      handleLinkApplied(data) {
        this.getDefaultCustomerProfilesByFilter();
        this.$emit('linked-applied', data);

        const fieldId = data?.item?.id;
        if (
          !fieldId ||
          !this.garment?.length ||
          !this.linkedMeasurements?.length
        )
          return;

        const group = this.linkedMeasurements.find((g) =>
          (g.fields || []).some((f) => f?.field?.id === fieldId)
        );
        if (!group) return;

        const rawValue = data.item.selected || '';
        const baseValue =
          rawValue.indexOf('#') >= 0 ? rawValue.split('#')[0] : rawValue;

        const valueMap = {};
        for (const lf of group.fields || []) {
          if (!lf?.field?.id) continue;
          if (group.type === 'options' && lf.fieldOption) {
            valueMap[lf.field.id] = lf.fieldOption.value;
          } else {
            valueMap[lf.field.id] = data.item.selected;
          }
        }

        this.garment.forEach((ele) => {
          ele.form.forEach((el) => {
            if (el.id in valueMap && el !== data.item) {
              if (el.inputType === 'NUMERIC_ALLOWANCE') {
                el.selected = valueMap[el.id];
              } else {
                el.selected = baseValue;
              }
            }
          });
        });
        this.refreshRequired = !this.refreshRequired;
        this.$forceUpdate();
      },
      remountCurrentField() {
        this.showComponent = false;
        this.$nextTick(() => {
          this.showComponent = true;
        });
      },
      async getDefaultProfileNamesByFilter() {
        const vm = this;
        try {
          const filter = {
            garmentId: vm.garmentId,
            data: [],
          };
          vm.garment.forEach((el) => {
            if (el.garmentType && el.manufacturer) {
              filter.data.push({
                garmentTypeId: el.garmentType.id,
                manufacturerId: el.manufacturer.id,
              });
            }
          });
          const resp = await vm.$http.post(
            `/measurement-profile/default/${vm.ongoingCustomer.id}`,
            filter
          );
          vm.defaultNames = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveFullScreenMeasurement() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/fullscreen-style/${vm.$auth.user.sub}`, {
            value: vm.bFullScreenMeasurement,
          });
          const obj = {
            message: 'Setting updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getCustomerProfilesByFilter() {
        const vm = this;
        try {
          const filter = {
            garmentId: vm.garmentId,
            data: [],
          };
          vm.garment.forEach((el) => {
            if (el.garmentType && el.manufacturer) {
              filter.data.push({
                garmentTypeId: el.garmentType.id,
                manufacturerId: el.manufacturer.id,
              });
            }
          });
          const resp = await this.$http.post(
            `/measurement-profile/profile/${vm.ongoingCustomer.id}`,
            filter
          );
          vm.customerProfiles = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getDefaultCustomerProfilesByFilter() {
        const vm = this;
        try {
          const filter = {
            garmentId: vm.garmentId,
            data: [],
          };
          vm.garment.forEach((el) => {
            if (el.garmentType && el.manufacturer) {
              filter.data.push({
                garmentTypeId: el.garmentType.id,
                manufacturerId: el.manufacturer.id,
              });
            }
          });
          const resp = await this.$http.post(
            `/measurement-profile/profile/default/${vm.ongoingCustomer.id}`,
            filter
          );
          vm.defaultProfileFields = resp.data.map((item) => {
            const inputType = item.field.inputType;
            if (inputType === 'MULTI_SELECT') {
              item.selected = vm.setValueMultiselectID(item);
            } else if (inputType === 'SINGLE_SELECT') {
              item.selected = vm.setValueSingleselectID(item);
            } else if (inputType === 'TRIMMING_LIBRARY') {
              item.selected = vm.setValueTrimmingLibrarySelectID(item);
            } else {
              item.selected = item.gtfs.value;
            }
            item.field.selected = item.selected;
            return item;
          });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      isDifferentFromDefault(item) {
        if (item.isTopField) {
          return false;
        }
        const el = this.defaultProfileFields.find(
          (el) => el.field.id === item.id
        );
        if (!el || item.gtfsId === el.gtfs.id) {
          return false;
        }

        if (el.field.inputType === 'MULTI_SELECT') {
          return !compareArray(el.selected, item.selected);
        }

        return el.selected !== item.selected;
      },
      getDefaultField(item) {
        const el = this.defaultProfileFields.find(
          (el) => el.field.id === item.id
        );
        return el.field;
      },
      getDefaultFieldValue(item) {
        const el = this.defaultProfileFields.find(
          (el) => el.field.id === item.id
        );
        return el.selected;
      },
      isUseFitProfiles(manu) {
        if (!this.isMeasurementProfileEnabled) {
          return false;
        }
        const data = this.manufacturerData.find((el) => el.manuId === manu.id);
        manu.isUseFitProfiles = data && data.isUseFitProfiles;
        return data && data.isUseFitProfiles;
      },
      getDefaultName(manufacturer, garmentType) {
        const defaultName = this.defaultNames.find(
          (el) =>
            el.manufacturer.id === manufacturer.id &&
            el.parentGarmentType.id === garmentType.id
        );
        return defaultName ? `${defaultName.name} (Default)` : '';
      },
      checkProfileCompleted(cf) {
        return !cf.form.some((field) => {
          if (!field.required) {
            return false;
          }
          return !this.isValidField(field);
        });
      },
      getFilteredCustomerProfiles(manufacturer, garmentType) {
        return this.customerProfiles.filter(
          (el) =>
            el.manufacturer.id === manufacturer.id &&
            el.parentGarmentType.id === garmentType.id
        );
      },
      checkMeasurementSections() {
        for (const item of this.garment) {
          const form = item.formObj;

          if (!form || !form.toggleSection) {
            continue;
          }

          let sections = [];

          try {
            sections = JSON.parse(form.toggleSection);
          } catch (error) {
            console.error('getMeasurementSections =>', form.toggleSection);
          }
          item.sections = sections;
          if (item.measurementSection) {
            if (typeof item.measurementSection.sectionId == 'number') {
              item.activeSectionId = item.measurementSection.sectionId;
            } else {
              item.activeSectionId = item.sections[0]?.id;
            }
          } else if (sections.length) {
            if (this.activeField && this.activeField?.sectionId) {
              item.activeSectionId = this.activeField.sectionId;
            } else {
              const activeSection = sections[0];
              if (activeSection) {
                this.$set(item, 'activeSectionId', activeSection.id);
              }
            }
          }
        }
        this.refreshRequired = !this.refreshRequired;
      },
      hasMeasurementSections(item) {
        return item.sections && item.sections.length;
      },
      handleClickMeasurementSection(cf, section) {
        if (section.id === cf.activeSectionId) {
          return;
        }
        if (!this.previewMode) {
          this.dataChanged = true;
        }
        if (this.previewMode) {
          let curCf;

          if (this.isMasterMeasurementForm) {
            curCf = this.garment.find(
              (el) =>
                el.garmentType === null &&
                el.manufacturer === null &&
                el.name === 'Master Measurements'
            );
          } else {
            curCf = this.garment.find(
              (el) =>
                el.garmentType &&
                el.manufacturer &&
                el.garmentType.id === cf.garmentType.id &&
                el.manufacturer.id === cf.manufacturer.id
            );
          }
          if (curCf) {
            curCf.activeSectionId = section.id;
          }
          this.refreshRequired = !this.refreshRequired;
          this.$forceUpdate();
          return;
        } else if (this.tryonTemplate) {
          this.handleUpdateSelectedMeasurementForTryonSize(cf, section);
          return;
        } else if (this.templateMode) {
          this.handleUpdateSelectedMeasurementForTemplate(cf, section);
          return;
        } else if (this.isMasterMeasurementForm) {
          this.handleUpdateSelectedMeasurementSectionForMasterForm(cf, section);
          return;
        }
        const curCfImmediate = this.garment.find(
          (el) =>
            el.garmentType &&
            el.manufacturer &&
            el.garmentType.id === cf.garmentType.id &&
            el.manufacturer.id === cf.manufacturer.id
        );
        if (curCfImmediate) {
          _skipSectionApiCall = true;
          this.$set(curCfImmediate, 'activeSectionId', section.id);
          this.refreshRequired = !this.refreshRequired;
          _skipSectionApiCall = false;
        }
        clearTimeout(_sectionSaveTimer);
        _sectionSaveTimer = setTimeout(() => {
          this.handleUpdateSelectedMeasurementSection(cf, section);
        }, 1000);
      },
      async handleUpdateSelectedMeasurementSection(cf, section) {
        const vm = this;
        vm.switchingSection = true;
        try {
          const measurementSectionId = cf.measurementSection.id;
          const resp = await vm.$http.put(
            `/customers/measurement-section/${vm.ongoingCustomer.id}/update/${measurementSectionId}`,
            {
              sectionId: section.id,
            }
          );
          const curCf = vm.garment.find(
            (el) =>
              el.garmentType &&
              el.manufacturer &&
              el.garmentType.id === cf.garmentType.id &&
              el.manufacturer.id === cf.manufacturer.id
          );
          if (curCf) {
            curCf.measurementSection = resp.data;
            // Only sync activeSectionId from API if user hasn't already moved to another tab
            if (curCf.activeSectionId === section.id) {
              const obj = {
                message: `${cf.manufacturer.showName} ${cf.garmentType.name} updated to '${section.name}'`,
                color: 'success',
              };
              vm.$root.openSnackbar(obj);
            }
            vm.refreshRequired = !vm.refreshRequired;
            vm.$forceUpdate();
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.switchingSection = false;
      },
      async handleUpdateSelectedMeasurementSectionForMasterForm(cf, section) {
        const vm = this;
        if (vm.switchingSection) {
          return false;
        }
        vm.switchingSection = true;
        try {
          const resp = await vm.$http.put(
            `/customers/mmf/${vm.ongoingCustomer.id}/update`,
            {
              sectionId: section.id,
            }
          );
          const curCf = vm.garment.find((el) => el.name === 'Master Form');
          if (curCf) {
            curCf.measurementSection.sectionId = section.id;
            curCf.activeSectionId = section.id;
            const obj = {
              message: `Master Form updated to '${section.name}'`,
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.refreshRequired = !vm.refreshRequired;
            vm.$forceUpdate();
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.switchingSection = false;
      },
      async handleUpdateSelectedMeasurementForTryonSize(cf, section) {
        const vm = this;
        if (vm.switchingSection) {
          return false;
        }
        vm.switchingSection = true;
        try {
          if (vm.garment[0].manufacturer) {
            const templateId = vm.templateDetail.id;
            await vm.$http.put(`/tryon-size-template/section/${templateId}`, {
              activeSectionId: section.id,
            });
          } else {
            const templateId =
              vm.templateDetail?.mmfId ||
              (typeof vm.templateDetail.id === 'number'
                ? vm.templateDetail.id
                : undefined);
            await vm.$http.put(
              `/tryon-size-template/mmf/section/${templateId}`,
              {
                activeSectionId: section.id,
              }
            );
          }

          vm.garment[0].activeSectionId = section.id;
          vm.templateDetail.activeSectionId = section.id;
          const obj = {
            message: 'Section is switched',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.refreshRequired = !vm.refreshRequired;
          vm.$forceUpdate();
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.switchingSection = false;
      },
      async handleUpdateSelectedMeasurementForTemplate(cf, section) {
        const vm = this;
        if (vm.switchingSection) {
          return false;
        }
        vm.switchingSection = true;
        try {
          const templateId = vm.templateDetail.id;
          await vm.$http.put(`/measurement-template/section/${templateId}`, {
            activeSectionId: section.id,
          });

          vm.garment[0].activeSectionId = section.id;
          vm.templateDetail.activeSectionId = section.id;
          const obj = {
            message: 'Section is switched',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.refreshRequired = !vm.refreshRequired;
          vm.$forceUpdate();
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.switchingSection = false;
      },
    },
    filters,
  };
</script>
<style lang="scss" scoped src="../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .boundary-error-block {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 12px;
    background: #dfc676;
  }
  .out-of-boundary-icon {
    padding: 4px 6px;
    margin-left: 4px;
    position: relative;
    background-color: transparent !important;

    &::before {
      content: '';
      background-color: #faf3dd;
      opacity: 1;
      // background-color: var(--v-measurementBoundary-base);
      // opacity: 0.22;
    }
  }

  .v-btn-toggle::v-deep .v-btn.v-btn--active {
    color: inherit;
    opacity: 1;
    box-shadow: rgb(0, 0, 0) 0px 7px 7px 3px inset;
    background: #121212 !important;
    pointer-events: none;

    &:hover::before {
      opacity: 0.18 !important;
    }
  }

  .list-measurement-type::v-deep {
    margin: 2px 0 -2px 0;
  }

  .manf-name {
    width: fit-content;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin: 0 0 1px 1px;
  }

  .v-text-field--solo-flat.v-input--dense::v-deep i {
    margin-top: 0;
  }

  .container-right {
    .v-card__title.headline {
      font-weight: 300;
    }
    .v-input::v-deep {
      input {
        font-size: 1rem;
      }
    }
  }

  .select-list::v-deep {
    .v-list-item {
      border-radius: 3px !important;

      &::before {
        border-radius: 3px !important;
      }
    }

    i {
      color: rgba(0, 0, 0, 0.5);
    }

    // .selected {
    //   background: $highlight-background-color !important;
    //   // border-left: 6px solid var(--v-primary-base);
    //   outline: thin solid var(--v-primary-base);

    //   &::before {
    //     background: transparent !important;
    //     opacity: 0 !important;
    //   }
    //   i {
    //     opacity: 0.8 !important;
    //     color: #000;
    //   }
    // }
  }

  .measurement-profile-field {
    width: 150px;
    text-align: left;
    right: 0;
    top: 8px;
  }

  // .other-profile-field {
  //margin-left: -20px;
  // }
  // .zoomed {
  //   zoom: 140%;
  //   * {
  //     -webkit-text-size-adjust: none;
  //   }
  // }
  .profile-blue {
    max-width: min-content;
    padding: 6px 7px;
    font-size: 0.9rem;
    background: #e8faff;
    border-radius: 6px;
    color: rgb(70, 140, 152) !important;
  }

  .required-label {
    position: relative;
    overflow: visible;
  }

  .required-complete-gradient {
    position: absolute;
    left: calc(100% - 10px);
    top: 2px;
    bottom: 2px;
    width: 52px;
    background: linear-gradient(to right, transparent, rgba(76, 175, 80, 0.38));
    border-radius: 4px;
    pointer-events: none;
    z-index: 0;
  }

  .req-gradient-enter-active,
  .req-gradient-leave-active {
    transition:
      opacity 0.45s ease,
      transform 0.45s ease;
  }
  .req-gradient-enter,
  .req-gradient-leave-to {
    opacity: 0;
    transform: translateX(10px);
  }
  .req-gradient-enter-to,
  .req-gradient-leave {
    opacity: 1;
    transform: translateX(0);
  }

  .required-icon-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .required-icon-wrap::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    transform: translate(-50%, -50%) scale(0);
    opacity: 0;
    pointer-events: none;
    z-index: -1;
  }

  @keyframes pulse-success {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }

  @keyframes pulse-error {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }

  .pulse-success::after {
    background: rgba(102, 187, 106, 0.75);
    animation: pulse-success 1.5s ease-out forwards;
  }

  .pulse-error::after {
    background: rgba(239, 83, 80, 0.75);
    animation: pulse-error 1.5s ease-out forwards;
  }
</style>
