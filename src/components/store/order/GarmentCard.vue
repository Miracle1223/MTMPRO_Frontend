<template>
  <v-hover>
    <template v-slot="{ hover }">
      <v-card
        :id="garment.id"
        class="mx-auto mx-2 hover-card"
        style="margin: -1px -1px !important"
        elevation="3"
      >
        <v-img
          height="78px"
          :src="Image"
          class="d-flex"
          style="background: #f5f5f5"
          :class="{ 'default-image': !hasImage }"
          @mouseover="hoverFabric = true"
          @mouseleave="hoverFabric = false"
          v-if="!garment.fabric_source2"
        >
          <!-- Drag Handle -->
          <span class="handle"
            ><v-icon size="24" dark class="pl-2 pt-2">mdi-drag</v-icon></span
          >
          <!-- Fabric Info (single) -->
          <v-slide-y-reverse-transition>
            <div
              v-if="garment.fabric_source || garment.fabric_number"
              class="fabric-gradient d-flex align-self-end"
            >
              <v-card-text class="fabric-text px-6 py-0">
                <template v-if="garment.firstFabricStatus && isPOEnabled">
                  <v-tooltip
                    bottom
                    nudge-top="5"
                    v-if="garment.firstFabricStatus == 'Pending'"
                  >
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        v-on="{ ...onTooltip }"
                        size="18"
                        color="orange"
                        style="margin: 0 2px 4px 0"
                      >
                        mdi-clock
                      </v-icon>
                    </template>
                    Order Pending
                  </v-tooltip>
                  <v-tooltip
                    bottom
                    nudge-top="5"
                    v-if="garment.firstFabricStatus == 'Sent'"
                  >
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        v-on="{ ...onTooltip }"
                        size="18"
                        color="green"
                        style="margin: 0 2px 4px 0"
                      >
                        mdi-check
                      </v-icon>
                    </template>
                    Sent
                    {{ new Date(garment.firstFabricSendDate) | twoformatyear1 }}
                  </v-tooltip>
                  <v-tooltip
                    bottom
                    nudge-top="5"
                    v-if="garment.firstFabricStatus == 'Hold'"
                  >
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        v-on="{ ...onTooltip }"
                        size="18"
                        color="grey darken-1"
                        style="margin: 0 2px 4px 0"
                      >
                        mdi-pause-circle
                      </v-icon>
                    </template>
                    On Hold
                  </v-tooltip>
                  <v-tooltip
                    bottom
                    nudge-top="5"
                    v-if="garment.firstFabricStatus == 'Confirmed'"
                  >
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        v-on="{ ...onTooltip }"
                        size="18"
                        color="green"
                        style="margin: 0 2px 4px 0"
                      >
                        mdi-check-all
                      </v-icon>
                    </template>
                    Sent
                    {{ new Date(garment.firstFabricSendDate) | twoformatyear1 }}
                    (Confirmed)
                  </v-tooltip>
                </template>
                <span v-if="garment.fabric_source || garment.fabric_number">
                  {{ garment.fabric_source }}
                  {{ garment.fabric_number }}
                </span>
                <span v-else>No fabric info</span>
              </v-card-text>
            </div>
          </v-slide-y-reverse-transition>
        </v-img>
        <div class="d-flex" v-else>
          <v-img
            height="78px"
            :src="Image"
            class="d-flex left-image"
            style="background: #f5f5f5; width: 50%"
            :class="{ 'default-image': !hasImage }"
            @mouseover="hoverFabric = true"
            @mouseleave="hoverFabric = false"
          >
            <!-- Drag Handle -->
            <span class="handle"
              ><v-icon size="22" dark class="pl-2 pt-2">mdi-drag</v-icon></span
            >
            <!-- Fabric Info (First) -->
            <v-slide-y-reverse-transition>
              <div
                v-if="garment.fabric_source || garment.fabric_number"
                class="fabric-gradient d-flex align-self-end"
              >
                <v-card-text class="fabric-text py-0">
                  <template v-if="garment.firstFabricStatus && isPOEnabled">
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.firstFabricStatus == 'Pending'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="17"
                          color="orange"
                          style="margin: 0 4px 4px 0"
                        >
                          mdi-clock
                        </v-icon>
                      </template>
                      Fabric Order Pending
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.firstFabricStatus == 'Sent'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="green"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-check
                        </v-icon>
                      </template>
                      Sent
                      {{
                        new Date(garment.firstFabricSendDate) | twoformatyear1
                      }}
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.firstFabricStatus == 'Hold'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="17"
                          color="grey darken-1"
                          style="margin: 0 4px 4px 0"
                        >
                          mdi-pause-circle
                        </v-icon>
                      </template>
                      On Hold
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.firstFabricStatus == 'Confirmed'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="green"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-check-all
                        </v-icon>
                      </template>
                      Sent
                      {{
                        new Date(garment.firstFabricSendDate) | twoformatyear1
                      }}
                      (Confirmed)
                    </v-tooltip>
                  </template>
                  <span
                    v-if="!garment.firstFabricStatus"
                    class="fabric-status-pad"
                  ></span>
                  <span v-if="garment.fabric_source || garment.fabric_number"
                    >{{ garment.fabric_source }}
                    {{ garment.fabric_number }}</span
                  >
                  <span v-else>No fabric info</span>
                </v-card-text>
              </div>
            </v-slide-y-reverse-transition>
          </v-img>
          <v-img
            height="78px"
            :src="Image2"
            class="d-flex right-image"
            style="background: #f5f5f5; width: 50%"
            :class="{ 'default-image': !hasImage2 }"
            @mouseover="hoverFabric = true"
            @mouseleave="hoverFabric = false"
          >
            <!-- Fabric Info (second)-->
            <v-slide-y-reverse-transition>
              <div
                v-if="garment.fabric_source2 || garment.fabric_number2"
                class="fabric-gradient d-flex align-self-end"
              >
                <v-card-text class="fabric-text py-0">
                  <template v-if="garment.secondFabricStatus && isPOEnabled">
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.secondFabricStatus == 'Pending'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="orange"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-clock
                        </v-icon>
                      </template>
                      Order Pending
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.secondFabricStatus == 'Sent'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="green"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-check
                        </v-icon>
                      </template>
                      Sent
                      {{
                        new Date(garment.secondFabricSendDate) | twoformatyear1
                      }}
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.secondFabricStatus == 'Hold'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="grey darken-1"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-pause-circle-outline
                        </v-icon>
                      </template>
                      On Hold
                    </v-tooltip>
                    <v-tooltip
                      bottom
                      nudge-top="5"
                      v-if="garment.secondFabricStatus == 'Confirmed'"
                    >
                      <template v-slot:activator="{ on: onTooltip }">
                        <v-icon
                          v-on="{ ...onTooltip }"
                          size="18"
                          color="green"
                          style="margin: 0 2px 4px 0"
                        >
                          mdi-check-all
                        </v-icon>
                      </template>
                      Sent
                      {{
                        new Date(garment.secondFabricSendDate) | twoformatyear1
                      }}
                      (Confirmed)
                    </v-tooltip>
                  </template>
                  <span
                    v-if="!garment.secondFabricStatus"
                    class="fabric-status-pad"
                  ></span>
                  <span v-if="garment.fabric_source2 || garment.fabric_number2">
                    {{ garment.fabric_source2 }}
                    {{ garment.fabric_number2 }}</span
                  >
                  <span v-else>No fabric info</span>
                </v-card-text>
              </div>
            </v-slide-y-reverse-transition>
          </v-img>
        </div>

        <v-divider class="grey lighten-4"></v-divider>
        <!-- Icon Menu -->
        <v-card-text class="py-0 d-flex justify-end" style="display: none">
          <div
            class="d-flex"
            style="padding-top: 5px; margin-right: -4px; padding-bottom: 2px"
            id="icon-bar"
          >
            <!-- Garment Info -->
            <v-menu
              v-model="garmentInfoMenu"
              :close-on-content-click="false"
              :close-on-click="false"
              offset-x
              right
              min-width="275"
              transition="slide-y-reverse-transition"
              nudge-top="96"
              flat
            >
              <template v-slot:activator="{ on: onMenu }">
                <v-tooltip bottom nudge-top="10">
                  <template v-slot:activator="{ on: onTooltip }">
                    <v-btn
                      v-on="{ ...onMenu, ...onTooltip }"
                      icon
                      @click="getGarmentIds"
                      plain
                      small
                      style="margin-right: 10px"
                    >
                      <v-icon size="22">mdi-square-edit-outline</v-icon>
                    </v-btn> </template
                  >Edit Info</v-tooltip
                >
              </template>
              <!-- Garment Info Menu -->
              <v-card>
                <!-- div add @keyup.enter="updateGarmentInfo()" tabindex="0" for enter key -->
                <div id="updateGarmentInfo" ref="updateGarmentDiv">
                  <v-card-text class="pb-1 pt-3">
                    <form autocomplete="off">
                      <!-- Sale Type -->
                      <v-select
                        hide-details
                        class="mb-1"
                        label="Sale Type"
                        :items="saleTypes"
                        tabindex="2"
                        v-model="garment.saleType"
                        :menu-props="{ offsetY: true }"
                        v-if="hasSaleType"
                      ></v-select>
                      <v-text-field
                        v-model="garmentNumber"
                        label="Garment #"
                        hide-details
                        tabindex="1"
                        clearable
                      ></v-text-field>
                      <v-text-field
                        clearable
                        hide-details
                        v-model="previousOrder"
                        class="mt-1"
                        label="Previous Garment #"
                        tabindex="2"
                      ></v-text-field>
                      <!-- Client Need-By Date -->
                      <v-menu
                        ref="expectedBymenu"
                        v-model="expectedBymenu"
                        :close-on-content-click="false"
                        :return-value.sync="expectedBy"
                        transition="scale-transition"
                        offset-y
                      >
                        <template v-slot:activator="{ on }">
                          <v-text-field
                            v-model="expectedBy"
                            label="Client Need-By Date"
                            prepend-inner-icon="mdi-calendar-alert"
                            readonly
                            v-on="on"
                            clearable
                            class="mt-1"
                            tabindex="3"
                            hide-details
                          ></v-text-field>
                        </template>
                        <v-date-picker
                          :min="new Date().toISOString().slice(0, 10)"
                          ref="picker"
                          v-model="defaultFormatDate"
                          color="accent"
                          no-title
                          class="pb-3"
                          @input="$refs.updateGarmentDiv.focus()"
                        >
                        </v-date-picker>
                      </v-menu>
                      <v-checkbox
                        v-model="priority"
                        class="mt-4 pb-0"
                        color="error"
                        label="Rush Order"
                        tabindex="4"
                        style="width: max-content"
                        hide-details
                        dense
                      ></v-checkbox>
                      <v-checkbox
                        v-model="shipToClient"
                        class="mt-0 pb-1"
                        color="grey darken-4"
                        label="Ship to Client"
                        tabindex="4"
                        style="width: max-content"
                        hide-details
                        dense
                      ></v-checkbox>
                      <v-menu
                        ref="estShippingDateMenu"
                        v-model="estShippingDateMenu"
                        :close-on-content-click="false"
                        :return-value.sync="estShippingDate"
                        transition="scale-transition"
                        offset-y
                      >
                        <template v-slot:activator="{ on }">
                          <v-text-field
                            v-model="estShippingDate"
                            label="Est. Shipping Date"
                            prepend-inner-icon="mdi-airplane-clock"
                            readonly
                            v-on="on"
                            clearable
                            class="mt-0"
                            tabindex="3"
                            hide-details
                          ></v-text-field>
                        </template>
                        <v-date-picker
                          :min="new Date().toISOString().slice(0, 10)"
                          v-model="defaultFormatDate1"
                          ref="picker1"
                          color="accent"
                          no-title
                          class="pb-3"
                          @input="$refs.updateGarmentDiv.focus()"
                        >
                        </v-date-picker>
                      </v-menu>
                    </form>
                  </v-card-text>
                  <v-card-actions class="pt-5 px-6 pb-4">
                    <v-btn
                      @click="updateGarmentInfo"
                      @submit="updateGarmentInfo"
                      color="primary"
                      depressed
                    >
                      Save
                      <!-- <v-chip
                          v-if="$vuetify.breakpoint.mdAndUp"
                          class="keyboard-hint ml-4 white text white--text"
                          small
                          label
                          >Enter
                        </v-chip> -->
                    </v-btn>
                    <v-btn @click="closeGarmentInfo" text> Cancel </v-btn>
                  </v-card-actions>
                </div>
              </v-card>
            </v-menu>
            <!-- Fabric Info Icon  -->
            <v-menu
              v-model="fabricInfoMenu"
              :close-on-content-click="false"
              :close-on-click="false"
              offset-x
              :min-width="secondFabric ? 500 : 270"
              transition="slide-y-reverse-transition"
              :nudge-top="96"
              flat
            >
              <template v-slot:activator="{ on: onFabricMenu }">
                <v-tooltip bottom nudge-top="10">
                  <template v-slot:activator="{ on: onTooltip }">
                    <v-btn
                      v-on="{ ...onFabricMenu, ...onTooltip }"
                      icon
                      plain
                      small
                      class="mr-1 fabric-icon"
                      :disabled="garment.garmentStatus == 'locked'"
                      style="margin-left: 4px; margin-right: 4px"
                    >
                      <v-icon size="18">$fabricIcon</v-icon>
                    </v-btn> </template
                  >Edit Fabric</v-tooltip
                >
              </template>
              <!-- Fabric Info Menu -->
              <v-card>
                <div
                  @keyup.enter="updateFabricInfo(true)"
                  tabindex="0"
                  id="updateFabricInfo"
                  ref="updateFabricDiv"
                >
                  <v-row no-gutters>
                    <v-col class="ma-0">
                      <v-card-text>
                        <form autocomplete="off">
                          <v-btn
                            v-if="garment.garmentStatus !== 'locked'"
                            :outlined="!hasImage"
                            :depressed="hasImage"
                            block
                            class="primary--text mb-2"
                            @click="openFabricImage()"
                          >
                            <span v-if="!hasImage">
                              <v-icon size="16">mdi-plus</v-icon> Photo
                            </span>
                            <span v-else>Update Photo</span>
                          </v-btn>
                          <v-autocomplete
                            label="Source"
                            :items="fabricSourcesForGarment"
                            item-text="name"
                            item-value="id"
                            v-model="fabric.fabric_source"
                            hide-details
                            ref="fabricSourceInput"
                            @change="handleFabricSourceChange"
                            tabindex="1"
                          >
                            <template v-slot:no-data>
                              <v-list-item>
                                <v-list-item-title>No Status</v-list-item-title>
                              </v-list-item>
                            </template>
                            <template v-slot:item="{ item, on, attrs }">
                              <v-list-item
                                v-bind="attrs"
                                v-on="on"
                                class="flex-wrap"
                                style="display: block; padding: 0"
                                v-if="
                                  fabricSourcesForGarment.indexOf(item) == 0
                                "
                              >
                                <v-list-item-title style="padding: 10px 16px">{{
                                  item.name
                                }}</v-list-item-title>
                                <v-divider />
                              </v-list-item>
                              <v-list-item
                                v-bind="attrs"
                                v-on="on"
                                class="flex-wrap"
                                v-else
                              >
                                <v-list-item-title>{{
                                  item.name
                                }}</v-list-item-title>
                              </v-list-item>
                            </template>
                          </v-autocomplete>
                          <v-text-field
                            label="Fabric #"
                            hide-details
                            tabindex="2"
                            v-model="fabric.fabric_number"
                          ></v-text-field>
                          <v-text-field
                            label="Description"
                            hide-details
                            tabindex="3"
                            v-model="fabric.fabric_description"
                          ></v-text-field>
                          <div
                            class="d-flex align-end"
                            v-show="fabric.fabric_source != ''"
                          >
                            <v-text-field
                              label="Quantity"
                              hide-details
                              tabindex="4"
                              v-model="fabric.fabric_length"
                              v-on:keypress="isNumber($event)"
                              inputmode="decimal"
                              pattern="[0-9]*"
                              :suffix="fabric.fabric_unit ? 'meters' : 'yards'"
                              :style="
                                secondFabric
                                  ? 'max-width: 138px'
                                  : 'max-width: 158px'
                              "
                            >
                            </v-text-field>
                            <v-btn
                              x-small
                              icon
                              depressed
                              class="ml-4 my-1"
                              @click="handleClickMinus"
                              tabindex="5"
                              outlined
                            >
                              <v-icon>mdi-minus</v-icon>
                            </v-btn>
                            <v-btn
                              x-small
                              icon
                              depressed
                              class="ml-2 my-1"
                              @click="handleClickPlus"
                              tabindex="6"
                              outlined
                            >
                              <v-icon>mdi-plus</v-icon>
                            </v-btn>
                          </div>
                        </form>
                      </v-card-text>
                      <v-card-actions class="pt-3 px-6 pb-4">
                        <v-btn
                          @click="updateFabricInfo"
                          @submit="updateFabricInfo"
                          color="primary"
                          elevation="0"
                          style="min-width: auto; padding: 0 12px"
                        >
                          Save <span v-if="secondFabric">&nbsp;All</span>
                        </v-btn>
                        <v-btn @click="closeFabricInfo" text class="pr-2">
                          Cancel
                        </v-btn>
                        <v-spacer></v-spacer>
                        <v-btn
                          v-if="!secondFabric"
                          @click="secondFabric = !secondFabric"
                          outlined
                          color="primary"
                          class="primary--text pl-2"
                          tabindex="7"
                        >
                          <v-icon size="16" class="mr-1">mdi-plus</v-icon
                          >Fabric</v-btn
                        >
                      </v-card-actions>
                    </v-col>
                    <v-divider vertical v-if="secondFabric"></v-divider>
                    <v-col v-if="secondFabric">
                      <v-card-text>
                        <form autocomplete="off">
                          <v-btn
                            v-if="garment.garmentStatus !== 'locked'"
                            :outlined="!hasImage2"
                            :depressed="hasImage2"
                            block
                            class="primary--text mb-2"
                            @click="openFabricImage1()"
                          >
                            <span v-if="!hasImage2">
                              <v-icon size="16">mdi-plus</v-icon> Photo
                            </span>
                            <span v-else>Update Photo</span>
                          </v-btn>
                          <v-autocomplete
                            label="Source"
                            :items="fabricSourcesForGarment"
                            item-text="name"
                            item-value="id"
                            v-model="fabric2.fabric_source"
                            hide-details
                            ref="fabricSourceInput2"
                            @change="handleFabricSourceChange2"
                            tabindex="8"
                          >
                            <template v-slot:no-data>
                              <v-list-item>
                                <v-list-item-title>No Status</v-list-item-title>
                              </v-list-item>
                            </template>
                            <template v-slot:item="{ item, on, attrs }">
                              <v-list-item
                                v-bind="attrs"
                                v-on="on"
                                class="flex-wrap"
                                style="display: block; padding: 0"
                                v-if="
                                  fabricSourcesForGarment.indexOf(item) == 0
                                "
                              >
                                <v-list-item-title style="padding: 10px 16px">{{
                                  item.name
                                }}</v-list-item-title>
                                <v-divider />
                              </v-list-item>
                              <v-list-item
                                v-bind="attrs"
                                v-on="on"
                                class="flex-wrap"
                                v-else
                              >
                                <v-list-item-title>{{
                                  item.name
                                }}</v-list-item-title>
                              </v-list-item>
                            </template>
                          </v-autocomplete>
                          <v-text-field
                            label="Fabric #"
                            hide-details
                            tabindex="9"
                            v-model="fabric2.fabric_number"
                          ></v-text-field>
                          <v-text-field
                            label="Description"
                            hide-details
                            tabindex="10"
                            v-model="fabric2.fabric_description"
                          ></v-text-field>
                          <div
                            class="d-flex align-end"
                            v-show="fabric.fabric_source != ''"
                          >
                            <v-text-field
                              label="Quantity"
                              hide-details
                              tabindex="11"
                              v-model="fabric2.fabric_length"
                              v-on:keypress="isNumber($event)"
                              inputmode="decimal"
                              pattern="[0-9]*"
                              :suffix="fabric2.fabric_unit ? 'meters' : 'yards'"
                              style="max-width: 138px"
                            >
                            </v-text-field>
                            <v-btn
                              x-small
                              icon
                              depressed
                              outlined
                              class="ml-4 my-1"
                              @click="handleClickMinus2"
                              tabindex="12"
                            >
                              <v-icon>mdi-minus</v-icon>
                            </v-btn>
                            <v-btn
                              x-small
                              icon
                              depressed
                              outlined
                              class="ml-2 my-1"
                              @click="handleClickPlus2"
                              tabindex="13"
                            >
                              <v-icon>mdi-plus</v-icon>
                            </v-btn>
                          </div>
                        </form>
                      </v-card-text>
                      <v-card-actions class="pt-3 px-6 pb-4">
                        <v-btn
                          text
                          @click="secondFabric = !secondFabric"
                          class="error--text"
                        >
                          <v-icon color="error" size="15" class="mr-1"
                            >mdi-trash-can-outline</v-icon
                          >Remove</v-btn
                        >
                      </v-card-actions>
                    </v-col>
                  </v-row>
                </div>
              </v-card>
            </v-menu>
            <!-- Copy Garment -->
            <v-tooltip bottom nudge-top="10">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  icon
                  plain
                  small
                  @click="openDuplicateModal(garment)"
                  v-on="{ ...onTooltip }"
                  style="margin-left: 8px; margin-right: 8px"
                >
                  <v-icon size="18">mdi-content-copy</v-icon>
                </v-btn>
              </template>
              <span>Copy</span>
            </v-tooltip>
            <!-- Preview Garment -->
            <v-tooltip bottom nudge-top="10">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  icon
                  plain
                  small
                  @click.prevent="viewForm(garment)"
                  v-on="{ ...onTooltip }"
                  style="margin-left: 4px; margin-right: 8px"
                >
                  <v-icon size="20">mdi-file-document-outline</v-icon>
                </v-btn>
              </template>
              <span>Preview PDF</span>
            </v-tooltip>
            <!-- other ... menu -->
            <v-menu
              left
              offset-x
              transition="slide-y-transition"
              close-delay="200"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon v-bind="attrs" v-on="on" plain small>
                  <v-icon size="20">mdi-dots-vertical</v-icon></v-btn
                >
              </template>
              <v-list v-if="!loadingEDModal" dense>
                <!-- <v-list-item
                    class="pl-4 pr-10"
                    @click="openDuplicateModal(garment)"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="18">mdi-content-copy</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Duplicate</v-list-item-title>
                  </v-list-item> -->
                <v-list-item class="pl-4 pr-10" @click="downloadPdf(garment)">
                  <v-list-item-icon class="mr-3">
                    <v-icon size="19">mdi-tray-arrow-down</v-icon>
                  </v-list-item-icon>
                  <v-list-item-title>Download PDF</v-list-item-title>
                </v-list-item>
                <v-list-item
                  @click="$refs.lockPromptModal.open()"
                  :disabled="garment.garmentStatus === 'locked'"
                  class="pl-4 pr-10"
                >
                  <v-list-item-icon class="mr-3">
                    <v-icon
                      size="19"
                      :disabled="garment.garmentStatus === 'locked'"
                      >mdi-lock-outline</v-icon
                    >
                  </v-list-item-icon>
                  <v-list-item-title>Lock</v-list-item-title>
                </v-list-item>
                <v-divider class="my-2"></v-divider>
                <v-list-item
                  @click="$refs.removeModal.open()"
                  :disabled="
                    garment.garmentStatus === 'locked' && $auth.isStoreUser
                  "
                  class="pl-4 pr-10"
                >
                  <v-list-item-icon class="mr-3">
                    <v-icon
                      color="error"
                      size="18"
                      :disabled="
                        garment.garmentStatus === 'locked' && $auth.isStoreUser
                      "
                      >mdi-trash-can-outline</v-icon
                    >
                  </v-list-item-icon>
                  <v-list-item-title class="error--text">
                    <span
                      v-if="
                        garment.garmentStatus === 'locked' && !$auth.isStoreUser
                      "
                      >Delete (Admin)</span
                    >
                    <span v-else>Delete</span>
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </v-card-text>

        <!-- <v-divider class="grey lighten-3"></v-divider> -->
        <!-- Card Header -->
        <!--Garment Type-->
        <v-card-title
          class="title pt-2"
          style="line-height: 1.3; padding-bottom: 2px"
        >
          <span v-if="garment.form && garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-else-if="garment.form && garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else>
            {{ garment.garmentTypeName }}
          </span>
        </v-card-title>
        <!--Name and Garment Number-->
        <v-card-text class="pt-0 pb-5 mfr-number">
          <v-fade-transition leave-absolute>
            <span v-if="garment.form && garment.form.manufacturer"
              >{{ garment.form.manufacturer.showName }}
              <!-- <span class="text-sep" v-if="garment.garmentNumber">·</span> -->
              <span v-if="garment.garmentNumber" class="ml-2">#</span>
            </span>
            <span
              v-else-if="
                garment.garmentStatus === 'locked' && garment.lockedData
              "
              >{{
                garment.lockedData.manufacturerDisplayName
                  ? garment.lockedData.manufacturerDisplayName
                  : garment.lockedData.manufacturerName
              }}
              <!-- <span class="text-sep" v-if="garment.garmentNumber">·</span> -->
              <span v-if="garment.garmentNumber" class="ml-2">#</span>
            </span>
          </v-fade-transition>
          <span>{{ garment.garmentNumber }}</span>
        </v-card-text>
        <!-- Status Chip -->
        <v-card-text class="pt-0 pb-3">
          <v-menu offset-y transition="slide-y-transition">
            <template v-slot:activator="{ on: onMenu }">
              <v-chip
                class="px-0"
                dark
                small
                label
                :color="getColor(garment.statusWorkflow)"
              >
                <div class="status-dropdown" v-on="onMenu">
                  <v-icon color="white" size="15">mdi-menu-down</v-icon>
                </div>
                <div
                  class="status-button d-flex align-center"
                  @click="
                    $refs.garmentStatusTimeline.open(
                      garment.id,
                      garment.submittedUser,
                      garment.createdBy,
                      garment.garmentType,
                      garment.garmentImage,
                      garment.garmentNumber,
                      garment.form &&
                        garment.form.manufacturer &&
                        garment.form.manufacturer.showName,
                      garment.garmentStatus
                    )
                  "
                >
                  {{ getStatus(garment.statusWorkflow).name }}
                </div>
              </v-chip>
            </template>
            <v-card>
              <GarmentStatusList
                ref="garmentStatusList"
                :garmentId="garment.id"
                :statuses="statuses"
                @fetch-data="fetchData"
                @prompt="
                  garment.garmentStatus != 'locked'
                    ? $refs.submitPromptModal.open()
                    : $refs.garmentStatusList.selectUpdateStatus()
                "
            /></v-card>
          </v-menu>
          <!-- Rush Status -->
          <v-chip
            v-if="garment.expected_by"
            small
            label
            color="grey lighten-4"
            class="ml-1 px-2 grey--text text--darken-2"
            >Need {{ garment.expected_by | twoformatyear }}
          </v-chip>
          <v-icon
            v-if="garment.priority === 'rush'"
            color="error"
            size="18"
            class="ml-2"
          >
            mdi-timer-alert
          </v-icon>
          <v-icon
            color="grey darken-2"
            size="18"
            class="ml-2"
            v-if="garment.shipToClient"
          >
            mdi-truck
          </v-icon>
        </v-card-text>
        <v-card-text class="pt-0 pb-5">
          <v-row no-gutters class="mx-n1" id="edit-form-buttons">
            <v-col cols="6" class="px-1">
              <v-btn
                @click="openEditDesignModal(garment)"
                block
                large
                class="edit-btn px-3"
                :disabled="garment.garmentStatus === 'locked'"
                outlined
              >
                <!-- details none -->
                <v-icon
                  class="pr-1"
                  size="18"
                  color="grey lighten-1"
                  v-if="
                    garment.statusDesign === 'NEW' ||
                    garment.statusDesign === 'NONE'
                  "
                  >mdi-checkbox-blank-circle-outline
                </v-icon>
                <!-- required field missing -->
                <v-icon
                  size="18"
                  v-else-if="garment.statusDesign === 'REQUIRED'"
                  color="error"
                  style="z-index: 1"
                  >mdi-alert-circle</v-icon
                >
                <!-- details available -->
                <v-icon size="18" v-else color="success" style="z-index: 1"
                  >mdi-check-circle
                </v-icon>
                <v-icon
                  v-show="
                    !(
                      garment.statusDesign === 'NEW' ||
                      garment.statusDesign === 'NONE' ||
                      garment.garmentStatus === 'locked'
                    )
                  "
                  size="18"
                  color="white"
                  :class="
                    garment.statusDesign === 'REQUIRED'
                      ? 'glow-red'
                      : 'glow-green'
                  "
                  class="glow-green"
                  style="position: absolute"
                  >mdi-circle
                </v-icon>
                <span class="ml-2">Style</span>
              </v-btn></v-col
            >
            <v-col cols="6" class="px-1"
              ><v-btn
                @click="openEMModal(garment, 'master-set')"
                block
                outlined
                large
                class="edit-btn px-3"
                :disabled="garment.garmentStatus === 'locked'"
              >
                <!-- measurements none -->
                <v-icon
                  size="18"
                  v-if="
                    isMasterMeasurementAvailable.toLowerCase() === 'none' ||
                    !isMeasurementSaved
                  "
                  color="grey lighten-1"
                >
                  <!-- // !garment.isSavedMeasurement -->
                  mdi-checkbox-blank-circle-outline
                </v-icon>
                <!-- measurements required field missing -->
                <v-icon
                  size="18"
                  v-else-if="
                    isMasterMeasurementAvailable.toLowerCase() === 'required'
                  "
                  color="error"
                  style="z-index: 1"
                  >mdi-alert-circle</v-icon
                >
                <!-- measurements available -->
                <v-icon size="18" v-else color="success" style="z-index: 1"
                  >mdi-check-circle style="z-index: 1"
                </v-icon>
                <v-icon
                  v-show="
                    !(
                      isMasterMeasurementAvailable.toLowerCase() === 'none' ||
                      !isMeasurementSaved ||
                      garment.garmentStatus === 'locked'
                    )
                  "
                  size="18"
                  color="white"
                  :class="
                    isMasterMeasurementAvailable.toLowerCase() === 'required'
                      ? 'glow-red'
                      : 'glow-green'
                  "
                  class="pr-1 glow-green"
                  style="position: absolute"
                  >mdi-circle
                </v-icon>
                <span class="ml-2">Measure</span>
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>

        <!-- fabric image modal -->
        <fabric-image-modal :garment="garment" ref="fabricImageModal" />
        <second-fabric-image-modal :fabric="fabric2" ref="fabricImageModal1" />

        <dialog-delete-item
          :isLoading="loading"
          :item="'garment'"
          :hasPurchasedFabrics="garment.hasPurchasedFabrics"
          @remove="removeItem()"
          ref="removeModal"
        />
        <!-- <edit-measurements-prompt-modal
          ref="editMeasurements"
          @click="handleEditMeasurementsPrompt"
        /> -->
        <edit-design-modal
          :garment="editGarment"
          :fields="fields"
          :customerName="customerName"
          :templates="templates"
          @close="close"
          ref="editDesign"
        />
        <!-- full screen dialog for editing Master Measurements -->
        <edit-measurement-modal
          :loading="loadingEMModal"
          :garment="childFields"
          :customerName="customerName"
          @done="handleEditMeasurements"
          @beforeExit="saveIndividual"
          :linearLoading="linearLoading"
          :templates="measurementTemplates"
          :garmentId="garment.id"
          @linked-applied="openEMModal(garment, 'master-set', true)"
          ref="addMeasurementsModal"
        />
        <!-- full screen dialog for Review And Lock -->
        <review-and-lock
          :loading="loadingRLModal"
          :garment="garment"
          :fields="fields"
          :gtfsData="gtfsData"
          :order="order"
          :viewReport="viewReport"
          @done="handleReviewAndLock"
          @closeDownloadModal="closeDownloadModal"
          ref="reviewAndLock"
          @modalhide="$emit('softreset')"
        />

        <LockPromptModal ref="lockPromptModal" @lock-confirm="lockGarment" />
        <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
        <DuplicateModal
          ref="duplicateModal"
          @duplicateGarments="duplicateGarments"
        />
        <GarmentStatusTimeline
          ref="garmentStatusTimeline"
          :lockGarment="lockGarment"
          @fetch-data="fetchData"
        />
        <submit-prompt-modal
          ref="submitPromptModal"
          @lock-confirm="submitGarment"
        ></submit-prompt-modal>
      </v-card>
    </template>
  </v-hover>
</template>

<script>
import _ from "lodash";
import FabricImageModal from "@/components/store/order/DialogFabricImage";
import SecondFabricImageModal from "@/components/store/order/DialogSecondFabricImage";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";
// import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
import EditMeasurementModal from "@/components/store/edit-form/DialogEditMeasurements";
import EditDesignModal from "@/components/store/edit-form/DialogEditDesign";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import ReviewAndLock from "@/components/store/review-and-lock/ReviewAndLock";
import LockPromptModal from "@/components/store/review-and-lock/LockPromptModal";
import DuplicateModal from "@/components/store/order/DialogDuplicate.vue";
import DownloadPdfSnack from "@/components/store/DownloadPdfSnack";
import GarmentStatusList from "@/components/store/status/GarmentStatusList";
import { mapActions, mapGetters, mapMutations } from "vuex";
import {
  filters,
  formatFabricLength,
  invalidStatus,
  importantStatuses,
  garmentStatuses,
  convertMeasurementTemplates,
} from "@/utils/utils";
import mixin from "@/utils/mixin";
import { log } from "logrocket";
import GarmentStatusTimeline from "@/components/store/status/GarmentStatusTimeline";
import SubmitPromptModal from "@/components/store/status/SubmitPromptModal.vue";

const defaultForm = Object.freeze({
  id: null,
  firstName: null,
  lastName: null,
  storeId: null,
  profilePicUrl: null,
});
export default {
  name: "OrderCard",
  mixins: [mixin],
  components: {
    FabricImageModal,
    DialogDeleteItem,
    // EditMeasurementsPromptModal,
    EditMeasurementModal,
    EditDesignModal,
    ReviewAndLock,
    LockPromptModal,
    DuplicateModal,
    DownloadPdfSnack,
    GarmentStatusTimeline,
    SecondFabricImageModal,
    GarmentStatusList,
    SubmitPromptModal,
  },
  props: {
    garment: {
      type: Object,
      default: () => {},
    },
    order: {
      type: Object,
      default: () => {},
    },
    fabricSources: {
      type: Array,
      default: () => [],
    },
    measurementSavedData: {
      type: Array,
      default: () => [],
    },
    // lockMultipleIds: {
    //   type: Array,
    //   default: () => [],
    // },
    customerName: String,
  },
  data() {
    return {
      secondFabric: false,
      form: Object.assign({}, defaultForm),
      loading: false,
      loadingEMModal: false,
      loadingEDModal: false,
      loadingRLModal: false,
      childFields: [],
      linearLoading: 0,
      fields: {},
      gtfsData: [],
      MMformData: [],
      viewReport: [],
      ReviewLockParam: {
        openModal: true,
        action: "",
      },
      importantStatuses,
      garmentStatuses,
      statuses: [],
      fabricSourcesForGarment: [],
      templates: [],
      measurementTemplates: [],
      garmentInfoMenu: false,
      fabricInfoMenu: false,
      garmentInfoData: {},
      garmentNumber: "",
      previousOrder: "",
      expectedBy: "",
      expectedBymenu: false,
      estShippingDate: "",
      estShippingDateMenu: false,
      defaultFormatDate: "",
      defaultFormatDate1: "",
      priority: false,
      shipToClient: false,
      hoverFabric: false,
      fabric: {
        fabric_image: "",
        fabric_source: "",
        fabric_number: "",
        fabric_description: "",
        fabric_length: 0,
        fabric_unit: 0,
      },
      fabric2: {
        fabric_image: "",
        fabric_source: "",
        fabric_number: "",
        fabric_description: "",
        fabric_length: 0,
        fabric_unit: 0,
      },
      saleTypes: ["Standard", "Winter Sale", "Trunk Show", "Employee Order"],
    };
  },
  mounted() {
    this.importantStatuses = this.importantStatuses.filter((status) => {
      if (status == "Fabric Ordered" && !this.isPOEnabled) {
        return false;
      }
      if (status == "Alterations" && !this.isAltsEnabled) {
        return false;
      }
      return true;
    });
    this.fetchStatuses();
    this.fabricSourcesForGarment = _.cloneDeep(this.fabricSources);
    this.updateInStockFabricName();
  },
  computed: {
    ...mapGetters({
      ongoingCustomer: "ongoingCustomer",
      storeId: "storeId",
      isPOEnabled: "isPOEnabled",
    }),
    isMeasurementSaved() {
      if (!this.garment.form) {
        return true;
      }

      const customerId = this.order.customer.id;
      const manuId = this.garment.form.manufacturer.id;

      if (this.garment.form.compositeGarmentType) {
        const { garmentTypeData } = this.garment.form.compositeGarmentType;

        let hasUpdatedOne = false;
        for (const gt of garmentTypeData) {
          const garmentTypeId = gt.id;
          const measurementSaved = this.measurementSavedData.find((el) => {
            return (
              el.customerId == customerId &&
              el.manuId == manuId &&
              el.garmentTypeId == garmentTypeId
            );
          });

          if (measurementSaved && measurementSaved.isSaved) {
            hasUpdatedOne = true;
          }
        }
        if (!hasUpdatedOne) {
          return false;
        }
        return true;
      } else if (this.garment.form.garmentType) {
        const garmentTypeId = this.garment.form.garmentType.id;

        const measurementSaved = this.measurementSavedData.find((el) => {
          return (
            el.customerId == customerId &&
            el.manuId == manuId &&
            el.garmentTypeId == garmentTypeId
          );
        });

        if (!measurementSaved) {
          return true;
        }
        return measurementSaved.isSaved;
      }
      return true;
    },
    editGarment() {
      if (this.garment && Object.keys(this.garment).length) {
        return this.garment;
      } else {
        return {};
      }
    },
    Image() {
      let img = require("../../../assets/imgs/fabric_bg.png");
      if (this.garment && Object.keys(this.garment).length) {
        img = this.garment.garmentImage
          ? this.updateFabricURL(this.garment.garmentImage)
          : img;
      }
      // if (img.startsWith(PREFIX_CLOUDINARY)) {
      //   img =
      //     PREFIX_CLOUDINARY +
      //     "w_500,f_auto,q_auto:eco,e_sharpen/" +
      //     img.substr(PREFIX_CLOUDINARY.length);
      // }
      return img;
    },
    Image2() {
      let img = require("../../../assets/imgs/fabric_bg.png");
      if (this.garment && Object.keys(this.garment).length) {
        img = this.garment.fabric_image2
          ? this.updateFabricURL(this.garment.fabric_image2)
          : img;
      }
      // if (img.startsWith(PREFIX_CLOUDINARY)) {
      //   img =
      //     PREFIX_CLOUDINARY +
      //     "w_500,f_auto,q_auto:eco,e_sharpen/" +
      //     img.substr(PREFIX_CLOUDINARY.length);
      // }
      return img;
    },
    hasImage() {
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.garmentImage
      ) {
        return true;
      }
      return false;
    },
    hasImage2() {
      return !!this.fabric2.fabric_image;
    },
    isMasterMeasurementAvailable() {
      //  NONE / AVAILABLE / MODIFIED
      let status = "None";
      if (this.garment.garmentStatus === "locked") {
        return (status = "Locked");
      }
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.availableMM &&
        Object.keys(this.garment.availableMM).length
      ) {
        if (this.garment.statusMeasurement === "NONE") {
          status = "None";
        } else if (this.garment.statusMeasurement === "REQUIRED") {
          status = "Required";
        } else {
          status = "Available";
        }
      }
      // for composite garment
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form &&
        this.garment.form.compositeGarmentType &&
        Object.keys(this.garment.form.compositeGarmentType).length
      ) {
        const { garmentTypeData } = this.garment.form.compositeGarmentType;
        const availableMM = garmentTypeData.filter(
          (el) => el.availableMM && !Object.keys(el.availableMM).length
        );
        if (availableMM.length) {
          return status;
        } else {
          if (this.garment.statusMeasurement === "NONE") {
            status = "None";
          } else if (this.garment.statusMeasurement === "REQUIRED") {
            status = "Required";
          } else {
            status = "Available";
          }
        }
      }
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form &&
        this.garment.form.garmentType &&
        !this.garment.availableMM
      ) {
        status = this.garment.statusMeasurement;
      }
      return status;
    },
    isReadyForLock() {
      let isready = false;
      if (
        this.isMasterMeasurementAvailable.toLowerCase() !== "none" &&
        this.garment.statusDesign !== "NEW" &&
        this.garment.statusDesign !== "NONE"
      ) {
        isready = true;
      }
      return isready;
    },
    hasSaleType() {
      return (
        this.garment.form.manufacturer.name == "Hickey Freeman" ||
        this.garment.form.manufacturer.name == "Hickey Freeman (Preloaded)"
      );
    },
  },
  watch: {
    defaultFormatDate(value) {
      this.expectedBy = this.formatDate(value);
    },
    defaultFormatDate1(value) {
      this.estShippingDate = this.formatDate(value);
    },
    expectedBy(val) {
      if (!val) {
        this.defaultFormatDate = "";
      } else if (val && this.$refs.expectedBymenu) {
        this.$refs.expectedBymenu.save(val);
      }
    },
    estShippingDate(val) {
      if (!val) {
        this.defaultFormatDate = "";
      } else if (val && this.$refs.estShippingDateMenu) {
        this.$refs.estShippingDateMenu.save(val);
      }
    },
    fabricInfoMenu(val) {
      if (val) {
        // this.fabric.fabric_source = this.garment.fabric_source;
        this.fabric.fabric_number = this.garment.fabric_number;
        this.fabric.fabric_description = this.garment.fabric_description;
        this.fabric.fabric_length = this.garment.fabric_length;
        this.fetchFabricSourceInfo();
      }
    },
    // put watch on prop to call function for structured data & lock
    // lockMultipleIds(value) {
    //   value.forEach((ids) => {
    //     if (
    //       ids === this.garment.id &&
    //       this.garment.garmentStatus !== "locked"
    //     ) {
    //       this.lockGarment();
    //     }
    //   });
    // },
  },
  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload",
    }),
    ...mapMutations({
      updateCustomerToStore: "customer/SET_CUSTOMER",
    }),
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        this.statuses = this.garmentStatuses.filter((item) => {
          if (
            this.importantStatuses.find(
              (status) => status.toUpperCase() == item.name.toUpperCase()
            )
          ) {
            return true;
          }

          let status = resp.data.find(
            (st) => st.name.toUpperCase() == item.name.toUpperCase()
          );

          if (status && !status.isVisible) {
            return false;
          }

          return true;
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    isNumber(evt) {
      evt = evt ? evt : window.event;
      var charCode = evt.which ? evt.which : evt.keyCode;
      if (
        charCode > 31 &&
        (charCode < 48 || charCode > 57) &&
        charCode !== 46 &&
        charCode !== 45
      ) {
        evt.preventDefault();
      } else {
        return true;
      }
    },
    openFabricImage() {
      this.$refs.fabricImageModal.open();
    },
    openFabricImage1() {
      this.$refs.fabricImageModal1.open();
    },
    closeGarmentInfo() {
      this.garmentInfoMenu = false;
    },
    closeFabricInfo() {
      this.fabricInfoMenu = false;
    },
    async updateGarmentInfo() {
      const vm = this;
      const payload = {
        status: vm.garment.garmentStatus,
        data: [],
      };
      const array = Object.entries(vm.garmentInfoData);
      array.forEach((keyData) => {
        let obj = { id: "", value: "", garmentId: "" };
        if (keyData[0] === "priority") {
          obj.id = keyData[1];
          if (vm.priority) {
            obj.value = "Rush";
          } else {
            obj.value = "Standard";
          }
          obj.garmentId = vm.garment.id;
        } else if (keyData[0] === "garment_number") {
          obj.id = keyData[1];
          obj.value = vm.garmentNumber;
          obj.garmentId = vm.garment.id;
        } else if (keyData[0] === "last_order") {
          obj.id = keyData[1];
          obj.value = vm.previousOrder;
          obj.garmentId = vm.garment.id;
        } else {
          obj.id = keyData[1];
          obj.value = vm.expectedBy;
          obj.garmentId = vm.garment.id;
        }
        payload.data.push(obj);
      });
      try {
        payload.data.push({
          id: -1,
          value: vm.estShippingDate,
          garmentId: vm.garment.id,
        });
        payload.data.push({
          id: -2,
          value: vm.shipToClient,
          garmentId: vm.garment.id,
        });
        await vm.$http.post("/garment/designFields/add", payload);
        if (vm.hasSaleType) {
          await vm.$http.put(`/garment/saleType/${vm.garment.id}`, {
            saleType: vm.garment.saleType,
          });
        }
        vm.garment.garmentNumber = vm.garmentNumber;
        vm.garment.priority = vm.priority ? "rush" : "standard";
        vm.garment.expected_by = vm.expectedBy;
        vm.garment.last_order = vm.previousOrder;
        vm.garment.shipToClient = vm.shipToClient;
        vm.garment.estShippingDate = vm.estShippingDate;
        const obj = {
          message: "Order info updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.closeGarmentInfo();
    },
    async updateFabricInfo() {
      const payload = {
        first: {
          status: this.garment.garmentStatus,
          data: [
            {
              garmentId: this.garment.id,
              name: "source",
              value: this.fabric.fabric_source,
            },
            {
              garmentId: this.garment.id,
              name: "fabric number",
              value: this.fabric.fabric_number,
            },
            {
              garmentId: this.garment.id,
              name: "description",
              value: this.fabric.fabric_description,
            },
            {
              garmentId: this.garment.id,
              name: "fabric length",
              value: this.fabric.fabric_length,
            },
          ],
        },
        second: null,
      };

      if (this.secondFabric && this.fabric2.fabric_source) {
        payload.second = this.fabric2;
      }
      try {
        await this.$http.post(
          "garment/designFields/fabric/" + this.garment.id,
          payload
        );
        const obj = {
          message: "Fabric info updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);
        this.closeFabricInfo();
        this.$emit("updateCard");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async removeItem() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete(`/garment/${vm.garment.id}`);
        vm.$emit("delete", vm.garment.id);
        vm.loading = false;
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async openReviewLock(item) {
      const vm = this;
      if (vm.garment.garmentStatus === "locked") {
        const manufacturerID = {
          id: "",
        };
        if (item.form && item.form.manufacturer) {
          manufacturerID.id = item.form.manufacturer.id;
        } else {
          manufacturerID.id = item.manufacturerId;
        }
        const data = await vm.getFieldsData(manufacturerID);
        vm.viewReport = data;
      } else {
        const data = await vm.getFieldsData(item.form.manufacturer);
        vm.fields = data;
        const gtfs = await vm.getGTFS();
        vm.gtfsData = gtfs;
      }
      if (vm.ReviewLockParam.openModal) {
        setTimeout(() => {
          vm.$refs.reviewAndLock.open();
        }, 0);
      } else {
        if (vm.ReviewLockParam.action === "download") {
          vm.$refs.downloadPdfSnack.open();
          vm.$refs.reviewAndLock.print("orderCard"); //HERE
        } else if (vm.ReviewLockParam.action === "lock") {
          await vm.$refs.reviewAndLock.setBackBookendDesign();
          await vm.$refs.reviewAndLock.setItemGI();
          await vm.$refs.reviewAndLock.setFabricAndButton();
          await vm.$refs.reviewAndLock.setItemMeasurementBasicInfo();
          await vm.$refs.reviewAndLock.setUserGeneratedFormFields();
          await vm.$refs.reviewAndLock.setBackBookendMeasurements();
          setTimeout(() => {
            vm.$refs.reviewAndLock.lockGarment("orderCard");
          }, 0);
        }
      }
    },
    async getGTFS() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async getFieldsData(param) {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/garment/form/${this.storeId}/${vm.garment.id}/${param.id}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async openEditDesignModal(item) {
      const vm = this;
      vm.loadingEDModal = true;
      vm.fetchTemplates(item.form.manufacturer);
      const gtfs = await vm.getGTFS();
      this.gtfsData = gtfs;
      const data = await vm.getFieldsData(item.form.manufacturer);
      this.fields = data;
      if (gtfs && gtfs.length) {
        if (data.garmentType && data.garmentType.childFields) {
          data.garmentType.childFields.map((mapel) => {
            gtfs.forEach((gtfsel) => {
              if (gtfsel.fieldId === mapel.id) {
                if (mapel.inputType === "MULTI_SELECT") {
                  const filteredArr = [];
                  let gtfselArray;
                  if (gtfsel.value.charAt(0) === "[") {
                    gtfselArray = JSON.parse(gtfsel.value);
                  } else {
                    gtfselArray = gtfsel.value.split(",");
                  }
                  if (gtfselArray[0].value) {
                    gtfselArray.forEach((element) => {
                      filteredArr.push(element.value);
                    });
                  } else {
                    gtfselArray.forEach((element) => {
                      const getVal = element.split("->");
                      filteredArr.push(getVal[0]);
                    });
                  }
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = filteredArr.find(
                      (str) => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  mapel["selected"] = selectedArray;
                } else if (
                  mapel.inputType === "SINGLE_SELECT" &&
                  gtfsel.value
                ) {
                  const gtfselArray = gtfsel.value.split("->");
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = gtfselArray.find(
                      (str) => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  mapel["selected"] = selectedArray[0];
                } else {
                  mapel["selected"] = gtfsel.value;
                }
                mapel["gtfsId"] = gtfsel.id;
                return mapel;
              }
            });
          });
        }
        // composite garment
        if (
          data.compositeGarmentType &&
          data.compositeGarmentType.garmentTypeData.length
        ) {
          for (const iterator of data.compositeGarmentType.garmentTypeData) {
            iterator.childFields.map((mapel) => {
              gtfs.forEach((gtfsel) => {
                if (gtfsel.fieldId === mapel.id) {
                  if (mapel.inputType === "MULTI_SELECT") {
                    const filteredArr = [];
                    let gtfselArray;
                    if (gtfsel.value.charAt(0) === "[") {
                      gtfselArray = JSON.parse(gtfsel.value);
                    } else {
                      gtfselArray = gtfsel.value.split(",");
                    }
                    if (gtfselArray[0].value) {
                      gtfselArray.forEach((element) => {
                        filteredArr.push(element.value);
                      });
                    } else {
                      gtfselArray.forEach((element) => {
                        const getVal = element.split("->");
                        filteredArr.push(getVal[0]);
                      });
                    }
                    let selectedArray = [];
                    mapel.options.forEach((optionsel, i) => {
                      const valFound = filteredArr.find(
                        (str) => str === optionsel.value
                      );
                      if (valFound) {
                        selectedArray.push(i);
                      }
                    });
                    mapel["selected"] = selectedArray;
                  } else if (mapel.inputType === "SINGLE_SELECT") {
                    const gtfselArray = gtfsel.value.split("->");
                    let selectedArray = [];
                    mapel.options.forEach((optionsel, i) => {
                      const valFound = gtfselArray.find(
                        (str) => str === optionsel.value
                      );
                      if (valFound) {
                        selectedArray.push(i);
                      }
                    });
                    mapel["selected"] = selectedArray[0];
                  } else {
                    mapel["selected"] = gtfsel.value;
                  }
                  mapel["gtfsId"] = gtfsel.id;
                  return mapel;
                }
              });
            });
          }
        }
      }
      setTimeout(() => {
        vm.$refs.editDesign.open(vm.garment.form.manufacturer.id);
      }, 0);
      vm.loadingEDModal = false;
    },
    close() {
      this.$emit("closeEditDesign");
    },
    handleEditMeasurementsPrompt(item) {
      this.openEMModal(this.garment, item);
    },
    handleEditMeasurements(item, bSave = false) {
      this.editMasterMeasurements(item, bSave);
    },
    async handleReviewAndLock(payload) {
      const vm = this;
      vm.loadingRLModal = true;
      try {
        const resp = await vm.$http.post("garment/lock", payload);
        const obj = {
          message: "Garment locked",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.reviewAndLock.close();
        vm.$emit("reviewed");
        vm.$set(vm.garment, ["garmentStatus"], "locked");
        vm.loadingRLModal = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        vm.loadingRLModal = false;
      }
    },
    async saveIndividual(item) {
      const vm = this;
      const formEl = item.val;
      const itemEl = item.res;
      vm.linearLoading++;
      let payload = [];
      //check for composite
      let garmentTypeId = null;
      if (this.MMformData.compositeGarmentType && itemEl.garmentType) {
        garmentTypeId = itemEl.garmentType.id;
      } else if (itemEl.garmentType) {
        garmentTypeId = itemEl.garmentType.id;
      }
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
      const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
      const customerId = this.ongoingCustomer.id;
      const typeOF = typeof formEl.selected;
      let obj = {};
      if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (
        formEl.inputType === "SINGLE_SELECT" &&
        (formEl.selected || formEl.selected === 0)
      ) {
        obj["value"] = formEl.options[formEl.selected].mfCode
          ? `${formEl.selected}->${formEl.options[formEl.selected].mfCode}`
          : formEl.selected.toString();
      } else if (
        formEl.inputType === "MULTI_SELECT" &&
        formEl.selected &&
        formEl.selected.length
      ) {
        let value;
        let selectedItem = [];
        for (let i of formEl.selected) {
          if (formEl.options[i] && formEl.options[i].mfCode) {
            value = `${formEl.options[i].value}->${formEl.options[i].mfCode}`;
          } else if (formEl.options[i] && formEl.options[i].value) {
            value = formEl.options[i].value;
          }
          selectedItem.push(value);
        }
        obj["value"] = selectedItem.toString();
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
          };
        } else {
          param.create[0] = {
            manufactureId: payload[0].manufactureId,
            garmentTypeId: payload[0].garmentTypeId,
            fieldId: payload[0].fieldId,
            value: payload[0].value,
          };
        }
        try {
          const resp = await vm.$http.post("measurement/master/solo", param);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
    },
    async editMasterMeasurements(item, bSave = false) {
      const vm = this;
      if (!bSave) {
        vm.loadingEMModal = true;
      }
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = this.ongoingCustomer.id;
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] =
              formEl.selected[3] != "<" ? formEl.selected.toString() : "";
          } else if (typeOF !== "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            formEl["url"] = uploadedImage ? uploadedImage.imgUrl : "";
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            formEl.inputType === "SINGLE_SELECT" &&
            (formEl.selected || formEl.selected === 0)
          ) {
            obj.value = formEl.options[formEl.selected].mfCode
              ? `${formEl.options[formEl.selected].value}->${
                  formEl.options[formEl.selected].mfCode
                }`
              : formEl.options[formEl.selected].value.toString();
          } else if (
            formEl.inputType === "MULTI_SELECT" &&
            formEl.selected &&
            formEl.selected.length
          ) {
            let value;
            let selectedItem = [];
            for (let i of formEl.selected) {
              if (formEl.options[i] && formEl.options[i].mfCode) {
                value = `${formEl.options[i].value}->${formEl.options[i].mfCode}`;
              } else if (formEl.options[i] && formEl.options[i].value) {
                value = formEl.options[i].value;
              }
              selectedItem.push(value);
            }
            obj["value"] = selectedItem.toString();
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
            formEl.inputType === "IMAGE" &&
            formEl.name === "Photo 1 (Front)"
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
        param.update = payload.filter((el) => el.gtfsId || el.gtfsId === "");
        try {
          const resp = await vm.$http.post("measurement/master", param);
          if (!bSave) {
            let obj;
            if (EmptyFlag) {
              obj = {
                message: "Form is empty",
                color: "info",
              };
            } else {
              obj = {
                message: "Measurements updated",
                color: "info",
              };
            }
            // await vm.$http.post(`garment/save-measurement/${vm.garment.id}`);
            vm.$root.openSnackbar(obj);
            vm.$refs.addMeasurementsModal.close();
            vm.loadingEMModal = false;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
        }
        vm.$emit("updateCards");
      } else {
        const obj = {
          message: "Form is empty",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.addMeasurementsModal.close();
        vm.loadingEMModal = false;
      }
    },
    async getMMdata() {
      try {
        const resp = await this.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchTemplates(param) {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/template/details/${vm.storeId}?manu=${param.id}`
        );
        vm.templates = resp.data;
        if (vm.garment.form.garmentType) {
          vm.templates = vm.templates.filter(
            (el) => el.garmentType.name === vm.garment.form.garmentType.name
          );
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchMeasurementTemplates(param) {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/measurement-template/details/${vm.storeId}?manu=${param.id}`
        );
        vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        if (vm.garment.form.garmentType) {
          vm.measurementTemplates = vm.measurementTemplates.filter(
            (el) => el.garmentType.name === vm.garment.form.garmentType.name
          );
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async openEMModal(item, emFor, bLinked) {
      const vm = this;
      const gtfs = await vm.getGTFS();
      const data = await vm.getFieldsData(item.form.manufacturer);
      vm.fetchMeasurementTemplates(item.form.manufacturer);
      this.MMformData = data;
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        const mastermeasurement = resp.data;
        if (item && Object.keys(item).length && data && data.garmentType) {
          const { manufacturer } = item.form;
          let cfArray = [];
          let obj = {};
          obj["form"] = data.garmentType.childFields
            .filter((el) => el.type === "MEASUREMENT")
            .map((ele) => {
              let item = null;
              item = mastermeasurement.find(
                (elem) =>
                  elem.gtfs.fieldId === ele.id &&
                  elem.manufacturer &&
                  elem.manufacturer.name === manufacturer.name
              );
              if (item) {
                const { inputType } = item.field;
                if (inputType === "MULTI_SELECT") {
                  ele.selected = vm.setValueMultiselect(item);
                  ele.gtfsId = item.gtfs.id;
                } else if (inputType === "SINGLE_SELECT") {
                  ele.selected = vm.setValueSingleselect(item);
                  ele.gtfsId = item.gtfs.id;
                } else {
                  ele.gtfsId = item.gtfs.id;
                  ele.selected = item.gtfs.value;
                }
              }
              return ele;
            });
          obj["manufacturer"] = item.form.manufacturer;
          obj["name"] = data.garmentType.name;
          obj["garmentId"] = item.id;
          obj["emFor"] = emFor;
          obj["garmentType"] = data.garmentType;
          cfArray.push(obj);
          vm.childFields = cfArray;
          if (emFor === "master-set") {
            mBookendTop.forEach((el) => {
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
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            mBookendBottom.forEach((el) => {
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
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          }

          if (!bLinked) {
            setTimeout(() => {
              vm.$refs.addMeasurementsModal.open(vm.garment.showManuCode);
            }, 0);
          }
        }
        if (
          item &&
          Object.keys(item).length &&
          data &&
          data.compositeGarmentType
        ) {
          const { garmentTypeData } = data.compositeGarmentType;
          const { manufacturer } = item.form;
          let cfArray = [];
          garmentTypeData.forEach((element) => {
            var obj = {};
            obj["form"] = element.childFields
              .filter((el) => el.type === "MEASUREMENT")
              .map((ele) => {
                let item = null;
                if (vm.garment.statusMeasurement !== "MODIFIED") {
                  item = mastermeasurement.find(
                    (elem) =>
                      elem.gtfs.fieldId === ele.id &&
                      elem.manufacturer.name === manufacturer.name
                  );
                } else {
                  item = gtfs.find(
                    (elem) =>
                      elem.fieldId === ele.id &&
                      vm.garment.form.manufacturer.name === manufacturer.name
                  );
                  item.gtfs = { ...item };
                }
                if (item) {
                  const { inputType } = item.field;
                  if (inputType === "MULTI_SELECT") {
                    ele.selected = vm.setValueMultiselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else if (inputType === "SINGLE_SELECT") {
                    ele.selected = vm.setValueSingleselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else {
                    ele.selected = item.gtfs.value;
                    ele.gtfsId = item.gtfs.id;
                  }
                }
                return ele;
              });
            obj["manufacturer"] = item.form.manufacturer;
            obj["name"] = item.value ? item.value[0] : element.name;
            obj["garmentId"] = item.id;
            obj["emFor"] = emFor;
            obj["garmentType"] = element;
            cfArray.push(obj);
          });
          vm.childFields = cfArray;
          if (emFor === "master-set") {
            mBookendTop.forEach((el) => {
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
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            mBookendBottom.forEach((el) => {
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
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          }

          if (!bLinked) {
            setTimeout(() => {
              vm.$refs.addMeasurementsModal.open();
            }, 0);
          }
        }
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    viewForm(param) {
      this.ReviewLockParam = {
        openModal: true,
        action: "viewForm",
      };
      this.openReviewLock(param);
    },
    //set customer avatar using measurement first image
    async setCustomerImage(imageUrl) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      vm.form.storeId = vm.storeId;
      vm.form.id = vm.ongoingCustomer.id;
      vm.form.firstName = vm.ongoingCustomer.firstName;
      vm.form.lastName = vm.ongoingCustomer.lastName;
      vm.form.profilePicUrl = imageUrl;
      try {
        const resp = await vm.$http.put(
          "/customers/" + vm.form.id,
          vm.form,
          options
        );
        this.updateCustomerToStore(resp);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.$emit("updateOngoingCustomer");
    },
    downloadPdf(param) {
      this.ReviewLockParam = {
        openModal: false,
        action: "download",
      };
      this.openReviewLock(param);
    },
    async submitGarment() {
      await this.$refs.garmentStatusList.selectUpdateStatus();
      this.lockGarment();
    },
    lockGarment() {
      this.ReviewLockParam = {
        openModal: false,
        action: "lock",
      };
      this.openReviewLock(this.garment);
    },
    closeDownloadModal() {
      this.$refs.downloadPdfSnack.close();
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    },
    async getGarmentIds() {
      const vm = this;
      vm.garmentNumber = vm.garment.garmentNumber;
      vm.previousOrder = vm.garment.last_order;
      vm.expectedBy = vm.garment.expected_by;
      vm.priority = vm.garment.priority === "rush" ? true : false;
      vm.estShippingDate = vm.garment.estShippingDate;
      vm.shipToClient = vm.garment.shipToClient;
      const manufacturerId = vm.garment.form
        ? vm.garment.form.manufacturer.id
        : vm.garment.manufacturerId;
      if (manufacturerId) {
        try {
          const resp = await vm.$http.get(
            `/garment/designFields/${vm.storeId}/${vm.garment.id}/${manufacturerId}`
          );
          vm.garmentInfoData = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    // function to open duplicate modal for multiple
    openDuplicateModal(param) {
      this.$refs.duplicateModal.open(param);
    },
    async duplicateGarments(param) {
      const vm = this;
      if (!param.data.form) {
        const obj = {
          message: "Action not supported",
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        return;
      }
      const payload = {
        garmentId: parseInt(param.data.id),
        orderId: vm.order.id,
        noOfDuplicates: param.noOfItems,
        cardOrder: param.data.cardOrder,
      };
      try {
        const resp = await this.$http.post("/garment/duplicate", payload);
        if (resp.data === "action not supported") {
          const obj = {
            message: "Action not supported",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.$emit("updateCard");
    },
    getStatus(workflowStatus) {
      let status = garmentStatuses.find(
        (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
      );
      if (!status) {
        return { ...invalidStatus };
      }
      return status;
    },
    getColor(workflowStatus) {
      let status = garmentStatuses.find(
        (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
      );
      if (!status) {
        return "#333333";
      }
      return status.color;
    },
    getIcon(workflowStatus) {
      let status = garmentStatuses.find(
        (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
      );
      if (!status) {
        return "";
      }
      return status.icon;
    },
    diffDate(arg0) {
      if (!arg0) {
        return 0;
      }
      const firstDate = new Date(arg0);
      const secondDate = new Date();
      return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
    },
    fetchData() {
      this.$emit("updateCard");
    },
    async fetchFabricSourceInfo() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/garment/fabric-source/${this.garment.id}`
        );

        const { first, second } = resp.data;

        if (first) {
          this.fabric.fabric_source = first.id;
          this.fabric.fabric_unit = first.fabric_unit;
        } else {
          this.fabric.fabric_source = 0;
        }

        if (second) {
          this.fabric2.fabric_source = second.id;
          this.fabric2.fabric_unit = second.fabric_unit;
          this.fabric2.fabric_image = second.fabric_image;
          this.fabric2.fabric_number = second.fabric_number;
          this.fabric2.fabric_description = second.fabric_description;
          this.fabric2.fabric_length = second.fabric_length;
          this.secondFabric = true;
        } else {
          this.fabric2.fabric_source = 0;
          this.fabric2.fabric_unit = 0;
          this.fabric2.fabric_image = "";
          this.fabric2.fabric_number = "";
          this.fabric2.fabric_description = "";
          this.fabric2.fabric_length = "";
          this.secondFabric = false;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleFabricSourceChange() {
      let fabricSource = this.fabricSources.find(
        (fs) => fs.id == this.fabric.fabric_source
      );
      if (fabricSource) {
        this.fabric.fabric_unit = fabricSource.unit;
        if (
          this.garment.form.default_quantity != "-1" &&
          !fabricSource.isStockFabric
        ) {
          this.fabric.fabric_length = this.garment.form.default_quantity;
        }
      } else {
        this.fabric.fabric_length = "";
      }
    },
    handleFabricSourceChange2() {
      let fabricSource = this.fabricSources.find(
        (fs) => fs.id == this.fabric2.fabric_source
      );
      if (fabricSource) {
        this.fabric2.fabric_unit = fabricSource.unit;
        // if (this.garment.form.default_quantity != "-1") {
        //   this.fabric2.fabric_length = this.garment.form.default_quantity;
        // }
      } else {
        this.fabric2.fabric_length = "";
      }
    },
    handleClickPlus() {
      this.fabric.fabric_length = formatFabricLength(
        this.fabric.fabric_length,
        this.fabric.fabric_unit,
        false
      );
    },
    handleClickMinus() {
      this.fabric.fabric_length = formatFabricLength(
        this.fabric.fabric_length,
        this.fabric.fabric_unit,
        true
      );
    },
    handleClickPlus2() {
      this.fabric2.fabric_length = formatFabricLength(
        this.fabric2.fabric_length,
        this.fabric2.fabric_unit,
        false
      );
    },
    handleClickMinus2() {
      this.fabric2.fabric_length = formatFabricLength(
        this.fabric2.fabric_length,
        this.fabric2.fabric_unit,
        true
      );
    },
    updateFabricURL(url) {
      const dynamicWidth = "w_400,f_auto,q_auto:eco/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    updateInStockFabricName() {
      const inStockFabric = this.fabricSourcesForGarment[0];
      if (
        inStockFabric &&
        this.garment.form &&
        this.garment.form.manufacturer
      ) {
        inStockFabric.name += ` (${this.garment.form.manufacturer.showName})`;
      }
    },
  },
  filters,
};
</script>

<style lang="scss" scoped>
.theme--light.v-icon,
.theme--light.v-btn.v-btn--icon {
  color: rgba(0, 0, 0, 0.6);
}
.fabric-icon::v-deep {
  .v-icon {
    opacity: 0.6 !important;
  }
  &.v-btn--disabled .v-icon {
    opacity: 0.4 !important;
  }
}
.v-card::v-deep {
  transition: 0.1s outline ease;
  outline: thin solid transparent;

  &.hover-card:hover {
    outline: thin solid rgba(0, 0, 0, 0.3);
  }
  // > .v-card__text.mfr-number {
  //   color: rgba(0, 0, 0, 0.46) !important;
  // }
}
.fabric-gradient {
  position: absolute;
  bottom: 0;
}
#updateGarmentInfo:focus,
#updateFabricInfo:focus {
  outline: none;
}
.keyboard-hint::v-deep {
  cursor: pointer;
  background-color: rgba(255, 255, 255, 0.1) !important;
}
// .form-button {
//   border: 1px #f0f0f0 solid;
// }

.v-autocomplete__content {
  .v-list::v-deep {
    .v-list-item {
      min-height: 38px;
      .v-list-item__title {
        padding: 0;
        font-size: 0.875rem;
      }
    }
  }
}

.v-list-item::v-deep {
  max-height: 48px;
}
// .card-hover:hover {
//   box-shadow: 0 0 0 1px #ccc;
// }
.handle {
  cursor: move;
  text-shadow: black 0px 1px 0px;
  opacity: 0.5;
  transition: all 0.2s ease;
  position: absolute;
}
.default-image::v-deep .v-image__image {
  background-size: 500px !important;
  background-repeat: repeat !important;
  background-position: center;
}
.photo-container {
  height: 100%;
  width: 100%;
  position: absolute;
}
.v-card__text.fabric-text::v-deep {
  padding: 0 0 0 14px;
  .fabric-status-pad {
    padding-right: 2px;
  }
}

.edit-btn::v-deep {
  border-color: #dadada;
  > .v-btn__content {
    justify-content: flex-start;
    align-content: center;
  }
}
// .v-picker::v-deep .v-date-picker-table {
//   height: auto;
// }
.v-card > *:first-child:not(.v-btn):not(.v-chip):not(.v-avatar),
.v-card > .v-card__progress + *:not(.v-btn):not(.v-chip):not(.v-avatar) {
  border-top-left-radius: 7px !important;
  border-top-right-radius: 7px !important;
}
.v-card .left-image {
  border-top-left-radius: 7px !important;
}
.v-card .right-image {
  border-top-right-radius: 7px !important;
}
.status-dropdown {
  height: -webkit-fill-available;
  padding: 0 3px 0 3px;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
}
.status-button {
  height: -webkit-fill-available;
  padding: 0 8px 0 8px;
  cursor: pointer;
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
}
</style>
