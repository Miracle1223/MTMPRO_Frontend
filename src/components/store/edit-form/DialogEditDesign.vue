<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="1185"
    :fullscreen="bFullScreenStyle || $vuetify.breakpoint.smAndDown"
    @keydown.esc="handleDone({ loading: true })"
    no-click-animation
  >
    <v-card id="design-modal">
      <v-toolbar dark color="grey darken-4" elevation="0" height="46">
        <v-toolbar-title
          v-if="!templateMode && $vuetify.breakpoint.smAndUp"
          class="white--text"
          :class="{ 'ml-3': $vuetify.breakpoint.mdAndUp }"
        >
          <span v-if="garment && garment.form && garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span
            v-else-if="
              garment && garment.form && garment.form.compositeGarmentType
            "
          >
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else>
            {{ garment ? garment.garmentTypeName : null }}
          </span>
          <span v-if="previewMode">Style Preview</span>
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
            <div v-if="garment && garment.garmentNumber">
              {{ garment.garmentNumber }}
            </div>
            <div v-else class="font-italic">No garment number</div>
          </v-card-text>
        </v-sheet>
        <v-spacer></v-spacer>
        <!-- Autosave -->
        <div
          class="autosave mr-4"
          v-if="!templateMode && !previewMode && $vuetify.breakpoint.smAndUp"
          v-show="linearLoading == 0"
        >
          All changes are saved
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
            <v-btn
              dark
              depressed
              v-bind="attrs"
              v-on="on"
              class="mr-2"
              id="styleFormSettings"
            >
              <v-icon left size="15">mdi-cog</v-icon>
              Settings
            </v-btn>
          </template>
          <v-card flat>
            <v-card-text class="font-weight-bold">
              Style Form Settings
            </v-card-text>
            <v-card-text class="pt-2 pb-8">
              <div>
                <v-switch
                  color="primary darken-1"
                  class="ma-0 pa-0 options-switch"
                  dense
                  inset
                  hide-details
                  v-model="bAutoNextStyle"
                  @change="saveAutoNextStyle"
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
                  v-model="bFullScreenStyle"
                  @change="saveFullScreenStyle"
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
          :loading="handleDoneLoading"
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
        <v-col class="col-12 col-sm-5 col-md-5 container-left design">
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
            <v-list
              class="py-0 pb-7"
              flat
              v-for="(cf, cfIndex) in filteredChildFields"
              :key="cf.header"
            >
              <!--sticky header-->
              <v-card-title
                class="stickyHeader"
                :class="
                  $vuetify.breakpoint.xsOnly && !isIos
                    ? 'pl-6 pr-3'
                    : $vuetify.breakpoint.xsOnly && isIos
                    ? 'px-6'
                    : $vuetify.breakpoint.smOnly && !isIos
                    ? 'pl-4 pr-3'
                    : $vuetify.breakpoint.smOnly && isIos
                    ? 'px-4'
                    : $vuetify.breakpoint.mdAndUp && !isIos
                    ? 'px-l pr-4'
                    : $vuetify.breakpoint.mdAndUp && isIos
                    ? 'px-6'
                    : 'pl-6 pr-4'
                "
              >
                <!-- gap, not a margin on the line: the line is a shared
                     component and the card and shortcut tiles set their own
                     spacing. -->
                <div class="d-flex flex-column" style="min-width: 0; gap: 4px">
                  <!-- A div, not a span: editform.scss styles `.stickyHeader
                       span` at 0.8em with a 25px left margin, which shrank this
                       title and pushed it out of line with the row below. -->
                  <div>
                    {{
                      cf.header === 'design photos' ? 'style photos' : cf.header
                    }}
                    {{ cf.header === 'fabric' && secondFabric ? '1' : '' }}
                  </div>
                  <!-- Same line the garment card shows: which template this
                       part's values last came from. Keyed by section header,
                       which for part sections is the garment type name. -->
                  <applied-template-line
                    v-if="appliedTemplateBySection[cf.header]"
                    :name="appliedTemplateBySection[cf.header]"
                  />
                </div>

                <v-spacer></v-spacer>

                <!-- fabric button -->
                <v-btn
                  v-if="
                    cf.header === 'fabric' &&
                    !templateMode &&
                    !previewMode &&
                    !searchFields &&
                    !secondFabric &&
                    !checkForm &&
                    garment.fabricCount > 1
                  "
                  @click="secondFabric = !secondFabric"
                  small
                  style="margin-top: -1px"
                  plain
                >
                  <v-icon size="15" class="mr-1" left>mdi-plus</v-icon>
                  Add Second Fabric
                </v-btn>

                <!-- fabric button -->
                <v-btn
                  v-if="
                    cf.header === 'fabric 2' &&
                    !templateMode &&
                    !previewMode &&
                    !searchFields &&
                    !thirdFabric &&
                    !checkForm &&
                    garment.fabricCount === 3
                  "
                  @click="thirdFabric = !thirdFabric"
                  small
                  plain
                  style="margin-top: -1px"
                >
                  <v-icon size="15" class="mr-1" left>mdi-plus</v-icon>
                  Add Third Fabric
                </v-btn>

                <!-- remove button -->
                <v-btn
                  text
                  @click="secondFabric = !secondFabric"
                  v-if="
                    cf.header === 'fabric 2' &&
                    !templateMode &&
                    !previewMode &&
                    !searchFields &&
                    !checkForm &&
                    secondFabric &&
                    !thirdFabric
                  "
                  class="error--text"
                  small
                  style="margin-top: -7px"
                >
                  <v-icon color="error" size="15" class="mr-1">
                    mdi-trash-can-outline
                  </v-icon>
                  Remove Fabric 2
                </v-btn>

                <!-- remove button -->
                <v-btn
                  text
                  @click="thirdFabric = !thirdFabric"
                  v-if="
                    cf.header === 'fabric 3' &&
                    !templateMode &&
                    !previewMode &&
                    !searchFields &&
                    !checkForm &&
                    thirdFabric
                  "
                  class="error--text"
                  small
                  style="margin-top: -7px"
                >
                  <v-icon color="error" size="15" class="mr-1">
                    mdi-trash-can-outline
                  </v-icon>
                  Remove Fabric 3
                </v-btn>

                <!-- template menu -->
                <v-menu
                  left
                  offset-y
                  transition="slide-y-transition"
                  max-width="300px"
                  v-if="
                    cf.header !== 'garment Info' &&
                    cf.header !== 'fabric' &&
                    cf.header !== 'fabric 2' &&
                    cf.header !== 'fabric 3' &&
                    cf.header !== 'design photos' &&
                    !templateMode &&
                    !previewMode &&
                    !searchFields &&
                    !checkForm
                  "
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      v-bind="attrs"
                      v-on="on"
                      id="template-button"
                      class="template-menu-btn"
                    >
                      <v-icon left>mdi-menu-down</v-icon>
                      Templates
                    </v-btn>
                  </template>
                  <v-card flat v-if="templates && templates.length">
                    <div>
                      <form autocomplete="off">
                        <v-text-field
                          v-model="searchTemplates"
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
                      class="padded scrollable custom-scroll"
                      style="max-height: 306px"
                    >
                      <v-list-item
                        class="pl-4 pr-10"
                        v-for="(template, index) in sortedTemplates"
                        v-show="template.garmentType.name === cf.header"
                        :key="index"
                        @click="selectedTemplate(template)"
                      >
                        <v-list-item-title>
                          {{ template.name }}
                        </v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-card>
                  <v-sheet v-else class="py-1">
                    <v-card-text>
                      <div>
                        <img
                          src="/loading.png"
                          style="height: 200px; width: auto"
                        />
                      </div>
                      <v-card-title class="pa-0">
                        Design Garments Faster
                      </v-card-title>
                      <div>
                        Create a style template in the settings to preload your
                        most popular styles and apply them here.
                      </div>
                      <div class="mt-2 mb-2" v-if="!$auth.isStoreUser">
                        <router-link
                          :to="'/settings?tab=templates'"
                          target="_blank"
                          class="underline"
                        >
                          Click here to create a template
                        </router-link>
                        <v-icon size="16" color="grey" class="ml-1">
                          mdi-open-in-new
                        </v-icon>
                      </div>
                      <div v-else class="mt-2">
                        Ask your administrator to add a style template to get
                        started.
                      </div>
                    </v-card-text>
                  </v-sheet>
                </v-menu>
              </v-card-title>

              <!--LIST ITEM-->
              <!-- <transition-group tag="div"> -->
              <!-- name="field"  -->
              <template v-for="cfsubitem in cf.form">
                <!-- property added in childFields to determine if field matches search condition -->
                <template v-if="cfsubitem.toShow">
                  <!-- <transition :key="cfsubitem.tid" :name="cfsubitem.logic ? 'field' : 'none'"> -->
                  <v-list-item
                    class="d-block"
                    :class="[
                      cfsubitem.tid === item ? 'active-form-item' : '',
                      !isValidField(cfsubitem) &&
                      cfsubitem.required &&
                      checkForm == true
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

                      cfsubitem.inputType === 'SECTION' ? 'section-header' : '',
                    ]"
                    @click="selectedItem(cfsubitem)"
                    :key="cfsubitem.id + cfsubitem.name"
                    :disabled="
                      cfsubitem.inputType == 'SECTION' ||
                      cfsubitem.inputType == 'FIXED_VALUE' ||
                      cfsubitem.isReadonlyField
                    "
                    :ripple="false"
                    :ref="'scroll-to-' + cfsubitem.tid"
                  >
                    <!-- field content -->
                    <div class="d-flex">
                      <!-- Required field error color div -->
                      <v-slide-x-transition>
                        <div
                          v-if="
                            !isValidField(cfsubitem) &&
                            cfsubitem.required &&
                            checkForm == true
                          "
                          class="check-error-block"
                        ></div>
                      </v-slide-x-transition>
                      <v-list-item-content class="align-self-start">
                        <div
                          class="text-capitalize label"
                          :class="
                            cfsubitem.inputType == 'SECTION'
                              ? 'v-card__subtitle caps pt-8 pl-0 pb-0 pr-0'
                              : cfsubitem.inputType == 'FIXED_VALUE' ||
                                cfsubitem.isReadonlyField
                              ? 'grey--text'
                              : !isValidField(cfsubitem) &&
                                cfsubitem.required &&
                                cfsubitem.selected !== 0 &&
                                checkForm == true
                              ? 'error--text'
                              : ''
                          "
                        >
                          <span
                            :class="{ 'mr-1': cfsubitem.status === 'draft' }"
                          >
                            <template v-if="isFabricHeader(cf.header)">
                              {{ cfsubitem.name | updateFabricName }}
                            </template>
                            <template v-else>{{ cfsubitem.name }}</template>
                            <span v-if="cfsubitem.required" class="asterisk">
                              *
                            </span>
                          </span>
                          <ItemListChip
                            v-if="cfsubitem.status === 'draft'"
                            name="Draft Preview"
                            color="draft"
                          />
                          <!-- <div
                                v-if="cfsubitem.inputType == 'SECTION'"
                                class="d-flex ml-auto"
                              >
                                <v-icon color="grey lighten-1" size="20"
                                  >mdi-plus</v-icon
                                >
                                <v-icon color="grey ">mdi-chevron-up</v-icon>
                              </div> -->
                        </div>
                      </v-list-item-content>
                      <!-- <v-divider v-if="cfsubitem.inputType !== 'SECTION'" vertical style="border-color:#f1f1f1"></v-divider> -->

                      <!-- Field Value -->
                      <v-list-item-content
                        v-if="cfsubitem.inputType !== 'SECTION'"
                        :style="
                          $vuetify.breakpoint.smOnly ? 'max-width: 45%' : ''
                        "
                        :class="
                          cfsubitem.inputType == 'FIXED_VALUE'
                            ? 'align-self-end'
                            : 'align-self-start'
                        "
                      >
                        <span
                          v-if="
                            cfsubitem.inputType === 'IMAGE' &&
                            cfsubitem.selected
                          "
                        >
                          <v-icon
                            size="18"
                            class="checkbox-marker"
                            :class="{ 'float-right': $vuetify.breakpoint.xs }"
                          >
                            mdi-checkbox-marked-outline
                          </v-icon>
                        </span>
                        <span
                          class="form-value"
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
                          class="form-value"
                          v-else-if="cfsubitem.inputType == 'FIXED_VALUE'"
                        >
                          {{ cfsubitem | isSelected }}
                        </span>
                        <span
                          class="form-value"
                          v-else-if="cfsubitem.inputType != 'TEXT'"
                        >
                          {{ cfsubitem | isSelected }}
                        </span>
                        <span
                          v-else
                          v-html="cfsubitem.selected"
                          class="form-value"
                        ></span>
                      </v-list-item-content>
                      <v-list-item-action
                        class="my-0 ml-1 mr-n4"
                        v-if="
                          templateMode &&
                          cfsubitem.inputType !== 'SECTION' &&
                          cfsubitem.inputType !== 'FIXED_VALUE'
                        "
                      >
                        <v-btn
                          icon
                          small
                          @click.stop="toggleFieldLock(cfsubitem)"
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
            </v-list>
          </div>
        </v-col>

        <!-- Right Container -->
        <v-col class="container-right col-md-7 custom-scroll white">
          <div v-if="selectedChildElement">
            <!--field card-->
            <v-fade-transition hide-on-leave>
              <v-card
                :key="selectedChildElement.name"
                flat
                class="pa-0"
                :class="
                  $vuetify.breakpoint.xs
                    ? 'ma-0 rounded-0'
                    : $vuetify.breakpoint.sm
                    ? 'mt-5 mx-5 pl-8 pr-0'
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
                        v-if="
                          selectedChildElement.header === 'fabric' ||
                          selectedChildElement.header === 'fabric 2' ||
                          selectedChildElement.header === 'fabric 3'
                        "
                        class="text-capitalize"
                        :key="selectedChildElement.name"
                      >
                        {{ selectedChildElement.name | updateFabricName }}
                      </div>
                      <div
                        v-else
                        class="text-capitalize"
                        :key="selectedChildElement.name"
                      >
                        {{ selectedChildElement.name }}
                      </div>
                    </v-card-title>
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
                              selectedChildElement.mfCode != ''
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
                  v-if="
                    selectedChildElement.hint &&
                    isShowHint(selectedChildElement)
                  "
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
                    :unit="
                      selectedChildElement.header == 'fabric'
                        ? fabric_unit
                        : fabric_unit2
                    "
                    @update="updateItem"
                    @beforeExit="saveIndividual"
                    @focus="istaf = true"
                    @blur="istaf = false"
                    :showManuCode="
                      (garment && garment.showManuCode) || showManuCode
                    "
                    @next="nextItem()"
                    :showName="
                      garment && garment.form && garment.form.manufacturer
                        ? garment.form.manufacturer.showName
                        : ''
                    "
                    @update-option="
                      refreshRequired = !refreshRequired;
                      $forceUpdate();
                    "
                    :search="search"
                    :bTemplate="templateMode"
                    :bAutoNext="bAutoNextStyle"
                    :isMobile="isMobile"
                    :isIos="isIos"
                    :measurementUnit="measurementUnit"
                    :garment="garment"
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
      :garmentData="childFields"
      @continueAddTemplateValues="continueAddTemplateValues"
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
  import { isMisplacedUploadUrl } from '@/utils/fabricImage';
  import AppliedTemplateLine from '@/components/utility/AppliedTemplateLine';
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
  import EditDesignSelectDate from '@/components/store/edit-form/child-fields/Date.vue';
  import EditDesignFabricSourceInput from '@/components/store/edit-form/child-fields/FabricSourceInput.vue';
  import EditDesignSingleLineTextFieldUnit from '@/components/store/edit-form/child-fields/TextSingleLineUnit.vue';
  import DialogApplyTemplate from '@/components/store/order/DialogApplyTemplate.vue';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import {
    isNullish,
    getAllowance,
    filterSectionFields,
    SECOND_FABRIC,
    THIRD_FABRIC,
    isHideFixed,
    clearWriteInCache,
  } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    checkVisibleFields,
    isVisibleFieldForForm,
  } from '@/utils/logicUtils';
  import _ from 'lodash';
  import { mapGetters } from 'vuex';
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';
  import EditTrimmingSelectField from './child-fields/SelectTrimming.vue';

  export default {
    name: 'EditDesignModal',
    mixins: [mixin, checkApp],
    props: {
      activator: String,
      customerName: String,
      garment: {
        type: Object,
        default: () => {},
      },
      fields: {
        type: Object,
        default: () => {},
      },
      previewMode: {
        type: Boolean,
        default: false,
      },
      activeField: {
        type: Object,
        default: null,
      },
      templateMode: {
        type: Boolean,
        default: false,
      },
      templateDetail: {
        type: Object,
        default: () => {},
      },
      templates: {
        type: Array,
        default: () => [],
      },
      fabricSources: {
        type: Array,
        default: () => [],
      },
      trimmingLibraries: {
        type: Array,
        default: () => [],
      },
    },
    components: {
      AppliedTemplateLine,
      EditDesignAlterationField,
      EditDesignSelectField,
      EditTrimmingSelectField,
      EditDesignMultipleSelectField,
      EditDesignSingleLineTextField,
      EditDesignTextArea,
      EditDesignUploadPhoto,
      EditDesignSelectBoolean,
      EditDesignSelectNumeric,
      EditDesignSelectDate,
      DialogApplyTemplate,
      DialogGallery,
      EditDesignFabricSourceInput,
      EditDesignSingleLineTextFieldUnit,
      EditDesignSelectNumericAllowance,
      EditDesignSelectNumericTryOn,
      ItemListChip,
    },
    data() {
      return {
        checkForm: false,
        checkFormChanged: false,
        requiredShake: false,
        requiredIconPulse: null,
        requiredReady: false,
        isOpen: false,
        item: null,
        selectedChildElement: null,
        isComponent: null,
        handleDoneLoading: false,
        showComponent: true,
        tcounter: 0,
        linearLoading: 0,
        istaf: false,
        templateData: [],
        templateGarmentName: null,
        searchFields: '',
        searchTemplates: '',
        // Templates applied while this dialog is open, keyed by garment type
        // name. The garment prop's appliedTemplates only refreshes when the
        // parent re-fetches, so in-dialog applies overlay it until then.
        appliedTemplateOverrides: {},
        useTemplate: false,
        displaySearchHint: true,
        fabric_unit: 0,
        fabric_unit2: 0,
        fabric_unit3: 0,
        refreshRequired: false,
        secondFabric: false,
        thirdFabric: false,
        secondFabricObj: _.cloneDeep(SECOND_FABRIC),
        thirdFabricObj: _.cloneDeep(THIRD_FABRIC),
        hasFocus: false,
        showManuCode: true,
        bAutoNextStyle: true,
        bFullScreenStyle: false,
        isClearAll: false,
        search: '',
        dataChanged: false,
        fabricDataChanged: false,
        manufacturerData: null,
        firstFabric: null,
        fabric: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric2: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric3: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
      };
    },
    watch: {
      // A different garment means a different applied-template history; the
      // overrides from the previous one must not bleed into it.
      garment() {
        this.appliedTemplateOverrides = {};
      },
      activeField: {
        handler(field) {
          if (field) {
            let foundField = null;
            for (const group of this.filteredChildFields) {
              foundField = group.form.find((f) => f.id === field.id);
              if (foundField) break;
            }

            if (foundField && foundField.tid) {
              this.item = foundField.tid;
            }
          }
        },
        immediate: true,
      },
      item(index) {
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
    },
    mounted() {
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
      ...mapGetters({
        storeId: 'storeId',
        isLogicField: 'isLogicField',
        isGalleryEnabled: 'isGalleryEnabled',
      }),
      filteredChildFields() {
        return this.childFields.filter((cf) => {
          return (
            cf.form.filter((cfsubitem) => {
              return cfsubitem.toShow;
            }).length > 0
          );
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
      /**
       * Applied template name per section header. Stored entries carry ids
       * only, so names resolve through the templates prop - the same list the
       * section's Templates menu draws from, and it keys by garment type name
       * exactly like that menu's filter.
       */
      appliedTemplateBySection() {
        const bySection = {};
        let entries = [];
        try {
          entries = JSON.parse(this.garment?.appliedTemplates || '[]');
        } catch (e) {
          entries = [];
        }
        entries.forEach((entry) => {
          const template = (this.templates || []).find(
            (t) => t.id === entry.templateId
          );
          if (template && template.garmentType) {
            bySection[template.garmentType.name] = template.name;
          }
        });
        return { ...bySection, ...this.appliedTemplateOverrides };
      },
      sortedTemplates() {
        let filteredArray = this.templates;
        if (this.searchTemplates) {
          const lowerSearchString = this.searchTemplates.toLowerCase();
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
      childFields() {
        // touch reactive toggle
        this.refreshRequired;

        const vm = this;

        // ---------- local helpers (scoped; no external behavior change) ----------
        const bySortOrder = (a, b) => a.sortOrder - b.sortOrder;

        const hideWrapAndDraft = (field) => {
          if (field.inputType === 'WRAP_SECTION') return false; // always hide
          if (field.status === 'draft') return vm.previewMode; // drafts only in preview
          return true;
        };

        const hideDraftItemsInOptions = (field) => {
          if (!Array.isArray(field.options)) return;
          field.options = field.options.filter((opt) =>
            opt?.status === 'draftItem' ? vm.previewMode : true
          );
        };

        const includeExtraFabricsIfAllowed = (arr) => {
          if (vm.garment?.isAllowFabric) {
            if (vm.secondFabric) arr.push(...secondFabricForm);
            if (vm.thirdFabric) arr.push(...thirdFabricForm);
          } else {
            arr = arr.filter((el) => el.header !== 'fabric');
          }
          return arr;
        };

        const maybeHideFabricLength = (arr, header) => {
          const fs = arr.find(
            (el) => el.header === header && el.name === 'source'
          );
          if (fs && !vm.checkLengthField(fs)) {
            return arr.filter(
              (el) => !(el.header === header && el.name === 'fabric length')
            );
          }
          return arr;
        };

        const stripByStoreFlags = (arr) => {
          // manufacturer supplier only (hide fabric source if neither CMT nor manufacturer-ordered fabrics)
          if (
            vm.garment &&
            !vm.garment.hasCMTFabrics &&
            !vm.garment.hasManufacturerOrderedFabrics
          ) {
            arr = arr.filter(
              (el) =>
                !(
                  el.type === 'BOOKEND_DESIGN_TOP' &&
                  el.name === 'source' &&
                  el.header.includes('fabric')
                )
            );
          }
          // hide collection/description/composition/length by store flags
          if (!vm.hasCollectionField) {
            arr = arr.filter(
              (el) =>
                !(
                  el.type === 'BOOKEND_DESIGN_TOP' &&
                  el.name === 'collection' &&
                  el.header.includes('fabric')
                )
            );
          }
          if (!vm.hasDescriptionField) {
            arr = arr.filter(
              (el) =>
                !(
                  el.type === 'BOOKEND_DESIGN_TOP' &&
                  el.name === 'description' &&
                  el.header.includes('fabric')
                )
            );
          }
          if (!vm.hasCompositionField) {
            arr = arr.filter(
              (el) =>
                !(
                  el.type === 'BOOKEND_DESIGN_TOP' &&
                  el.name === 'composition' &&
                  el.header.includes('fabric')
                )
            );
          }
          if (!vm.hasLengthField) {
            arr = arr.filter(
              (el) =>
                !(
                  el.type === 'BOOKEND_DESIGN_TOP' &&
                  el.name === 'fabric length' &&
                  el.header.includes('fabric')
                )
            );
          }
          return arr;
        };

        const applySearchAndCheckForm = (arr) => {
          if (vm.searchFields) {
            const q = vm.searchFields.toLowerCase();
            arr.forEach((f) => {
              f.toShow =
                f.name.toLowerCase().includes(q) || f.inputType === 'SECTION';
            });
          } else {
            arr.forEach((f) => {
              if (!vm.checkFormChanged && vm.checkForm) return;
              f.toShow = true;
            });
          }

          // hide fixed unless explicitly allowed
          arr.forEach((f) => {
            if (!f.toShow) return;
            f.toShow = f.inputType !== 'FIXED_VALUE' || !isHideFixed(f);
          });

          // checkForm mode: only show invalid required fields unless checkFormChanged is false
          if (vm.checkForm) {
            arr.forEach((f) => {
              if (!f.toShow) return;
              if (!vm.isValidField(f)) {
                f.toShow = true;
              } else if (vm.checkFormChanged) {
                f.toShow = false;
              }
            });
          }
        };

        const groupByHeader = (arr) => {
          return arr.reduce((acc, curr) => {
            const i = acc.findIndex((t) => t.header === curr.header);
            if (i < 0) acc.push({ header: curr.header, form: [curr] });
            else acc[i].form.push(curr);
            return acc;
          }, []);
        };

        const applyTemplateToFlatDesignOptions = (flat) => {
          if (!(vm.templateData && vm.templateData.length && vm.useTemplate))
            return;
          flat.forEach((mapel) => {
            vm.templateData.forEach((tempsel) => {
              if (tempsel.field.id !== mapel.id) return;
              mapel.isReadonlyField = tempsel.isReadonlyField;

              if (!vm.isClearAll && (!tempsel.value || tempsel.value === '#'))
                return;

              if (mapel.inputType === 'MULTI_SELECT') {
                const values = tempsel.value.split(',');
                const selected = [];
                mapel.options.forEach((opt) => {
                  if (values.includes(opt.value)) selected.push(opt.id);
                });
                mapel.selected = selected;
                if (tempsel.writeInContent) {
                  let wrData = [];
                  try {
                    wrData = JSON.parse(tempsel.writeInContent) || [];
                  } catch (e) {
                    wrData = [];
                  }
                  mapel.options.forEach((opt) => {
                    const wrItem = wrData.find((w) => w.oId === opt.id);
                    if (wrItem) {
                      opt.writeInContent = wrItem.writeInContent;
                    }
                  });
                }
              } else if (mapel.inputType === 'SINGLE_SELECT') {
                const values = tempsel.value.split();
                const selected = [];
                mapel.options.forEach((opt) => {
                  if (values.includes(opt.value)) selected.push(opt.id);
                });
                mapel.selected = selected[0];
                if (selected.length > 0 && tempsel.writeInContent) {
                  const selectedOption = mapel.options.find(
                    (opt) => opt.id === selected[0]
                  );
                  if (selectedOption) {
                    selectedOption.writeInContent = tempsel.writeInContent;
                  }
                }
              } else if (mapel.inputType === 'TRIMMING_LIBRARY') {
                const selectedOption = mapel.libraryOptions.find(
                  (opt) => opt.id == tempsel.value
                );
                mapel.selected = selectedOption ? selectedOption.id : undefined;
                if (selectedOption && tempsel.writeInContent) {
                  selectedOption.writeInContent = tempsel.writeInContent;
                }
              } else if (mapel.inputType === 'NUMERIC_ALLOWANCE') {
                const arr = getAllowance(tempsel.value);
                const org = getAllowance(mapel.selected);
                if (arr[0] || vm.isClearAll) org[0] = arr[0];
                if (arr[1] || vm.isClearAll) org[1] = arr[1];
                mapel.selected = `${org[0]}#${org[1]}`;
              } else {
                mapel.selected = tempsel.value;
              }
            });
          });
          vm.useTemplate = false;
        };

        const applyTemplateToGroupedOptions = (groups) => {
          if (!(vm.templateData && vm.templateData.length && vm.useTemplate))
            return;
          groups.forEach((g) => {
            if (g.header !== vm.templateGarmentName) return;
            g.form.forEach((mapel) => {
              vm.templateData.forEach((tempsel) => {
                if (tempsel.field.id !== mapel.id) return;
                mapel.isReadonlyField = tempsel.isReadonlyField;

                if (!vm.isClearAll && (!tempsel.value || tempsel.value === '#'))
                  return;

                if (mapel.inputType === 'MULTI_SELECT') {
                  const values = tempsel.value.split(',');
                  const selected = [];
                  mapel.options.forEach((opt) => {
                    if (values.includes(opt.value)) selected.push(opt.id);
                  });
                  mapel.selected = selected;
                  if (tempsel.writeInContent) {
                    let wrData = [];
                    try {
                      wrData = JSON.parse(tempsel.writeInContent) || [];
                    } catch (e) {
                      wrData = [];
                    }
                    mapel.options.forEach((opt) => {
                      const wrItem = wrData.find((w) => w.oId === opt.id);
                      if (wrItem) {
                        opt.writeInContent = wrItem.writeInContent;
                      }
                    });
                  }
                } else if (mapel.inputType === 'SINGLE_SELECT') {
                  const values = tempsel.value.split();
                  const selected = [];
                  mapel.options.forEach((opt) => {
                    if (values.includes(opt.value)) selected.push(opt.id);
                  });
                  mapel.selected = selected[0];
                  if (selected.length > 0 && tempsel.writeInContent) {
                    const selectedOption = mapel.options.find(
                      (opt) => opt.id === selected[0]
                    );
                    if (selectedOption) {
                      selectedOption.writeInContent = tempsel.writeInContent;
                    }
                  }
                } else if (mapel.inputType === 'TRIMMING_LIBRARY') {
                  const selectedOption = mapel.libraryOptions.find(
                    (opt) => opt.id == tempsel.value
                  );
                  mapel.selected = selectedOption
                    ? selectedOption.id
                    : undefined;
                  if (selectedOption && tempsel.writeInContent) {
                    selectedOption.writeInContent = tempsel.writeInContent;
                  }
                } else if (mapel.inputType === 'NUMERIC_ALLOWANCE') {
                  const arr = getAllowance(tempsel.value);
                  const org = getAllowance(mapel.selected);
                  if (arr[0] || vm.isClearAll) org[0] = arr[0];
                  if (arr[1] || vm.isClearAll) org[1] = arr[1];
                  mapel.selected = `${org[0]}#${org[1]}`;
                } else {
                  mapel.selected = tempsel.value;
                }
              });
            });
          });
          vm.useTemplate = false;
        };

        const applyLogicVisibilityAndFilterSections = (group) => {
          if (!vm.isLogicField) return;
          const fields = [...group.form];
          fields.forEach((f) => (f.isVisible = true));
          group.form.forEach((f) => {
            f.isVisible = isVisibleFieldForForm(vm.isLogicField, f, group.form);
          });
          checkVisibleFields(fields);
          group.form = group.form.filter((f) => f.isVisible);
          if (vm.searchFields || vm.checkForm) {
            group.form = filterSectionFields(group.form);
          }
        };

        const assignTids = (groups) => {
          let tcounter = 0;
          groups.forEach((g) => {
            g.form.forEach((f) => {
              f.tid =
                f.inputType === 'SECTION' ||
                f.inputType === 'FIXED_VALUE' ||
                f.isReadonlyField
                  ? -1
                  : tcounter++;
            });
          });
          vm.tcounter = tcounter;
          vm.checkFormChanged = false;
        };

        // ---------- prep fabric forms ----------
        const secondFabricForm = [...vm.secondFabricObj.form].sort(bySortOrder);
        const thirdFabricForm = [...vm.thirdFabricObj.form].sort(bySortOrder);

        // ---------- SINGLE GARMENT ----------
        const isSingle =
          (vm.garment &&
            Object.keys(vm.garment).length &&
            vm.fields.garmentType &&
            vm.fields.garmentType.childFields.length) ||
          ((vm.templateMode || vm.previewMode || vm.templateData) &&
            vm.fields &&
            vm.fields.garmentType);

        if (isSingle) {
          // base fields
          let fields = [...vm.fields.garmentType.childFields].filter(
            hideWrapAndDraft
          );

          fields.forEach(hideDraftItemsInOptions);

          // add/remove fabrics
          fields = includeExtraFabricsIfAllowed(fields);

          // conditionally hide "fabric length" for fabric 1/2/3
          fields = maybeHideFabricLength(fields, 'fabric');
          fields = maybeHideFabricLength(fields, 'fabric 2');
          fields = maybeHideFabricLength(fields, 'fabric 3');

          // strip by store flags (collection/desc/composition/length and source)
          fields = stripByStoreFlags(fields);

          // set required flags for fabric fields
          vm.checkFabricRequiredFields(fields);

          // search & check-form visibility toggles
          applySearchAndCheckForm(fields);

          // bookend top (exclude some names)
          const filteredBT = fields.filter(
            (el) =>
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name !== 'garment number' &&
              el.name !== 'expected by' &&
              el.name !== 'priority' &&
              el.name !== 'last order'
          );
          const actualBT = groupByHeader(filteredBT);

          // design options (flat list)
          const filteredCf = fields.filter((el) => el.type === 'DESIGN_OPTION');

          // apply template to flat design options, if any
          applyTemplateToFlatDesignOptions(filteredCf);

          // bookend bottom
          const filteredBB = fields.filter(
            (el) => el.type === 'BOOKEND_DESIGN_BOTTOM'
          );
          const actualBB = groupByHeader(filteredBB);

          // wrap design options into a group if needed
          const actualCf =
            filteredCf.length || !vm.searchFields || !vm.checkForm
              ? [{ header: vm.fields.garmentType.name, form: filteredCf }]
              : [];

          // assemble output
          const output = actualBT.concat(actualCf, actualBB);

          // logic visibility + section filtering per group
          output.forEach(applyLogicVisibilityAndFilterSections);

          // assign tids, finalize
          assignTids(output);
          return output;
        }

        // ---------- COMPOSITE GARMENT ----------
        const isComposite =
          (vm.garment &&
            Object.keys(vm.garment).length &&
            vm.fields.compositeGarmentType &&
            vm.fields.compositeGarmentType.garmentTypeData.length) ||
          (vm.templateData &&
            vm.fields &&
            vm.fields.compositeGarmentType &&
            vm.fields.compositeGarmentType.garmentTypeData.length);

        if (isComposite) {
          const { garmentTypeData } = vm.fields.compositeGarmentType;

          // top bookends come from the first garment’s childFields
          let filteredBT = [...(garmentTypeData[0].childFields || [])].filter(
            hideWrapAndDraft
          );

          filteredBT.forEach(hideDraftItemsInOptions);

          // add/remove fabrics
          filteredBT = includeExtraFabricsIfAllowed(filteredBT);

          // strip by store flags
          filteredBT = stripByStoreFlags(filteredBT);

          // required flags for fabric
          vm.checkFabricRequiredFields(filteredBT);

          // keep only bookend top (and allowed names)
          filteredBT = filteredBT.filter(
            (el) =>
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name !== 'garment number' &&
              el.name !== 'expected by' &&
              el.name !== 'priority' &&
              el.name !== 'last order'
          );

          // search & checkform for top bookends
          if (vm.searchFields) {
            const q = vm.searchFields.toLowerCase();
            filteredBT.forEach((el) => {
              el.toShow =
                el.name.toLowerCase().includes(q) || el.inputType === 'SECTION';
            });
          } else {
            filteredBT.forEach((el) => {
              if (!vm.checkFormChanged && vm.checkForm) return;
              if (el.inputType === 'WRAP_SECTION') return;
              el.toShow = true;
            });
          }
          if (vm.checkForm) {
            filteredBT.forEach((f) => {
              if (!f.toShow) return;
              if (!vm.isValidField(f)) f.toShow = true;
              else if (vm.checkFormChanged) f.toShow = false;
            });
          }
          filteredBT.forEach((f) => {
            if (!f.toShow) return;
            f.toShow = f.inputType !== 'FIXED_VALUE' || !isHideFixed(f);
          });

          const actualBT = groupByHeader(filteredBT);

          // design options grouped per garment
          const filteredCf = [];
          garmentTypeData.forEach((gt) => {
            let val = (gt.childFields || [])
              .filter(hideWrapAndDraft)
              .filter((f) => f.type === 'DESIGN_OPTION');
            val.forEach(hideDraftItemsInOptions);

            if (vm.searchFields) {
              const q = vm.searchFields.toLowerCase();
              val.forEach((f) => {
                f.toShow =
                  f.name.toLowerCase().includes(q) || f.inputType === 'SECTION';
              });
            } else {
              val.forEach((f) => {
                if (!vm.checkFormChanged && vm.checkForm) return;
                if (f.inputType === 'WRAP_SECTION') return;
                f.toShow = true;
              });
            }
            if (vm.checkForm) {
              val.forEach((f) => {
                if (!f.toShow) return;
                if (!vm.isValidField(f)) f.toShow = true;
                else if (vm.checkFormChanged) f.toShow = false;
              });
            }

            if (val.length || !vm.searchFields || vm.checkForm) {
              filteredCf.push({ header: gt.name, form: val });
            }
          });
          if (vm.templateData && vm.templateData.length && vm.useTemplate) {
            filteredCf.forEach((el) => {
              if (el.header === vm.templateGarmentName) {
                el.form.map((mapel) => {
                  vm.templateData.forEach((tempsel) => {
                    if (tempsel.field.id === mapel.id) {
                      mapel.isReadonlyField = tempsel.isReadonlyField;
                      if (
                        !this.isClearAll &&
                        (!tempsel.value || tempsel.value === '#')
                      ) {
                        return;
                      }
                      if (mapel.inputType === 'MULTI_SELECT') {
                        const gtfselArray = tempsel.value.split(',');
                        let selectedArray = [];
                        mapel.options.forEach((optionsel, i) => {
                          const valFound = gtfselArray.find(
                            (str) => str === optionsel.value
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel.selected = selectedArray;
                        if (tempsel.writeInContent) {
                          let wrData = [];
                          try {
                            wrData = JSON.parse(tempsel.writeInContent) || [];
                          } catch (e) {
                            wrData = [];
                          }
                          mapel.options.forEach((opt) => {
                            const wrItem = wrData.find((w) => w.oId === opt.id);
                            if (wrItem) {
                              opt.writeInContent = wrItem.writeInContent;
                            }
                          });
                        }
                      } else if (mapel.inputType === 'SINGLE_SELECT') {
                        const gtfselArray = tempsel.value.split();
                        let selectedArray = [];
                        mapel.options.forEach((optionsel, i) => {
                          const valFound = gtfselArray.find(
                            (str) => str === optionsel.value
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel.selected = selectedArray[0];
                        if (
                          selectedArray.length > 0 &&
                          tempsel.writeInContent
                        ) {
                          const selectedOption = mapel.options.find(
                            (opt) => opt.id === selectedArray[0]
                          );
                          if (selectedOption) {
                            selectedOption.writeInContent =
                              tempsel.writeInContent;
                          }
                        }
                      } else if (mapel.inputType === 'TRIMMING_LIBRARY') {
                        const gtfselArray = tempsel.value.split();
                        let selectedArray = [];
                        mapel.libraryOptions.forEach((optionsel, i) => {
                          const valFound = gtfselArray.find(
                            (str) => str == optionsel.id
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel.selected = selectedArray[0];
                        if (
                          selectedArray.length > 0 &&
                          tempsel.writeInContent
                        ) {
                          const selectedOption = mapel.libraryOptions.find(
                            (opt) => opt.id === selectedArray[0]
                          );
                          if (selectedOption) {
                            selectedOption.writeInContent =
                              tempsel.writeInContent;
                          }
                        }
                      } else if (mapel.inputType === 'NUMERIC_ALLOWANCE') {
                        const arr = getAllowance(tempsel.value);
                        const org = getAllowance(mapel.selected);
                        if (arr[0] || this.isClearAll) {
                          org[0] = arr[0];
                        }
                        if (arr[1] || this.isClearAll) {
                          org[1] = arr[1];
                        }
                        mapel.selected = `${org[0]}#${org[1]}`;
                      } else {
                        mapel.selected = tempsel.value;
                      }
                      return mapel;
                    }
                  });
                });
              }
            });
            vm.useTemplate = false;
          }

          // apply template, if active, to the matching garment group
          applyTemplateToGroupedOptions(filteredCf);

          // bottom bookends from first garment’s childFields
          let filteredBB = (garmentTypeData[0].childFields || []).filter(
            (el) => el.type === 'BOOKEND_DESIGN_BOTTOM'
          );

          if (vm.searchFields) {
            const q = vm.searchFields.toLowerCase();
            filteredBB.forEach((el) => {
              el.toShow =
                el.type === 'BOOKEND_DESIGN_BOTTOM' &&
                el.name.toLowerCase().includes(q);
            });
          } else {
            filteredBB.forEach((el) => {
              if (!vm.checkFormChanged && vm.checkForm) return;
              el.toShow = true;
            });
          }
          if (vm.checkForm) {
            filteredBB.forEach((f) => {
              if (!f.toShow) return;
              if (!vm.isValidField(f)) f.toShow = true;
              else if (vm.checkFormChanged) f.toShow = false;
            });
          }

          const actualBB = groupByHeader(filteredBB);

          // assemble output: top bookends + grouped options + bottom bookends
          const output = actualBT.concat(filteredCf, actualBB);

          // logic visibility + section filtering per group
          output.forEach(applyLogicVisibilityAndFilterSections);

          // assign tids, finalize
          assignTids(output);
          return output;
        }

        // ---------- no fields ----------
        vm.checkFormChanged = false;
        return [];
      },
      measurementUnit() {
        if (!this.manufacturerData) {
          return 0;
        }
        return this.manufacturerData.unit;
      },
      hasCollectionField() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      hasFabSupplierRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabSupplierRequired;
      },
      hasFabCollectionRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollectionRequired;
      },
      hasFabNumberRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabNumberRequired;
      },
      hasFabDescRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabDescRequired;
      },
      hasFabCompositionRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCompositionRequired;
      },
      hasFabLengthRequired() {
        if (!this.garment) {
          return false;
        }
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabLengthRequired;
      },
    },

    methods: {
      isFabricHeader(header) {
        return (
          header === 'fabric' || header === 'fabric 2' || header === 'fabric 3'
        );
      },

      isValidField(field) {
        // Check if the field is required
        if (field.required) {
          if (
            (!field.selected && field.selected !== 0) ||
            (field.selected && field.selected.length === 0) ||
            field.selected === -1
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
      setCurrentComponent(index) {
        // pick the field by tid
        for (const group of this.childFields) {
          const f = group.form.find((el) => el.tid === index);
          if (f) {
            this.selectedChildElement = f;
            break;
          }
        }

        this.setComponent();

        if (index < this.tcounter - 1) {
          const refArr = this.$refs[`scroll-to-${index}`];
          const target = Array.isArray(refArr) ? refArr[0] : refArr;
          const container = this.$refs.scrollbox;
          if (!target || !container) return;

          const offset = this.getLeftPanelScrollOffset();

          this.$vuetify.goTo(target, {
            container,
            easing: 'easeInOutQuad',
            offset,
            duration: 400,
          });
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
      focusSearch(e) {
        if (!this.$refs.searchFields) return;
        const inputText = this.$refs.searchFields.$el.querySelector('input');
        if (!(e.keyCode === 70 && (e.ctrlKey || e.metaKey))) return;
        e.preventDefault();
        this.$refs.searchFields.isMenuActive = true;
        this.$refs.searchFields.focus();
        if (this.$refs.searchFields) inputText.select();
      },
      async open(manuId = null) {
        clearWriteInCache();
        this.secondFabric = false;
        this.thirdFabric = false;
        this.dataChanged = false;
        this.fabricDataChanged = false;
        this.secondFabricObj = _.cloneDeep(SECOND_FABRIC);
        this.thirdFabricObj = _.cloneDeep(THIRD_FABRIC);
        if (!this.activeField) {
          this.setDefault();
        }
        this.templateData = [];
        this.templateGarmentName = null;
        this.showManuCode = true;
        this.manufacturerData = null;
        this.firstFabric = null;
        if (this.storeId) {
          await this.fetchFabricSourceInfo();
        }
        this.fetchAutoNextStyle();
        this.isOpen = true;
        if (manuId) {
          this.getShowManuCode(manuId);
        }

        if (this.activeField) {
          let targetTid = null;

          for (const group of this.childFields) {
            const found = group.form.find(
              (el) =>
                el.id === this.activeField.id ||
                el.name === this.activeField.name
            );
            if (found) {
              targetTid = found.tid;
              break;
            }
          }

          if (targetTid !== null) {
            this.item = targetTid;
            setTimeout(() => {
              this.setCurrentComponent(targetTid);
            }, 30);
          }
        }
      },
      close(bRefresh = true) {
        this.isOpen = false;
        setTimeout(() => {
          this.item = 0;
          this.searchFields = '';
          this.checkForm = false;
          this.checkFormChanged = false;
          if (this.$refs.scrollbox) {
            this.$refs.scrollbox.scrollTop = 0;
          }
        }, 100);
        if (bRefresh) {
          this.$emit('close');
        }
        this.isComponent = null;
      },
      selectedItem(val) {
        if (this.item === val.tid) return; // no-op if already selected
        this.item = val.tid; // watcher will handle the rest
      },
      toggleFieldLock(field) {
        const activeField = this.selectedChildElement;
        const isLockingActiveField =
          activeField != null &&
          (activeField === field || activeField.id === field.id);

        field.isReadonlyField = !field.isReadonlyField;
        const justLocked = field.isReadonlyField;

        this.$nextTick(() => {
          if (justLocked && isLockingActiveField) {
            if (this.hasItem(this.item)) {
              this.setCurrentComponent(this.item);
            } else {
              this.previousItem();
            }
          } else {
            const newTid = this.findTidByField(activeField);
            if (newTid !== null) {
              if (newTid !== this.item) {
                this.item = newTid;
              } else {
                this.setCurrentComponent(this.item);
              }
            }
          }
        });
      },
      nextItem() {
        if (
          this.isComponent === 'EditDesignSelectNumericAllowance' &&
          this.$refs.curComponent &&
          this.$refs.curComponent.next &&
          !this.$refs.curComponent.next()
        ) {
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
      },
      hasItem(index) {
        return this.childFields.some((element) => {
          return element.form.some((el) => el.toShow && el.tid === index);
        });
      },
      findTidByField(field) {
        if (!field) return null;
        for (const group of this.childFields) {
          const found = group.form.find(
            (el) => el === field || el.id === field.id
          );
          if (found && found.tid !== -1) return found.tid;
        }
        return null;
      },
      previousItem() {
        if (
          this.isComponent === 'EditDesignSelectNumericAllowance' &&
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
            this.item = index;
            break;
          }
        }
      },
      setDefault() {
        let index = this.initCurrentComponentIndex();
        this.item = index;
        this.setCurrentComponent(index);
      },
      initCurrentComponentIndex() {
        let index = 0;
        while (index < this.tcounter - 1) {
          if (this.hasItem(index)) {
            this.item = index;
            break;
          }
          index++;
        }
        return index;
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
          return false;
        }
      },
      setComponent() {
        this.showComponent = false;
        this.search = '';
        if (this.selectedChildElement.name === 'source') {
          this.isComponent = 'EditDesignFabricSourceInput';
        } else if (this.selectedChildElement.name === 'fabric length') {
          this.isComponent = 'EditDesignSingleLineTextFieldUnit';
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
            case 'DATE':
              this.isComponent = 'EditDesignSelectDate';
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
        setTimeout(() => {
          this.showComponent = true;
        }, 0);
      },
      updateItem(val, fromGallery = false) {
        if (val && val.fabricSource) {
          if (this.selectedChildElement.header === 'fabric') {
            this.fabric_unit = val.unit;
          } else {
            this.fabric_unit2 = val.unit;
          }
        }

        if (
          fromGallery &&
          (this.selectedChildElement.inputType === 'SINGLE_SELECT' ||
            this.selectedChildElement.inputType === 'MULTI_SELECT' ||
            this.selectedChildElement.inputType === 'TRIMMING_LIBRARY')
        ) {
          this.$refs.curComponent.setValue(this.selectedChildElement.selected);
        }

        if (val.fabricSource !== undefined) {
          this.childFields[0].form.forEach((el) => {
            if (el.name === 'fabric length') {
              if (
                val.fabricSource &&
                this.garment.form.default_quantity !== '-1' &&
                (el.selected === '' || isNullish(el.selected)) &&
                !val.isStockFabric
              ) {
                el.selected = this.garment.form.default_quantity;
              }
            }
          });
        }
        this.refreshRequired = !this.refreshRequired;
        this.$forceUpdate();
      },
      async handleImgUpload(imagetobeuploaded) {
        if (!this.previewMode && imagetobeuploaded) {
          const vm = this;
          const options = {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          };
          try {
            const formData = new FormData();
            formData.append('image', imagetobeuploaded);
            const resp = await vm.$http.post(
              '/garment/upload-image',
              formData,
              options
            );
            if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
              const obj = {
                message: 'Image has been uploaded',
                color: 'info',
              };
              vm.$root.openSnackbar(obj);
              return resp.data;
            } else {
              const obj = {
                message: 'Error uploading image',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return false;
            }
          } catch (error) {
            const obj = {
              message:
                'Error: Image exceeds the maximum file size of 7 megabytes',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
      },
      async saveIndividual(val) {
        const vm = this;
        if (!vm.isOpen) return;
        /**
         * An image field holds an upload URL and nothing else. There is no
         * IMAGE branch below, so one would otherwise be written by the
         * generic `val.selected.toString()` fallback, which persists whatever
         * scalar happens to be on the field. That is how fabric descriptions
         * and supplier codes ("Red Geometric", "LN-1157") ended up in the
         * garment's fabric image field, leaving the first swatch blank while
         * the second one rendered - the fabric group only joins this form
         * when a second fabric exists, which is why it tracked that.
         *
         * Skipped rather than blanked: a real upload still saves through
         * here, and anything else leaves the stored value alone rather than
         * clearing a photo on the strength of a transient value.
         */
        if (val.inputType === 'IMAGE') {
          const imageValue = val.selected ? val.selected.toString() : '';
          if (!/^https?:\/\//.test(imageValue)) {
            return;
          }
        }
        if (!vm.previewMode && !vm.templateMode) {
          vm.linearLoading++;
          let obj = { writeInContent: '', isWriteInContentField: false };
          let value;
          obj['fieldId'] = val.id;
          if (val.inputType === 'SINGLE_SELECT') {
            if (val.selected || val.selected === 0) {
              const selectedOption = val.options.find(
                (option) =>
                  option.id === val.selected || option.value == val.selected
              );
              obj['value'] =
                selectedOption.value && selectedOption.mfCode
                  ? `${selectedOption.value}->${selectedOption.mfCode}`
                  : selectedOption.value
                  ? selectedOption.value
                  : '';
              obj['writeInContent'] = selectedOption.writeInContent;
              if (selectedOption.itemType === 'WRITE_IN') {
                obj['isWriteInContentField'] = true;
              }
            }
          } else if (val.inputType === 'TRIMMING_LIBRARY') {
            if (val.selected || val.selected === 0) {
              const selectedOption = val.libraryOptions.find(
                (option) =>
                  option.id === val.selected || option.value == val.selected
              );
              obj['value'] =
                selectedOption.value && selectedOption.mfCode
                  ? `${selectedOption.id}->${selectedOption.mfCode}`
                  : selectedOption.id
                  ? selectedOption.id
                  : '';
              obj['writeInContent'] = selectedOption.writeInContent;
              if (selectedOption.itemType === 'WRITE_IN') {
                obj['isWriteInContentField'] = true;
              }
            }
          } else if (val.inputType === 'MULTI_SELECT') {
            let selectedItem = [];
            let wrData = [];
            if (val.selected) {
              for (let i of val.selected) {
                const selectedOption = val.options.find(
                  (option) => option.id === i
                );
                if (selectedOption.mfCode) {
                  value = `${selectedOption.value}->${selectedOption.mfCode}`;
                } else {
                  value = selectedOption.value;
                }
                selectedItem.push(value);
                if (selectedOption.itemType === 'WRITE_IN') {
                  wrData.push({
                    oId: selectedOption.id,
                    writeInContent: selectedOption.writeInContent,
                  });
                }
              }
              obj['value'] = selectedItem.toString();
              obj['writeInContent'] = JSON.stringify(wrData);
            }
          } else {
            obj['value'] = val.selected ? val.selected.toString() : '';
          }
          // Never persist a fabric-image URL onto a non-image field.
          if (obj && !isMisplacedUploadUrl(obj['value'], val.inputType)) {
            if (val.gtfsId) {
              obj['gtfsId'] = val.gtfsId;
              var payload = {
                status: 'NONE',
                gstatus: 'DRAFT',
                garmentId: vm.garment.id,
                create: [],
                update: [],
              };
              payload.update.push(obj);
            } else {
              payload = {
                status: 'NONE',
                gstatus: 'DRAFT',
                garmentId: vm.garment.id,
                create: [],
                update: [],
              };
              payload.create.push(obj);
            }
          }
          if (payload) {
            try {
              if (!val.header.startsWith('fabric')) {
                vm.dataChanged = true;
              } else {
                vm.fabricDataChanged = true;
              }
              const resp = await vm.$http.put(
                '/garment/solo/editValue',
                payload
              );
            } catch (error) {
              globalErrorShow(vm, error);
            }
          }
          if (vm.linearLoading > 0) {
            vm.linearLoading--;
          }
        }
      },
      checkRequiredEmpty() {
        for (const element of this.childFields) {
          if (
            element.header !== 'fabric' &&
            element.header !== 'fabric 2' &&
            element.header !== 'fabric 3' &&
            element.header !== 'design photos'
          ) {
            if (
              element.form.some((el) => el.required && !this.isValidField(el))
            ) {
              return true;
            }
          }
        }
      },
      async handleDone(status, bTemplate = false) {
        const anyRequiredEmpty = this.checkRequiredEmpty();
        const { loading } = status;
        const vm = this;
        if (loading) {
          vm.handleDoneLoading = true;
        }

        let payload = [];
        const garmentId = vm.garment.id;
        if (vm.fields.garmentType && vm.fields.garmentType.childFields) {
          for (const element of vm.fields.garmentType.childFields) {
            const typeOF = typeof element.selected;
            let value;
            if (
              typeOF !== 'number' &&
              // element.selected &&
              vm.garment.status !== 'DRAFT' &&
              (element.type === 'DESIGN_OPTION' ||
                element.type === 'BOOKEND_DESIGN_TOP' ||
                element.type === 'BOOKEND_DESIGN_BOTTOM')
            ) {
              let obj = {};
              obj['fieldId'] = element.id;
              obj['header'] = element.header;
              obj['name'] = element.name;
              obj['type'] = element.type;
              obj['writeInContent'] = '';
              obj['isWriteInContentField'] = false;
              if (element.inputType === 'IMAGE') {
                if (typeof element.selected === 'object') {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj['value'] = uploadedImage.imgUrl;
                  } else {
                    obj['value'] = '';
                  }
                } else if (typeof element.selected === 'string') {
                  // Only an upload URL belongs in an image field. Writing the
                  // string through unchecked is how fabric descriptions and
                  // supplier codes were persisted here - see saveIndividual.
                  obj['value'] = /^https?:\/\//.test(element.selected)
                    ? element.selected
                    : '';
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'MULTI_SELECT') {
                let selectedItem = [];
                let wrData = [];
                if (element.selected) {
                  for (let i of element.selected) {
                    const selectedOption = element.options.find(
                      (option) =>
                        option.id === i ||
                        option.value == i ||
                        option.displayOrder == i
                    );
                    if (selectedOption.mfCode) {
                      value = `${selectedOption.value}->${selectedOption.mfCode}`;
                    } else {
                      value = selectedOption.value;
                    }
                    selectedItem.push(value);
                    if (selectedOption.itemType === 'WRITE_IN') {
                      wrData.push({
                        oId: selectedOption.id,
                        writeInContent: selectedOption.writeInContent,
                      });
                    }
                  }
                  obj['value'] = selectedItem.toString();
                  obj['writeInContent'] = JSON.stringify(wrData);
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'TRIMMING_LIBRARY') {
                if (element.selected && element.selected >= 0) {
                  const selectedOption = element.libraryOptions.find(
                    (option) =>
                      option.id == element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption.value && selectedOption.mfCode
                      ? `${selectedOption.id}->${selectedOption.mfCode}`
                      : selectedOption.id
                      ? `${selectedOption.id}`
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'SINGLE_SELECT') {
                if (element.selected && element.selected >= 0) {
                  const selectedOption = element.options.find(
                    (option) =>
                      option.id == element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption.value && selectedOption.mfCode
                      ? `${selectedOption.value}->${selectedOption.mfCode}`
                      : selectedOption.value
                      ? `${selectedOption.value}`
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else {
                  obj['value'] = '';
                }
              } else {
                obj['value'] = element.selected
                  ? element.selected.toString()
                  : '';
              }
              obj['isReadonlyField'] = element.isReadonlyField;
              // Never persist a fabric-image URL onto a non-image field.
              if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                payload.push(obj);
              }
            }
            // for NUMBERS with index 0
            if (
              typeOF === 'number' &&
              vm.garment.status !== 'DRAFT' &&
              (element.type === 'DESIGN_OPTION' ||
                element.type === 'BOOKEND_DESIGN_TOP' ||
                element.type === 'BOOKEND_DESIGN_BOTTOM')
            ) {
              let obj = {};
              obj['fieldId'] = element.id;
              obj['header'] = element.header;
              obj['name'] = element.name;
              obj['type'] = element.type;
              obj['writeInContent'] = '';
              obj['isWriteInContentField'] = false;
              if (element.inputType === 'IMAGE') {
                if (typeof element.selected === 'object') {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj['value'] = uploadedImage.imgUrl;
                  } else {
                    obj['value'] = '';
                  }
                } else if (typeof element.selected === 'string') {
                  // Only an upload URL belongs in an image field. Writing the
                  // string through unchecked is how fabric descriptions and
                  // supplier codes were persisted here - see saveIndividual.
                  obj['value'] = /^https?:\/\//.test(element.selected)
                    ? element.selected
                    : '';
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'MULTI_SELECT') {
                let selectedItem = [];
                let wrData = [];
                if (element.selected >= 0) {
                  for (let i of element.selected) {
                    const selectedOption = element.options.find(
                      (option) => option.id === i
                    );
                    if (selectedOption.mfCode) {
                      value = `${selectedOption.value}->${selectedOption.mfCode}`;
                    } else {
                      value = selectedOption.value;
                    }
                    selectedItem.push(value);
                    if (selectedOption.itemType === 'WRITE_IN') {
                      wrData.push({
                        oId: selectedOption.id,
                        writeInContent: selectedOption.writeInContent,
                      });
                    }
                  }
                  obj['value'] = selectedItem.toString();
                  obj['writeInContent'] = JSON.stringify(wrData);
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'SINGLE_SELECT') {
                if (element.selected >= 0) {
                  const selectedOption = element.options.find(
                    (option) =>
                      option.id == element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption.value && selectedOption.mfCode
                      ? `${selectedOption.value}->${selectedOption.mfCode}`
                      : selectedOption.value
                      ? `${selectedOption.value}`
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'TRIMMING_LIBRARY') {
                if (element.selected >= 0) {
                  const selectedOption = element.libraryOptions.find(
                    (option) =>
                      option.id == element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption.value && selectedOption.mfCode
                      ? `${selectedOption.id}->${selectedOption.mfCode}`
                      : selectedOption.id
                      ? `${selectedOption.id}`
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else {
                  obj['value'] = '';
                }
              } else {
                obj['value'] = element.selected
                  ? element.selected.toString()
                  : '';
              }
              obj['isReadonlyField'] = element.isReadonlyField;
              // Never persist a fabric-image URL onto a non-image field.
              if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                payload.push(obj);
              }
            }
            // for status --DRAFT
            if (
              vm.garment.status === 'DRAFT' &&
              (element.type === 'DESIGN_OPTION' ||
                element.type === 'BOOKEND_DESIGN_TOP' ||
                element.type === 'BOOKEND_DESIGN_BOTTOM')
            ) {
              let obj = {};
              let value;
              obj['fieldId'] = element.id;
              obj['header'] = element.header;
              obj['name'] = element.name;
              obj['type'] = element.type;
              obj['writeInContent'] = '';
              obj['isWriteInContentField'] = false;
              if (element.inputType === 'IMAGE') {
                if (typeof element.selected === 'object') {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj['value'] = uploadedImage.imgUrl;
                  } else {
                    obj['value'] = '';
                  }
                } else if (typeof element.selected === 'string') {
                  // Only an upload URL belongs in an image field. Writing the
                  // string through unchecked is how fabric descriptions and
                  // supplier codes were persisted here - see saveIndividual.
                  obj['value'] = /^https?:\/\//.test(element.selected)
                    ? element.selected
                    : '';
                } else {
                  obj['value'] = '';
                }
              } else if (element.inputType === 'MULTI_SELECT') {
                let selectedItem = [];
                let wrData = [];
                if (element.selected && element.selected.length) {
                  for (let i of element.selected) {
                    const selectedOption = element.options.find(
                      (option) => option.id === i
                    );
                    if (selectedOption.mfCode) {
                      value = `${selectedOption.value}->${selectedOption.mfCode}`;
                    } else {
                      value = selectedOption.value;
                    }
                    selectedItem.push(value);
                    if (selectedOption.itemType === 'WRITE_IN') {
                      wrData.push({
                        oId: selectedOption.id,
                        writeInContent: selectedOption.writeInContent,
                      });
                    }
                  }
                  obj['value'] = selectedItem.toString();
                  obj['writeInContent'] = JSON.stringify(wrData);
                } else {
                  obj['value'] = '';
                }
              } else if (
                element.inputType === 'SINGLE_SELECT' &&
                element.selected >= 0
              ) {
                const selectedOption = element.options.find(
                  (option) =>
                    option.id === element.selected ||
                    option.value == element.selected
                );
                obj['value'] =
                  selectedOption &&
                  (selectedOption.value || selectedOption.value === 0)
                    ? selectedOption.value.toString()
                    : '';
                obj['writeInContent'] = selectedOption.writeInContent;
                if (selectedOption.itemType === 'WRITE_IN') {
                  obj['isWriteInContentField'] = true;
                }
              } else if (
                element.inputType === 'TRIMMING_LIBRARY' &&
                element.selected >= 0
              ) {
                const selectedOption = element.libraryOptions.find(
                  (option) =>
                    option.id === element.selected ||
                    option.value == element.selected
                );
                obj['value'] =
                  selectedOption &&
                  (selectedOption.value || selectedOption.value === 0)
                    ? selectedOption.id.toString()
                    : '';
                obj['writeInContent'] = selectedOption.writeInContent;
                if (selectedOption.itemType === 'WRITE_IN') {
                  obj['isWriteInContentField'] = true;
                }
              } else {
                obj['value'] = element.selected
                  ? element.selected.toString()
                  : '';
              }
              obj['isReadonlyField'] = element.isReadonlyField;
              // Never persist a fabric-image URL onto a non-image field.
              if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                payload.push(obj);
              }
            }
          }
        }
        //composite garment
        if (
          vm.fields.compositeGarmentType &&
          vm.fields.compositeGarmentType.garmentTypeData
        ) {
          for (const iterator of vm.fields.compositeGarmentType
            .garmentTypeData) {
            for (const element of iterator.childFields || []) {
              const typeOF = typeof element.selected;
              if (
                typeOF !== 'number' &&
                vm.garment.status !== 'DRAFT' &&
                (element.type === 'DESIGN_OPTION' ||
                  element.type === 'BOOKEND_DESIGN_TOP' ||
                  element.type === 'BOOKEND_DESIGN_BOTTOM')
              ) {
                let obj = {};
                let value;
                obj['name'] = element.name;
                obj['fieldId'] = element.id;
                obj['garment'] = iterator.name;
                obj['garmentTypeId'] = iterator.id;
                obj['header'] = element.header;
                obj['type'] = element.type;
                obj['writeInContent'] = '';
                obj['isWriteInContentField'] = false;
                if (element.inputType === 'IMAGE') {
                  if (typeof element.selected === 'object') {
                    let uploadedImage = await vm.handleImgUpload(
                      element.selected
                    );
                    if (uploadedImage && uploadedImage.imgUrl) {
                      obj['value'] = uploadedImage.imgUrl;
                    } else {
                      obj['value'] = '';
                    }
                  } else if (typeof element.selected === 'string') {
                    // Only an upload URL belongs in an image field - see the
                    // note on saveIndividual.
                    obj['value'] = /^https?:\/\//.test(element.selected)
                      ? element.selected
                      : '';
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'MULTI_SELECT') {
                  let selectedItem = [];
                  let wrData = [];
                  if (element.selected) {
                    for (let i of element.selected) {
                      const selectedOption = element.options.find(
                        (option) => option.id === i
                      );
                      if (selectedOption.mfCode) {
                        value = `${selectedOption.value}->${selectedOption.mfCode}`;
                      } else {
                        value = selectedOption.value;
                      }
                      selectedItem.push(value);
                      if (selectedOption.itemType === 'WRITE_IN') {
                        wrData.push({
                          oId: selectedOption.id,
                          writeInContent: selectedOption.writeInContent,
                        });
                      }
                    }
                    obj['value'] = selectedItem.toString();
                    obj['writeInContent'] = JSON.stringify(wrData);
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'SINGLE_SELECT') {
                  if (element.selected) {
                    const selectedOption = element.options.find(
                      (option) =>
                        option.id === element.selected ||
                        option.value == element.selected
                    );
                    obj['value'] = selectedOption
                      ? selectedOption.value.toString()
                      : '';
                    obj['writeInContent'] = selectedOption.writeInContent;

                    if (selectedOption.itemType === 'WRITE_IN') {
                      obj['isWriteInContentField'] = true;
                    }
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'TRIMMING_LIBRARY') {
                  if (element.selected) {
                    const selectedOption = element.libraryOptions.find(
                      (option) =>
                        option.id === element.selected ||
                        option.value == element.selected
                    );
                    obj['value'] = selectedOption
                      ? selectedOption.id.toString()
                      : '';
                    obj['writeInContent'] = selectedOption.writeInContent;

                    if (selectedOption.itemType === 'WRITE_IN') {
                      obj['isWriteInContentField'] = true;
                    }
                  } else {
                    obj['value'] = '';
                  }
                } else {
                  obj['value'] = element.selected
                    ? element.selected.toString()
                    : '';
                }
                obj['isReadonlyField'] = element.isReadonlyField;
                // Never persist a fabric-image URL onto a non-image field.
                if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                  payload.push(obj);
                }
              }
              // for NUMBERS with index 0
              if (
                typeOF === 'number' &&
                vm.garment.status !== 'DRAFT' &&
                (element.type === 'DESIGN_OPTION' ||
                  element.type === 'BOOKEND_DESIGN_TOP' ||
                  element.type === 'BOOKEND_DESIGN_BOTTOM')
              ) {
                let obj = {};
                obj['name'] = element.name;
                obj['fieldId'] = element.id;
                obj['garment'] = iterator.name;
                obj['garmentTypeId'] = iterator.id;
                obj['header'] = element.header;
                obj['type'] = element.type;
                obj['writeInContent'] = '';
                obj['isWriteInContentField'] = false;
                if (element.inputType === 'IMAGE') {
                  if (typeof element.selected === 'object') {
                    let uploadedImage = await vm.handleImgUpload(
                      element.selected
                    );
                    if (uploadedImage && uploadedImage.imgUrl) {
                      obj['value'] = uploadedImage.imgUrl;
                    } else {
                      obj['value'] = '';
                    }
                  } else if (typeof element.selected === 'string') {
                    // Only an upload URL belongs in an image field - see the
                    // note on saveIndividual.
                    obj['value'] = /^https?:\/\//.test(element.selected)
                      ? element.selected
                      : '';
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'MULTI_SELECT') {
                  let selectedItem = [];
                  let wrData = [];
                  if (element.selected >= 0) {
                    for (let i of element.selected) {
                      const selectedOption = element.options.find(
                        (option) => option.id === i
                      );
                      selectedItem.push(selectedOption.value);
                      if (selectedOption.itemType === 'WRITE_IN') {
                        wrData.push({
                          oId: selectedOption.id,
                          writeInContent: selectedOption.writeInContent,
                        });
                      }
                    }
                    obj['value'] = selectedItem.toString();
                    obj['writeInContent'] = JSON.stringify(wrData);
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'SINGLE_SELECT') {
                  if (element.selected >= 0) {
                    const selectedOption = element.options.find(
                      (option) =>
                        option.id === element.selected ||
                        option.value == element.selected
                    );
                    obj['value'] =
                      selectedOption.value && selectedOption.mfCode
                        ? `${selectedOption.value}->${selectedOption.mfCode}`
                        : selectedOption.value
                        ? `${selectedOption.value}`
                        : '';
                    obj['writeInContent'] = selectedOption.writeInContent;
                    if (selectedOption.itemType === 'WRITE_IN') {
                      obj['isWriteInContentField'] = true;
                    }
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'TRIMMING_LIBRARY') {
                  if (element.selected >= 0) {
                    const selectedOption = element.libraryOptions.find(
                      (option) =>
                        option.id === element.selected ||
                        option.value == element.selected
                    );
                    obj['value'] =
                      selectedOption.value && selectedOption.mfCode
                        ? `${selectedOption.id}->${selectedOption.mfCode}`
                        : selectedOption.id
                        ? `${selectedOption.id}`
                        : '';
                    obj['writeInContent'] = selectedOption.writeInContent;
                    if (selectedOption.itemType === 'WRITE_IN') {
                      obj['isWriteInContentField'] = true;
                    }
                  } else {
                    obj['value'] = '';
                  }
                } else {
                  obj['value'] = element.selected
                    ? element.selected.toString()
                    : '';
                }
                obj['isReadonlyField'] = element.isReadonlyField;
                // Never persist a fabric-image URL onto a non-image field.
                if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                  payload.push(obj);
                }
              }

              if (
                vm.garment.status === 'DRAFT' &&
                (element.type === 'DESIGN_OPTION' ||
                  element.type === 'BOOKEND_DESIGN_TOP' ||
                  element.type === 'BOOKEND_DESIGN_BOTTOM')
              ) {
                let obj = {};
                obj['name'] = element.name;
                obj['fieldId'] = element.id;
                obj['garment'] = iterator.name;
                obj['garmentTypeId'] = iterator.id;
                obj['header'] = element.header;
                obj['type'] = element.type;
                obj['writeInContent'] = '';
                obj['isWriteInContentField'] = false;
                if (element.inputType === 'IMAGE') {
                  if (typeof element.selected === 'object') {
                    let uploadedImage = await vm.handleImgUpload(
                      element.selected
                    );
                    if (uploadedImage && uploadedImage.imgUrl) {
                      obj['value'] = uploadedImage.imgUrl;
                    } else {
                      obj['value'] = '';
                    }
                  } else if (typeof element.selected === 'string') {
                    // Only an upload URL belongs in an image field - see the
                    // note on saveIndividual.
                    obj['value'] = /^https?:\/\//.test(element.selected)
                      ? element.selected
                      : '';
                  } else {
                    obj['value'] = '';
                  }
                } else if (element.inputType === 'MULTI_SELECT') {
                  let selectedItem = [];
                  let wrData = [];
                  if (element.selected && element.selected.length) {
                    for (let i of element.selected) {
                      const selectedOption = element.options.find(
                        (option) => option.id === i
                      );
                      selectedItem.push(selectedOption.value);
                      if (selectedOption.itemType === 'WRITE_IN') {
                        wrData.push({
                          oId: selectedOption.id,
                          writeInContent: selectedOption.writeInContent,
                        });
                      }
                    }
                    obj['value'] = selectedItem.toString();
                    obj['writeInContent'] = JSON.stringify(wrData);
                  } else {
                    obj['value'] = '';
                  }
                } else if (
                  element.inputType === 'SINGLE_SELECT' &&
                  element.selected >= 0
                ) {
                  const selectedOption = element.options.find(
                    (option) =>
                      option.id === element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption &&
                    (selectedOption.value || selectedOption.value === 0)
                      ? selectedOption.value.toString()
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else if (
                  element.inputType === 'TRIMMING_LIBRARY' &&
                  element.selected >= 0
                ) {
                  const selectedOption = element.libraryOptions.find(
                    (option) =>
                      option.id === element.selected ||
                      option.value == element.selected
                  );
                  obj['value'] =
                    selectedOption &&
                    (selectedOption.value || selectedOption.value === 0)
                      ? selectedOption.id.toString()
                      : '';
                  obj['writeInContent'] = selectedOption.writeInContent;
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj['isWriteInContentField'] = true;
                  }
                } else {
                  obj['value'] = element.selected
                    ? element.selected.toString()
                    : '';
                }
                obj['isReadonlyField'] = element.isReadonlyField;
                // Never persist a fabric-image URL onto a non-image field.
                if (!isMisplacedUploadUrl(obj['value'], element.inputType)) {
                  payload.push(obj);
                }
              }
            }
          }
        }
        if (payload && payload.length) {
          if (payload[0].name) {
            let arrayData = [];
            let duplicateData = [];
            for (let i = 0; i < payload.length; i++) {
              let flag = false;
              for (let j = 0; j < payload.length; j++) {
                if (
                  payload[i].name === payload[j].name &&
                  payload[i].name === payload[j].name &&
                  i !== j &&
                  payload[i].type !== 'DESIGN_OPTION'
                ) {
                  flag = true;
                  break;
                }
              }
              if (!flag) {
                arrayData.push(payload[i]);
              } else {
                duplicateData.push(payload[i]);
                flag = false;
              }
            }
            let denominator = 0;
            for (let k = 0; k < duplicateData.length; k++) {
              if (duplicateData[k].name === 'photo 1') {
                denominator++;
              }
            }
            payload = arrayData;
            if (vm.fields.compositeGarmentType) {
              duplicateData.sort((a, b) => a.garmentTypeId - b.garmentTypeId);
            }
            if (denominator) {
              for (let i = 0; i < duplicateData.length / denominator; i++) {
                payload.push(duplicateData[i]);
              }
            }
          }
          if (!bTemplate && vm.garment && vm.garment.isAllowFabric) {
            await this.saveSecondFabricSourceInfo(payload);
          }
          vm.gtfsData = await vm.getGTFS();
          payload.map((mapel) => {
            vm.gtfsData.forEach((gtfsel) => {
              if (gtfsel.fieldId === mapel.fieldId) {
                mapel['gtfsId'] = gtfsel.id;
              }
              return mapel;
            });
          });
          const isValAvailable = payload.filter((el) => el.value);
          const data = {
            status: 'NONE',
            gstatus: '',
            garmentId: vm.garment.id,
            create: [],
            update: [],
          };
          if (anyRequiredEmpty) {
            data.gstatus = 'REQUIRED';
          } else if (
            (this.garment.garmentImage && isValAvailable.length === 1) ||
            !isValAvailable.length
          ) {
            data.gstatus = 'NONE';
          } else {
            data.gstatus = 'DRAFT';
          }
          // const resp = await vm.getGTFS();
          if (vm.gtfsData && vm.gtfsData.length) {
            let filterData = payload.filter((el) => !el.gtfsId);
            data.update = payload.filter((el) => el.gtfsId);
            for (let i = 0; i < filterData.length; i++) {
              let flag = false;
              for (let j = 0; j < vm.gtfsData.length; j++) {
                if (filterData[i].fieldId == vm.gtfsData[j].fieldId) {
                  flag = true;
                  break;
                }
              }
              if (!flag) {
                data.create.push(filterData[i]);
                flag = false;
              }
            }
          } else {
            data.create = payload.filter((el) => !el.gtfsId);
            data.update = payload.filter((el) => el.gtfsId);
          }
          try {
            if (
              !bTemplate &&
              !vm.dataChanged &&
              vm.$refs.curComponent &&
              ((vm.$refs.curComponent.item &&
                vm.$refs.curComponent.item.header.startsWith('fabric')) ||
                (!vm.$refs.curComponent.checkValueChanged() &&
                  !vm.$refs.curComponent.item.header.startsWith('fabric')))
            ) {
              await vm.$http.put('/garment/assignValue', data);
              vm.close();
              vm.handleDoneLoading = false;
              return;
            }
            if (loading) {
              vm.handleDoneLoading = true;
            }
            const resp = await vm.$http.put('/garment/assignValue', data);
            // Form is empty
            const obj = {
              message: isValAvailable.length
                ? 'Garment details updated'
                : 'Form is empty',
              color: 'info',
            };
            if (bTemplate) {
              obj.message = 'Style template applied';
              vm.$root.openSnackbar(obj);
              vm.handleDoneLoading = false;
              return;
            }
            if (loading) {
              vm.$root.openSnackbar(obj);
              vm.close();
            }
          } catch (error) {
            globalErrorShow(vm, error);
          }
        } else {
          if (loading) {
            const obj = {
              message: 'Form is empty',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            vm.close();
          }
        }
        vm.handleDoneLoading = false;
      },
      closeModalPreview() {
        setTimeout(() => {
          this.item = 0;
        }, 100);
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
          const resp = await vm.$http.get(`/template/single/${param.id}`);
          vm.templateData = resp.data;
          vm.useTemplate = true;
          vm.templateGarmentName = param.garmentType.name;
          await vm.handleDone({ loading: false }, true);
          // The values went in through the form save above, which records
          // nothing - so tell the backend which template they came from, or
          // the garment card keeps naming the previous one.
          if (vm.garment?.id) {
            try {
              await vm.$http.post(
                `/garment/${vm.garment.id}/record-style-template/${param.id}`
              );
              vm.$set(
                vm.appliedTemplateOverrides,
                param.garmentType.name,
                param.name
              );
            } catch (recordErr) {
              console.warn('Record applied template failed', recordErr);
            }
          }
          if (vm.selectedChildElement) {
            vm.showComponent = false;
            vm.$nextTick(() => {
              vm.showComponent = true;
            });
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      selectedTemplate(param) {
        this.$refs.dialogapplytemplate.open(param);
        setTimeout(() => {
          this.searchTemplates = '';
        }, 200);
      },
      async closeModalTemplate(status) {
        const vm = this;
        const { loading } = status;
        if (loading) {
          vm.handleDoneLoading = true;
        }
        let data = [];
        if (vm.fields.garmentType && vm.fields.garmentType.childFields) {
          vm.fields.garmentType.childFields.forEach((el) => {
            let obj = {
              value: '',
              id: '',
              isReadonlyField: el.isReadonlyField,
              writeInContent: '',
              isWriteInContentField: false,
            };
            if (el.inputType === 'MULTI_SELECT') {
              let selectedItem = [];
              let wrData = [];
              if (el.selected) {
                for (let i of el.selected) {
                  const selectedOption = el.options.find(
                    (option) => option.id === i
                  );
                  selectedItem.push(selectedOption.value);
                  if (selectedOption.itemType === 'WRITE_IN') {
                    wrData.push({
                      oId: selectedOption.id,
                      writeInContent: selectedOption.writeInContent,
                    });
                  }
                }
                obj.value = selectedItem.toString();
                obj.writeInContent = JSON.stringify(wrData);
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
                  obj.writeInContent = selectedOption.writeInContent || '';
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj.isWriteInContentField = true;
                  }
                } else {
                  obj.value = '';
                }
              } else {
                obj.value = '';
              }
            } else if (el.inputType === 'TRIMMING_LIBRARY') {
              if ((el.selected || el.selected === 0) && el.selected != -1) {
                const selectedOption = el.libraryOptions.find(
                  (option) => option.id == el.selected
                );
                if (selectedOption) {
                  obj.value = selectedOption.id.toString();
                  obj.writeInContent = selectedOption.writeInContent || '';
                  if (selectedOption.itemType === 'WRITE_IN') {
                    obj.isWriteInContentField = true;
                  }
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
          const resp = await vm.$http.put('/template/field', payload);
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.close();
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.handleDoneLoading = false;
      },
      async fetchFabricSourceInfo() {
        if (!this.garment) {
          return;
        }
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${vm.garment.id}`
          );

          const { first, second, third } = resp.data;
          if (first) {
            vm.fabric_unit = first.fabric_unit;

            if (vm.fields.garmentType) {
              vm.fields.garmentType.childFields.forEach((field) => {
                if (field.name === 'source') {
                  if (first.isStockFabric) {
                    field.selected = first.id + '#stock';
                  } else {
                    field.selected = first.id;
                  }
                  field.selected_name = first.name;
                  return;
                }
                // if (field.name === "fabric length") {
                //   field.fabric_unit = this.fabric_unit;
                //   return;
                // }
              });
            } else if (
              vm.fields.compositeGarmentType &&
              vm.fields.compositeGarmentType.garmentTypeData
            ) {
              (
                vm.fields.compositeGarmentType.garmentTypeData[0].childFields ||
                []
              ).some((field) => {
                if (field.name === 'source') {
                  if (first.isStockFabric) {
                    field.selected = first.id + '#stock';
                  } else {
                    field.selected = first.id;
                  }
                  field.selected_name = first.name;
                  return true;
                }

                return false;
              });
            }
          }

          if (second) {
            this.fabric_unit2 = second.fabric_unit;
            this.secondFabric = true;
            if (second.isStockFabric) {
              this.secondFabricObj.form[0].selected = second.id + '#stock';
            } else {
              this.secondFabricObj.form[0].selected = second.id;
            }
            this.secondFabricObj.form[0].selected_name = second.name;
            this.secondFabricObj.form[1].selected = second.fabric_collection;
            this.secondFabricObj.form[2].selected = second.fabric_number;
            this.secondFabricObj.form[3].selected = second.fabric_description;
            this.secondFabricObj.form[4].selected = second.fabric_image;
            this.secondFabricObj.form[5].selected = second.fabric_composition;
            this.secondFabricObj.form[6].selected = second.fabric_length;
          }

          if (third) {
            this.fabric_unit3 = third.fabric_unit;
            this.thirdFabric = true;
            if (third.isStockFabric) {
              this.thirdFabricObj.form[0].selected = third.id + '#stock';
            } else {
              this.thirdFabricObj.form[0].selected = third.id;
            }
            this.thirdFabricObj.form[0].selected_name = third.name;
            this.thirdFabricObj.form[1].selected = third.fabric_collection;
            this.thirdFabricObj.form[2].selected = third.fabric_number;
            this.thirdFabricObj.form[3].selected = third.fabric_description;
            this.thirdFabricObj.form[4].selected = third.fabric_image;
            this.thirdFabricObj.form[5].selected = third.fabric_composition;
            this.thirdFabricObj.form[6].selected = third.fabric_length;
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveSecondFabricSourceInfo(arr) {
        const fabricFields = arr.filter(
          (el) => el.header === 'fabric' && el.name !== 'fabric image'
        );
        fabricFields.forEach((el) => {
          el.garmentId = this.garment.id;
        });
        let isStockFabric = false;
        let fabric_image2 = {
          imgUrl: '',
        };
        let fabric_image3 = {
          imgUrl: '',
        };
        fabricFields.some((el) => {
          if (
            el.name === 'source' &&
            el.value &&
            typeof el.value === 'string' &&
            el.value.includes('#stock')
          ) {
            el.value = +el.value.split('#')[0];
            isStockFabric = true;
            return true;
          }
        });

        if (
          this.secondFabricObj.form[4].selected &&
          typeof this.secondFabricObj.form[4].selected === 'string'
        ) {
          fabric_image2.imgUrl = this.secondFabricObj.form[4].selected;
        } else if (this.secondFabricObj.form[4].selected instanceof File) {
          fabric_image2 = await this.handleImgUpload(
            this.secondFabricObj.form[4].selected
          );
        }

        if (
          this.thirdFabricObj.form[4].selected &&
          typeof this.thirdFabricObj.form[4].selected === 'string'
        ) {
          fabric_image3.imgUrl = this.thirdFabricObj.form[4].selected;
        } else if (this.thirdFabricObj.form[4].selected instanceof File) {
          fabric_image3 = await this.handleImgUpload(
            this.thirdFabricObj.form[4].selected
          );
        }

        const payload = {
          first: {
            status: this.garment.garmentStatus,
            data: fabricFields,
            isStockFabric,
          },
          second: {
            fabric_source: this.secondFabricObj.form[0].selected,
            fabric_collection: this.secondFabricObj.form[1].selected,
            fabric_number: this.secondFabricObj.form[2].selected,
            fabric_description: this.secondFabricObj.form[3].selected,
            fabric_image: fabric_image2.imgUrl,
            fabric_composition: this.secondFabricObj.form[5].selected,
            fabric_length: this.secondFabricObj.form[6].selected,
            isStockFabric: false,
          },
          third: {
            fabric_source: this.thirdFabricObj.form[0].selected,
            fabric_collection: this.thirdFabricObj.form[1].selected,
            fabric_number: this.thirdFabricObj.form[2].selected,
            fabric_description: this.thirdFabricObj.form[3].selected,
            fabric_image: fabric_image3.imgUrl,
            fabric_composition: this.thirdFabricObj.form[5].selected,
            fabric_length: this.thirdFabricObj.form[6].selected,
            isStockFabric: false,
          },
        };

        if (!this.secondFabric || !this.secondFabricObj.form[0].selected) {
          payload.second = null;
        }
        if (
          payload.second &&
          payload.second.fabric_source &&
          typeof payload.second.fabric_source === 'string' &&
          payload.second.fabric_source.includes('#stock')
        ) {
          payload.second.fabric_source =
            +payload.second.fabric_source.split('#')[0];
          payload.second.isStockFabric = true;
        }

        if (!this.thirdFabric || !this.thirdFabricObj.form[0].selected) {
          payload.third = null;
        }
        if (
          payload.third &&
          payload.third.fabric_source &&
          typeof payload.third.fabric_source === 'string' &&
          payload.third.fabric_source.includes('#stock')
        ) {
          payload.third.fabric_source =
            +payload.third.fabric_source.split('#')[0];
          payload.third.isStockFabric = true;
        }

        try {
          if (
            !this.fabricDataChanged &&
            this.$refs.curComponent &&
            this.$refs.curComponent.item &&
            ((this.$refs.curComponent.item.header.startsWith('fabric') &&
              !this.$refs.curComponent.checkValueChanged()) ||
              !this.$refs.curComponent.item.header.startsWith('fabric'))
          ) {
            await this.$http.post(
              'garment/designFields/fabric/' + this.garment.id,
              payload
            );
            return;
          }
          this.handleDoneLoading = true;
          await this.$http.post(
            'garment/designFields/fabric/' + this.garment.id,
            payload
          );
          const obj = {
            message: 'Fabric info updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      // swapOrder(fields) {
      //   let fabricImageFieldIndex = fields.findIndex(
      //     (f) => f.name === "fabric image"
      //   );
      //   let quantityFieldIndex = fields.findIndex(
      //     (f) => f.name === "fabric length"
      //   );

      //   if (fabricImageFieldIndex == -1 || quantityFieldIndex == -1) {
      //     return;
      //   }

      //   if (fabricImageFieldIndex > quantityFieldIndex) {
      //     return;
      //   }

      //   let tid = fields[fabricImageFieldIndex].tid;
      //   fields[fabricImageFieldIndex].tid = fields[quantityFieldIndex].tid;
      //   fields[quantityFieldIndex].tid = tid;

      //   let tempField = fields[fabricImageFieldIndex];
      //   fields[fabricImageFieldIndex] = fields[quantityFieldIndex];
      //   fields[quantityFieldIndex] = tempField;
      // },
      isFabricFields(index) {
        return (
          (index === 0 && this.childFields[0].header === 'fabric') ||
          (index === 1 && this.childFields[1].header === 'fabric 2') ||
          (index === 2 && this.childFields[2].header === 'fabric 3')
        );
      },
      onFocus(e) {
        console.log(e);
      },
      async getShowManuCode(manuId) {
        const vm = this;
        if (!vm.storeId) {
          vm.showManuCode = true;
          return;
        }
        try {
          const resp = await vm.$http.get(
            `garment/get-show-manu-code/${vm.storeId}/${manuId}`
          );
          if (resp.data) {
            vm.manufacturerData = resp.data;
            vm.showManuCode = resp.data.showManuCode;
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      isDisplaySearch(field) {
        const arr = (field.extra || '').split(',');
        return arr[2] === 'display';
      },
      isShowHint(field) {
        const arr = (field.extra || '').split(',');
        return arr[3] === 'display';
      },
      openGallery() {
        this.$refs.dialoggallery.open(this.selectedChildElement);
      },
      async fetchAutoNextStyle() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          vm.bAutoNextStyle = resp.data.bAutoNextStyle;
          vm.bFullScreenStyle = resp.data.bFullScreenStyle;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveAutoNextStyle() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/auto-next-style/${vm.$auth.user.sub}`, {
            value: vm.bAutoNextStyle,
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
      async saveFullScreenStyle() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/fullscreen-style/${vm.$auth.user.sub}`, {
            value: vm.bFullScreenStyle,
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
      checkFabricRequiredFields(arr) {
        if (this.hasFabSupplierRequired) {
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'source' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              el.required = true;
            });
        }
        if (this.hasFabCollectionRequired) {
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'collection' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              el.required = true;
            });
        }
        if (this.hasFabNumberRequired) {
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'fabric number' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              el.required = true;
            });
        }
        if (this.hasFabDescRequired) {
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'description' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              el.required = true;
            });
        }
        if (this.hasFabCompositionRequired) {
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'composition' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              el.required = true;
            });
        }
        if (this.hasFabLengthRequired) {
          const fabLengthRequiredType =
            this.garment.fabricFieldOption &&
            this.garment.fabricFieldOption.fabLengthRequiredType;
          arr
            .filter((el) => {
              return (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'fabric length' &&
                el.header.includes('fabric')
              );
            })
            .forEach((el) => {
              const fabricSourceField = arr.find(
                (item) => item.header === el.header && item.name === 'source'
              );
              if (fabricSourceField && !fabricSourceField.selected) {
                el.required = false;
                return;
              }
              if (
                this.garment &&
                this.garment.hasCMTFabrics &&
                (this.garment.hasManufacturerFabrics ||
                  this.garment.hasManufacturerOrderedFabrics) &&
                fabLengthRequiredType === 0
              ) {
                if (fabricSourceField && fabricSourceField.selected) {
                  const fs = this.fabricSources.find(
                    (el) => el.id == fabricSourceField.selected
                  );
                  if (fs && fs.isStockFabric) {
                    el.required = false;
                    return;
                  }
                }
              }
              el.required = true;
            });
        }
      },
      checkLengthField(field) {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !field.selected) {
          return false;
        }
        const fs = this.fabricSources.find((el) => el.id === field.selected);
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
    },
    filters,
  };
</script>
<style lang="scss" scoped src="../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  /* The header centres its items, which floats this against a two-line title
     block once an applied-template line is present. Sits on the baseline of
     that block instead. */
  .template-menu-btn {
    align-self: flex-end;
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
