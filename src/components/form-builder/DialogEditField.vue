<template>
  <v-navigation-drawer
    v-model="isOpen"
    :width="
      (field.inputType === 'SINGLE_SELECT' ||
        field.inputType === 'MULTI_SELECT') &&
      (field.options.length !== 0 || addItemMode)
        ? 1250
        : 640
    "
    class="elevation-10"
    temporary
    right
    stateless
    app
    ref="editField"
  >
    <v-card flat class="pa-3">
      <!-- field type menu -->
      <v-slide-y-reverse-transition hide-on-leave>
        <div v-if="showInputTypes" class="px-2 pb-7" style="position: relative">
          <v-btn
            @click="handleCloseButton"
            style="position: absolute; right: 10px; top: 6px; z-index: 999"
            icon
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-card-title class="px-2 pb-0">Select Field Type</v-card-title>
          <div class="pl-3 pt-4 mb-n4">
            <v-text-field
              v-model="inputTypeSearch"
              prepend-inner-icon="mdi-magnify"
              placeholder="Search"
              outlined
              hide-details
              class="mb-4"
              clearable
              @click:clear="clearInputTypeSearch"
              @input="onInputTypeSearch"
              autocomplete="off"
              style="max-width: 250px"
            />
          </div>
          <v-list class="py-0 mt-n1 padded">
            <v-list-item-group
              v-model="curInputTypeIndex"
              @change="handleClickInputType"
            >
              <div
                v-for="(inputType, i) in menuInputTypes"
                :key="
                  inputType.separator
                    ? `sep-${inputType.name}-${i}`
                    : inputType.type
                "
              >
                <template v-if="inputType.separator">
                  <v-card-subtitle class="caps pt-8 pl-0 pr-0 pb-2">
                    {{ inputType.name }}
                  </v-card-subtitle>
                </template>
                <template v-else>
                  <v-list-item class="pl-2 py-1" selectable>
                    <v-list-item-icon
                      class="pl-2 pr-1 align-self-start"
                      style="margin-top: 13px !important"
                    >
                      <div class="d-flex">
                        <v-icon size="24">{{ inputType.icon }}</v-icon>
                        <span v-if="inputType.type == 'NUMERIC_ALLOWANCE'">
                          <v-icon size="14" class="plus-minus-icon">
                            mdi-plus
                          </v-icon>
                        </span>
                        <span v-else-if="inputType.type == 'TRY_ON_ADJUSTMENT'">
                          <v-icon size="14" class="plus-minus-icon">
                            mdi-plus-minus
                          </v-icon>
                        </span>
                      </div>
                    </v-list-item-icon>
                    <v-list-item-title style="padding: 12px 0">
                      <div
                        style="font-weight: 500; margin-bottom: 4px"
                        class="grey--text text--darken-3"
                      >
                        {{ inputType.name }}
                      </div>
                      <div class="caption">
                        {{ inputType.hint }}
                      </div>
                    </v-list-item-title>
                  </v-list-item>
                  <v-divider class="grey lighten-4"></v-divider>
                </template>
              </div>
            </v-list-item-group>
          </v-list>
        </div>
      </v-slide-y-reverse-transition>

      <template v-if="!showInputTypes">
        <v-row>
          <v-col>
            <template v-if="!addItemMode">
              <!-- without menu -->
              <div class="d-flex justify-space-between align-center mb-4">
                <v-card-title style="white-space: nowrap">
                  {{ editing ? 'Edit Field' : 'Add Field' }}
                </v-card-title>
                <v-card-text class="d-flex pb-0 pt-1 pr-6">
                  <v-select
                    v-model="field.status"
                    class="ml-auto publish-status-select"
                    :items="publishStatusOptions"
                    item-text="text"
                    item-value="value"
                    dense
                    outlined
                    flat
                    style="max-width: 140px"
                    hide-details
                  >
                    <template v-slot:item="data">
                      <v-list-item-content>
                        <v-list-item-title>
                          <div class="d-flex align-center">
                            <v-icon
                              :color="data.item.color"
                              size="8"
                              class="mr-2"
                            >
                              mdi-circle
                            </v-icon>
                            {{ data.item.text }}
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                    </template>

                    <template v-slot:selection="data">
                      <v-list-item-content>
                        <div class="d-flex align-center">
                          <v-icon
                            :color="data.item.color"
                            size="8"
                            class="mr-2"
                          >
                            mdi-circle
                          </v-icon>
                          {{ data.item.text }}
                        </div>
                      </v-list-item-content>
                    </template>
                  </v-select>
                </v-card-text>
              </div>

              <!-- template menu -->
              <!-- <v-btn
                @click="saveTemplate()"
                v-if="field.name && field.inputType"
                depressed
                class="primary--text"
                style="margin-top: -7px"
              >
                Save Field As
              </v-btn>
              <v-btn
                @click="loadTemplate()"
                v-else-if="!editing"
                depressed
                class="primary--text"
                style="margin-top: -7px"
              >
                Load Field
              </v-btn> -->

              <v-card-text class="pt-0">
                <v-row class="mb-2">
                  <!-- Field Name -->
                  <v-col class="col-12 col-md-7">
                    <form autocomplete="off">
                      <v-text-field
                        ref="firstField"
                        @keydown.enter.prevent
                        :autofocus="!field.name"
                        v-model="field.name"
                        :label="
                          field.inputType == 'SECTION'
                            ? 'Section Name*'
                            : 'Field Name*'
                        "
                        color="primary"
                        hide-details
                        tabindex="2"
                        required
                        autoComplete="nope"
                        autoCorrect="off"
                      ></v-text-field>
                    </form>
                  </v-col>
                  <!-- manufacturer code for field -->
                  <v-col class="col-12 col-md-5">
                    <form autocomplete="off">
                      <v-text-field
                        @keydown.enter.prevent
                        label="Manufacturer Code"
                        v-model="field.mfCode"
                        color="primary"
                        hide-details
                        tabindex="3"
                        autoComplete="nope"
                        autoCorrect="off"
                      >
                        <v-tooltip slot="append" left max-width="200">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              slot="append"
                              size="16"
                              color="grey lighten-1"
                              style="margin-top: 4px; margin-right: 4px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Additional code or information that is displayed
                            next to the field name on the order form.
                          </span>
                        </v-tooltip>
                      </v-text-field>
                    </form>
                  </v-col>
                </v-row>
                <!-- Field Type -->
                <v-select
                  v-model="field.inputType"
                  :items="filteredInputTypes"
                  item-text="name"
                  item-value="type"
                  label="Field Type*"
                  class="field-type mb-4"
                  :class="{ 'left-align-label': field.inputType }"
                  tabindex="4"
                  hide-details
                  @click="showInputTypes = !showInputTypes"
                  :prepend-inner-icon="selectedInputTypeIcon"
                ></v-select>
                <!-- Measurement Type -->
                <template v-if="field.inputType === 'NUMERIC'">
                  <v-radio-group
                    v-model="field.measurementType"
                    class="field-type mt-4"
                    tabindex="4"
                    dense
                    :error="hasError"
                    :error-messages="errorMessages"
                  >
                    <v-radio
                      v-for="item in indicatorTypes"
                      :key="item.value"
                      :label="item.text"
                      :value="item.value"
                      dense
                    ></v-radio>
                  </v-radio-group>
                </template>
                <!-- Required Switch -->
                <div
                  class="mt-7 ml-n1"
                  style="max-width: fit-content"
                  v-if="
                    field.inputType != 'BOOLEAN' &&
                    field.inputType != 'SECTION' &&
                    field.inputType != 'FIXED_VALUE'
                  "
                >
                  <v-switch
                    class="ma-0"
                    color="error"
                    v-model="field.required"
                    dense
                    inset
                    hide-details
                    tabindex="5"
                  >
                    <template v-slot:label>
                      <div>
                        Required field
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Notifies the user if the field is empty, and may
                            optionally prevent an unfinished order from being
                            submitted (preference available in the Manufacturer
                            Settings).
                          </span>
                        </v-tooltip>
                      </div>
                    </template>
                  </v-switch>
                </div>
                <!-- Show Instructions -->
                <div
                  class="ml-n1"
                  style="max-width: fit-content"
                  v-if="
                    field.inputType != 'SECTION' &&
                    field.inputType != 'FIXED_VALUE'
                  "
                >
                  <v-switch
                    class="ma-0"
                    color="primary"
                    dense
                    inset
                    hide-details
                    tabindex="7"
                    v-model="isShowHint"
                  >
                    <template v-slot:label>
                      <div>
                        Add instructions
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Adds an instruction or reminder when the field is
                            selected. Instructions are not displayed on the
                            finished order form.
                          </span>
                        </v-tooltip>
                      </div>
                    </template>
                  </v-switch>
                </div>
                <!-- Field Hint Text Field -->
                <v-slide-y-transition>
                  <v-text-field
                    class="mb-3"
                    @keydown.enter.prevent
                    label="Instructions"
                    tabindex="6"
                    hide-details
                    v-model="field.hint"
                    v-if="
                      isShowHint &&
                      field.inputType != 'SECTION' &&
                      field.inputType != 'FIXED_VALUE'
                    "
                    autoComplete="nope"
                    autofocus
                  ></v-text-field>
                </v-slide-y-transition>
                <!-- Add Char Limit -->
                <div
                  class="ml-n1"
                  style="max-width: fit-content"
                  v-if="field.inputType === 'ALPHA_NUM'"
                >
                  <v-switch
                    class="ma-0"
                    color="primary"
                    dense
                    inset
                    hide-details
                    tabindex="7"
                    v-model="isShowCharLimit"
                  >
                    <template v-slot:label>
                      <div>Add character limit</div>
                    </template>
                  </v-switch>
                </div>
                <v-slide-y-transition>
                  <v-text-field
                    v-if="isShowCharLimit && field.inputType === 'ALPHA_NUM'"
                    class="mb-n1"
                    label="Character Limit"
                    :rules="[charLimitValidation]"
                    :min="5"
                    autoComplete="nope"
                    :value="field.charLimit"
                    type="number"
                    @keydown.enter.prevent
                    @input="updateCharLimit"
                    autofocus
                  ></v-text-field>
                </v-slide-y-transition>
                <!-- Display search bar -->
                <div
                  class="ml-n1"
                  style="max-width: fit-content"
                  v-if="
                    field.inputType == 'SINGLE_SELECT' ||
                    field.inputType == 'MULTI_SELECT' ||
                    field.inputType == 'TRIMMING_LIBRARY'
                  "
                >
                  <v-switch
                    class="ma-0"
                    color="primary"
                    dense
                    inset
                    hide-details
                    tabindex="7"
                    v-model="isDisplaySearch"
                  >
                    <template v-slot:label>
                      <div>
                        Display a search bar
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Make the field options searchable with an
                            auto-selected searchbar.
                          </span>
                        </v-tooltip>
                      </div>
                    </template>
                  </v-switch>
                </div>
                <!-- Hide on PDF if Empty -->
                <div
                  class="ml-n1"
                  style="max-width: fit-content"
                  v-if="
                    field.inputType == 'SINGLE_SELECT' ||
                    field.inputType == 'MULTI_SELECT' ||
                    field.inputType == 'BOOLEAN' ||
                    field.inputType == 'NUMERIC' ||
                    field.inputType == 'NUMERIC_ALLOWANCE' ||
                    field.inputType == 'ALTERATION_TYPE' ||
                    field.inputType == 'ALPHA_NUM' ||
                    field.inputType == 'TEXT'
                  "
                >
                  <v-switch
                    v-if="!isMMField"
                    class="ma-0"
                    color="primary"
                    dense
                    inset
                    hide-details
                    tabindex="7"
                    v-model="field.isHideEmpty"
                  >
                    <template v-slot:label>
                      <div>
                        Hide on finished order if empty
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Hides the field on the finished PDF if no value is
                            present. Use with caution: some manufacturers prefer
                            to see an empty field rather than no field at all.
                          </span>
                        </v-tooltip>
                      </div>
                    </template>
                  </v-switch>
                </div>
                <!-- Logic Switch -->
                <div class="ml-n1" style="max-width: fit-content">
                  <v-switch
                    class="ma-0"
                    color="primary"
                    dense
                    inset
                    hide-details
                    tabindex="7"
                    v-model="hasLogic"
                  >
                    <template v-slot:label>
                      <div>
                        Add logic
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Show or hide this field based other field
                            conditions.
                          </span>
                        </v-tooltip>
                      </div>
                    </template>
                  </v-switch>
                </div>
                <!-- Logic -->
                <div
                  class="mt-3"
                  v-if="(isLogicEnabled && field.logic) || hasLogic"
                >
                  <v-card-title class="px-0 mb-2">Logic</v-card-title>
                  <template v-if="field.logic">
                    <LogicDescription
                      :logicObj="logicObj"
                      :fields="filteredFields"
                    />
                    <div class="mt-4">
                      <v-btn
                        tabindex="14"
                        elevation="0"
                        primary
                        color="primary"
                        outlined
                        @click="openLogicModal()"
                        small
                        class="mr-2"
                      >
                        Edit Logic
                      </v-btn>
                      <v-btn
                        tabindex="15"
                        elevation="0"
                        color="error"
                        outlined
                        @click="removeLogic"
                        small
                      >
                        Remove Logic
                      </v-btn>
                    </div>
                  </template>
                </div>
                <!-- MANAGE OPTIONS Section -->
                <div class="mt-5">
                  <v-slide-y-reverse-transition>
                    <!-- Measurement + Allowance -->
                    <div v-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                      <v-card-title class="px-0 pb-1">
                        Manage Options
                      </v-card-title>
                      <v-switch
                        class="ma-0 mt-3"
                        color="primary"
                        dense
                        inset
                        hide-details
                        v-model="field.isEditableOnTemplate"
                        tabindex="7"
                      >
                        <template v-slot:label>
                          <div>
                            Apply the allowance with a template, and make it
                            read-only
                            <v-tooltip bottom max-width="350">
                              <template v-slot:activator="{ on }">
                                <v-icon
                                  v-on="on"
                                  size="15"
                                  color="grey lighten-1"
                                  style="margin-top: -3px; margin-left: 4px"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              <span>
                                This is helpful when applying fit sizes with a
                                template, such as 'Slim', 'Loose', etc.
                                Allowances are created and saved in the
                                template, and when the template is applied, the
                                allowance value cannot be edited.
                              </span>
                            </v-tooltip>
                          </div>
                        </template>
                      </v-switch>
                    </div>
                    <!-- Fixed Value -->
                    <div v-if="field.inputType == 'FIXED_VALUE'">
                      <v-card-title class="px-0">Edit Fixed Value</v-card-title>
                      <v-row>
                        <v-col cols="12" md="7">
                          <form autocomplete="off">
                            <v-text-field
                              @keydown.enter.prevent
                              v-model="field.hint"
                              label="Fixed Value"
                              color="primary"
                              hide-details
                              tabindex="2"
                              required
                              autoComplete="nope"
                              autoCorrect="off"
                            ></v-text-field>
                          </form>
                        </v-col>
                        <v-col cols="12" md="5">
                          <form autocomplete="off">
                            <v-tooltip slot="append" bottom max-width="200">
                              <template v-slot:activator="{ on }">
                                <v-text-field
                                  tabindex="12"
                                  @keydown.enter.prevent
                                  label="Manufacturer Code"
                                  v-model="field.extraMfCode"
                                  hide-details
                                  autoComplete="nope"
                                  autoCorrect="off"
                                >
                                  <v-icon
                                    v-on="on"
                                    slot="append"
                                    size="15"
                                    color="grey lighten-1"
                                    style="margin-top: 4px"
                                  >
                                    mdi-information-outline
                                  </v-icon>
                                </v-text-field>
                              </template>
                              <span>
                                Additional code or information that is displayed
                                next to the fixed option on the order form
                              </span>
                            </v-tooltip>
                          </form>
                        </v-col>
                      </v-row>
                      <v-switch
                        class="ma-0 mt-5"
                        color="primary"
                        dense
                        inset
                        hide-details
                        tabindex="7"
                        v-model="isHideFixed"
                      >
                        <template v-slot:label>
                          <div>
                            Hide this field when editing orders, but always show
                            it on the finished order form
                          </div>
                        </template>
                      </v-switch>
                    </div>
                    <!-- Alterations -->
                    <div v-if="field.inputType == 'ALTERATION_TYPE'">
                      <v-card-title class="pb-0 px-0">
                        Alteration Type
                      </v-card-title>
                      <v-radio-group v-model="altType" dense hide-details>
                        <v-radio
                          v-for="value in altTypes"
                          :value="value"
                          :key="value"
                          :label="value"
                        ></v-radio>
                      </v-radio-group>
                      <v-slide-y-transition>
                        <div v-if="altType === 'Custom Option'" class="ml-6">
                          <v-text-field
                            class="mt-4"
                            v-model="customAltUpper"
                            label="Upper Value"
                            hide-details
                            tabindex="12"
                            style="max-width: 200px"
                            outlined
                          />
                          <v-text-field
                            class="mt-4"
                            v-model="customAltLower"
                            label="Lower Value"
                            dense
                            hide-details
                            tabindex="12"
                            style="max-width: 200px"
                            outlined
                          />
                        </div>
                      </v-slide-y-transition>
                    </div>
                    <!-- Options and Gallery-->
                    <div
                      v-if="
                        field.inputType === 'SINGLE_SELECT' ||
                        field.inputType === 'MULTI_SELECT'
                      "
                    >
                      <v-card-title class="px-0 mb-2">
                        Manage Options
                      </v-card-title>
                      <!-- Gallery Option -->
                      <v-row>
                        <v-col class="col-4">
                          <v-radio-group
                            dense
                            v-model="gallery"
                            class="mt-0"
                            hide-details
                          >
                            <v-radio
                              tabindex="9"
                              label="List"
                              :value="false"
                              class="mb-1"
                            ></v-radio>
                            <v-radio
                              tabindex="10"
                              :value="true"
                              :disabled="!isGalleryEnabled && storeId"
                              label="Image Gallery"
                            ></v-radio>
                          </v-radio-group>
                        </v-col>
                        <v-col class="col-8">
                          <v-row no-gutters v-if="gallery">
                            <v-col class="cols-md-2 px-1">
                              <v-card
                                @click="gallerySize = 'xs'"
                                outlined
                                :class="{ card_select: gallerySize === 'xs' }"
                                class="text-center pa-1 hover-card-border"
                              >
                                <v-icon size="24">mdi-view-comfy</v-icon>
                                <v-card-text class="pa-0">Small</v-card-text>
                              </v-card>
                            </v-col>
                            <v-col class="cols-md-2 px-1">
                              <v-card
                                @click="gallerySize = 'sm'"
                                outlined
                                :class="{ card_select: gallerySize === 'sm' }"
                                class="text-center pa-1 hover-card-border"
                              >
                                <v-icon size="24">mdi-view-module</v-icon>
                                <v-card-text class="pa-0">Medium</v-card-text>
                              </v-card>
                            </v-col>
                            <v-col class="cols-md-2 px-1">
                              <v-card
                                @click="gallerySize = 'md'"
                                flat
                                outlined
                                :class="{ card_select: gallerySize === 'md' }"
                                class="text-center pa-1 hover-card-border"
                              >
                                <v-icon size="24">mdi-view-grid</v-icon>
                                <v-card-text class="pa-0">Large</v-card-text>
                              </v-card>
                            </v-col>
                            <v-col class="cols-md-2 px-1">
                              <v-card
                                @click="gallerySize = 'lg'"
                                flat
                                outlined
                                :class="{ card_select: gallerySize === 'lg' }"
                                class="text-center pa-1 hover-card-border"
                              >
                                <v-icon size="24">mdi-rectangle</v-icon>
                                <v-card-text class="pa-0">Full</v-card-text>
                              </v-card>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                      <div class="mt-4">
                        <v-btn
                          outlined
                          color="primary"
                          @click="toggleAddItemMode(true)"
                        >
                          <v-icon left>mdi-plus-box-multiple</v-icon>
                          Add Items
                          <v-chip
                            v-if="$vuetify.breakpoint.mdAndUp"
                            class="keyboard-hint hint-light ml-2"
                            x-small
                            label
                          >
                            <span>{{ isMac ? '⌘' : 'CTRL' }} + I</span>
                          </v-chip>
                        </v-btn>
                      </div>
                    </div>
                  </v-slide-y-reverse-transition>
                  <!-- Show divided by two field -->
                  <div
                    class="mb-1"
                    style="max-width: fit-content"
                    v-if="
                      (field.inputType == 'NUMERIC' ||
                        field.inputType == 'TRY_ON_ADJUSTMENT' ||
                        field.inputType == 'NUMERIC_ALLOWANCE') &&
                      parentGarInfo &&
                      parentGarInfo.manufacturer &&
                      parentGarInfo.manufacturer.name.search(/trands/i) >= 0
                    "
                  >
                    <v-card-title class="px-0 mb-2">
                      Trands Options
                    </v-card-title>
                    <v-switch
                      class="ma-0"
                      color="primary"
                      dense
                      inset
                      hide-details
                      tabindex="7"
                      v-model="field.isDividedByTwo"
                    >
                      <template v-slot:label>
                        <div>
                          Include measurement divided by two on finished orders
                          <!-- <v-tooltip bottom max-width="250">
                            <template v-slot:activator="{ on }">
                              <v-icon
                                v-on="on"
                                class="ml-1"
                                size="15"
                                color="grey"
                                style="margin-top: -1px"
                                >mdi-information-outline</v-icon
                              >
                            </template>
                            <span>
                              Display value divided by 2 on finished orders.
                            </span>
                          </v-tooltip> -->
                        </div>
                      </template>
                    </v-switch>
                  </div>
                </div>
                <!-- Trimming Library -->
                <div v-if="field.inputType == 'TRIMMING_LIBRARY'">
                  <v-card-title class="px-0 mb-2">
                    Selected Library
                  </v-card-title>
                  <v-select
                    :items="sortedTrimmingLibraries"
                    item-text="name"
                    item-value="id"
                    v-model="selectedLibraryId"
                    label="Trimming Library"
                    no-data-text="No libraries available"
                    :error="hasError"
                    :error-messages="errorMessages"
                  ></v-select>
                </div>
                <!-- <div v-if="field.inputType == 'TRIMMING_LIBRARY'">
                  <v-card
                    outlined
                    class="custom-scroll"
                    style="max-height: 260px; height: 260px; overflow: auto"
                  >
                    <v-fade-transition mode="out-in">
                      <div v-if="selectedLibrary" key="1">
                        <v-text-field
                          v-model="search"
                          label="Search"
                          prepend-inner-icon="mdi-magnify"
                          clearable
                          flat
                          solo
                          hide-details
                          dense
                        ></v-text-field>
                        <v-divider></v-divider>
                        <v-list
                          dense
                          class="py-0 mt-2"
                          style="border-radius: 6px"
                          key="1"
                        >
                          <template v-if="filteredOptions.length">
                            <v-list-item
                              v-for="(opt, i) in filteredOptions"
                              :key="i"
                              class="d-flex align-center field form-item pr-2"
                            >
                  
                              <div
                                v-if="
                                  $vuetify.breakpoint.smAndUp &&
                                  opt.itemType !== 'HEADER' &&
                                  (opt.image || opt.image_url) &&
                                  opt.itemType !== 'WRITE_IN'
                                "
                                class="align-self-center"
                              >
                                <v-avatar
                                  class="image-thumb mr-2"
                                  :class="{ background: !opt.image }"
                                  size="44"
                                >
                                  <template>
                                    <img
                                      :src="
                                        typeof opt.image === 'string'
                                          ? opt.image
                                          : opt.image_url
                                      "
                                      class="item-img"
                                    />
                                  </template>
                                </v-avatar>
                              </div>

                  
                              <v-list-item-content>
                                <v-list-item-title>
                                  <div
                                    :class="{
                                      'font-weight-bold':
                                        opt.itemType === 'HEADER',
                                    }"
                                    class="d-flex align-center"
                                  >
                                    <div>
                                      <div class="item-name">
                                        {{ opt.value }}
                                      </div>
                                      <div v-if="opt.mfCode" class="caption">
                                        {{ opt.mfCode }}
                                      </div>
                                    </div>
                                    <v-chip
                                      v-if="opt.itemType === 'WRITE_IN'"
                                      small
                                      class="ml-2"
                                      color="grey"
                                      outlined
                                    >
                                      Write-In
                                    </v-chip>
                                    <v-menu
                                      v-if="
                                        opt.itemType === 'SELECT' &&
                                        opt.hasDescription
                                      "
                                      max-width="380px"
                                      right
                                      bottom
                                      open-on-hover
                                      offset-y
                                    >
                                      <template v-slot:activator="{ on }">
                                        <v-btn
                                          small
                                          plain
                                          v-on="on"
                                          class="ml-1 cursor-default desc-button"
                                        >
                                          <v-icon left size="15">
                                            mdi-text
                                          </v-icon>
                                          Description
                                        </v-btn>
                                      </template>
                                      <v-card>
                                        <v-card-text
                                          class="notes-text explainer"
                                        >
                                          <span v-html="opt.description"></span>
                                        </v-card-text>
                                      </v-card>
                                    </v-menu>
                                  </div>
                                </v-list-item-title>
                              </v-list-item-content>
                            </v-list-item>
                          </template>
                          <v-list-item v-else disabled>
                            <v-list-item-title>
                              No options available
                            </v-list-item-title>
                          </v-list-item>
                        </v-list>
                      </div>
                      <div v-else key="2">
                        <v-card-text class="grey--text font-italic">
                          No fields available
                        </v-card-text>
                      </div>
                    </v-fade-transition>
                  </v-card>
                </div> -->
              </v-card-text>
            </template>

            <template v-else-if="addItemMode">
              <v-card-text>
                <a
                  href="#"
                  @click.prevent="toggleAddItemMode(false)"
                  class="back-link"
                >
                  <v-icon>mdi-chevron-left</v-icon>
                  <span>Back to field info</span>
                </a>
                <!-- Add Option -->
                <v-slide-y-reverse-transition hide-on-leave>
                  <div v-if="showOptionTypes">
                    <v-card-title class="px-0">Add New Item</v-card-title>
                    <v-list class="padded mx-0">
                      <v-list-item
                        v-for="item in filteredItemTypes"
                        :key="item.id"
                        style="min-height: 60px; height: 60px"
                        selectable
                        @click="selectOptionType(item)"
                      >
                        <v-list-item-icon>
                          <v-icon size="22">{{ item.icon }}</v-icon>
                        </v-list-item-icon>
                        <div class="d-flex flex-column align-start">
                          <v-list-item-content class="pa-0 align-self-start">
                            <v-list-item-title>
                              {{ item.text }}
                            </v-list-item-title>
                          </v-list-item-content>
                          <v-card-text class="pa-0">
                            <div class="caption">{{ item.caption }}</div>
                          </v-card-text>
                        </div>
                      </v-list-item>
                    </v-list>
                  </div>
                </v-slide-y-reverse-transition>

                <template v-if="!showOptionTypes">
                  <v-card-title class="px-0">Add Items</v-card-title>
                  <div @keydown.enter="addOption" class="mt-3">
                    <v-row>
                      <!-- Option Type -->
                      <v-col class="col-12 col-md-12">
                        <v-select
                          v-model="option.itemType"
                          @change="handleChangeItemType"
                          :items="filteredItemTypes"
                          label="Item Type"
                          hide-details
                          item-value="value"
                          item-text="text"
                          :prepend-inner-icon="
                            option.itemType == 'HEADER'
                              ? 'mdi-text-shadow'
                              : option.itemType == 'WRITE_IN'
                              ? 'mdi-form-textbox'
                              : option.itemType == 'TRIMMING_LIBRARY'
                              ? 'mdi-bookshelf'
                              : option.itemType == 'SELECT'
                              ? 'mdi-checkbox-marked-outline'
                              : ''
                          "
                          ref="optionType"
                          class="left-align-label"
                          tabindex="1"
                        >
                          <template v-slot:item="{ props, on, item }">
                            <v-list-item
                              v-bind="props"
                              v-on="on"
                              style="min-height: 56px; height: 56px"
                            >
                              <v-list-item-icon>
                                <v-icon size="22">{{ item.icon }}</v-icon>
                              </v-list-item-icon>
                              <div class="d-flex flex-column align-start">
                                <v-list-item-content
                                  class="pa-0 align-self-start"
                                >
                                  <v-list-item-title>
                                    {{ item.text }}
                                  </v-list-item-title>
                                </v-list-item-content>
                                <v-card-text class="pa-0">
                                  <div class="caption">
                                    {{ item.caption }}
                                  </div>
                                </v-card-text>
                              </div>
                            </v-list-item>
                          </template>
                        </v-select>
                      </v-col>
                      <!-- Position -->
                      <v-col class="col-12 col-md-12">
                        <v-radio-group
                          v-model="addItemBottom"
                          dense
                          class="mt-0"
                        >
                          <v-radio
                            color="primary"
                            label="Add to top of list"
                            :value="false"
                            class="mb-1"
                            tabindex="2"
                          ></v-radio>
                          <v-radio
                            color="primary"
                            label="Add to bottom of list"
                            :value="true"
                            tabindex="3"
                          ></v-radio>
                        </v-radio-group>
                      </v-col>
                      <!-- Draft Status -->
                      <v-col
                        class="col-12 col-md-12"
                        v-if="option.itemType !== 'TRIMMING_LIBRARY'"
                      >
                        <v-select
                          v-model="option.status"
                          class="item-status-select"
                          :items="publishStatusItemsOptions"
                          item-text="text"
                          item-value="value"
                          dense
                          outlined
                          style="max-width: 170px"
                          hide-details
                        >
                          <template v-slot:item="data">
                            <v-list-item-content>
                              <v-list-item-title>
                                <div class="d-flex align-center">
                                  <v-icon
                                    :color="data.item.color"
                                    size="8"
                                    class="mr-2"
                                  >
                                    mdi-circle
                                  </v-icon>
                                  {{ data.item.text }}
                                </div>
                              </v-list-item-title>
                            </v-list-item-content>
                          </template>

                          <template v-slot:selection="data">
                            <v-list-item-content>
                              <div class="d-flex align-center">
                                <v-icon
                                  :color="data.item.color"
                                  size="8"
                                  class="mr-2"
                                >
                                  mdi-circle
                                </v-icon>
                                {{ data.item.text }}
                              </div>
                            </v-list-item-content>
                          </template>
                        </v-select>
                      </v-col>
                      <!-- Option Name -->
                      <v-col
                        class="col-12 col-md-7"
                        v-if="option.itemType !== 'TRIMMING_LIBRARY'"
                      >
                        <form autocomplete="off">
                          <v-text-field
                            @keydown.enter.prevent
                            :label="
                              option.itemType == 'HEADER'
                                ? 'Header Text'
                                : option.itemType == 'WRITE_IN'
                                ? 'Write-In Label'
                                : 'Option Name'
                            "
                            v-model="option.name"
                            hide-details
                            ref="optionName"
                            autoComplete="nope"
                            autoCorrect="off"
                            class="pt-0"
                            @focus="onFieldFocus"
                            @blur="onFieldBlur"
                            tabindex="4"
                          ></v-text-field>
                        </form>
                      </v-col>
                      <v-col
                        class="col-12 col-md-12"
                        v-if="option.itemType == 'TRIMMING_LIBRARY'"
                      >
                        <v-select
                          :items="sortedTrimmingLibraries"
                          item-text="name"
                          item-value="id"
                          v-model="appendLibraryId"
                          label="Trimming Library"
                          no-data-text="No libraries available"
                          :error="hasError"
                          :error-messages="errorMessages"
                          :item-disabled="disableLibrary"
                        ></v-select>
                      </v-col>
                      <!-- mfCode for Options-->
                      <v-col
                        class="col-12 col-md-5"
                        v-if="option.itemType !== 'TRIMMING_LIBRARY'"
                      >
                        <form autocomplete="off">
                          <v-tooltip slot="append" bottom max-width="200">
                            <template v-slot:activator="{ on }">
                              <v-text-field
                                @keydown.enter.prevent
                                label="Manufacturer Code"
                                v-model="option.mfCode"
                                hide-details
                                autoComplete="nope"
                                autoCorrect="off"
                                class="pt-0"
                                @focus="onFieldFocus"
                                @blur="onFieldBlur"
                                tabindex="5"
                              >
                                <v-icon
                                  v-on="on"
                                  slot="append"
                                  size="15"
                                  color="grey lighten-1"
                                  style="margin-top: 4px"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </v-text-field>
                            </template>
                            <span>
                              Additional code or information that is displayed
                              next to the selected option on the order form
                            </span>
                          </v-tooltip>
                        </form>
                      </v-col>
                      <v-col
                        class="col-12 col-md-12 mt-2"
                        v-if="
                          gallery &&
                          (isGalleryEnabled || !storeId) &&
                          option.itemType == 'SELECT'
                        "
                        style="height: 70px"
                      >
                        <!-- Add Option Image -->
                        <div
                          v-if="option.image_url || option.image"
                          class="d-flex align-center"
                        >
                          <v-avatar style="border-radius: 6px" size="44">
                            <v-img
                              :src="option.image_url || option.image"
                              max-width="100"
                              max-height="100"
                              contain
                            ></v-img>
                          </v-avatar>
                          <!-- edit buttons -->
                          <div v-if="option.image" class="ml-4">
                            <v-btn
                              small
                              @click="triggerFileInput"
                              class="mr-2"
                              tabindex="6"
                            >
                              Update Image
                            </v-btn>
                            <v-btn small @click="removeImage" tabindex="7">
                              Remove Image
                            </v-btn>
                          </div>
                        </div>
                        <div v-else class="d-flex flex-row align-center">
                          <v-btn
                            @click="triggerFileInput"
                            outlined
                            color="primary"
                            tabindex="6"
                          >
                            <v-icon left>mdi-image</v-icon>
                            Upload Image
                          </v-btn>

                          <div
                            class="d-flex align-start justify-end flex-row ml-12"
                          >
                            <v-icon
                              class="mr-1"
                              style="margin-top: 3px"
                              size="15"
                              color="grey lighten-1"
                            >
                              mdi-information-outline
                            </v-icon>
                            <div class="caption">
                              Upload an image (max 5MB) to automatically fill
                              the Option Name with the image file name.
                            </div>
                          </div>
                        </div>
                        <!-- file input hidden -->
                        <v-file-input
                          ref="fileInput"
                          v-show="
                            (isGalleryEnabled || !storeId) &&
                            gallery &&
                            option.itemType == 'SELECT' &&
                            !option.image
                          "
                          class="d-none"
                          show-size
                          @keydown.enter.prevent
                          prepend-inner-icon="mdi-image"
                          prepend-icon=""
                          hint="File size limit 5mb"
                          persistent-hint
                          placeholder="Option Image"
                          v-model="option.image"
                          @change="handleFileUpload"
                        ></v-file-input>
                      </v-col>
                      <v-col
                        class="col-12 col-md-12"
                        v-if="option.itemType == 'SELECT'"
                      >
                        <v-switch
                          class="ma-0"
                          color="primary"
                          dense
                          inset
                          hide-details
                          v-model="option.hasDescription"
                          tabindex="8"
                        >
                          <template v-slot:label>
                            <div>
                              Add description
                              <v-tooltip bottom max-width="250">
                                <template v-slot:activator="{ on }">
                                  <v-icon
                                    v-on="on"
                                    class="ml-1"
                                    size="15"
                                    color="grey lighten-1"
                                    style="margin-top: -1px"
                                  >
                                    mdi-information-outline
                                  </v-icon>
                                </template>
                                <span>
                                  Add a description of the item to be displayed
                                  when making a selection. Descriptions are not
                                  displayed on the finished order form.
                                </span>
                              </v-tooltip>
                            </div>
                          </template>
                        </v-switch>
                        <v-slide-y-transition hide-on-leave>
                          <tiptap-vuetify
                            v-show="option.hasDescription"
                            :key="option.hasDescription"
                            ref="tiptapDesc"
                            v-model="option.description"
                            @focus="isTiptapFocused = true"
                            @blur="isTiptapFocused = false"
                            class="mt-6"
                            :class="{ 'tiptap-focus': isTiptapFocused }"
                            :extensions="extensions"
                            tabindex="9"
                          />
                        </v-slide-y-transition>
                      </v-col>
                    </v-row>
                    <!-- Add Option Button -->
                    <v-btn
                      class="mt-8"
                      elevation="0"
                      primary
                      color="primary"
                      :disabled="
                        (option.itemType !== 'TRIMMING_LIBRARY' &&
                          !option.name) ||
                        !option.itemType ||
                        (option.itemType === 'TRIMMING_LIBRARY' &&
                          !appendLibraryId) ||
                        (option.hasDescription && isDescriptionEmpty)
                      "
                      @click="addOption"
                      tabindex="10"
                    >
                      Add Item
                      <v-chip
                        v-if="
                          $vuetify.breakpoint.mdAndUp && isInputFieldFocused
                        "
                        class="keyboard-hint ml-2"
                        :class="
                          !option.name
                            ? 'grey--text text--lighten-1'
                            : 'white--text'
                        "
                        x-small
                        label
                      >
                        Enter
                      </v-chip>
                    </v-btn>
                  </div>
                </template>
              </v-card-text>
            </template>
          </v-col>
          <!-- Column for items -->
          <v-col
            class="py-0"
            v-if="
              (field.inputType === 'SINGLE_SELECT' ||
                field.inputType === 'MULTI_SELECT') &&
              (field.options.length !== 0 || addItemMode)
            "
          >
            <v-card-text
              class="custom-scroll scrollable pt-6"
              style="max-height: calc(100vh - 63px)"
            >
              <v-card height="fit-content">
                <v-card-title>Items</v-card-title>
                <v-list
                  class="mh-100 oh-auto pt-0 pb-0"
                  style="overflow: visible"
                  :class="{ 'drag-cursor': drag }"
                >
                  <v-list-item
                    v-if="field.options.length === 0"
                    disabled
                    class="option"
                  >
                    <v-list-item-content>
                      <v-list-item-title>
                        <span v-text="'Please add an item at left'"></span>
                      </v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                  <draggable
                    :list="field.options"
                    animation="200"
                    :options="{ animation: 200, scroll: true }"
                    @start="drag = true"
                    @end="drag = false"
                    handle=".handle"
                    force-fallback="true"
                  >
                    <transition-group name="field" tag="div">
                      <template v-for="(opt, i) in field.options">
                        <v-list-item
                          :key="i"
                          class="d-flex align-center field form-item pr-2"
                        >
                          <v-list-item-icon
                            :class="{
                              'hover-toggle': !isIos && !isMobile,
                              hide: drag,
                            }"
                            @mousedown="dragItem = true"
                            @mouseup="dragItem = false"
                            @mouseleave="dragItem = false"
                          >
                            <v-icon class="handle move" size="22" color="grey">
                              mdi-drag-vertical
                            </v-icon>
                          </v-list-item-icon>
                          <!-- Option Image -->
                          <div
                            v-if="
                              $vuetify.breakpoint.smAndUp &&
                              gallery &&
                              (isGalleryEnabled || !storeId) &&
                              opt.itemType !== 'HEADER' &&
                              opt.itemType !== 'WRITE_IN'
                            "
                            class="align-self-center"
                          >
                            <v-avatar
                              class="image-thumb mr-2"
                              :class="{ background: !opt.image }"
                              size="44"
                            >
                              <template v-if="opt.image || opt.image_url">
                                <img
                                  :src="
                                    typeof opt.image === 'string'
                                      ? opt.image
                                      : opt.image_url
                                  "
                                  class="item-img"
                                />
                              </template>
                              <template v-else>
                                <v-icon
                                  v-if="opt.itemType == 'TRIMMING_LIBRARY'"
                                  color="grey"
                                  size="28"
                                >
                                  mdi-bookshelf
                                </v-icon>

                                <v-icon v-else color="rgba(0,0,0,.1)" size="28">
                                  mdi-image-off-outline
                                </v-icon>
                              </template>
                            </v-avatar>
                          </div>

                          <!-- Option Name -->
                          <v-list-item-content>
                            <v-list-item-title>
                              <div
                                :class="{
                                  'font-weight-bold': opt.itemType === 'HEADER',
                                }"
                                class="d-flex align-center"
                              >
                                <div
                                  :class="{
                                    'item-name-wrapper':
                                      opt.itemType === 'SELECT',
                                  }"
                                >
                                  <div class="item-name">
                                    <!-- Trimming Library name formatting -->
                                    <template
                                      v-if="opt.itemType === 'TRIMMING_LIBRARY'"
                                    >
                                      Trimming Library : {{ opt.value }}
                                    </template>

                                    <!-- Normal items -->
                                    <template v-else>
                                      {{ opt.value }}
                                    </template>
                                  </div>
                                  <div
                                    v-if="opt.mfCode"
                                    class="caption"
                                    style="margin-top: 1px; margin-bottom: -3px"
                                  >
                                    {{ opt.mfCode }}
                                  </div>
                                  <div
                                    v-else-if="
                                      opt.itemType === 'TRIMMING_LIBRARY'
                                    "
                                    class="caption"
                                    style="margin-top: 1px; margin-bottom: -3px"
                                  >
                                    {{ opt.optionsCount }} Items
                                  </div>
                                </div>
                                <item-list-chip
                                  v-if="opt.status === 'draftItem'"
                                  name="Draft"
                                  color="draft"
                                  class="ml-1"
                                />
                                <v-chip
                                  v-if="opt.itemType === 'WRITE_IN'"
                                  small
                                  class="ml-2"
                                  color="grey"
                                  outlined
                                >
                                  Write-In
                                </v-chip>
                                <v-menu
                                  v-if="
                                    opt.itemType === 'SELECT' &&
                                    opt.hasDescription
                                  "
                                  max-width="380px"
                                  right
                                  bottom
                                  open-on-hover
                                  offset-y
                                >
                                  <template v-slot:activator="{ on }">
                                    <v-btn
                                      small
                                      plain
                                      v-on="on"
                                      v-if="
                                        opt.itemType === 'SELECT' &&
                                        opt.hasDescription
                                      "
                                      class="ml-1 cursor-default desc-button"
                                    >
                                      <v-icon left size="15">mdi-text</v-icon>
                                      Description
                                    </v-btn>
                                  </template>
                                  <v-card>
                                    <v-card-text class="notes-text explainer">
                                      <span v-html="opt.description"></span>
                                    </v-card-text>
                                  </v-card>
                                </v-menu>
                              </div>
                            </v-list-item-title>
                          </v-list-item-content>
                          <v-list-item-icon
                            class="field-buttons justify-end"
                            :class="{
                              'hover-toggle': !isIos && !isMobile,
                              hide: drag || dragItem,
                            }"
                            v-if="$vuetify.breakpoint.smAndUp"
                          >
                            <v-btn
                              v-if="opt.itemType !== 'TRIMMING_LIBRARY'"
                              class="mr-2"
                              @click="editOption(opt)"
                              small
                            >
                              <v-icon left size="14">mdi-pencil</v-icon>
                              Edit
                            </v-btn>
                            <v-btn
                              icon
                              small
                              @click="removeOption(i)"
                              color="error"
                            >
                              <v-icon size="15" color="error">
                                mdi-trash-can-outline
                              </v-icon>
                            </v-btn>
                          </v-list-item-icon>
                        </v-list-item>
                      </template>
                    </transition-group>
                  </draggable>
                  <!-- </v-list-item-group> -->
                </v-list>
              </v-card>
            </v-card-text>
          </v-col>
        </v-row>
      </template>
    </v-card>
    <template v-slot:append v-if="!showInputTypes">
      <v-sheet
        class="w-100 py-2"
        style="z-index: 1; background: #f7f7f7"
        :class="$vuetify.breakpoint.xs ? 'px-6' : ''"
      >
        <v-card-actions
          :class="$vuetify.breakpoint.xs ? 'd-flex' : 'd-flex pl-8'"
        >
          <v-btn
            tabindex="16"
            color="primary"
            elevation="0"
            @click="save()"
            :loading="loading"
            :disabled="!isValid || loading"
            :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : 'px-3'"
          >
            Save
            <v-chip
              v-if="$vuetify.breakpoint.mdAndUp"
              class="keyboard-hint ml-2"
              :class="
                !isValid || loading
                  ? 'grey--text text--lighten-1'
                  : 'white--text'
              "
              x-small
              label
            >
              {{ isMac ? '⌘' : 'CTRL' }} + S
            </v-chip>
          </v-btn>
          <v-btn
            tabindex="17"
            @keydown.tab="$refs.firstField.focus()"
            text
            @click="cancel"
            :class="$vuetify.breakpoint.xs ? 'px-4 ml-2 d-flex' : 'ml-2'"
          >
            Cancel
          </v-btn>
        </v-card-actions>
      </v-sheet>
    </template>
    <edit-option-modal
      activator="#edit-option-button"
      @optionUpdated="optionUpdated"
      :gallery="gallery"
      ref="optionModal"
    ></edit-option-modal>
    <!-- <load-template-modal
      ref="loadTemplateModal"
      @load-template="applyTemplate"
    ></load-template-modal> -->
    <!-- <save-template-modal
      ref="saveTemplateModal"
      :saveFieldHandler="save"
    ></save-template-modal> -->
    <edit-logic-modal
      ref="editLogicModal"
      :saveFieldHandler="save"
      :fields="editLogicFields"
      :fieldId="field ? field.id : null"
      @logic="setLogic"
      @cancelLogic="resetLogic"
    ></edit-logic-modal>
  </v-navigation-drawer>
</template>

<script lang="ts">
  import EditOptionModal from '@/components/form-builder/DialogEditFieldValue.vue';
  import EditLogicModal from '@/components/form-builder/EditLogicModal.vue';
  import LogicDescription from '@/components/form-builder/LogicDescription.vue';

  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  import { isNotNullish } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import { parseLogicString } from '@/utils/logicUtils';
  import checkApp from '@/utils/checkApp';
  import _ from 'lodash';
  import {
    TiptapVuetify,
    Bold,
    ListItem,
    BulletList,
    OrderedList,
    History,
  } from 'tiptap-vuetify';
  import ItemListChip from './ItemListChip.vue';
  import { createField } from '@/utils/apiService';

  export default {
    components: {
      draggable,
      EditOptionModal,
      EditLogicModal,
      LogicDescription,
      TiptapVuetify,
      ItemListChip,
    },
    props: {
      editField: Object,
      form: {
        type: Object,
        default: () => null,
      },
      fields: {
        type: Array,
        default: () => [],
      },
      topFields: {
        type: Array,
        default: () => [],
      },
      isMMField: {
        type: Boolean,
        default: false,
      },
    },
    mixins: [checkApp],
    filters,
    data() {
      return {
        inputTypeSearch: '',
        publishStatusOptions: [
          { text: 'Published', value: 'published', color: 'success' },
          { text: 'Draft', value: 'draft', color: 'draft' },
        ],
        publishStatusItemsOptions: [
          { text: 'Published Item', value: 'publishedItem', color: 'success' },
          { text: 'Draft Item', value: 'draftItem', color: 'draft' },
        ],
        addItemMode: false,
        addItemBottom: true,
        gallery: false,
        gallerySize: 'md',
        isDisplaySearch: false,
        isShowHint: false,
        isHideFixed: false,
        isLogicEnabled: false,
        isShowCharLimit: false,
        drag: false,
        dragItem: false,
        isOpen: false,
        extensions: [Bold, ListItem, BulletList, OrderedList, History],
        isTiptapFocused: false,
        field: { name: '', inputType: null, options: [], status: 'published' },
        showInputTypes: false,
        showOptionTypes: false,
        customAltUpper: '',
        customAltLower: '',
        indicatorTypes: [
          { text: 'Skin', value: 'Skin' },
          { text: 'Finished', value: 'Finished' },
          { text: 'Posture', value: 'Posture' },
          { text: 'Other', value: 'Other' },
        ],
        inputTypes: [
          { separator: true, name: 'Format' },
          {
            name: 'Section Header',
            type: 'SECTION',
            hint: 'A bold header that helps to organize the order form',
            icon: 'mdi-text-shadow',
          },
          { separator: true, name: 'Selectors' },
          {
            name: 'Select One',
            type: 'SINGLE_SELECT',
            hint: 'Select a single option from a list of options. Includes image galleries, dividers, write-in options.',
            icon: 'mdi-order-bool-descending-variant',
          },
          {
            name: 'Select Many',
            type: 'MULTI_SELECT',
            hint: 'Select multiple options from a list of options. Includes image galleries, dividers, write-in options.',
            icon: 'mdi-format-list-checkbox',
          },
          {
            name: 'Checkbox',
            type: 'BOOLEAN',
            hint: 'Single check box that toggles yes/no value',
            icon: 'mdi-checkbox-outline',
          },
          {
            name: 'Trimming Library',
            type: 'TRIMMING_LIBRARY',
            hint: 'Displays selectable options from a trimming library',
            icon: 'mdi-bookshelf',
          },
          {
            name: 'Fixed Value',
            type: 'FIXED_VALUE',
            hint: 'Displays a fixed value that cannot be edited',
            icon: 'mdi-pencil-lock-outline',
          },

          { separator: true, name: 'Text Fields' },
          {
            name: 'Text',
            type: 'ALPHA_NUM',
            hint: 'Simple single-line text field for typed values',
            icon: 'mdi-form-textbox',
          },
          {
            name: 'Formatted Notes',
            type: 'TEXT',
            hint: 'Multi-line text area with formatting tools for notes and remarks',
            icon: 'mdi-form-textarea',
          },
          { separator: true, name: 'Measurements' },
          {
            name: 'Measurement',
            type: 'NUMERIC',
            hint: 'Skin, finished, or other type of single measurement value',
            icon: 'mdi-numeric',
          },
          {
            name: 'Skin Measurement + Allowance',
            type: 'NUMERIC_ALLOWANCE',
            hint: 'Asks for a skin value and allowance value, then adds them to display the finished measurement',
            icon: 'mdi-numeric',
          },
          {
            name: 'Try-On Size ± Adjustment',
            type: 'TRY_ON_ADJUSTMENT',
            hint: 'Applies a try-on size value that can be adjusted with plus or minus increments. Only works together with try-on size templates.',
            icon: 'mdi-numeric',
          },
          {
            name: 'Alteration',
            type: 'ALTERATION_TYPE',
            hint: 'Ability to take-in/let-out, short/lengthen, etc., accompanied by a value ',
            icon: 'mdi-arrow-expand-horizontal',
          },
        ],
        altTypes: [
          'Take In / Let Out',
          'Shorten / Lengthen',
          'Increase / Decrease',
          'Forward / Backward',
          'Raise / Lower',
          'Raise / Deepen',
          'Narrow / Widen',
          'Right / Left',
          'Custom Option',
        ],
        itemTypes: [
          {
            text: 'Selectable Option',
            icon: 'mdi-checkbox-marked-outline',
            caption: 'Standard option to be selected when filling in the form',
            value: 'SELECT',
          },
          {
            text: 'Header',
            icon: 'mdi-text-shadow',
            caption: 'A custom text header to break up the options',
            value: 'HEADER',
          },
          {
            text: 'Write-In Option',
            icon: 'mdi-form-textbox',
            caption:
              'An option that opens a text box to fill in a custom value',
            value: 'WRITE_IN',
          },
          {
            text: 'Trimming Library',
            icon: 'mdi-bookshelf',
            caption: 'Seamlessly adds a trimming library to the list',
            value: 'TRIMMING_LIBRARY',
            requiresSingleSelect: true,
          },
        ],
        curInputTypeIndex: 1,
        option: {
          itemType: '',
          writeInContent: '',
          name: '',
          mfCode: '',
          image: null,
          hasDescription: false,
          description: '',
          status: 'publishedItem',
        },
        editing: false,
        loading: false,
        logic: {
          isVisible: false,
          isChosen: false,
          isAlwaysVisible: true,
          fieldId: 0,
          optionName: '',
        },
        altType: 0,
        hasError: false,
        errorMessages: '',
        isInputFieldFocused: false,
        editLogicFields: [],
        trimmingLibraries: [],
        selectedLibraryId: null,
        appendLibraryId: null,
        search: '',
        toDisableLibrary: [],
      };
    },
    mounted() {
      document.addEventListener('keydown', this.saveKeyPress);
      document.addEventListener('keydown', this.itemKeyPress);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.saveKeyPress);
      document.removeEventListener('keydown', this.itemKeyPress);
    },
    watch: {
      isOpen(v) {
        if (!v) {
          let path = this.$route.path;
          if (path.endsWith('/field')) {
            path = path.substr(0, path.length - 6);
            if (this.$route.query.tab) {
              path += '?tab=manufacturers';
            }
            this.$router.push(path);
          }
        }
      },
      addItemMode(newVal) {
        if (newVal) {
          this.$nextTick(() => {
            this.showOptionTypes = true;
          });
        } else {
          this.showOptionTypes = false;
        }
      },
      showInputTypes(v) {
        if (v) {
          const index = this.filteredInputTypes.findIndex(
            (el) => el.type == this.field.inputType
          );
          if (index != -1) {
            this.curInputTypeIndex = index;
          } else {
            this.curInputTypeIndex = undefined;
          }
        } else if (isNotNullish(this.curInputTypeIndex)) {
          this.field.inputType =
            this.filteredInputTypes[this.curInputTypeIndex].type;
        }
      },
      'option.hasDescription': function (newVal) {
        if (newVal) {
          this.isTiptapFocused = true;
          setTimeout(() => {
            if (this.$refs.tiptapDesc) {
              const editorContent =
                this.$refs.tiptapDesc.$el.querySelector('.ProseMirror');
              if (editorContent) {
                editorContent.focus(); // Programmatically focus the Tiptap content-editable area
              }
            }
          }, 500);
        }
      },
    },
    computed: {
      ...mapGetters({
        parentGarInfo: 'parentGarInfo',
        storeId: 'storeId',
        isGalleryEnabled: 'isGalleryEnabled',
        // isLogicField: "isLogicField",
      }),

      selectableInputTypes() {
        return this.menuInputTypes.filter((item) => !item.separator);
      },
      menuInputTypes() {
        const q = (this.inputTypeSearch || '').trim().toLowerCase();
        // If no query, return original list untouched
        if (!q) return this.inputTypes;

        // 1) Group items into sections: { sep, items[] }
        const sections = [];
        let current = { sep: null as any, items: [] as any[] };

        for (const it of this.inputTypes) {
          if (it.separator) {
            // start a new section
            if (current.sep || current.items.length) sections.push(current);
            current = { sep: it, items: [] };
          } else {
            current.items.push(it);
          }
        }
        // push last group
        if (current.sep || current.items.length) sections.push(current);

        // 2) Filter items within each section, keep section only if it has matches
        const out: any[] = [];
        for (const s of sections) {
          const filteredItems = s.items.filter((it) => {
            const hay = `${it.name || ''} ${it.hint || ''} ${
              it.type || ''
            }`.toLowerCase();
            return hay.includes(q);
          });
          if (filteredItems.length) {
            if (s.sep) out.push(s.sep); // push the header ONCE
            out.push(...filteredItems); // push matching items under it
          }
        }

        return out;
      },
      filteredItemTypes() {
        return this.itemTypes.filter((item) => {
          if (
            item.requiresSingleSelect &&
            this.field.inputType !== 'SINGLE_SELECT'
          ) {
            return false;
          }
          return true;
        });
      },
      selectedLibrary() {
        return (
          this.trimmingLibraries.find(
            (lib) => lib.id === this.selectedLibraryId
          ) || null
        );
      },
      sortedTrimmingLibraries() {
        if (!this.trimmingLibraries) return [];

        return [...this.trimmingLibraries].sort((a, b) => {
          return a.name.localeCompare(b.name);
        });
      },
      appendLibrary() {
        return (
          this.trimmingLibraries.find(
            (lib) => lib.id === this.appendLibraryId
          ) || null
        );
      },
      filteredOptions() {
        if (!this.selectedLibrary) return [];
        const options = this.selectedLibrary.options || [];
        return this.search
          ? options.filter((opt) =>
              opt.value.toLowerCase().includes(this.search.toLowerCase())
            )
          : options;
      },

      charLimitValidation() {
        return (value) => {
          const scientificNotationRegex = /e[+-]\d+/;
          const isFloat = /^-?\d+\.\d+$/.test(value);
          if (scientificNotationRegex.test(value)) {
            return 'Enter a valid number without scientific notation';
          }
          if (isFloat || String(value).endsWith('.')) {
            return 'Enter a valid number';
          }
          return value >= 1 || 'Enter number greater than or equal to 1';
        };
      },
      selectedInputTypeIcon() {
        // Find the item in inputTypes that matches the current inputType
        const selected = this.inputTypes.find(
          (item) => item.type === this.field.inputType
        );

        // Return the icon if found, otherwise return a default icon
        return selected && selected.icon ? selected.icon : null; //
      },
      isValid() {
        return (
          this.field.name &&
          this.field.inputType &&
          (this.field.inputType === 'SINGLE_SELECT' ||
          this.field.inputType === 'MULTI_SELECT'
            ? this.field.options.length > 0
            : true) &&
          (this.isShowCharLimit && this.field.inputType === 'ALPHA_NUM'
            ? !isNaN(this.charLimitValidation(this.field.charLimit))
            : true)
        );
      },
      logicObj() {
        const obj = parseLogicString(this.field.logic);
        obj.option = obj.option.map((opt) => {
          const field = this.filteredFields.find((f) => f.id == opt.fieldId);
          return {
            ...opt,
            fieldName: field ? field.name : '',
          };
        });
        return obj;
      },
      filteredInputTypes() {
        const list = this.inputTypes.filter((el) => el.type); // drop separators
        const q = (this.inputTypeSearch || '').trim().toLowerCase();
        if (!q) return list;
        return list.filter((el) => {
          const name = (el.name || '').toLowerCase();
          const hint = (el.hint || '').toLowerCase();
          const type = (el.type || '').toLowerCase();
          return name.includes(q) || hint.includes(q) || type.includes(q);
        });
      },
      filteredFields() {
        return this.field.isTopField ? this.topFields : this.fields;
      },
      hasLogic: {
        get() {
          return (
            this.isLogicEnabled ||
            (this.field.logic !== '' && this.field.logic !== null)
          );
        },
        set(value) {
          if (value) {
            // If enabling logic, open the modal
            this.openLogicModal();
          } else {
            // If disabling logic, clear field.logic
            this.field.logic = '';
          }
          this.isLogicEnabled = value;
        },
      },
      isDescriptionEmpty() {
        if (!this.option.description) return true;

        const cleanDescription = this.option.description
          .replace(/<[^>]*>/g, '')
          .trim();

        return cleanDescription.length === 0;
      },
    },
    methods: {
      handleCloseButton() {
        const hasName = !!(
          this.field &&
          this.field.name &&
          this.field.name.trim()
        );
        const hasType = !!(this.field && this.field.inputType);

        if (!hasName && !hasType) {
          this.showInputTypes = false;
          this.cancel(); // or: this.isOpen = false;
        } else {
          // Something is filled => just hide the input type menu
          this.showInputTypes = false;
        }
      },
      onInputTypeSearch() {
        const len = this.filteredInputTypes.length;
        if (!len) {
          this.curInputTypeIndex = undefined;
          return;
        }
        if (this.curInputTypeIndex == null || this.curInputTypeIndex >= len) {
          this.curInputTypeIndex = 0;
        }
      },
      clearInputTypeSearch() {
        this.inputTypeSearch = '';
        // optional: reset selection to first item
        if (this.filteredInputTypes.length) this.curInputTypeIndex = 0;
      },

      removeLogic() {
        this.field.logic = '';
        this.isLogicEnabled = false;
      },
      selectOptionType(item) {
        this.showOptionTypes = false;

        // Assign the selected item's value, name, and icon to the option object
        this.option.itemType = item.value;
        this.option.name = item.name || null;
        this.option.icon = item.icon || null; // Add the icon
        this.option.hasDescription = false;
        this.option.description = '';
        this.option.status = 'publishedItem';

        this.$nextTick(() => {
          if (this.$refs.optionName) {
            this.$refs.optionName.focus();
          }
        });
      },
      toggleAddItemMode(state) {
        this.addItemMode = state;
        this.addItemBottom = state;

        if (!state) {
          // Reset option fields only when state is false
          this.option.itemType = '';
          this.option.writeInContent = '';
          this.option.name = '';
          this.option.mfCode = '';
          this.option.image = null;
          this.option.hasDescription = false;
          this.option.description = '';
        }
      },
      handleChangeItemType(val) {
        if (this.option.itemType === 'WRITE_IN') {
          this.option.name = 'Other Custom Option';
        } else {
          this.option.name = '';
        }
        this.$nextTick(() => {
          this.$refs.optionType.blur();
          this.$refs.optionName.focus();
        });
        this.option.itemType = val;
      },
      handleClickInputType(newIndex) {
        if (newIndex == null) {
          if (this.field.inputType) {
            const typeToRevertTo = this.field.inputType;
            const indexToRevertTo = this.selectableInputTypes.findIndex(
              (item) => item.type === typeToRevertTo
            );
            if (indexToRevertTo !== -1) {
              this.$nextTick(() => {
                this.curInputTypeIndex = indexToRevertTo;
              });
            }
            this.showInputTypes = false;
          }
        }
        if (newIndex == null || !this.filteredInputTypes.length) return;

        this.curInputTypeIndex = newIndex;

        const inputType = this.filteredInputTypes[newIndex]?.type;
        if (!inputType) return;

        // Reset flags only when switching to types that don't support them
        const typesWithInstructions = [
          'SINGLE_SELECT',
          'MULTI_SELECT',
          'ALPHA_NUM',
          'TEXT',
          'NUMERIC',
        ];
        if (!typesWithInstructions.includes(inputType)) {
          this.isShowHint = false;
        }
        if (
          this.field.required &&
          (inputType === 'SECTION' ||
            inputType === 'FIXED_VALUE' ||
            inputType === 'BOOLEAN')
        ) {
          this.field.required = false;
          this.field.isHideEmpty = false;
        }

        // Apply the selection immediately
        this.field.inputType = inputType;

        // Close the chooser
        this.showInputTypes = false;
      },
      updateCharLimit(val) {
        if (String(val)?.includes('e+')) {
          this.$set(this.field, 'charLimit', 0);
          return;
        }
        this.$set(this.field, 'charLimit', Number(val));
        // this.field.charLimit = Number(val);
        return;
      },
      saveKeyPress(e) {
        if (e.key == 's' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.save();
        } else return;
      },
      itemKeyPress(e) {
        if (
          e.key === 'i' &&
          (e.ctrlKey || e.metaKey) &&
          this.isOpen &&
          !this.addItemMode
        ) {
          e.preventDefault();
          this.toggleAddItemMode(true);
        } else return;
      },
      async open(field, isGlobalEdit) {
        // if (isGlobalEdit != 2) {
        //   let path = this.$route.path + "/field";
        //   if (this.$route.query.tab) {
        //     path += "?tab=manufacturers";
        //   }
        //   this.$router.push(path);
        // }
        if (!this.isMMField) {
          console.log('aaa', this.parentGarInfo);
          await this.getTrimmingLibraries();
        }
        this.parseExtraField(field);
        if (field.id) {
          this.editing = true;
          if (field.inputType === 'TRIMMING_LIBRARY') {
            this.selectedLibraryId = field.selectedLibraryId;
          }
          if (field.inputType == 'SINGLE_SELECT') {
            this.toDisableLibrary = field.options
              .map((o) => o.appendLibraryId)
              .filter((id) => id !== null);

            const libraryMap = this.trimmingLibraries.reduce((acc, lib) => {
              acc[lib.id] = lib.options.length;
              return acc;
            }, {});

            field.options = field.options.map((opt) => {
              if (opt.appendLibraryId) {
                return {
                  ...opt,
                  optionsCount: libraryMap[opt.appendLibraryId] || 0,
                };
              }
              return opt;
            });
          }
        }
        if (this.editing && !isGlobalEdit && field.isGlobal) {
          field.id = null;
        }
        field.options.forEach((opt) => {
          opt.image_url = '';
        });
        if (!this.editing) {
          this.field = Object.assign({}, field);
          if (!this.field.status || this.field.status === '') {
            this.field.status = 'published';
          }
          this.field.inputType = null;
          this.showInputTypes = true;
        } else {
          this.field = Object.assign({}, field);
        }

        this.addItemMode = false;
        this.isShowCharLimit = !!field.charLimit;
        // this.showOptionTypes = true;
        this.isOpen = true;
      },
      async openForSave(field) {
        this.parseExtraField(field);
        this.field = Object.assign({}, field);
        // this.isOpen = true;
        await this.save(true);
      },
      onFieldFocus() {
        this.isInputFieldFocused = true;
      },
      onFieldBlur() {
        this.isInputFieldFocused = false;
        this.isTiptapFocused = false;
      },
      addOption(event) {
        if (this.isTiptapFocused) {
          event.preventDefault(); // Prevent the Enter key from adding an item
          return;
        }
        if (
          (this.option.name === '' &&
            this.option.itemType !== 'TRIMMING_LIBRARY') ||
          !this.option.itemType
        ) {
          return;
        }
        let newField = {
          itemType: this.option.itemType,
          writeInContent: this.option.writeInContent,
          value:
            this.option.itemType == 'TRIMMING_LIBRARY'
              ? this.appendLibrary.name
              : this.option.name,
          mfCode: this.option.mfCode,
          image: this.option.image,
          image_url: '',
          hasDescription: this.option.hasDescription,
          description: this.option.description,
          status: this.option.status,
        };
        if (newField.itemType == 'TRIMMING_LIBRARY') {
          newField['appendLibraryId'] = this.appendLibraryId;
          newField['optionsCount'] = this.appendLibrary?.options.length;
          this.toDisableLibrary.push(this.appendLibraryId);
        }
        if (newField.image) {
          const fr = new FileReader();
          fr.onload = () => {
            // @ts-ignore
            newField.image_url = fr.result;
            this.addToOptionList(newField);
          };
          fr.readAsDataURL(newField.image);
        } else {
          this.addToOptionList(newField);
        }
      },
      addToOptionList(newField) {
        if (this.addItemBottom) {
          this.field.options.push(newField);
        } else {
          this.field.options.unshift(newField);
        }

        this.option.writeInContent = '';
        this.option.name = '';
        this.option.mfCode = '';
        this.option.image = null;
        this.option.image_url = null;
        this.option.hasDescription = false;
        this.option.description = '';
        this.appendLibraryId = null;
        if (this.option.itemType !== 'TRIMMING_LIBRARY') {
          this.$refs.optionName.focus();
        }
      },
      editOption(param) {
        this.$refs.optionModal.open(param);
      },
      optionUpdated(option) {
        this.$forceUpdate();
        // if (option.id) {
        //   this.field.options.forEach((ele) => {
        //     if (ele.id === option.id) {
        //       ele.value = option.value;
        //     }
        //   });
        // }
      },
      removeOption(i) {
        const opt = this.field.options[i];
        if (opt?.itemType == 'TRIMMING_LIBRARY') {
          this.toDisableLibrary = this.toDisableLibrary.filter(
            (op) => op != opt.appendLibraryId
          );
        }
        this.field.options.splice(i, 1);
      },
      async save(bCopy = false, bSaveTemplate = false) {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        // Validate measurement type
        if (vm.field.inputType === 'NUMERIC' && !vm.field.measurementType) {
          vm.errorMessages = 'Please select a measurement type';
          vm.hasError = true;
          return;
        } else {
          vm.hasError = false;
          vm.errorMessages = '';
        }
        // Validate trimming library selected
        if (
          vm.field.inputType === 'TRIMMING_LIBRARY' &&
          vm.selectedLibraryId == null
        ) {
          vm.errorMessages = 'Please select a trimming library';
          vm.hasError = true;
          return;
        } else {
          vm.hasError = false;
          vm.errorMessages = '';
        }
        vm.loading = true;
        try {
          for (const opt of vm.field.options) {
            if (opt.image instanceof File) {
              const resp = await vm.handleImgUpload(opt.image);
              if (resp.imgUrl) {
                opt.image = resp.imgUrl;
                opt.image_url = '';
              }
            }
            if (opt.itemType == 'TRIMMING_LIBRARY') {
              delete opt.optionsCount;
            }
          }
        } catch (err) {
          console.error(err.message);
        }
        // if (vm.field.inputType != "FIXED_VALUE") {
        vm.field.extra = vm.generateExtraField();
        if (!this.isShowCharLimit || vm.field.charLimit == 0)
          vm.field.charLimit = null;
        // }
        if (vm.editing) {
          vm.field.options = vm.field.options
            ? vm.field.options.map((o, i) => {
                o.displayOrder = i;
                return o;
              })
            : null;

          vm.field.parentGarmentTypeId = vm.field.parentGarmentType
            ? vm.field.parentGarmentType.id
            : null;
          if (vm.$route.name === 'admin-settings') {
            vm.field.storeId = vm.storeId;
            vm.field.parentManufacturerId = vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null;
          } else if (
            vm.$route.name !== 'admin-settings' &&
            vm.$route.name !== 'garment-types'
          ) {
            vm.field.parentManufacturerId = vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null;
          }
          if (vm.field.inputType === 'TRIMMING_LIBRARY') {
            vm.field.selectedLibraryId = vm.selectedLibraryId;
          }
          try {
            const resp = await vm.$http.put(
              '/field/' + vm.field.id,
              vm.field,
              options
            );
            const { field, changes } = resp.data;
            vm.$emit('fieldUpdated', field, changes);
            const obj = {
              message: 'Field updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          } catch (error) {
            console.error(error);
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          } finally {
            vm.loading = false;
          }
        } else {
          this.field.options = this.field.options.map((o, i) => {
            o.displayOrder = i;
            return o;
          });
          vm.field.globalStatus = true;
          if (vm.$route.name === 'admin-settings') {
            vm.field.storeId = vm.storeId;
            vm.field.parentManufacturerId = vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null;
            vm.field.globalStatus = false;
          } else if (
            vm.$route.name !== 'admin-settings' &&
            vm.$route.name !== 'garment-types'
          ) {
            vm.field.parentManufacturerId = vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null;
          }
          if (vm.field.isTopField) {
            vm.field.parentGarmentTypeId = null;
          }
          if (vm.field.inputType === 'TRIMMING_LIBRARY') {
            vm.field.selectedLibraryId = vm.selectedLibraryId;
          }
          try {
            const resp = await createField(vm.field, this.isMMField);
            const data = resp.data;
            if (vm.field.subSection) {
              let cloneFields = _.cloneDeep(vm.fields);
              let fieldParendEl = cloneFields.find(
                (el) => el.id === vm.field.parentSectionId
              );
              if (fieldParendEl) {
                fieldParendEl.parentGarmentTypeId =
                  fieldParendEl.parentGarmentType
                    ? fieldParendEl.parentGarmentType.id
                    : null;
                let warpSectionEl = JSON.parse(fieldParendEl.wrapSection);
                warpSectionEl.splice(vm.field.sortOrder, 0, data.id);
                warpSectionEl = JSON.stringify(warpSectionEl);
                fieldParendEl.wrapSection = warpSectionEl;
                let payload = { ...fieldParendEl };
                let res = await this.$http.put(
                  '/field/' + payload.id,
                  payload,
                  options
                );
                const { changes, field } = res.data;
                vm.$emit('fieldUpdated', field, changes);
              }
            }
            const obj = {
              message: bCopy ? 'Field copied' : 'Field created',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            vm.$emit('fieldCreated', data);
          } catch (error) {
            console.error(error);
            let message = 'Something went wrong';

            if (error.response && error.response.statusText) {
              message = error.response.statusText;
            } else if (error.message) {
              message = error.message;
            }

            const obj = {
              message,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          } finally {
            vm.loading = false;
          }
        }
        if (!bSaveTemplate) {
          this.isOpen = false;
          this.resetModal();
        }
      },
      cancel() {
        this.isOpen = false;
        this.resetModal();
        // this.field = null;
      },
      resetModal() {
        this.appendLibraryId = null;
        (this.toDisableLibrary = []),
          (this.option = {
            itemType: '',
            writeInContent: '',
            name: '',
            mfCode: '',
            image: null,
            hasDescription: false,
            description: '',
          });
        (this.trimmingLibraries = []),
          (this.selectedLibraryId = null),
          (this.isOpen = false);
        this.editing = false;
        this.isLogicEnabled = false;
        this.field.inputType = null;
        this.errorMessages = '';
        this.hasError = false;
      },
      async handleImgUpload(imagetobeuploaded) {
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
              'Error: Image exceeds the maximum file size of 5 megabytes',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      generateExtraField() {
        if (!this.isShowHint && this.field.inputType != 'FIXED_VALUE') {
          this.field.hint = '';
        }
        let gallery = this.gallery ? 'gallery' : 'list';
        let size = this.gallerySize;
        if (
          this.selectedLibrary &&
          this.selectedLibrary?.options &&
          this.selectedLibrary.options.some((opt) => opt.image)
        ) {
          gallery = 'gallery';
          size = this.selectedLibrary?.extra?.trim()
            ? this.selectedLibrary.extra
            : 'md';
        }
        const display = this.isDisplaySearch ? 'display' : 'none';
        const showHint = this.isShowHint ? 'display' : 'none';

        const altType =
          this.altType != 'Custom Option'
            ? this.altType
            : this.customAltUpper + ' / ' + this.customAltLower;

        return `${gallery},${size},${display},${showHint},${altType},${this.isHideFixed}`;
      },
      parseExtraField(field) {
        const arr = (field.extra || '').split(',');
        if (field.hint) {
          arr[3] = 'display';
        }
        this.gallery = arr[0] == 'gallery';
        this.gallerySize = arr[1] || 'md';
        this.isDisplaySearch = arr[2] == 'display';
        this.isShowHint = arr[3] == 'display';

        const altType = this.altTypes.includes(arr[4])
          ? arr[4]
          : !arr[4]
          ? 'Take In / Let Out'
          : 'Custom Option';
        this.customAltUpper =
          altType === 'Custom Option' ? arr[4].split(' / ')[0] : '';
        this.customAltLower =
          altType === 'Custom Option' ? arr[4].split(' / ')[1] : '';

        this.altType = altType;
        if (arr[5] === 'true') {
          this.isHideFixed = true;
        } else {
          this.isHideFixed = false;
        }
      },
      // loadTemplate() {
      //   this.$refs.loadTemplateModal.open();
      // },
      // saveTemplate() {
      //   this.$refs.saveTemplateModal.open(this.field);
      // },
      // applyTemplate(content) {
      //   try {
      //     const field = JSON.parse(content);
      //     field.id = this.field.id;
      //     field.parentGarmentTypeId = this.field.parentGarmentTypeId;
      //     field.parentManufacturerId = this.field.parentManufacturerId;
      //     this.open(field, 2);
      //   } catch (err) {
      //     console.log(err);
      //   }
      // },
      setLogic(logicString) {
        this.field.logic = logicString;
      },
      resetLogic() {
        if (!this.field.logic) {
          this.isLogicEnabled = false;
        }
      },

      handleFileUpload() {
        const imageFile = this.option.image;

        // Auto-fill name if not already set
        if (imageFile && !this.option.name) {
          this.option.name = imageFile.name.split('.')[0]; // Set option name to the file name without extension
        }

        // Ensure we're working with a valid file
        if (imageFile) {
          const reader = new FileReader();

          // When the file is successfully read, set the image_url
          reader.onload = (e) => {
            this.$set(this.option, 'image_url', e.target.result); // Set the base64 string for preview
          };

          // Read the file as a data URL (base64 string)
          reader.readAsDataURL(imageFile);
        } else {
          // Clear the image_url if no file is selected
          this.option.image_url = null;
        }
      },

      removeImage() {
        this.option.image = null;
        this.option.image_url = null; // Clear the preview
      },
      triggerFileInput() {
        const fileInput =
          this.$refs.fileInput.$el.querySelector('input[type="file"]');
        if (fileInput) {
          fileInput.click();
        }
      },
      openLogicModal() {
        if (this.form !== null) {
          const sections = this.checkMeasurementSections();
          let logicFields = this.filteredFields.map((field) => ({
            ...field,
            sectionObj: field.sectionId
              ? sections.find((sec) => sec.id === field.sectionId) || {}
              : {},
          }));
          const activeSection = sections.find((el) => el.selected);
          const activeSectionSortOrder = activeSection?.sortOrder || 0;

          let sectionFields = logicFields
            .filter((el) => el.sectionId)
            .sort(
              (a, b) =>
                a.sectionObj?.sectionSortOrder -
                  b.sectionObj?.sectionSortOrder || a.sortOrder - b.sortOrder
            );

          let mainFields = logicFields
            .filter((el) => !el.sectionId)
            .sort((a, b) => a.sortOrder - b.sortOrder);

          let sortedFields = [...mainFields];
          if (activeSectionSortOrder) {
            sortedFields.splice(
              activeSectionSortOrder - 1,
              0,
              ...sectionFields
            );
          }
          this.editLogicFields = sortedFields.map((el, index) => ({
            ...el,
            sortOrder: index,
          }));
        } else {
          this.editLogicFields = this.filteredFields;
        }
        this.editLogicFields = this.editLogicFields.filter(
          (el) => el.id !== this.field.id
        );
        setTimeout(() => {
          this.$refs.editLogicModal.open(this.field);
        });
      },
      disableLibrary(item) {
        return this.toDisableLibrary.includes(item.id);
      },
      checkMeasurementSections() {
        try {
          return (
            JSON.parse(this.form.toggleSection).map((el, index) => ({
              ...el,
              sectionSortOrder: index + 1,
            })) || []
          );
        } catch (error) {
          console.error('checkMeasurementSections =>', this.form.toggleSection);
          return [];
        }
      },
      async getTrimmingLibraries() {
        const vm = this;
        if (!vm.parentGarInfo || !vm.parentGarInfo.manufacturer) {
          vm.trimmingLibraries = [];
          return;
        }
        const payload: {
          manufacturerId: number;
          storeId?: number;
          includeTemplates?: boolean;
        } = {
          manufacturerId: vm.parentGarInfo.manufacturer.id,
        };

        if (vm.parentGarInfo.store) {
          payload.storeId = vm.parentGarInfo.store.id;
        }
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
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

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style lang="scss" scoped>
  .desc-button::v-deep,
  .desc-button::v-deep * {
    transition: color 0.2s ease; //keeps desc btn from jumping on drag
  }
  .item-name-wrapper {
    // width: 50%;
  }
  .item-name {
    text-wrap: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .left-align-label::v-deep {
    .v-input__prepend-outer,
    .v-input__control {
      display: flex;
      align-items: center; // Align icon and label vertically
    }
    .v-select__selections {
      flex-grow: 1;
      // margin-left: 10px; // Adjust space between the icon and label
    }
    .v-select__selection--comma {
      padding-left: 0 !important; // Ensure padding for the text
    }
    .v-label {
      left: -27px !important;
    }
  }
  .item-img {
    object-fit: contain;
  }
  .plus-minus-icon {
    margin: 3px -14px 0 -1px;
  }
  .caption {
    margin-top: 1px;
    margin-bottom: -3px;
    white-space: normal;
  }
  .v-list-item {
    &.sortable-ghost .image-thumb {
      visibility: hidden;
    }
    .image-thumb {
      border-radius: 4px !important;
    }
  }
  .v-list-item:not(.sortable-ghost):not(.sortable-drag):not(.sortable-chosen) {
    background: none !important;
    .v-list {
      background: none !important;
    }
  }
  .field-type::v-deep {
    .v-select__selection--comma {
      padding-bottom: 4px !important;
    }
  }
  nav::v-deep {
    will-change: auto;
    .v-navigation-drawer__append {
      z-index: 1 !important;
    }
  }
  .card_select {
    outline: 2px var(--v-primary-base) solid !important;
    outline-offset: -1px;
    border: 1px transparent solid !important;
    transition: none !important;
  }
  .v-card--link:focus:before {
    opacity: 0;
  }

  //transitions

  .fade-up1-enter-active,
  .fade-up1-leave-active,
  .fade-up2-enter-active,
  .fade-up2-leave-active {
    transition: all 0.7s ease;
  }
  .fade-up1-enter-active {
    transition-delay: 0s;
    width: 100%;
  }
  .fade-up2-enter-active {
    transition-delay: 0.3s;
    width: 100%;
  }
  .fade-up1-enter,
  .fade-up2-enter {
    opacity: 0;
    margin-top: 30px;
  }
  .fade-up1-enter-to,
  .fade-up2-enter-to {
    opacity: 1;
    margin-top: 0;
  }
  .fade-up1-leave-to,
  .fade-up2-leave-to {
    opacity: 0;
    margin-top: 20px;
  }
  .form-item::v-deep {
    .hover-toggle {
      visibility: hidden;
    }
    &:hover .hover-toggle {
      visibility: visible;
    }
  }
  .publish-status-select {
    &::v-deep {
      .v-select__selections {
        input {
          display: none;
        }
        i.v-icon {
          margin-left: 4px;
        }
      }
    }
  }
  .item-status-select {
    &::v-deep {
      .v-select__selections {
        input {
          display: none;
        }
        i.v-icon {
          margin-left: 4px;
        }
      }
    }
  }
</style>
