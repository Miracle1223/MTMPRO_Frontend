<template>
  <v-col col="12" class="col-xs-11 col-md-8 col-sm-10" style="margin: 0 auto">
    <div class="mt-5">
      <div>
        <v-btn elevation="1" class="mb-7" @click="activePreviewMode">
          <v-icon size="17" left v-if="$vuetify.breakpoint.smAndUp"
            >mdi-eye</v-icon
          >Preview Measurement Form</v-btn
        >

        <!-- <v-btn
          depressed
          @click="$refs.copyFieldModal.open()"
          class="primary--orange ml-2 mb-7"
          outlined
          color="orange"
          :block="$vuetify.breakpoint.xs"
          v-if="!$auth.isGlobalAdmin && !isGarmentTypePage"
        >
          <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
            mdi-plus
          </v-icon>
          Clone field from another form
        </v-btn> -->

        <v-btn
          depressed
          @click="$refs.copyFieldModal.open()"
          class="primary--orange ml-2 mb-7"
          :block="$vuetify.breakpoint.xs"
          outlined
          color="orange"
          v-if="$auth.isGlobalAdmin && !isGarmentTypePage"
        >
          <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
            mdi-content-duplicate
          </v-icon>
          Copy Entire Form
        </v-btn>
      </div>
    </div>
    <template v-if="$route.name !== 'garment-types'">
      <v-btn
        v-if="$vuetify.breakpoint.xsOnly"
        elevation="1"
        class="mr-2"
        id="newFieldDialog"
        @click="createNewField(true)"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left size="17">mdi-plus</v-icon>
        Add Field</v-btn
      >
      <div
        style="height: 100%; width: 30%; left: 0; position: absolute"
        @mouseenter="highlightHint = true"
        @mouseleave="highlightHint = false"
      ></div>
      <v-card-text class="py-0 pl-1" style="width: fit-content"
        ><v-icon size="19" class="mr-1" style="margin-top: -3px"
          >mdi-information-outline</v-icon
        >
        The posture section is optional, and is automatically repeated on all
        garments for this manufacturer. The section can be hidden (toggled off)
        when ordering this garment individually.
        <router-link to="../help/6" target="_blank" class="underline"
          >Learn more</router-link
        ><v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
        <!-- Display Posture Switch -->
        <div>
          <v-switch
            inset
            dense
            color="primary darken-1"
            label="Display posture section for this garment type"
            hide-details
            v-model="isDisplayPostureField"
            @click="handleToggleSection"
          ></v-switch>
        </div>
      </v-card-text>
      <!-- Add field from another form btn -->
      <!-- <div class="text-right">
        <v-btn
          text
          @click="$refs.addMeasurementFieldModal.open(true)"
          class="mt-8 mb-n3"
          :block="$vuetify.breakpoint.xs"
          v-if="!$auth.isGlobalAdmin && !isGarmentTypePage"
        >
          <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
            mdi-content-duplicate
          </v-icon>
          Copy field from another form
        </v-btn>
      </div> -->
      <!-- Top Fields -->
      <div class="slide-element" :class="isDisplayPostureField ? 'open' : ''">
        <v-slide-y-reverse-transition>
          <v-card v-if="isDisplayPostureField" outlined class="mt-7">
            <!-- Empty State -->
            <v-card flat v-if="topFields.length === 0">
              <v-card-text>
                <div class="mb-3">
                  There are no fields in the posture section. Add a field to get
                  started.
                </div>
                <v-btn depressed @click="createNewField(true)">
                  <v-icon left>mdi-plus</v-icon>Add Field
                </v-btn>
              </v-card-text>
            </v-card>
            <v-list
              class="py-0 field-list"
              @mouseenter="highlightHint = false"
              v-if="topFields.length !== 0"
              :class="{ 'hide-last-border': drag }"
            >
              <!-- Add Field Between (top) -->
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
                v-if="!hideFieldHint && !dragItem && topFields.length !== 0"
              >
                <v-icon v-if="hoverTopField" size="21" color="accent"
                  >mdi-plus-box</v-icon
                >
                <v-icon
                  v-else-if="!hideFieldHint"
                  :color="highlightHint ? 'grey lighten-1' : 'grey lighten-3'"
                  size="21"
                  >mdi-plus-box</v-icon
                >
                <div class="divider" v-if="hoverTopField"></div>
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
                        @mousedown="dragItem = true"
                        @mouseup="dragItem = false"
                        @mouseleave="dragItem = false"
                      >
                        <v-icon class="handle move" size="20"
                          >mdi-drag-horizontal-variant</v-icon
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
                              <div v-show="field.logic && isLogicField">
                                <v-icon
                                  left
                                  size="21"
                                  style="transform: rotate(90deg)"
                                  v-on="on"
                                  >mdi-call-merge</v-icon
                                >
                              </div>
                            </template>
                            <span>Logic Enabled</span>
                          </v-tooltip>
                          <v-card-text class="pa-0 black--text">
                            <div :class="field.mfCode ? 'mt-1' : ''">
                              <span
                                class="font-weight-bold"
                                v-if="field.inputType == 'SECTION'"
                              >
                                {{ field.name }}
                              </span>
                              <span v-else>{{ field.name }}</span>
                              <span
                                v-if="field.required"
                                style="margin-left: 1px"
                                >*</span
                              >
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
                        ><v-card-text
                          class="pa-0 grey--text d-flex align-center"
                          style="font-size: 0.82rem"
                        >
                          <template>
                            <div v-if="field.inputType == 'ALPHA_NUM'">
                              Text Field
                            </div>
                            <div v-else-if="field.inputType == 'TEXT'">
                              Formatted Notes
                            </div>
                            <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                              Select Single
                            </div>
                            <div v-else-if="field.inputType == 'MULTI_SELECT'">
                              Select Multiple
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
                            <div
                              v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'"
                            >
                              Measurement + Allowance
                            </div>
                            <div
                              v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'"
                            >
                              Try-on ± Adjustment
                            </div>
                            <div v-else-if="field.inputType == 'FIXED_VALUE'">
                              Fixed Value
                            </div>
                          </template>
                          <!-- <div v-if="field.logic && isLogicField" class="ml-5">
                            <v-icon left size="20">mdi-call-merge</v-icon>
                          </div> -->
                        </v-card-text></v-list-item-content
                      >
                      <v-list-item-icon
                        class="field-buttons"
                        v-if="$vuetify.breakpoint.smAndUp"
                        style="min-width: 134px; margin-top: 7px"
                        ><div v-if="!drag && !dragItem">
                          <v-btn
                            class="mr-2"
                            @click="editField(field)"
                            small
                            elevation="1"
                          >
                            <v-icon left size="15">mdi-pencil</v-icon>
                            Edit
                          </v-btn>
                          <v-btn
                            class="mr-2"
                            @click="copyField(field)"
                            small
                            elevation="1"
                          >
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
                            <v-icon size="15"> mdi-trash-can-outline </v-icon>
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
                        >
                          <v-icon size="15" color="error">
                            mdi-trash-can-outline
                          </v-icon></v-btn
                        >
                      </v-list-item-icon>
                    </v-list-item>
                    <!-- Add Field Between -->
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
                      v-if="!hideFieldHint && !dragItem"
                    >
                      <v-icon
                        v-if="hoverAddField === field.id"
                        size="21"
                        color="accent"
                        @click="addFieldInbetween(field, true)"
                        >mdi-plus-box</v-icon
                      >
                      <v-icon
                        v-else-if="!hideFieldHint"
                        :color="
                          highlightHint ? 'grey lighten-1' : 'grey lighten-3'
                        "
                        size="21"
                        >mdi-plus-box</v-icon
                      >
                      <div
                        class="divider"
                        v-if="hoverAddField === field.id"
                      ></div>
                    </div>
                  </div>
                </transition-group>
              </draggable>
              <!--Bookend Footer-->
              <!-- <v-list-item class="last-field">
                <v-list-item-icon>
                  <v-icon color="grey lighten-1" size="24" style="margin-top: 1px"
                    >mdi-drag-horizontal-variant</v-icon
                  >
                </v-list-item-icon>
                <v-fade-transition>
                  <v-list-item-content v-if="currentStep === 0">
                    <v-list-item-title class="grey--text text--lighten-1"
                      >Design Photos (4)
                      <div class="d-inline ml-1">
                        <v-tooltip right max-width="300">
                          <template v-slot:activator="{ on }">
                            <v-icon color="grey" size="20" v-on="on">
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span
                            >This is an automated set of fields that will appear at
                            the bottom of the Design Details form. This section
                            includes spaces for up to 4 photographs.</span
                          >
                        </v-tooltip>
                      </div></v-list-item-title
                    >
                  </v-list-item-content>
                  <v-list-item-content v-else
                    ><v-list-item-title class="grey--text text--lighten-1"
                      >Customer Photos (4)
                      <div class="d-inline ml-1">
                        <v-tooltip right max-width="300">
                          <template v-slot:activator="{ on }">
                            <v-icon color="grey" size="20" v-on="on">
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span
                            >This is an automated set of fields that will appear at
                            the bottom of the Measurements form. This section includes
                            spaces for up to 4 photographs.</span
                          >
                        </v-tooltip>
                      </div></v-list-item-title
                    ></v-list-item-content
                  >
                </v-fade-transition>
              </v-list-item> -->
            </v-list>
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
        </v-slide-y-reverse-transition>
      </div>
    </template>
    <div>
      <v-btn
        v-if="$vuetify.breakpoint.xsOnly"
        depressed
        class="mr-2"
        id="newFieldDialog"
        @click="createNewField(false)"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left size="17">mdi-plus</v-icon>Add Field</v-btn
      >
    </div>
    <!-- General Fields -->

    <v-card-text class="py-0 pl-1 mt-16" style="width: fit-content"
      ><v-icon size="19" class="mr-1" style="margin-top: -3px"
        >mdi-information-outline</v-icon
      >
      This part of the form typically contains skin and finished measurements
      for this specific garment.</v-card-text
    >
    <!-- Add field from another form btn -->
    <div class="text-right">
      <v-btn
        text
        @click="$refs.addMeasurementFieldModal.open(false)"
        class="mt-8 mb-n3"
        :block="$vuetify.breakpoint.xs"
        v-if="!$auth.isGlobalAdmin && !isGarmentTypePage"
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy field from another form
      </v-btn>
    </div>
    <v-card outlined class="mt-7 mb-12">
      <!-- Empty State -->
      <v-card flat v-if="fields.length === 0">
        <v-card-text>
          <div class="mb-3">
            This form is empty. Add a field to get started.
          </div>
          <v-btn depressed @click="createNewField(false)">
            <v-icon left size="17">mdi-plus</v-icon>Add Field
          </v-btn>
        </v-card-text>
      </v-card>
      <v-list
        class="py-0 field-list"
        @mouseenter="highlightHint = false"
        v-if="fields.length !== 0"
      >
        <!-- Add Field Between (top) -->
        <div
          v-if="fields.length !== 0"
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
          v-if="!hideFieldHint && !dragItem && fields.length !== 0"
        >
          <v-icon v-if="hoverTopField1" size="21" color="accent"
            >mdi-plus-box</v-icon
          >
          <v-icon
            v-else-if="!hideFieldHint"
            :color="highlightHint ? 'grey lighten-1' : 'grey lighten-3'"
            size="21"
            >mdi-plus-box</v-icon
          >
          <div class="divider" v-if="hoverTopField1"></div>
        </div>
        <draggable
          :list="fields"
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
          @change="updateDragSortOrder"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in fields" :key="field.id" class="field">
              <v-list-item class="form-item">
                <v-list-item-icon
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="20"
                    >mdi-drag-horizontal-variant</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content
                  :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
                >
                  <div class="d-flex flex-row">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <div v-show="field.logic && isLogicField">
                          <v-icon
                            left
                            size="21"
                            style="transform: rotate(90deg)"
                            v-on="on"
                            >mdi-call-merge</v-icon
                          >
                        </div>
                      </template>
                      <span>Logic Enabled</span>
                    </v-tooltip>
                    <v-card-text class="pa-0 black--text">
                      <div :class="field.mfCode ? 'mt-1' : ''">
                        <span
                          class="font-weight-bold"
                          v-if="field.inputType == 'SECTION'"
                        >
                          {{ field.name }}
                        </span>
                        <span v-else>{{ field.name }}</span>
                        <span v-if="field.required" style="margin-left: 1px"
                          >*</span
                        >
                        <span
                          v-if="clonedField && field.name === clonedField.name"
                        >
                          (cloned)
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
                  ><v-card-text
                    class="pa-0 grey--text d-flex align-center"
                    style="font-size: 0.82rem"
                  >
                    <template>
                      <div v-if="field.inputType == 'ALPHA_NUM'">
                        <!-- <v-icon class="mr-2" size="16" color="grey"
                            >mdi-form-textbox</v-icon
                          > -->
                        Text Field
                      </div>
                      <div v-else-if="field.inputType == 'TEXT'">
                        <!-- <v-icon class="mr-3" size="16" color="grey"
                            >mdi-form-textarea</v-icon
                          > -->
                        Formatted Notes
                      </div>
                      <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                        <!-- <v-icon class="mr-3" size="16" color="grey"
                            >mdi-order-bool-descending-variant</v-icon
                          > -->
                        Select Single
                      </div>
                      <div v-else-if="field.inputType == 'MULTI_SELECT'">
                        <!-- <v-icon class="mr-3" size="16" color="grey"
                            >mdi-format-list-checkbox</v-icon
                          > -->
                        Select Multiple
                      </div>
                      <div v-else-if="field.inputType == 'NUMERIC'">
                        <!-- <v-icon class="mr-3" size="16" color="grey"
                            >mdi-numeric</v-icon
                          > -->
                        Measurement
                      </div>
                      <div v-else-if="field.inputType == 'BOOLEAN'">
                        Checkbox
                      </div>
                      <div v-else-if="field.inputType == 'SECTION'">
                        <!-- <v-icon class="mr-3" size="16" color="grey"
                            >mdi-format-size</v-icon
                          > -->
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
                    </template>
                    <!-- <div v-if="field.logic && isLogicField" class="ml-5">
                        <v-icon left size="20">mdi-call-merge</v-icon>
                      </div> -->
                  </v-card-text></v-list-item-content
                >
                <v-list-item-icon
                  class="field-buttons"
                  v-if="$vuetify.breakpoint.smAndUp"
                  style="min-width: 134px; margin-top: 7px"
                  ><div v-if="!drag && !dragItem">
                    <v-btn
                      class="mr-2"
                      @click="editField(field)"
                      small
                      elevation="1"
                    >
                      <v-icon left size="15">mdi-pencil</v-icon>
                      Edit
                    </v-btn>
                    <v-btn
                      class="mr-2"
                      @click="copyField(field)"
                      small
                      elevation="1"
                    >
                      <v-icon left size="14">mdi-content-copy</v-icon>
                      Clone
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(), (fieldToBeRemoved = field)
                      "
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
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                  >
                    <v-icon size="15" color="error">
                      mdi-trash-can-outline
                    </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>
              <!-- Add Field Between -->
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
              <div class="add-field-show" v-if="!hideFieldHint && !dragItem">
                <v-icon
                  v-if="hoverAddField === field.id"
                  size="21"
                  color="accent"
                  @click="addFieldInbetween(field)"
                  >mdi-plus-box</v-icon
                >
                <v-icon
                  v-else-if="!hideFieldHint"
                  :color="highlightHint ? 'grey lighten-1' : 'grey lighten-3'"
                  size="21"
                  >mdi-plus-box</v-icon
                >
                <div class="divider" v-if="hoverAddField === field.id"></div>
              </div>
            </div>
          </transition-group>
        </draggable>
        <!--Bookend Footer-->
        <!-- <v-list-item class="last-field">
            <v-list-item-icon>
              <v-icon color="grey lighten-1" size="24" style="margin-top: 1px"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-fade-transition>
              <v-list-item-content v-if="currentStep === 0">
                <v-list-item-title class="grey--text text--lighten-1"
                  >Design Photos (4)
                  <div class="d-inline ml-1">
                    <v-tooltip right max-width="300">
                      <template v-slot:activator="{ on }">
                        <v-icon color="grey" size="20" v-on="on">
                          mdi-information-outline
                        </v-icon>
                      </template>
                      <span
                        >This is an automated set of fields that will appear at
                        the bottom of the Design Details form. This section
                        includes spaces for up to 4 photographs.</span
                      >
                    </v-tooltip>
                  </div></v-list-item-title
                >
              </v-list-item-content>
              <v-list-item-content v-else
                ><v-list-item-title class="grey--text text--lighten-1"
                  >Customer Photos (4)
                  <div class="d-inline ml-1">
                    <v-tooltip right max-width="300">
                      <template v-slot:activator="{ on }">
                        <v-icon color="grey" size="20" v-on="on">
                          mdi-information-outline
                        </v-icon>
                      </template>
                      <span
                        >This is an automated set of fields that will appear at
                        the bottom of the Measurements form. This section includes
                        spaces for up to 4 photographs.</span
                      >
                    </v-tooltip>
                  </div></v-list-item-title
                ></v-list-item-content
              >
            </v-fade-transition>
          </v-list-item> -->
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

export default {
  components: {
    FieldModal,
    draggable,
    DialogDeleteItem,
    AddMeasurementFieldModal,
    CopyMeasurementFieldModal,
  },
  props: {
    currentStep: Number,
    fields: {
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
    formId: Number,
    isDisplayPostureFieldValue: {
      type: Boolean,
      default: () => true,
    },
  },
  computed: {
    ...mapGetters(["isLogicField", "storeId", "parentGarInfo"]),
    isGarmentTypePage() {
      return this.$route.name == "garment-types";
    },
  },
  // computed: {
  //   topFields: {
  //     get() {
  //       return this.fields.filter((field) => field.isTopField);
  //     },
  //     set(newValue) {
  //       const newFieldIds = newValue.map((field) => field.id);
  //       const tmpFields = [];
  //       for (const fieldId of newFieldIds) {
  //         const field = this.fields.find((field) => field.id == fieldId);
  //         if (field) {
  //           tmpFields.push(field);
  //         }
  //       }
  //       tmpFields.push(...this.generalFields);
  //       this.$emit("changeSortOrder", tmpFields);
  //     },
  //   },
  //   generalFields: {
  //     get() {
  //       return this.fields.filter((field) => !field.isTopField);
  //     },
  //     set(newValue) {
  //       const newFieldIds = newValue.map((field) => field.id);
  //       const tmpFields = [...this.topFields];
  //       for (const fieldId of newFieldIds) {
  //         const field = this.fields.find((field) => field.id == fieldId);
  //         if (field) {
  //           tmpFields.push(field);
  //         }
  //       }
  //       this.$emit("changeSortOrder", tmpFields);
  //     },
  //   },
  // },
  data() {
    return {
      isDisplayPostureField: true,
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
      clonedField: null,
    };
  },
  methods: {
    saveKey(e) {
      if (e.key == "s" && e.ctrlKey && this.isOpen) {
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
      field.name += " (Cloned)";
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
        if (this.addFieldAfter) {
          this.fields.splice(this.addFieldAfter.sortOrder, 0, field);
        } else {
          this.fields.unshift(field);
        }
      }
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
    addFieldInbetween(val, isTopField = false) {
      this.addFieldAfter = val;
      const field = { ...this.newFieldObject, isTopField };
      field.options = [...field.options];
      field["sortOrder"] = val.sortOrder + 1;
      this.$refs.fieldModal.open(field);
    },
    updateDragSortOrder() {
      this.fields.forEach((el, index) => {
        el.sortOrder = index + 1;
      });
      this.$emit("updatedSortOrder");
    },
    updateDragSortOrderTopFields() {
      this.topFields.forEach((el, index) => {
        el.sortOrder = index + 1;
      });
      this.$emit("updatedSortOrder");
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
    async handleToggleSection() {
      const vm = this;
      try {
        await vm.$http.post(`/forms/display-posture-section/${vm.formId}`, {
          isDisplayPostureField: vm.isDisplayPostureField,
        });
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
    // resetHideField() {
    //   this.hint.hideFieldHint = false;
    // }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    },
  },
  mounted() {
    const vm = this;
    this.isDisplayPostureField = this.isDisplayPostureFieldValue;
    // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
    this.$watch(
      () => {
        return vm.$refs.fieldModal.isOpen;
      },
      (v) => {
        vm.fieldModalOpened = v;
      }
    );
  },
};
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
.v-list-item__title::v-deep {
  font-size: 0.875rem;
}
.add-field-target {
  // background: rgba(0, 0, 0, 0.5);
  height: 32px;
  width: 34px;
  position: absolute;
  margin: -14px 0 0 -35px;
  cursor: pointer;
  z-index: 3;
}
.add-field-show {
  position: absolute;
  width: -webkit-fill-available;
  padding: 0;
  z-index: 2;
  margin-left: -32px;
  margin-top: -10px;

  .v-icon {
    // margin-left: -3px;
    margin-top: -18px;
  }
  .divider {
    width: calc(100% - 18px);
    margin-left: 18px;
    margin-top: -22px;
    height: 2px;
    background: var(--v-accent-base);
  }
}
.slide-element {
  // overflow: hidden;
  transition: max-height 500ms ease;
  max-height: 0px;
  transition-delay: 0.7s;

  &.open {
    max-height: 10000px;
    transition-delay: 0s;
  }
}
</style>
