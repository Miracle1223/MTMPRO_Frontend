<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="1200"
    @keydown.enter="tryToAddToList"
    :fullscreen="$vuetify.breakpoint.lgAndDown"
  >
    <v-card>
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="reset()"
      >
        <v-icon size="20">mdi-close</v-icon>
      </v-btn>

      <v-stepper v-model="formStep" style="box-shadow: none">
        <v-stepper-header class="px-7">
          <v-stepper-step :complete="formStep > 1" step="1">
            <span class="stepper-caption">Select Garment</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 2" step="2">
            <span class="stepper-caption">Make Adjustments</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step step="3">
            <span class="stepper-caption">Review and Finalize</span>
          </v-stepper-step>
        </v-stepper-header>
        <!-- <v-divider></v-divider> -->
        <v-stepper-items>
          <!-- Step 1 -->
          <v-stepper-content
            step="1"
            class="step-content"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <div
              :style="
                $vuetify.breakpoint.lgAndUp
                  ? 'max-height: 650px; overflow-y: auto'
                  : ''
              "
              class="custom-scroll d-flex justify-center"
            >
              <v-card
                outlined
                class="mt-7 pt-3 d-flex flex-column"
                style="max-width: 910px; min-width: 800px"
              >
                <v-data-table
                  v-model="selectedGarments"
                  class="status-check select-garment"
                  show-select
                  single-select
                  :headers="header"
                  :items="filteredGarments"
                  :items-per-page="-1"
                  :search="search"
                  :custom-sort="customSort"
                  flat
                  no-data-text="No garments available"
                  @click:row="handleSelectGarment"
                  hide-default-footer
                >
                  <!-- group-by="garmentType" -->
                  <!-- <template
                  v-slot:group.header="{ group, headers, toggle, isOpen }"
                >
                  <td :colspan="headers.length">
                    <v-btn
                      @click="toggle"
                      small
                      icon
                      :ref="group"
                      :data-open="isOpen"
                    >
                      <v-icon v-if="isOpen">mdi-chevron-up</v-icon>
                      <v-icon v-else>mdi-chevron-down</v-icon>
                    </v-btn>
                    {{ group }}
                    <v-btn @click="loadMore(group)" small icon class="mr-3">
                      Load More
                    </v-btn>
                  </td>
                </template> -->
                  <template v-slot:expanded-item="{ headers, item }">
                    <td :colspan="headers.length">
                      More info about {{ item.name }}
                    </td>
                  </template>
                  <template v-slot:[`item.customer`]="{ item }">
                    <div class="d-flex align-center">
                      <router-link
                        class="hover-links"
                        :to="
                          '/customers/' + item.customerObj.id + '?tab=orders'
                        "
                      >
                        {{ item.customer }}
                      </router-link>
                    </div>
                  </template>
                  <template v-slot:[`item.manf`]="{ item }">
                    <span>{{ item.form.manufacturer.showName }}</span>
                  </template>
                  <template v-slot:[`item.fabric`]="{ item }">
                    <div class="d-flex align-center">
                      <div>
                        <v-menu
                          offset-x
                          open-on-hover
                          nudge-top="96"
                          transition="slide-x-transition"
                        >
                          <template v-slot:activator="{ on, attrs }">
                            <v-avatar
                              tile
                              size="46"
                              class="swatch"
                              v-if="item.fabric && item.fabric.fabricImage"
                              v-on="on"
                              v-bind="attrs"
                            >
                              <img
                                :src="UpdateFabricURL(item.fabric.fabricImage)"
                              />
                            </v-avatar>
                            <v-avatar
                              tile
                              size="46"
                              color="grey lighten-2"
                              class="swatch"
                              v-else
                            >
                              <img class="img-optimize" />
                            </v-avatar>
                          </template>
                          <v-card
                            height="230"
                            width="230"
                            :img="item.fabric && item.fabric.fabricImage"
                          ></v-card>
                        </v-menu>
                      </div>
                      <div v-if="$vuetify.breakpoint.smAndUp" class="ml-2">
                        <div>
                          {{ item.fabricName }}
                          <span class="pl-1" v-if="item.fabricNumber">#</span>
                          {{ item.fabricNumber }}
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-slot:[`item.createdBy`]="{ item }">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <v-avatar size="24" v-on="on">
                          <img
                            alt="Avatar"
                            :src="item.createdBy"
                            class="img-optimize user"
                          />
                        </v-avatar>
                      </template>
                      <span>{{ item.createdByName }}</span>
                    </v-tooltip>
                  </template>
                  <template v-slot:[`item.created`]="{ item }">
                    <date-span :date="item.created" />
                  </template>
                  <template v-slot:[`item.expectedBy`]="{ item }">
                    <date-span :date="item.expectedBy" />
                  </template>
                </v-data-table>
                <div
                  class="d-flex align-center justify-center mt-7 mb-5"
                  v-if="isLoadMore"
                >
                  <v-btn @click="loadMore()" depressed class="primary--text">
                    Load More Garments
                  </v-btn>
                </div>
              </v-card>
            </div>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed large @click="reset()">Cancel</v-btn>
              <v-btn
                color="primary"
                elevation="0"
                :disabled="!selectedGarments.length"
                @click="goToSecondStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 2 -->

          <v-stepper-content
            step="2"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <v-divider></v-divider>
            <v-row
              no-gutters
              :style="
                $vuetify.breakpoint.lgAndDown
                  ? 'height: calc(100vh - 73px)'
                  : 'height: 600px'
              "
            >
              <v-col class="cols-md-6 mr-5 pt-5">
                <v-row no-gutters>
                  <!-- action -->
                  <v-col class="cols-md-4">
                    <div
                      class="pr-3 scrollable custom-scroll"
                      style="max-height: calc(100vh - 170px)"
                    >
                      <v-list style="width: 100%" class="select-list">
                        <v-list-item-group v-model="curActionIndex">
                          <div v-for="(action, i) in actions" :key="i">
                            <v-list-item
                              @click="handleClickAction(action)"
                              active-class="selected"
                              class="ml-5"
                              :disabled="isEmpty(action)"
                            >
                              <v-list-item-icon>
                                <v-icon
                                  :size="action.iconSize"
                                  :style="action.style"
                                >
                                  {{ action.icon }}
                                </v-icon>
                              </v-list-item-icon>
                              <v-list-item-content>
                                <v-list-item-title>
                                  {{ action.text }}
                                </v-list-item-title>
                              </v-list-item-content>
                            </v-list-item>
                            <v-divider
                              v-if="
                                action.text == 'Lengthen' ||
                                action.text == 'Let Out' ||
                                action.text == 'Lower' ||
                                action.text == 'Add'
                              "
                              :key="`${i}-divider`"
                              style="margin: 10px 0"
                            ></v-divider>
                          </div>
                        </v-list-item-group>
                      </v-list>
                    </div>
                  </v-col>
                  <!-- alteration list -->
                  <v-col class="cols-md-4">
                    <div
                      class="pl-0 pb-7 custom-scroll pr-3"
                      style="max-height: 100vh; overflow: auto"
                    >
                      <v-list
                        color="w-100"
                        style="height: fit-content"
                        class="select-list"
                      >
                        <div
                          v-if="isLoadingAlterations && curAlteration"
                          class="text-center"
                        >
                          <v-progress-circular
                            indeterminate
                            color="grey lighten-1"
                            size="30"
                            width="2"
                          ></v-progress-circular>
                        </div>
                        <v-list-item-group v-else v-model="curAlterationIndex">
                          <!-- v-else -->
                          <!-- selectable
                              active-class="selected" -->
                          <transition-group name="slide-x-transition" tag="div">
                            <v-list-item
                              v-for="(garmentAlteration, i) in curFields"
                              :key="'alt' + i"
                              @click="handleClickAlteration(garmentAlteration)"
                              :disabled="garmentAlteration.title"
                              active-class="selected"
                            >
                              <v-list-item-content>
                                <v-list-item-title
                                  v-if="garmentAlteration.title"
                                >
                                  <v-card-subtitle class="caps pa-0">
                                    {{ garmentAlteration.name }}
                                  </v-card-subtitle>
                                </v-list-item-title>
                                <v-list-item-title v-else>
                                  {{ garmentAlteration.name }}
                                </v-list-item-title>
                              </v-list-item-content>
                            </v-list-item>
                          </transition-group>
                        </v-list-item-group>
                      </v-list>
                    </div>
                  </v-col>
                  <!-- Amount, Notes, and Add Item -->
                  <v-col class="cols-md-4">
                    <v-slide-x-transition>
                      <v-card
                        flat
                        v-show="
                          curAction &&
                          curAlterationIndex !== undefined &&
                          curAlterationIndex !== null &&
                          curAlterationIndex != -1
                        "
                        key="input-group"
                        class="px-3"
                      >
                        <!-- Amount -->
                        <div class="pt-2">
                          <v-card-subtitle class="caps pa-0">
                            Amount
                          </v-card-subtitle>
                          <v-text-field
                            hide-details
                            class="pb-3"
                            v-model="amount"
                          ></v-text-field>
                          <!-- Keys -->
                          <!-- <div class="d-flex flex-column" style="width:100%">
                            <div class="d-flex flex-row mb-1" style="width:100%">
                            <v-card class="number-button" v-ripple="{ center: true, class: 'black--text' }">1</v-card>
                            <v-card class="number-button" v-ripple="{ center: true, class: 'black--text' }">2</v-card>
                            <v-card class="number-button" v-ripple="{ center: true, class: 'black--text' }">3</v-card>
                            <v-card class="number-button" v-ripple="{ center: true, class: 'black--text' }">4</v-card>
                            </div>
                            <div class="d-flex flex-row  mb-1" style="width:100%">
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">¼</v-card>
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">½</v-card>
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">¾</v-card>
                            </div>
                            <div class="d-flex flex-row" style="width:100%">
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">⅛</v-card>
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">⅜</v-card>
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">⅝</v-card>
                            <v-card class="number-button fraction" v-ripple="{ center: true, class: 'black--text' }">⅞</v-card>
                            </div>
                          </div> -->
                          <v-btn
                            fab
                            icon
                            outlined
                            small
                            @click="handleMinus"
                            :disabled="amount < 0 || !amount"
                            class="mr-2"
                          >
                            <v-icon>mdi-minus</v-icon>
                          </v-btn>
                          <v-btn fab icon outlined small @click="handlePlus">
                            <v-icon>mdi-plus</v-icon>
                          </v-btn>
                        </div>
                        <!-- Note -->
                        <div class="pt-9">
                          <v-card-subtitle class="caps pa-0">
                            Note
                          </v-card-subtitle>
                          <v-text-field
                            hide-details
                            class="pb-3"
                            v-model="note"
                          ></v-text-field>
                        </div>
                        <!-- Cost -->
                        <!-- <div class="pt-7">
                            <v-card-text class="pa-0">Cost</v-card-text>
                            <v-text-field
                              outlined
                              hide-details
                              dense
                              class="pb-3"
                              v-model="cost"
                            ></v-text-field>
                          </div> -->
                        <!-- Mnfr Error -->
                        <!-- <div class="pt-3">
                            <v-checkbox
                              label="Manufacturer Error"
                              v-model="isManuError"
                              color="error"
                            ></v-checkbox>
                          </div> -->
                        <!-- Add Button -->
                        <div class="pt-5">
                          <v-btn
                            large
                            color="grey darken-3"
                            depressed
                            block
                            @click="addToList"
                            :class="
                              curAction && curAlteration ? 'white--text' : ''
                            "
                            dark
                          >
                            Add
                            <v-icon right>mdi-subdirectory-arrow-right</v-icon>
                          </v-btn>
                          <!-- :disabled="!(curAction && curAlteration)" -->
                        </div>
                      </v-card>
                    </v-slide-x-transition>
                  </v-col>
                </v-row>
              </v-col>
              <v-col class="cols-md-6">
                <!-- added alterations table -->
                <div class="d-flex" style="background: #f9f9f9; height: 100%">
                  <div>
                    <v-divider
                      vertical
                      style="border-color: rgba(0, 0, 0, 0.1)"
                    ></v-divider>
                  </div>

                  <div v-if="selectedAlterations.length" class="w-100 pa-7">
                    <v-card outlined>
                      <!-- alterations list items -->
                      <v-list dense class="py-0">
                        <transition-group name="slide-x-transition" tag="div">
                          <v-list-item
                            class="my-0 selected-alts-item"
                            v-for="SelectedAlteration in selectedAlterations"
                            :key="SelectedAlteration.key"
                          >
                            <v-list-item-title>
                              {{ SelectedAlteration.garmentType }}
                            </v-list-item-title>
                            <v-list-item-title>
                              {{ SelectedAlteration.action }}
                            </v-list-item-title>
                            <v-list-item-title>
                              {{ SelectedAlteration.alteration }}
                            </v-list-item-title>
                            <v-list-item-title>
                              {{ SelectedAlteration.amount }}
                            </v-list-item-title>
                            <v-list-item-title>
                              {{ SelectedAlteration.note }}
                            </v-list-item-title>
                            <v-list-item-action class="my-1">
                              <v-btn
                                icon
                                @click="removeAlteration(SelectedAlteration)"
                              >
                                <v-icon color="error" size="17">
                                  mdi-trash-can-outline
                                </v-icon>
                              </v-btn>
                            </v-list-item-action>
                          </v-list-item>
                        </transition-group>
                      </v-list>
                    </v-card>
                  </div>
                  <div v-else>
                    <v-card-text class="pt-7">
                      Select an alteration at left then click 'Add'
                    </v-card-text>
                  </div>
                </div>
              </v-col>
            </v-row>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 1" large>
                <v-icon left>mdi-chevron-left</v-icon>
                Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                :disabled="!selectedAlterations.length"
                @click="goToThirdStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 3 -->
          <v-divider style="z-index: 2"></v-divider>
          <v-stepper-content
            step="3"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <div class="h-100 d-flex flex-row">
              <v-row
                no-gutters
                :style="
                  $vuetify.breakpoint.lgAndDown
                    ? 'height: calc(100vh - 73px)'
                    : 'height: 600px'
                "
              >
                <v-col class="col-md-4 pl-12 pr-9 pt-10">
                  <!-- date -->
                  <div class="d-flex flex-row">
                    <v-menu
                      ref="expectedBymenu"
                      v-model="expectedBymenu"
                      :close-on-content-click="false"
                      :return-value.sync="expectedBy"
                      transition="scale-transition"
                      offset-y
                      max-width="290"
                    >
                      <template v-slot:activator="{ on }">
                        <v-text-field
                          prepend-inner-icon="mdi-calendar"
                          v-model="expectedBy"
                          label="Due Date"
                          readonly
                          v-on="on"
                          clearable
                          outlined
                          class="mb-2 mr-3"
                          tabindex="3"
                          hide-details
                          ref="groupRef"
                          style="max-width: 240px"
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        :min="new Date().toISOString().slice(0, 10)"
                        ref="picker"
                        v-model="defaultFormatDate"
                        color="accent"
                        no-title
                        class="pb-3"
                        @input="$refs.groupRef.focus()"
                      ></v-date-picker>
                    </v-menu>
                    <v-checkbox
                      v-model="isRush"
                      class="d-flex ml-auto pt-2"
                      label="Rush"
                      hide-details
                      color="error"
                    ></v-checkbox>
                  </div>
                  <!-- general notes -->
                  <div class="mt-7">
                    <v-textarea
                      class="remarks"
                      hide-details
                      v-model="notes"
                      @blur="saveNotes"
                      outlined
                      placeholder="General Remarks"
                      auto-grow
                    ></v-textarea>
                    <v-card
                      :outlined="!isFocused"
                      :flat="isFocused"
                      :class="
                        ($vuetify.breakpoint.mdAndUp
                          ? 'ml-4'
                          : $vuetify.breakpoint.sm
                          ? 'ml-0'
                          : '') && !isFocused
                          ? 'hover-card-border'
                          : ''
                      "
                      class="notes d-none"
                      style="min-height: 142px"
                    >
                      <v-card-text
                        v-if="!isFocused"
                        @click="focusNotes()"
                        class="notes-text px-3"
                      >
                        <span
                          v-html="notes ? notes : 'Add general notes...'"
                        ></span>
                      </v-card-text>
                      <div v-if="isFocused">
                        <tiptap-vuetify
                          :card-props="{ flat: true }"
                          ref="tipTap"
                          placeholder=""
                          :extensions="extensions"
                          :class="{ 'tiptap-focus': isFocused }"
                          v-model="notes"
                          @blur="saveNotes"
                        />
                        <div
                          style="position: absolute; bottom: 10px; left: 12px"
                        >
                          <v-btn
                            small
                            depressed
                            color="primary"
                            @click="saveNotes"
                          >
                            Save
                          </v-btn>
                        </div>
                      </div>
                    </v-card>
                  </div>
                  <!-- options checkboxes -->
                  <div class="mt-4">
                    <v-card-subtitle class="caps pl-1 pb-3">
                      Options
                    </v-card-subtitle>
                    <v-checkbox
                      v-model="isPlaceGarment"
                      class="mb-3"
                      hide-details
                      color="black"
                    >
                      <template v-slot:label>
                        Change garment status to
                        <v-chip small label class="ml-2" color="#723d5a" dark>
                          Alterations
                        </v-chip>
                      </template>
                    </v-checkbox>
                    <v-checkbox
                      v-model="isDownload"
                      label="Download ticket PDF on finish"
                      hide-details
                      color="black"
                    ></v-checkbox>
                  </div>
                  <!-- photos -->
                  <v-card-subtitle class="caps pl-1 pt-8 pb-3">
                    Photos
                  </v-card-subtitle>
                  <div class="d-flex flex-row">
                    <v-row no-gutters>
                      <v-col class="col-md-4 pr-1">
                        <v-card
                          @click="addPhoto1()"
                          outlined
                          width="110"
                          height="120"
                          class="hover-card-border d-flex justify-center align-center overflow-hidden"
                        >
                          <img
                            v-show="imgFile1"
                            ref="img1"
                            style="max-width: inherit; height: auto"
                          />
                          <v-icon size="24" v-show="!imgFile1">
                            mdi-camera-plus
                          </v-icon>
                        </v-card>
                      </v-col>
                      <v-col class="col-md-4 px-1">
                        <v-card
                          @click="addPhoto2()"
                          outlined
                          width="110"
                          height="120"
                          class="hover-card-border d-flex justify-center align-center overflow-hidden"
                        >
                          <img
                            v-show="imgFile2"
                            ref="img2"
                            style="max-width: inherit; height: auto"
                          />
                          <v-icon size="24" v-show="!imgFile2">
                            mdi-camera-plus
                          </v-icon>
                        </v-card>
                      </v-col>
                      <v-col class="col-md-4 pl-1">
                        <v-card
                          @click="addPhoto3()"
                          outlined
                          width="110"
                          height="120"
                          class="hover-card-border d-flex justify-center align-center overflow-hidden"
                        >
                          <img
                            v-show="imgFile3"
                            ref="img3"
                            style="max-width: inherit; height: auto"
                          />
                          <v-icon size="24" v-show="!imgFile3">
                            mdi-camera-plus
                          </v-icon>
                        </v-card>
                      </v-col>
                    </v-row>
                  </div>
                </v-col>

                <div><v-divider vertical></v-divider></div>
                <v-col
                  class="col-md-8 px-7 pt-9"
                  style="background: #f9f9f9"
                  :style="
                    $vuetify.breakpoint.lgAndDown
                      ? 'height: calc(100vh - 49px)'
                      : ''
                  "
                >
                  <v-card outlined>
                    <v-data-table
                      :headers="header1"
                      :items="selectedAlterations"
                      :items-per-page="-1"
                      :search="search"
                      :custom-sort="customSort"
                      flat
                      no-data-text="No Data"
                      hide-default-footer
                      hide-default-header
                    ></v-data-table>
                  </v-card>
                </v-col>
              </v-row>
            </div>
            <div
              class="d-flex"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed large class="mr-auto" @click="formStep = 2">
                <v-icon left>mdi-chevron-left</v-icon>
                Back
              </v-btn>
              <v-btn
                class="mr-2 primary--text"
                elevation="0"
                :disabled="!selectedGarments.length"
                large
                @click="saveAlteration(true)"
                depressed
              >
                Finish and Add Another Garment
              </v-btn>
              <v-btn
                color="primary"
                elevation="0"
                :disabled="!selectedGarments.length"
                large
                @click="saveAlteration(false)"
              >
                Finish
              </v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
    </v-card>
    <dialog-capture-image
      ref="captureImage"
      @update="updatePhoto"
    ></dialog-capture-image>
    <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { formatFabricLengthForAlterations, isNullish } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    TiptapVuetify,
    Heading,
    Bold,
    Italic,
    Strike,
    Underline,
    Code,
    Paragraph,
    BulletList,
    OrderedList,
    ListItem,
    Link,
    Blockquote,
    HardBreak,
    HorizontalRule,
    History,
  } from 'tiptap-vuetify';
  import DialogCaptureImage from '@/components/store/alterations/DialogCaptureImage.vue';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack.vue';
  import { alterationActions } from '@/utils/utils';

  export default {
    components: {
      TiptapVuetify,
      DialogCaptureImage,
      DownloadPdfSnack,
    },
    props: {
      activator: String,
      garments: {
        type: Array,
        default: () => [],
      },
    },
    filters,
    data() {
      return {
        isLoadingAlterations: false,
        hasSelectedAlteration: false,
        formStep: 1,
        dialog: false,
        loading: false,
        isLoadMore: false,
        manufacturerId: null,
        isVerified: false,
        header: [
          { text: 'Date', value: 'created' },

          // { text: "Manufacturer", value: "form.manufacturer.showName" },
          { text: 'Garment', value: 'garmentType', align: 'd-none' },
          { text: 'Garment #', value: 'garmentNumber' },
          { text: 'Fabric', value: 'fabric' },
          { text: 'Fabric Number', value: 'fabricNumber', align: ' d-none' },
          { text: 'Sales Rep', value: 'createdBy' },
        ],
        header1: [
          { text: 'Garment Type', value: 'garmentType' },
          { text: 'Action', value: 'action' },
          { text: 'alteration', value: 'alteration' },
          { text: 'Amount', value: 'amount' },
          { text: 'Notes', value: 'note' },
        ],
        selectedGarments: [],
        selectedMeasurements: [],
        gtfsValues: [],
        search: '',
        fields: null,
        actions: alterationActions,
        garmentAlterations: [],
        selectedAlterations: [],
        curAction: null,
        curActionIndex: -1,
        curAlteration: null,
        curAlterationIndex: -1,
        amount: '',
        note: '',
        cost: '',
        isManuError: false,
        isFocused: false,
        extensions: [
          Link,
          Bold,
          Underline,
          Strike,
          ListItem,
          BulletList,
          OrderedList,
        ],
        notes: '',
        isRush: false,
        isPlaceGarment: true,
        isDownload: true,
        expectedBymenu: false,
        defaultFormatDate: '',
        expectedBy: '',
        counter: 1,
        imgFile1: null,
        imgFile2: null,
        imgFile3: null,
        garmentInfoData: {},
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredGarments() {
        return this.garments.filter((item) => item.isShow);
      },
      selectedGarment() {
        if (this.selectedGarments.length != 1) {
          return null;
        }
        return this.selectedGarments[0];
      },
      garmentTypes() {
        if (!this.selectedGarment) {
          return [];
        }
        if (this.selectedGarment.form.garmentType) {
          return [this.selectedGarment.form.garmentType];
        } else if (this.selectedGarment.form.compositeGarmentType) {
          return this.selectedGarment.form.compositeGarmentType.garmentTypeData;
        }
        return [];
      },
      curFields() {
        if (!this.selectedGarment) {
          return [];
        }
        if (this.curActionIndex == -1 || isNullish(this.curActionIndex)) {
          return [];
        }
        const curAction = this.actions[this.curActionIndex];
        return this.garmentAlterations.filter((alteration) => {
          if (
            this.selectedGarment.form.compositeGarmentType &&
            alteration.title
          ) {
            return true;
          }
          return curAction.text == alteration.action;
        });
      },
    },
    methods: {
      initStatesForStep1() {
        this.imgFile1 = null;
        this.imgFile2 = null;
        this.imgFile3 = null;
        this.isLoadMore = true;
        this.dialog = true;
        this.selectedGarments = [];
      },
      initStatesForStep2() {
        this.curAction = null;
        this.curActionIndex = -1;
        this.curAlteration = null;
        this.curAlterationIndex = -1;
        this.isManuError = false;
        this.amount = '';
        this.note = '';
        this.cost = '';
      },
      initStatesForStep3() {
        this.isRush = false;
        this.isPlaceGarment = true;
        this.isDownload = true;
        if (this.$refs.img1) {
          this.$refs.img1.src = '';
        }
        if (this.$refs.img2) {
          this.$refs.img2.src = '';
        }
        if (this.$refs.img3) {
          this.$refs.img3.src = '';
        }
      },
      open() {
        this.garments.forEach((item, index) => {
          item.isShow = index < 5;
        });
        this.initStatesForStep1();
        this.initStatesForStep2();
        this.initStatesForStep3();
        this.closeAll();
        if (this.$refs.downloadPdfSnack) {
          this.$refs.downloadPdfSnack.close();
        }
      },
      reset() {
        this.selectedGarments = [];
        this.dialog = false;
        this.formStep = 1;
      },
      customSort(items, index, isDesc) {
        if (index[0] != 'status_date') {
          items.sort((a, b) => {
            if (isDesc[0]) {
              return a[index] < b[index] ? -1 : 1;
            } else {
              return b[index] < a[index] ? -1 : 1;
            }
          });
        } else {
          items.sort((a, b) => {
            let da = this.diffDate(a[index]),
              db = this.diffDate(b[index]);

            if (isDesc[0]) {
              return da < db ? -1 : 1;
            } else {
              return db < da ? -1 : 1;
            }
          });
        }

        return items;
      },
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      UpdateFabricURL(url) {
        const dynamicWidth = 'w_200,f_auto,q_auto:eco,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      async goToSecondStep() {
        if (this.selectedGarments.length != 1) {
          return;
        }
        this.formStep = 2;
        this.selectedAlterations = [];
        this.initStatesForStep2();
        this.fetchAlterationFields();
        this.getGarmentIds();
      },
      goToThirdStep() {
        this.formStep = 3;
      },
      async getFieldsData(garmentId, manuId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/form/${this.storeId}/${garmentId}/${manuId}`
          );
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async getGTFS(garmentId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${garmentId}`);
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      toggleAll() {
        Object.keys(this.$refs).forEach((k) => {
          //console.log(this.$refs[k])
          this.$refs[k].$el.click();
        });
      },
      closeAll() {
        Object.keys(this.$refs).forEach((k) => {
          // console.log(this.$refs[k]);
          if (
            this.$refs[k] &&
            this.$refs[k].$attrs &&
            this.$refs[k].$attrs['data-open']
          ) {
            this.$refs[k].$el.click();
          }
        });
      },
      openAll() {
        Object.keys(this.$refs).forEach((k) => {
          if (
            this.$refs[k] &&
            this.$refs[k].$attrs &&
            !this.$refs[k].$attrs['data-open']
          ) {
            this.$refs[k].$el.click();
          }
        });
      },
      loadMore() {
        this.isLoadMore = false;
        this.garments.forEach((item) => {
          item.isShow = true;
        });
      },
      handleClickAction(action) {
        this.curAction = action;
      },
      handleClickAlteration(alteration) {
        this.curAlteration = alteration;
      },
      tryToAddToList() {
        if (this.formStep != 2) {
          return;
        }
        if (!this.curAction || !this.curAlteration) {
          return;
        }
        this.addToList();
      },
      addToList() {
        if (!this.curAction) {
          const obj = {
            message: `Please choose an action`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
          return;
        }
        if (!this.curAlteration) {
          const obj = {
            message: `Please choose an alteration`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
          return;
        }

        let garmentType = '';

        if (this.garmentTypes.length == 1) {
          garmentType = this.selectedGarments[0].garmentType;
        } else {
          garmentType = this.curAlteration.garmentType;
        }

        this.selectedAlterations.push({
          key: this.counter++,
          garmentType: garmentType,
          action: this.curAction.text,
          alteration: this.curAlteration.name,
          fieldId: this.curAlteration.id,
          amount: this.amount,
          cost: this.cost,
          isManuError: this.isManuError,
          note: this.note,
        });

        this.initStatesForStep2();
      },
      handleMinus() {
        this.amount = formatFabricLengthForAlterations(this.amount, true);
      },
      handlePlus() {
        this.amount = formatFabricLengthForAlterations(this.amount, false);
      },
      removeAlteration(alteration) {
        let index = this.selectedAlterations.indexOf(alteration);
        if (index != -1) {
          this.selectedAlterations.splice(index, 1);
        }
      },
      focusNotes() {
        this.isFocused = true;
        setTimeout(() => {
          const el = this.$refs.tipTap.$el.querySelector('.ProseMirror');
          // el.classList.add("ProseMirror-focused");
          el.focus();
        }, 100);
      },
      saveNotes(e) {
        if (e.relatedTarget) {
          const toolbar = this.$refs.tipTap.$el.querySelector(
            '.v-toolbar__content>div'
          );
          if (toolbar == e.relatedTarget.parentElement) {
            return;
          }
        }
        this.isFocused = false;
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      handleSelectGarment(item, row) {
        row.select(true);
      },
      addPhoto1() {
        this.$refs.captureImage.open(1);
      },
      addPhoto2() {
        this.$refs.captureImage.open(2);
      },
      addPhoto3() {
        this.$refs.captureImage.open(3);
      },
      updatePhoto(imageFile, index) {
        if (imageFile) {
          const fr = new FileReader();
          fr.onload = () => {
            if (index == 1) {
              this.$refs.img1.src = fr.result;
            } else if (index == 2) {
              this.$refs.img2.src = fr.result;
            } else if (index == 3) {
              this.$refs.img3.src = fr.result;
            }
          };
          fr.readAsDataURL(imageFile);
        }
        if (index == 1) {
          this.imgFile1 = imageFile;
        } else if (index == 2) {
          this.imgFile2 = imageFile;
        } else if (index == 3) {
          this.imgFile3 = imageFile;
        }
      },
      async fetchAlterationFields() {
        const vm = this;
        try {
          const garment = vm.selectedGarments[0];
          if (!garment) {
            return;
          }

          vm.isLoadingAlterations = true;
          if (garment.form.garmentType) {
            const garmentTypeId = garment.form.garmentType.id;
            const resp = await vm.$http.get(
              `/alteration-lists/get-fields/${vm.storeId}/${garmentTypeId}`
            );
            resp.data.sort((field1, field2) => {
              return field1.sortOrder - field2.sortOrder;
            });
            this.garmentAlterations = resp.data;
          } else if (garment.form.compositeGarmentType) {
            const garmentTypeId = garment.form.compositeGarmentType.id;
            const resp = await vm.$http.get(
              `/alteration-lists/get-fields-composite/${vm.storeId}/${garmentTypeId}`
            );
            this.garmentAlterations = resp.data;
          }
          vm.isLoadingAlterations = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
              'Error: Image exceeds the maximum file size of 7 megabytes',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveAlteration(bAgain) {
        const vm = this;
        try {
          if (!vm.selectedGarment) {
            return;
          }

          if (vm.isPlaceGarment) {
            await vm.placeGarmentInAlteration();
          }

          const garmentId = vm.selectedGarment.id;
          let img1 = null,
            img2 = null,
            img3 = null;
          if (vm.imgFile1) {
            const resp = await vm.handleImgUpload(vm.imgFile1);
            if (resp.imgUrl) {
              img1 = resp.imgUrl;
            }
          }
          if (vm.imgFile2) {
            const resp = await vm.handleImgUpload(vm.imgFile2);
            if (resp.imgUrl) {
              img2 = resp.imgUrl;
            }
          }
          if (vm.imgFile3) {
            const resp = await vm.handleImgUpload(vm.imgFile3);
            if (resp.imgUrl) {
              img3 = resp.imgUrl;
            }
          }
          const ticket = {
            garmentId,
            img1,
            img2,
            img3,
            isRush: vm.isRush,
            note: vm.notes,
            fields: vm.selectedAlterations,
            createdUser: vm.$auth.user.sub,
            dueDate: vm.expectedBy,
          };
          const resp = await vm.$http.post(`/alteration-lists/create-ticket`, {
            ticket,
          });
          const obj = {
            message: 'Ticket added',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);

          if (resp.data && vm.isDownload) {
            await vm.downloadTicketPDF(resp.data);
          }

          if (bAgain) {
            vm.formStep = 1;
            vm.open();
          } else {
            vm.$emit('added');
            vm.reset();
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getGarmentIds() {
        const vm = this;
        if (!vm.selectedGarment) {
          return;
        }
        const manufacturerId = vm.selectedGarment.form
          ? vm.selectedGarment.form.manufacturer.id
          : vm.selectedGarment.manufacturerId;
        if (manufacturerId) {
          try {
            const resp = await vm.$http.get(
              `/garment/designFields-rush-expectedby/${vm.storeId}/${vm.selectedGarment.id}/${manufacturerId}`
            );
            vm.garmentInfoData = resp.data;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
      },
      async placeGarmentInAlteration() {
        const vm = this;

        if (!vm.selectedGarment) {
          return;
        }

        try {
          await this.$http.post(
            '/garment/garmentworkflowhistory/' +
              parseInt(vm.selectedGarment.id),
            {
              statuses: [
                {
                  note: '',
                  createdBy: vm.$auth.user.picture,
                  submittedUser: this.$auth.user.sub,
                  historyId: 0,
                  statusWorkflow: 'Alterations',
                  originalDate: new Date(),
                  isManualAction: true,
                },
              ],
            }
          );
          await this.$http.put(
            '/garment/garmentworkflow/' +
              'Alterations' +
              '/' +
              parseInt(vm.selectedGarment.id)
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async downloadTicketPDF(ticketId) {
        try {
          this.$refs.downloadPdfSnack.open();
          const garment = this.selectedGarment;
          const location = window.location.origin;
          const resp = await this.$http.post(
            `/garment/download-ticket-pdf/${ticketId}`,
            {
              location: location,
            },
            { responseType: 'blob' }
          );
          // const arr = new Uint8Array(resp.data.data);
          const blob = new Blob([resp.data], { type: 'application/pdf' });
          const a = document.createElement('a');
          a.style.display = 'none';
          const url = window.URL.createObjectURL(blob);

          a.href = url;
          let date = new Date().toISOString().substr(0, 10);
          const mmddyyyy = this.formatDate(date);
          a.download = `Alteration(${garment.garmentNumber}, ${garment.garmentType})_${mmddyyyy}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.$refs.downloadPdfSnack.close();
        }
      },
      isEmpty(curAction) {
        return !this.garmentAlterations.some((alteration) => {
          return curAction.text == alteration.action;
        });
      },
    },
    watch: {
      dialog: {
        async handler(open) {},
      },
      defaultFormatDate(value) {
        this.expectedBy = this.formatDate(value);
      },
      expectedBy(val) {
        if (!val) {
          this.defaultFormatDate = '';
        } else if (val && this.$refs.expectedBymenu) {
          this.$refs.expectedBymenu.save(val);
        }
      },
    },
  };
</script>
<style lang="scss" scoped>
  .v-text-field--outlined:not(.v-input--dense).remarks::v-deep
    > .v-input__control
    > .v-input__slot {
    min-height: 77px !important;
  }
  .tiptap-vuetify-editor::v-deep .ProseMirror {
    font-size: 0.9rem !important;
    margin: 10px 10px 40px !important;
    min-height: 50px !important;
  }
  .number-button {
    position: relative;
    width: 36px !important;
    height: 36px;
    margin: 3px;
    display: flex;
    -webkit-box-align: center !important;
    -ms-flex-align: center !important;
    align-items: center !important;
    -webkit-box-pack: center !important;
    -ms-flex-pack: center !important;
    justify-content: center !important;
    font-size: 1rem !important;
    &.fraction {
      font-size: 1.1rem !important;
      // color: rgba(0,0,0,.6);
    }
    &:before {
      opacity: 0 !important;
    }
    &:after {
      content: '';
      position: absolute;
      top: -3px;
      left: -3px;
      width: 42px;
      height: 42px;
    }
  }

  // @media only screen and (max-width: 1536px) {
  //   .v-stepper::v-deep {
  //     .v-stepper__content {
  //       height: calc(100vh - 73px);
  //     }
  //   }
  // }
  // .v-card.notes::v-deep{
  // border: thin solid rgba(0, 0, 0, 0.32);
  // }
  .selected-alts-item:not(:last-of-type) {
    border-bottom: 1px solid rgba(0, 0, 0, 0.05) !important;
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
    .selected {
      background: $highlight-background-color !important;
      // border-left: 6px solid var(--v-primary-base);
      outline: thin solid var(--v-primary-base);

      &::before {
        background: transparent !important;
        opacity: 0 !important;
      }
      i {
        opacity: 0.8 !important;
        color: #000;
      }
    }
  }

  .v-data-table.select-garment::v-deep {
    tr {
      cursor: pointer;
    }
    tbody tr.v-data-table__selected {
      background: $highlight-background-color !important;
    }
  }

  .v-stepper::v-deep {
    .v-stepper__label {
      margin-top: -4px;
    }
    .v-stepper__content {
      padding: 0;
      min-height: 600px;
    }
  }
  .garment-item {
    &:hover {
      background: rgba(0, 0, 0, 0.05);
    }
    border-radius: $border-radius-root;
    min-height: 26px;
    overflow: visible;
    min-width: -webkit-fill-available;
  }

  .v-input--checkbox::v-deep {
    margin-top: 1px;
    padding-top: 0;

    .v-input--selection-controls__ripple:before {
      display: none;
    }
  }

  .v-stepper__header {
    box-shadow: none;
  }

  .stepper-caption {
    font-size: 0.9rem;
  }
</style>
