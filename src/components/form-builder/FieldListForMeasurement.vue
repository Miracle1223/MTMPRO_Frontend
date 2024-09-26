<template>
  <v-col col="12" class="col-xs-11 col-md-8 col-sm-10" style="margin: 0 auto">
    <!-- highlight hint div -->
    <div
      class="highlight-hint"
      @mouseenter="highlightHint = true"
      @mouseleave="highlightHint = false"
    ></div>
    <!-- global admin button -->
    <v-card
      outlined
      v-if="$auth.isGlobalAdmin && !isGarmentTypePage"
      class="mb-7 pa-4"
    >
      <v-icon class="mr-4" color="grey" size="20">mdi-earth</v-icon>

      <v-btn
        v-if="$auth.isGlobalAdmin"
        @click="$refs.copyFieldModal.open()"
        :block="$vuetify.breakpoint.xs"
        color="orange darken-3"
        outlined
      >
        <v-icon size="16" left> mdi-content-duplicate </v-icon>
        Copy Entire Form
      </v-btn></v-card
    >

    <!-- Preview Scroll button -->
    <div
      class="preview-sticky"
      v-if="
        $vuetify.breakpoint.smAndUp &&
        (topFields.length !== 0 ||
          mainFields.length !== 0 ||
          curSectionFields.length !== 0)
      "
    >
      <div class="relative">
        <div class="preview-btn-position">
          <v-card outlined>
            <v-btn height="70" class="preview-" text @click="activePreviewMode">
              <v-icon size="22" class="mb-1">mdi-eye</v-icon>
              Preview Form
            </v-btn>
          </v-card>
        </div>
      </div>
    </div>

    <!-- mobile add button -->
    <v-btn
      v-if="$vuetify.breakpoint.xsOnly"
      outlined
      color="primary"
      @click="createNewField(true)"
      @mouseover="hideFieldHint = false"
      @mouseout="hideFieldHint = true"
    >
      <v-icon left size="16">mdi-plus</v-icon>
      Add Field</v-btn
    >
    <!-- display posture switch -->

    <!-- Body Profile Section -->
    <v-card class="mt-5 mb-12" :style="hideFieldHint ? 'overflow: hidden' : ''">
      <v-card-title class="d-flex align-center"
        >Body Profile Section
        <!-- <v-tooltip bottom max-width="400">
          <template v-slot:activator="{ on }">
            <v-icon v-on="on" slot="append" size="16" color="grey" class="ml-2"
              >mdi-information-outline</v-icon
            >
          </template>
          <span>
            The Body Profile form is the same for all
            {{ manufacturerName }} garments that have the section enabled. When
            this section is filled in on an order, the data automatically
            repeats for all enabled {{ manufacturerName }} garments. For
            example, filling in a Body Profile for a shirt will automatically
            display on shirts, jackets, overcoats, and vests from the same
            manufacturer.
          </span>
        </v-tooltip> -->
      </v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2"
        >For posture and shoulder assessments that automatically repeat on
        enabled garments
        <!-- <a href="Learn more" class="underlined">Learn more</a> -->
      </v-card-subtitle>
      <v-card-text>
        <v-switch
          inset
          dense
          color="primary darken-1"
          hide-details
          v-model="isDisplayPostureField"
          class="posture-switch mt-0 pt-0"
          @click="handleToggleSection(null)"
          ><!-- @click="handleToggleSection" -->
          <template v-slot:label>
            <!-- posture section notice -->
            <v-card-text class="pa-0">
              <!-- <v-icon size="19" class="mr-2 mt-1">mdi-information-outline</v-icon> -->
              <div>
                Display repeated section for
                {{ manufacturerName }}
                <span style="text-transform: lowercase">{{ garmentType }}</span>
              </div>

              <!--  The Body Profile section is primarily used for posture and
                      shoulder assessments. Any changes made to this part of the
                      form will be updated on all
                      {{ manufacturerName }} garments that have the section
                      enabled. When this part of the form is filled in for an
                      order, the data will automatically be repeated on all
                      {{ manufacturerName }} garments that have the section
                      enabled. -->
              <div>
                <!-- <router-link
                @click.prevent
                to="../help/111"
                target="_blank"
                class="underline"
                >Learn more</router-link
              ><v-icon size="16" color="grey" class="ml-1"
                >mdi-open-in-new</v-icon
              > -->
              </div>
            </v-card-text>
          </template>
        </v-switch>
      </v-card-text>
      <!-- Empty State -->
      <template v-if="isDisplayPostureField">
        <v-card flat v-if="topFields.length === 0">
          <v-card-text>
            <!-- <div class="mb-4">
                  There are no fields in the {{ manufacturerName }} posture
                  section. Add a field to get started.
                </div> -->
            <v-btn color="primary" outlined @click="createNewField(true)">
              <v-icon left size="16">mdi-plus</v-icon>Add Field
            </v-btn>
            <v-btn text @click="handleToggleSection(false)" class="ml-2">
              <!-- <v-icon left size="16">mdi-eye-minus</v-icon> -->
              Hide Section</v-btn
            >
          </v-card-text>
        </v-card>
        <v-list
          class="py-0 field-list"
          @mouseenter="highlightHint = false"
          v-if="topFields.length !== 0"
          :class="{ 'hide-last-border': drag }"
        >
          <!-- Add Field Icon - Top of Main List -->
          <div
            v-if="topFields.length !== 0"
            class="add-field-target"
            @mouseenter="
              hoverTopField = true;
              highlightHint = true;
            "
            @mouseleave="
              hoverTopField = false;
              highlightHint = false;
            "
            @click="createNewField(true)"
          ></div>
          <div
            class="add-field-show"
            v-show="!hideFieldHint && !dragItem && topFields.length !== 0"
          >
            <v-icon
              :color="
                !highlightHint
                  ? 'grey lighten-3'
                  : highlightHint && hoverTopField
                  ? 'primary darken-1'
                  : 'grey lighten-1'
              "
              size="21"
              class="hover-icon"
              >mdi-plus-box</v-icon
            >
            <v-fade-transition
              ><div class="divider" v-show="hoverTopField"></div
            ></v-fade-transition>
          </div>
          <draggable
            :list="topFields"
            animation="200"
            :options="{ animation: 200, scroll: true }"
            @start="
              drag = true;
              hideFieldHint = true;
            "
            @end="
              drag = false;
              hideFieldHint = false;
            "
            handle=".handle"
            force-fallback="true"
            @change="updateDragSortOrderTopFields"
          >
            <transition-group name="field" tag="div">
              <!-- Form Fields -->
              <div v-for="field in topFields" :key="field.id" class="field">
                <v-list-item class="form-item">
                  <v-list-item-icon
                    :class="{ 'hover-toggle': !isIos && !isMobile }"
                    @mousedown="dragItem = true"
                    @mouseup="dragItem = false"
                    @mouseleave="dragItem = false"
                  >
                    <v-icon class="handle move" size="22" color="grey"
                      >mdi-drag-vertical</v-icon
                    >
                  </v-list-item-icon>
                  <v-list-item-content
                    :style="{
                      'min-width: 190px': $vuetify.breakpoint.mdAndUp,
                    }"
                  >
                    <div class="d-flex flex-row">
                      <v-tooltip bottom>
                        <template v-slot:activator="{ on }">
                          <div
                            v-show="field.logic && isLogicField"
                            class="align-self-center"
                          >
                            <v-icon left size="21" v-on="on" class="logic-icon"
                              >mdi-call-merge</v-icon
                            >
                          </div>
                        </template>
                        <span>Logic Enabled</span>
                      </v-tooltip>
                      <v-card-text class="pa-0 grey--text text--darken-4">
                        <div :class="field.mfCode ? 'mt-1' : ''">
                          <span
                            :class="{
                              'font-weight-bold': field.inputType == 'SECTION',
                            }"
                            >{{ field.name }}</span
                          >
                          <span v-if="field.required" style="margin-left: 1px"
                            >*</span
                          >
                        </div>
                        <!-- Measurement Type -->
                        <div
                          class="caption text-capitalize"
                          style="margin-top: -2px"
                        >
                          <span
                            v-if="
                              field.inputType === 'NUMERIC' &&
                              field.measurementType &&
                              field.measurementType !== 'Other'
                            "
                          >
                            {{ field.measurementType }}
                          </span>
                          <span
                            v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                          >
                            Skin +
                          </span>
                        </div>
                        <div
                          class="caption"
                          style="margin-top: -2px"
                          v-if="field.mfCode"
                        >
                          {{ field.mfCode }}
                        </div>
                      </v-card-text>
                    </div>
                  </v-list-item-content>
                  <!-- field type -->
                  <v-list-item-content
                    v-if="$vuetify.breakpoint.smAndUp && !drag && !dragItem"
                    ><v-list-item-title class="grey--text">
                      <template>
                        <div v-if="field.inputType == 'ALPHA_NUM'">Text</div>
                        <div v-else-if="field.inputType == 'TEXT'">
                          Formatted Notes
                        </div>
                        <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                          Select One
                        </div>
                        <div v-else-if="field.inputType == 'MULTI_SELECT'">
                          Select Many
                        </div>
                        <div v-else-if="field.inputType == 'NUMERIC'">
                          Measurement
                        </div>
                        <div v-else-if="field.inputType == 'BOOLEAN'">
                          Checkbox
                        </div>
                        <div v-else-if="field.inputType == 'SECTION'">
                          Section Header
                        </div>
                        <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                          Measurement + Allowance
                        </div>
                        <div v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'">
                          Try-on ± Adjustment
                        </div>
                        <div v-else-if="field.inputType == 'FIXED_VALUE'">
                          Fixed Value
                        </div>
                      </template>
                    </v-list-item-title></v-list-item-content
                  >
                  <v-list-item-icon
                    class="field-buttons"
                    :class="{ 'hover-toggle': !isIos && !isMobile }"
                    v-if="$vuetify.breakpoint.smAndUp"
                    ><div v-if="!drag && !dragItem">
                      <v-btn class="mr-2" @click="editField(field)" small>
                        <v-icon left size="14">mdi-pencil</v-icon>
                        Edit
                      </v-btn>
                      <v-btn class="mr-2" @click="copyField(field)" small>
                        <v-icon left size="14">mdi-content-copy</v-icon>
                        Clone
                      </v-btn>
                      <v-btn
                        icon
                        small
                        @click="
                          $refs.removeModal.open(field.name);
                          fieldToBeRemoved = field;
                        "
                        color="error"
                      >
                        <v-icon size="15" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-btn>
                    </div>
                  </v-list-item-icon>
                  <!-- mobile buttons -->
                  <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
                    <v-btn
                      icon
                      small
                      id="copy-option-button"
                      class="mr-4"
                      @click="copyField(field)"
                      ><v-icon size="20">mdi-content-copy</v-icon>
                    </v-btn>
                    <v-btn
                      icon
                      small
                      id="edit-option-button"
                      class="mr-4"
                      @click="editField(field)"
                      ><v-icon size="20">mdi-pencil</v-icon>
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(field.name);
                        fieldToBeRemoved = field;
                      "
                      color="error"
                    >
                      <v-icon size="15" color="error">
                        mdi-trash-can-outline
                      </v-icon></v-btn
                    >
                  </v-list-item-icon>
                </v-list-item>
                <!-- Add Field Icon -->
                <div
                  class="add-field-target"
                  @click="addFieldInbetween(field, true)"
                  @mouseover="
                    hoverAddField = field.id;
                    highlightHint = true;
                  "
                  @mouseleave="
                    hoverAddField = false;
                    highlightHint = false;
                  "
                ></div>
                <div
                  class="add-field-show"
                  v-show="!hideFieldHint && !dragItem"
                >
                  <v-icon
                    :color="
                      !highlightHint
                        ? 'grey lighten-3'
                        : hoverAddField === field.id
                        ? 'primary darken-1'
                        : 'grey lighten-1'
                    "
                    size="21"
                    class="hover-icon"
                    >mdi-plus-box</v-icon
                  >
                  <v-fade-transition>
                    <div
                      class="divider"
                      v-show="hoverAddField === field.id"
                    ></div>
                  </v-fade-transition>
                </div>
              </div>
            </transition-group>
          </draggable>
        </v-list>
      </template>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <!-- <field-modal
              ref="fieldModal"
              :fields="fields"
              :topFields="topFields"
              @fieldCreated="addField"
              @fieldUpdated="fieldUpdate"
            >
            </field-modal> -->
      <dialog-delete-item
        :isLoading="loadingRemove"
        :item="'field'"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>

    <!-- mobile add button -->
    <div>
      <v-btn
        v-if="$vuetify.breakpoint.xsOnly"
        outlined
        color="primary"
        id="newFieldDialog"
        @click="createNewField(false)"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left size="16">mdi-plus</v-icon>Add Field</v-btn
      >
    </div>

    <!-- Add field from another form btn -->
    <div class="d-flex justify-space-between align-center mt-4 mb-n2">
      <div class="d-flex align-center">
        <v-btn
          class=""
          @click="$refs.addSectionModal.open(false)"
          :block="$vuetify.breakpoint.xs"
          v-if="!isGarmentTypePage"
        >
          <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
            mdi-format-list-group
          </v-icon>
          Add Tab Section
        </v-btn>
        <!-- Section Chips -->
        <v-chip-group
          v-if="sections.length"
          v-model="sectionId"
          @change="handleChangeSection"
          row
          class="ml-3 section-chips"
        >
          <draggable
            :list="sections"
            animation="200"
            :options="{ animation: 200, scroll: true }"
            handle=".handle"
            force-fallback="true"
            @change="updateSectionSortOrder"
          >
            <v-chip
              v-for="section in sections"
              :disabled="isDeleting"
              :key="section.id"
              :value="section.id"
              :outlined="sectionId !== section.id"
              :class="{ 'white--text': sectionId === section.id }"
              color="section"
              :ripple="false"
            >
              <v-icon
                class="handle move"
                size="18"
                left
                :color="sectionId === section.id ? '#b1cadf' : 'grey lighten-1'"
                >mdi-drag-vertical</v-icon
              >
              {{ section.name }}
            </v-chip>
          </draggable>
        </v-chip-group>
      </div>
      <v-btn
        @click="$refs.addMeasurementFieldModal.open(false)"
        :block="$vuetify.breakpoint.xs"
        v-if="!isGarmentTypePage"
        text
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy fields from another form
      </v-btn>
    </div>
    <!-- Main Field List -->
    <v-card class="mt-6 mb-12" :style="hideFieldHint ? 'overflow: hidden' : ''">
      <v-card-title>{{ garmentType }} Measurements</v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2">
        For measurements unique to the
        {{ manufacturerName }}
        {{ garmentType }}. Additional options can be configured in the
        Manufacturer Settings.
      </v-card-subtitle>
      <!-- Custom Sections -->
      <v-card tile flat v-if="curSection" class="mt-2 section-card">
        <v-card-text dense class="py-1 d-flex align-center section">
          <div class="white--text font-weight-bold">{{ sectionName }}</div>
          <div class="ml-auto d-flex">
            <v-btn class="mr-2" @click="handleEditSection" small>
              <v-icon left size="14">mdi-form-textbox</v-icon>
              Rename
            </v-btn>
            <template v-if="curSectionFields.length > 0">
              <v-tooltip bottom :disabled="curSectionFields.length === 0">
                <template v-slot:activator="{ on, attrs }">
                  <div v-on="on" v-bind="attrs">
                    <v-btn
                      @click="handleDeleteSection"
                      disabled
                      color="white"
                      small
                      class="error--text"
                      background-color="white"
                    >
                      <v-icon left size="14" color="error"
                        >mdi-trash-can-outline</v-icon
                      >
                      Delete
                    </v-btn>
                  </div>
                </template>
                This section cannot be deleted until all fields are removed.
              </v-tooltip>
            </template>
            <template v-else>
              <v-btn
                @click="handleDeleteSection"
                color="white"
                small
                class="error--text"
              >
                <v-icon left size="14" color="error"
                  >mdi-trash-can-outline</v-icon
                >
                Delete
              </v-btn>
            </template>
          </div>
        </v-card-text>
        <!-- Empty State -->
        <v-card flat v-if="curSectionFields.length === 0">
          <v-card-text>
            <v-btn color="primary" outlined @click="createNewSectionField()">
              <v-icon left size="16">mdi-plus</v-icon>Add Field to Tab Section
            </v-btn>
          </v-card-text>
        </v-card>
        <v-list
          class="py-0 field-list"
          @mouseenter="highlightHint = false"
          :class="{ 'hide-last-border': drag }"
        >
          <!-- Add Field Icon - Top of Main List -->
          <div
            v-if="curSectionFields.length !== 0"
            class="add-field-target"
            @mouseenter="
              hoverSectionField = true;
              highlightHint = true;
            "
            @mouseleave="
              hoverSectionField = false;
              highlightHint = false;
            "
            @click="createNewSectionField()"
          ></div>
          <div
            class="add-field-show"
            style="left: -2px"
            v-show="
              !hideFieldHint && !dragItem && curSectionFields.length !== 0
            "
          >
            <v-icon
              :color="
                !highlightHint
                  ? 'grey lighten-3'
                  : highlightHint && hoverSectionField
                  ? 'primary darken-1'
                  : 'grey lighten-1'
              "
              size="21"
              class="hover-icon"
              >mdi-plus-box</v-icon
            >
            <v-fade-transition
              ><div class="divider" v-show="hoverSectionField"></div
            ></v-fade-transition>
          </div>
          <draggable
            :list="curSectionFields"
            animation="200"
            :options="{ animation: 200, scroll: true }"
            group="fields"
            @start="
              drag = true;
              hideFieldHint = true;
            "
            @end="
              drag = false;
              hideFieldHint = false;
            "
            handle=".handle"
            force-fallback="true"
            @change="updateDragSortOrderToggleFields"
          >
            <!-- <transition-group name="field" tag="div"> -->
            <!-- Section Fields -->
            <div
              v-for="field in curSectionFields"
              :key="field.id"
              class="field"
            >
              <v-list-item class="form-item d-flex align-center">
                <v-list-item-icon
                  :class="{ 'hover-toggle': !isIos && !isMobile }"
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="22" color="grey"
                    >mdi-drag-vertical</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content
                  :style="{
                    'min-width: 190px': $vuetify.breakpoint.mdAndUp,
                  }"
                >
                  <div class="d-flex flex-row">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <div
                          v-show="field.logic && isLogicField"
                          class="align-self-center"
                        >
                          <v-icon left size="21" v-on="on" class="logic-icon"
                            >mdi-call-merge</v-icon
                          >
                        </div>
                      </template>
                      <span>Logic Enabled</span>
                    </v-tooltip>
                    <v-card-text class="pa-0 grey--text text--darken-4">
                      <div :class="field.mfCode ? 'mt-1' : ''">
                        <span
                          :class="{
                            'font-weight-bold': field.inputType == 'SECTION',
                          }"
                          >{{ field.name }}</span
                        >
                        <span v-if="field.required" style="margin-left: 1px"
                          >*</span
                        >
                      </div>
                      <!-- Measurement Type -->
                      <div
                        class="caption text-capitalize"
                        style="margin-top: -2px"
                      >
                        <span
                          v-if="
                            field.inputType === 'NUMERIC' &&
                            field.measurementType &&
                            field.measurementType !== 'Other'
                          "
                        >
                          {{ field.measurementType }}
                        </span>
                        <span
                          v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                        >
                          Skin +
                        </span>
                      </div>
                      <div
                        class="caption"
                        style="margin-top: -2px"
                        v-if="field.mfCode"
                      >
                        {{ field.mfCode }}
                      </div>
                    </v-card-text>
                  </div>
                </v-list-item-content>
                <!-- field type -->
                <v-list-item-content
                  v-if="$vuetify.breakpoint.smAndUp && !drag && !dragItem"
                  ><v-list-item-title class="grey--text">
                    <template>
                      <div v-if="field.inputType == 'ALPHA_NUM'">Text</div>
                      <div v-else-if="field.inputType == 'TEXT'">
                        Formatted Notes
                      </div>
                      <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                        Select One
                      </div>
                      <div v-else-if="field.inputType == 'MULTI_SELECT'">
                        Select Many
                      </div>
                      <div v-else-if="field.inputType == 'NUMERIC'">
                        Measurement
                      </div>
                      <div v-else-if="field.inputType == 'BOOLEAN'">
                        Checkbox
                      </div>
                      <div v-else-if="field.inputType == 'SECTION'">
                        Section Header
                      </div>
                      <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                        Measurement + Allowance
                      </div>
                      <div v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'">
                        Try-on ± Adjustment
                      </div>
                      <div v-else-if="field.inputType == 'FIXED_VALUE'">
                        Fixed Value
                      </div>
                    </template>
                  </v-list-item-title></v-list-item-content
                >
                <v-list-item-icon
                  class="field-buttons"
                  :class="{ 'hover-toggle': !isIos && !isMobile }"
                  v-if="$vuetify.breakpoint.smAndUp"
                  ><div v-if="!drag && !dragItem">
                    <v-btn class="mr-2" @click="editField(field)" small>
                      <v-icon left size="14">mdi-pencil</v-icon>
                      Edit
                    </v-btn>
                    <v-btn class="mr-2" @click="copyField(field)" small>
                      <v-icon left size="14">mdi-content-copy</v-icon>
                      Clone
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(field.name);
                        fieldToBeRemoved = field;
                      "
                      color="error"
                    >
                      <v-icon size="15" color="error">
                        mdi-trash-can-outline
                      </v-icon>
                    </v-btn>
                  </div>
                </v-list-item-icon>
                <!-- mobile buttons -->
                <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
                  <v-btn
                    icon
                    small
                    id="copy-option-button"
                    class="mr-4"
                    @click="copyField(field)"
                    ><v-icon size="20">mdi-content-copy</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    id="edit-option-button"
                    class="mr-4"
                    @click="editField(field)"
                    ><v-icon size="20">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    @click="
                      $refs.removeModal.open(field.name);
                      fieldToBeRemoved = field;
                    "
                    color="error"
                  >
                    <v-icon size="15" color="error">
                      mdi-trash-can-outline
                    </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>
              <!-- Add Field Icon -->
              <div
                class="add-field-target"
                @click="addSectionFieldInbetween(field)"
                @mouseover="
                  hoverAddField = field.id;
                  highlightHint = true;
                "
                @mouseleave="
                  hoverAddField = false;
                  highlightHint = false;
                "
              ></div>
              <div
                class="add-field-show"
                v-show="!hideFieldHint && !dragItem"
                style="left: -2px"
              >
                <v-icon
                  :color="
                    !highlightHint
                      ? 'grey lighten-3'
                      : hoverAddField === field.id
                      ? 'primary darken-1'
                      : 'grey lighten-1'
                  "
                  size="21"
                  class="hover-icon"
                  >mdi-plus-box</v-icon
                >
                <v-fade-transition>
                  <div
                    class="divider"
                    v-show="hoverAddField === field.id"
                  ></div>
                </v-fade-transition>
              </div>
            </div>
            <!-- </transition-group> -->
          </draggable>
        </v-list>
      </v-card>
      <div v-if="curSection" style="height: 32px" class="pl-14">
        <v-icon color="grey lighten-1" size="22">mdi-swap-vertical</v-icon>
      </div>
      <!-- Main Fields Empty State -->
      <v-card flat v-if="mainFields.length === 0">
        <v-card-text>
          <div class="mb-4">
            This measurement form is empty. Add a field to get started.
          </div>
          <v-btn outlined color="primary" @click="createNewField(false)">
            <v-icon left size="16">mdi-plus</v-icon>Add Field
          </v-btn>
        </v-card-text>
      </v-card>
      <v-list
        class="py-0 field-list"
        @mouseenter="highlightHint = false"
        v-if="mainFields.length !== 0"
        :class="{ 'hide-last-border': drag }"
      >
        <!-- Add Field Between (top) -->
        <div
          v-if="mainFields.length !== 0"
          class="add-field-target"
          @mouseenter="
            hoverTopField1 = true;
            highlightHint = true;
          "
          @mouseleave="
            hoverTopField1 = false;
            highlightHint = false;
          "
          @click="createNewField(false)"
        ></div>
        <div
          class="add-field-show"
          v-show="!hideFieldHint && !dragItem && mainFields.length !== 0"
        >
          <v-icon
            :color="
              !highlightHint
                ? 'grey lighten-3'
                : highlightHint && hoverTopField1
                ? 'primary darken-1'
                : 'grey lighten-1'
            "
            size="21"
            class="hover-icon"
            >mdi-plus-box</v-icon
          >
          <v-fade-transition
            ><div v-show="hoverTopField1" class="divider"></div
          ></v-fade-transition>
        </div>
        <draggable
          :list="mainFields"
          animation="200"
          :options="{ animation: 200, scroll: true }"
          group="fields"
          @start="
            drag = true;
            hideFieldHint = true;
          "
          @end="
            drag = false;
            hideFieldHint = false;
          "
          handle=".handle"
          force-fallback="true"
          @change="updateDragSortOrder"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in mainFields" :key="field.id" class="field">
              <!-- Field Item -->
              <v-list-item class="form-item d-flex align-center">
                <v-list-item-icon
                  :class="{ 'hover-toggle': !isIos && !isMobile }"
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="22" color="grey"
                    >mdi-drag-vertical</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content
                  :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
                >
                  <div class="d-flex flex-row">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <div
                          v-show="field.logic && isLogicField"
                          class="align-self-center"
                        >
                          <v-icon left size="22" v-on="on" class="logic-icon"
                            >mdi-call-merge</v-icon
                          >
                        </div>
                      </template>
                      <span>Logic Enabled</span>
                    </v-tooltip>
                    <v-list-item-title class="grey--text text--darken-3">
                      <div :class="field.mfCode ? 'mt-1' : ''">
                        <span
                          :class="{
                            'font-weight-bold': field.inputType == 'SECTION',
                          }"
                          >{{ field.name }}</span
                        >
                        <span v-if="field.required" style="margin-left: 1px"
                          >*</span
                        >
                        <span
                          v-if="clonedField && field.name === clonedField.name"
                        >
                          (cloned)
                        </span>
                      </div>
                      <!-- Measurement Type -->
                      <div
                        class="caption text-capitalize"
                        style="margin-top: -2px"
                      >
                        <span
                          v-if="
                            field.inputType === 'NUMERIC' &&
                            field.measurementType &&
                            field.measurementType !== 'Other'
                          "
                        >
                          {{ field.measurementType }}
                        </span>
                        <span
                          v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                        >
                          Skin +
                        </span>
                      </div>
                      <div
                        class="caption"
                        style="margin-top: -2px"
                        v-if="field.mfCode"
                      >
                        {{ field.mfCode }}
                      </div>
                    </v-list-item-title>
                  </div>
                </v-list-item-content>
                <!-- field type -->
                <v-list-item-content
                  v-if="$vuetify.breakpoint.smAndUp && !drag && !dragItem"
                  ><v-list-item-title class="grey--text">
                    <div v-if="field.inputType == 'ALPHA_NUM'">Text</div>
                    <div v-else-if="field.inputType == 'TEXT'">
                      Formatted Notes
                    </div>
                    <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                      Select One
                    </div>
                    <div v-else-if="field.inputType == 'MULTI_SELECT'">
                      Select Many
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC'">
                      Measurement
                    </div>
                    <div v-else-if="field.inputType == 'BOOLEAN'">Checkbox</div>
                    <div v-else-if="field.inputType == 'SECTION'">
                      Section Header
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                      Measurement + Allowance
                    </div>
                    <div v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'">
                      Try-on ± Adjustment
                    </div>
                    <div v-else-if="field.inputType == 'FIXED_VALUE'">
                      Fixed Value
                    </div>
                    <div v-else-if="field.inputType == 'ALTERATION_TYPE'">
                      Alteration
                    </div>
                  </v-list-item-title></v-list-item-content
                >
                <v-list-item-icon
                  class="field-buttons"
                  :class="{ 'hover-toggle': !isIos && !isMobile }"
                  v-if="$vuetify.breakpoint.smAndUp"
                  ><div v-if="!drag && !dragItem">
                    <v-btn class="mr-2" @click="editField(field)" small>
                      <v-icon left size="14">mdi-pencil</v-icon>
                      Edit
                    </v-btn>
                    <v-btn class="mr-2" @click="copyField(field)" small>
                      <v-icon left size="14">mdi-content-copy</v-icon>
                      Clone
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(), (fieldToBeRemoved = field)
                      "
                      color="error"
                    >
                      <v-icon size="15" color="error">
                        mdi-trash-can-outline
                      </v-icon>
                    </v-btn>
                  </div>
                </v-list-item-icon>
                <!-- mobile buttons -->
                <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
                  <v-btn
                    icon
                    small
                    id="copy-option-button"
                    class="mr-4"
                    @click="copyField(field)"
                    ><v-icon size="18">mdi-content-copy</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    id="edit-option-button"
                    class="mr-4"
                    @click="editField(field)"
                    ><v-icon size="18">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                    color="error"
                  >
                    <v-icon size="18" color="error">
                      mdi-trash-can-outline
                    </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>
              <!-- Add Field Icon Between -->
              <div
                class="add-field-target"
                @click="addFieldInbetween(field)"
                @mouseover="
                  hoverAddField = field.id;
                  highlightHint = true;
                "
                @mouseleave="
                  hoverAddField = false;
                  highlightHint = false;
                "
              ></div>
              <div class="add-field-show" v-show="!hideFieldHint && !dragItem">
                <v-icon
                  :color="
                    !highlightHint
                      ? 'grey lighten-3'
                      : highlightHint && hoverAddField === field.id
                      ? 'primary darken-1'
                      : 'grey lighten-1'
                  "
                  size="21"
                  class="hover-icon"
                  >mdi-plus-box</v-icon
                >
                <v-fade-transition>
                  <div
                    class="divider"
                    v-show="hoverAddField === field.id"
                  ></div>
                </v-fade-transition>
              </div>
            </div>
          </transition-group>
        </draggable>
      </v-list>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <copy-measurement-field-modal
        ref="copyFieldModal"
        @apply-measurement="applyMeasurementFields"
      ></copy-measurement-field-modal>
      <add-measurement-field-modal
        ref="addMeasurementFieldModal"
        @apply-measurement-field="applyMeasurementField"
        @apply-measurement-fields="applyMultipleMeasurementField"
      ></add-measurement-field-modal>
      <field-modal
        ref="fieldModal"
        :fields="fields"
        :topFields="topFields"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      >
      </field-modal>
      <add-section-modal
        ref="addSectionModal"
        :formId="formId"
        @update-section="handleUpdateSection"
      />
      <dialog-delete-item
        :isLoading="loadingRemove"
        :item="'field'"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>
  </v-col>
</template>

<script>
import FieldModal from "@/components/form-builder/DialogEditField.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";
import CopyMeasurementFieldModal from "@/components/form-builder/CopyMeasurementFieldModal";
import AddMeasurementFieldModal from "@/components/form-builder/AddMeasurementFieldModal";
import { inputTypeMap } from "@/utils/utils";
import draggable from "vuedraggable";
import { mapGetters } from "vuex";
import _ from "lodash";
import checkApp from "@/utils/checkApp";
import AddSectionModal from "@/components/form-builder/AddSectionModal.vue";

export default {
  mixins: [checkApp],
  components: {
    FieldModal,
    draggable,
    DialogDeleteItem,
    AddSectionModal,
    AddMeasurementFieldModal,
    CopyMeasurementFieldModal,
  },
  props: {
    fields: {
      type: Array,
      default: () => [],
    },
    mainFields: {
      type: Array,
      default: () => [],
    },
    sectionFields: {
      type: Array,
      default: () => [],
    },
    topFields: {
      type: Array,
      default: () => [],
    },
    newFieldObject: {
      type: Object,
      default: () => {},
    },
    form: {
      type: Object,
      default: () => {},
    },
    formId: Number,
    isDisplayPostureFieldValue: {
      type: Boolean,
      default: () => false,
    },
    garmentType: String,
    manufacturerName: String,
  },
  data() {
    return {
      isDisplayPostureField: false,
      drag: false,
      highlightHint: false,
      dragItem: false,
      hoverMenu: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      fieldModalOpened: false,
      hoverAddField: false,
      addFieldAfter: null,
      hideFieldHint: false,
      hoverTopField: false,
      hoverTopField1: false,
      hoverSectionField: false,
      clonedField: null,
      sectionId: null,
      sections: [],
      curSectionFields: [],
      isDeleting: false,
      toggleSection: "",
    };
  },
  mounted() {
    const vm = this;
    this.isDisplayPostureField = this.isDisplayPostureFieldValue;
    this.fetchFormById();
    // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
    this.$watch(
      () => {
        return vm.$refs.fieldModal.isOpen;
      },
      (v) => {
        vm.fieldModalOpened = v;
      }
    );
    this.setOverflowOnVWindow();
  },
  computed: {
    ...mapGetters(["isLogicField", "storeId", "parentGarInfo"]),
    isGarmentTypePage() {
      return this.$route.name === "garment-types";
    },
    curSection() {
      return this.sections.find((el) => el.id === this.sectionId);
    },
    sectionName() {
      return this.curSection ? this.curSection.name : "";
    },
  },
  methods: {
    setOverflowOnVWindow() {
      const vWindowElement = document.querySelector(".v-window");
      if (vWindowElement) {
        vWindowElement.style.overflow = "auto";
      }
    },
    saveKey(e) {
      if (e.key == "s" && (e.ctrlKey || e.metaKey) && this.isOpen) {
        e.preventDefault();
        this.save();
      } else return;
    },
    activePreviewMode() {
      this.$emit("enable-preview");
    },
    editField(field) {
      this.$refs.fieldModal.open(field, true);
    },
    copyField(val) {
      this.addFieldAfter = val;
      const field = _.cloneDeep(val);
      field.name += " (cloned)";
      field.sortOrder += 1;
      field.parentGarmentTypeId = this.newFieldObject.parentGarmentTypeId;
      this.$refs.fieldModal.openForSave(field);
    },
    fieldUpdate(field, changes) {
      let fields = field.isTopField ? [...this.topFields] : [...this.fields];
      fields.forEach((el) => {
        if (el.id == field.id) {
          el.name = field.name;
          el.inputType = field.inputType;
          el.options = field.options;
          el.mfCode = field.mfCode;
          el.extraMfCode = field.extraMfCode;
          el.extra = field.extra;
          el.hint = field.hint;
          el.required = field.required;
          el.logic = field.logic;
          el.isHideEmpty = field.isHideEmpty;
          el.isDividedByTwo = field.isDividedByTwo;
          el.measurementType = field.measurementType;
        }
        const change = changes.find((f) => f.fieldId == el.id);
        if (change) {
          el.logic = change.logic;
        }
      });
    },
    addField(field) {
      if (this.$auth.isGlobalAdmin) {
        this.$set(field, "createdBy", "mtmproGlobalAdmin");
      } else if (this.$auth.isStoreOwner) {
        this.$set(field, "createdBy", "mtmproStoreOwner");
      } else if (this.$auth.isStoreAdmin) {
        this.$set(field, "createdBy", "mtmproStoreAdmin");
      } else {
        this.$set(field, "createdBy", "mtmproStoreUser");
      }
      if (field.isTopField) {
        if (this.addFieldAfter) {
          this.topFields.splice(this.addFieldAfter.sortOrder, 0, field);
        } else {
          this.topFields.unshift(field);
        }
      } else {
        if (!field.sectionId) {
          if (this.addFieldAfter) {
            this.mainFields.splice(this.addFieldAfter.sortOrder, 0, field);
          } else {
            this.mainFields.unshift(field);
          }
        } else {
          if (this.addFieldAfter) {
            this.curSectionFields.splice(
              this.addFieldAfter.sortOrder,
              0,
              field
            );
            const index = this.sectionFields.indexOf(this.addFieldAfter);
            if (index !== -1) {
              this.sectionFields.splice(index, 0, field);
            } else {
              this.sectionFields.unshift(field);
            }
          } else {
            this.curSectionFields.unshift(field);
            this.sectionFields.unshift(field);
          }
        }
      }
      this.fields.unshift(field);
      this.$emit("updateSortOrder", field);
      this.addFieldAfter = null;
    },
    removeField() {
      // when clicked remove --removeModal
      this.loadingRemove = true;
      const field = this.fieldToBeRemoved;
      this.$emit("deletefield", field);
      this.fieldToBeRemoved = null;
    },
    resetRemovePrompt() {
      // being called via parent ( ManageTemplate.vue )
      this.loadingRemove = false;
      this.$refs.removeModal.cancel();
    },
    createNewField(isTopField = false) {
      const field = { ...this.newFieldObject, isTopField };
      field.options = [...field.options];
      this.$refs.fieldModal.open(field);
    },
    createNewSectionField() {
      if (!this.sectionId) {
        return;
      }

      const field = {
        ...this.newFieldObject,
        isTopField: false,
        sectionId: this.sectionId,
      };
      field.options = [...field.options];
      this.$refs.fieldModal.open(field);
    },
    addFieldInbetween(val, isTopField = false) {
      this.addFieldAfter = val;
      const field = { ...this.newFieldObject, isTopField };
      field.options = [...field.options];
      field["sortOrder"] = val.sortOrder + 1;
      this.$refs.fieldModal.open(field);
    },
    addSectionFieldInbetween(val) {
      if (!this.sectionId) {
        return;
      }

      this.addFieldAfter = val;
      const field = {
        ...this.newFieldObject,
        isTopField: false,
        sectionId: this.sectionId,
      };
      field.options = [...field.options];
      field["sortOrder"] = val.sortOrder + 1;
      this.$refs.fieldModal.open(field);
    },
    updateDragSortOrder() {
      this.mainFields.forEach((el, index) => {
        el.sortOrder = index + 1;
        el.sectionId = null;
      });
      this.$emit("updatedSortOrder");
    },
    updateDragSortOrderTopFields() {
      this.topFields.forEach((el, index) => {
        el.sortOrder = index + 1;
      });
      this.$emit("updatedSortOrder");
    },
    updateDragSortOrderToggleFields() {
      if (!this.sectionId) {
        return;
      }
      this.curSectionFields.forEach((el, index) => {
        el.sortOrder = index + 1;
        el.sectionId = this.sectionId;
      });
      const filteredSectionFields = this.sectionFields.filter(
        (el) => el.sectionId !== this.sectionId
      );
      this.sectionFields.splice(0, this.sectionFields.length);
      this.sectionFields.push(
        ...filteredSectionFields,
        ...this.curSectionFields
      );
      this.$emit("updatedSortOrder");
    },
    updateSectionSortOrder() {
      this.handleUpdateSectionOrder();
    },
    async applyMeasurementFields(formId, isCopyTopFields) {
      const vm = this;
      try {
        const ids = vm.fields.map((field) => field.id);
        if (isCopyTopFields) {
          ids.push(...vm.topFields.map((field) => field.id));
        }
        let globalStatus = true;
        if (vm.$route.name === "admin-settings") {
          globalStatus = false;
        }
        const payload = {
          ids,
          formId,
          curFormId: vm.formId,
          storeId: vm.storeId,
          manufacturerId: vm.parentGarInfo.manufacturer.id,
          garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
          globalStatus,
          isCopyTopFields,
        };
        await vm.$http.post("/forms/apply-measurement", payload);
        vm.$emit("fetch-fields");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async handleToggleSection(isDisplay = null) {
      const vm = this;
      const newDisplayValue =
        isDisplay !== null ? isDisplay : vm.isDisplayPostureField;
      try {
        await vm.$http.post(`/forms/display-posture-section/${vm.formId}`, {
          isDisplayPostureField: newDisplayValue,
        });
        // Update the local state
        if (isDisplay !== null) {
          vm.isDisplayPostureField = newDisplayValue;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async applyMeasurementField(fieldId) {
      const vm = this;
      try {
        const ids = vm.fields.map((field) => field.id);
        let globalStatus = true;
        if (vm.$route.name === "admin-settings") {
          globalStatus = false;
        }
        const payload = {
          fieldId,
          ids,
          storeId: vm.storeId,
          manufacturerId: vm.parentGarInfo.manufacturer.id,
          garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
          globalStatus,
        };
        await vm.$http.post("/forms/apply-field", payload);
        vm.$emit("fetch-fields");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async applyMultipleMeasurementField(fieldIds) {
      const vm = this;
      try {
        const ids = vm.fields.map((field) => field.id);
        let globalStatus = true;
        if (vm.$route.name === "admin-settings") {
          globalStatus = false;
        }
        const payload = {
          fieldIds: fieldIds.map((el) => el.id),
          ids,
          storeId: vm.storeId,
          manufacturerId: vm.parentGarInfo.manufacturer.id,
          garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
          globalStatus,
        };
        await vm.$http.post("/forms/apply-fields", payload);
        vm.$emit("fetch-fields");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleDeleteSection() {
      this.deleteSection();
    },
    async handleUpdateSectionOrder() {
      const vm = this;
      try {
        vm.isDeleting = true;
        const resp = await vm.$http.put(
          `/forms/measurement-section/order/${vm.formId}`,
          {
            toggleSection: JSON.stringify(vm.sections),
          }
        );
        const obj = {
          message: "Sections updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.isDeleting = false;
        vm.handleUpdateSection(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleUpdateSection(formData) {
      this.toggleSection = formData.toggleSection;
      this.form.toggleSection = formData.toggleSection;
      this.updateSection(formData.toggleSection);
    },
    updateSection(toggleSection) {
      let sections = [];
      try {
        sections = JSON.parse(toggleSection);
      } catch (error) {
        console.error(error);
      }
      this.sections = sections;
      const selectedSection = sections.find((el) => el.selected);
      this.sectionId = selectedSection ? selectedSection.id : null;
      this.curSectionFields = this.sectionFields.filter(
        (el) => el.sectionId === this.sectionId
      );
      this.isDeleting = false;
    },
    handleEditSection() {
      this.$refs.addSectionModal.open(this.curSection.id, this.sectionName);
    },
    async deleteSection() {
      const vm = this;
      try {
        vm.isDeleting = true;
        const resp = await vm.$http.post(
          `/forms/measurement-section/delete/${vm.formId}/${vm.curSection.id}`,
          {
            fieldIds: vm.curSectionFields.map((el) => el.id),
          }
        );
        const obj = {
          message: "Section deleted!",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.isDeleting = false;
        vm.handleUpdateSection(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchFormById() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms/${vm.formId}`);
        vm.handleUpdateSection(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async handleChangeSection() {
      const vm = this;

      if (!vm.sectionId) {
        // If sectionId is null or undefined, revert to the previous selection
        this.$nextTick(() => {
          vm.sectionId = vm.previousSectionId;
        });
        return;
      }

      // Store the current sectionId as the previousSectionId before proceeding
      vm.previousSectionId = vm.sectionId;

      vm.curSectionFields = vm.sectionFields.filter(
        (el) => el.sectionId === vm.sectionId
      );

      try {
        const resp = await vm.$http.put(
          `/forms/measurement-section/${vm.formId}/${vm.sectionId}`
        );
        vm.handleUpdateSection(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },

    // resetHideField() {
    //   this.hint.hideFieldHint = false;
    // }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    },
  },
};
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
.section-chips::v-deep {
  .v-chip {
    box-shadow: none;
  }
  .v-slide-item--active,
  .sortable-drag,
  .sortable-chosen,
  .sortable-ghost {
    box-shadow: none !important;
    border: 1px solid var(--v-section-base) !important;
    border-radius: 20px !important;
    &:before {
      background: none;
    }
    &.v-chip--active {
      background-color: var(--v-section-base) !important;
      color: white !important;
    }
  }
  .move.handle {
    cursor: ew-resize;
    margin-right: 4px;
  }
}
.section-card::v-deep {
  border: 2px solid var(--v-section-base);
}
.theme--light.v-chip--active::before {
  opacity: 0;
}
.posture-switch::v-deep {
  .v-input__slot {
    align-items: flex-start;
    .v-input--selection-controls__input {
      margin-top: 3px;
    }
  }
}

.slide-element {
  //for posture section animation
  // overflow: hidden;
  transition: max-height 500ms ease;
  max-height: 0px;
  transition-delay: 0.7s;

  &.open {
    max-height: 10000px;
    transition-delay: 0s;
  }
}
.form-item::v-deep {
  .hover-toggle {
    visibility: hidden;
  }
  &:hover .hover-toggle {
    visibility: visible;
  }
}
</style>
