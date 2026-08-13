<template>
  <v-card
    :id="garment.id"
    class="mx-auto mx-2 garment-card hover-card-outline panel-shadow"
  >
    <!-- hover-card-outline garment-card -->
    <v-img
      height="72px"
      :src="Image"
      class="d-flex"
      style="background: #f5f5f5"
      :class="{ 'default-image': !hasImage }"
      @mouseover="hoverFabric = true"
      @mouseleave="hoverFabric = false"
      v-if="!garment.fabricSource2 && !garment.fabricSource3"
    >
      <div class="gradient-layer"></div>
      <!-- Drag Handle -->
      <span class="handle">
        <v-icon size="24" dark class="pl-2 pt-2">mdi-drag</v-icon>
      </span>
      <!-- Fabric Info (single) -->
      <v-slide-y-reverse-transition>
        <div
          v-if="garment.fabricSource || garment.fabricNumber"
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
                Purchase Order Pending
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
                {{ new Date(garment.firstFabricSendDate) | filteredDate }}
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
                {{ new Date(garment.firstFabricSendDate) | filteredDate }}
                (Confirmed)
              </v-tooltip>
            </template>
            <span v-if="garment.fabricSource || garment.fabricNumber">
              {{ garment.fabricSource }}
              {{ garment.fabricNumber }}
            </span>
            <span v-else>No fabric info</span>
          </v-card-text>
        </div>
      </v-slide-y-reverse-transition>
    </v-img>
    <div v-else-if="!garment.fabricSource3" class="d-flex">
      <v-img
        height="72px"
        :src="Image"
        class="d-flex left-image"
        style="background: #f5f5f5; width: 50%"
        :class="{ 'default-image': !hasImage }"
        @mouseover="hoverFabric = true"
        @mouseleave="hoverFabric = false"
      >
        <!-- Drag Handle -->
        <span class="handle">
          <v-icon size="22" dark class="pl-2 pt-2">mdi-drag</v-icon>
        </span>
        <!-- Fabric Info (First) -->
        <v-slide-y-reverse-transition>
          <div
            v-if="garment.fabricSource || garment.fabricNumber"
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
                  Purchase Order Pending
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
                  {{ new Date(garment.firstFabricSendDate) | filteredDate }}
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
                  {{ new Date(garment.firstFabricSendDate) | filteredDate }}
                  (Confirmed)
                </v-tooltip>
              </template>
              <span
                v-if="!garment.firstFabricStatus"
                class="fabric-status-pad"
              ></span>
              <span v-if="garment.fabricSource || garment.fabricNumber">
                {{ garment.fabricSource }} {{ garment.fabricNumber }}
              </span>
              <span v-else>No fabric info</span>
            </v-card-text>
          </div>
        </v-slide-y-reverse-transition>
      </v-img>
      <v-img
        height="72px"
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
            v-if="garment.fabricSource2 || garment.fabricNumber2"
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
                  {{ new Date(garment.secondFabricSendDate) | filteredDate }}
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
                  {{ new Date(garment.secondFabricSendDate) | filteredDate }}
                  (Confirmed)
                </v-tooltip>
              </template>
              <span
                v-if="!garment.secondFabricStatus"
                class="fabric-status-pad"
              ></span>
              <span v-if="garment.fabricSource2 || garment.fabricNumber2">
                {{ garment.fabricSource2 }}
                {{ garment.fabricNumber2 }}
              </span>
              <span v-else>No fabric info</span>
            </v-card-text>
          </div>
        </v-slide-y-reverse-transition>
      </v-img>
    </div>
    <div v-else class="d-flex">
      <v-img
        height="72px"
        :src="Image"
        class="d-flex left-image"
        style="background: #f5f5f5; width: 33.333333%"
        :class="{ 'default-image': !hasImage }"
        @mouseover="hoverFabric = true"
        @mouseleave="hoverFabric = false"
      >
        <!-- Drag Handle -->
        <span class="handle">
          <v-icon size="22" dark class="pl-2 pt-2">mdi-drag</v-icon>
        </span>
        <!-- Fabric Info (First) -->
        <v-slide-y-reverse-transition>
          <div
            v-if="garment.fabricSource || garment.fabricNumber"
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
                  Purchase Order Pending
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
                  {{ new Date(garment.firstFabricSendDate) | filteredDate }}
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
                  {{ new Date(garment.firstFabricSendDate) | filteredDate }}
                  (Confirmed)
                </v-tooltip>
              </template>
              <span
                v-if="!garment.firstFabricStatus"
                class="fabric-status-pad"
              ></span>
              <span v-if="garment.fabricSource || garment.fabricNumber">
                {{ garment.fabricSource }} {{ garment.fabricNumber }}
              </span>
              <span v-else>No fabric info</span>
            </v-card-text>
          </div>
        </v-slide-y-reverse-transition>
      </v-img>
      <v-img
        height="72px"
        :src="Image2"
        class="d-flex"
        style="background: #f5f5f5; width: 33.333333%"
        :class="{ 'default-image': !hasImage2 }"
        @mouseover="hoverFabric = true"
        @mouseleave="hoverFabric = false"
      >
        <!-- Fabric Info (second)-->
        <v-slide-y-reverse-transition>
          <div
            v-if="garment.fabricSource2 || garment.fabricNumber2"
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
                  {{ new Date(garment.secondFabricSendDate) | filteredDate }}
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
                  {{ new Date(garment.secondFabricSendDate) | filteredDate }}
                  (Confirmed)
                </v-tooltip>
              </template>
              <span
                v-if="!garment.secondFabricStatus"
                class="fabric-status-pad"
              ></span>
              <span v-if="garment.fabricSource2 || garment.fabricNumber2">
                {{ garment.fabricSource2 }}
                {{ garment.fabricNumber2 }}
              </span>
              <span v-else>No fabric info</span>
            </v-card-text>
          </div>
        </v-slide-y-reverse-transition>
      </v-img>
      <v-img
        height="72px"
        :src="Image3"
        class="d-flex right-image"
        style="background: #f5f5f5; width: 33.333333%"
        :class="{ 'default-image': !hasImage3 }"
        @mouseover="hoverFabric = true"
        @mouseleave="hoverFabric = false"
      >
        <!-- Fabric Info (second)-->
        <v-slide-y-reverse-transition>
          <div
            v-if="garment.fabricSource3 || garment.fabricNumber3"
            class="fabric-gradient d-flex align-self-end"
          >
            <v-card-text class="fabric-text py-0">
              <template v-if="garment.thirdFabricStatus && isPOEnabled">
                <v-tooltip
                  bottom
                  nudge-top="5"
                  v-if="garment.thirdFabricStatus == 'Pending'"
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
                  v-if="garment.thirdFabricStatus == 'Sent'"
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
                  {{ new Date(garment.thirdFabricSendDate) | filteredDate }}
                </v-tooltip>
                <v-tooltip
                  bottom
                  nudge-top="5"
                  v-if="garment.thirdFabricStatus === 'Hold'"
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
                  v-if="garment.thirdFabricStatus === 'Confirmed'"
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
                  {{ new Date(garment.thirdFabricSendDate) | filteredDate }}
                  (Confirmed)
                </v-tooltip>
              </template>
              <span
                v-if="!garment.thirdFabricStatus"
                class="fabric-status-pad"
              ></span>
              <span v-if="garment.fabricSource3 || garment.fabricNumber3">
                {{ garment.fabricSource3 }}
                {{ garment.fabricNumber3 }}
              </span>
              <span v-else>No fabric info</span>
            </v-card-text>
          </div>
        </v-slide-y-reverse-transition>
      </v-img>
    </div>
    <!-- Toolbar Icon Menu -->
    <v-divider style="border-color: rgba(0, 0, 0, 0.08)"></v-divider>
    <v-card-text class="py-0 d-flex justify-end">
      <div
        class="d-flex"
        style="padding-top: 8px; margin-right: -6px"
        id="icon-bar"
      >
        <!-- Garment Logistics Menu -->
        <v-menu
          v-model="garmentInfoMenu"
          :close-on-content-click="false"
          :close-on-click="false"
          offset-x
          right
          min-width="300"
          width="300"
          nudge-top="96"
          transition="slide-y-reverse-transition"
        >
          <template v-slot:activator="{ on: onMenu }">
            <v-tooltip bottom nudge-top="4">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-on="{ ...onMenu, ...onTooltip }"
                  icon
                  @click="getGarmentIds"
                  class="mr-1"
                  id="edit-garment-info-button"
                >
                  <v-icon size="21">mdi-square-edit-outline</v-icon>
                </v-btn>
              </template>
              Edit Info
            </v-tooltip>
          </template>
          <!-- Garment Info Menu -->
          <v-card>
            <v-row>
              <v-col sm="12" md="6">
                <v-card-subtitle class="caps">
                  Order Information
                </v-card-subtitle>
                <v-card-text>
                  <form autocomplete="off">
                    <v-text-field
                      v-model="garmentNumber"
                      :disabled="isPortalLockedGarment"
                      label="Garment No."
                      hide-details
                      tabindex="1"
                      clearable
                      prepend-inner-icon="mdi-pound"
                    ></v-text-field>
                    <v-text-field
                      clearable
                      hide-details
                      v-model="previousOrder"
                      label="Previous Garment No."
                      tabindex="2"
                      prepend-inner-icon="mdi-arrow-u-left-top"
                    ></v-text-field>
                    <!-- Retailer Need-By Date -->
                    <v-menu
                      ref="retNeedBymenu"
                      v-model="retNeedBymenu"
                      :close-on-content-click="false"
                      :return-value.sync="retNeedBy"
                      transition="scale-transition"
                      offset-y
                    >
                      <template v-slot:activator="{ on }">
                        <v-text-field
                          v-model="retNeedByDisplay"
                          label="Retailer Need-By"
                          prepend-inner-icon="mdi-calendar-alert"
                          readonly
                          v-on="on"
                          clearable
                          tabindex="3"
                          hide-details
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        :min="new Date().toISOString().slice(0, 10)"
                        ref="picker"
                        v-model="defaultRetailerDate"
                        color="accent"
                        no-title
                        class="pb-3"
                        @input="$refs.updateGarmentDiv.focus()"
                      ></v-date-picker>
                    </v-menu>
                    <!-- tryonFitting -->
                    <v-checkbox
                      v-if="isGarmentShowBasted(garment)"
                      v-model="garment.isTryonFitting"
                      class="mt-4 pb-0"
                      color="primary"
                      :label="tryonFittingLabel"
                      tabindex="4"
                      style="width: max-content"
                      hide-details
                    ></v-checkbox>
                    <v-checkbox
                      v-model="priority"
                      class="mt-3 pb-0"
                      color="error"
                      label="Rush Order"
                      tabindex="4"
                      style="width: max-content"
                      hide-details
                    ></v-checkbox>
                  </form>
                </v-card-text>
              </v-col>
              <v-divider vertical></v-divider>
              <v-col sm="12" md="6">
                <v-card-subtitle class="caps">
                  Internal Reference Only
                </v-card-subtitle>
                <v-card-text class="pb-0">
                  <!-- cust need by -->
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
                        v-model="expectedByDisplay"
                        label="Customer Need-By"
                        prepend-inner-icon="mdi-calendar-account"
                        readonly
                        v-on="on"
                        clearable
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
                    ></v-date-picker>
                  </v-menu>
                  <!-- ship to -->
                  <v-checkbox
                    v-model="shipToClient"
                    class="mt-4 pb-0"
                    color="primary"
                    label="Ship to Customer"
                    tabindex="4"
                    style="width: max-content"
                    hide-details
                  ></v-checkbox>
                  <!-- remake -->
                  <v-checkbox
                    v-model="remake"
                    class="mt-3 pb-0"
                    color="primary"
                    label="Remake"
                    tabindex="4"
                    style="width: max-content"
                    hide-details
                  ></v-checkbox>
                  <!-- mfr ref number -->
                  <v-text-field
                    v-model="mfrRef"
                    label="Mfr Ref No."
                    hide-details
                    tabindex="1"
                    clearable
                    prepend-inner-icon="mdi-file-document-multiple-outline"
                  ></v-text-field>
                  <v-text-field
                    v-model="orderConfirmNumber"
                    label="Order Conf. No."
                    hide-details
                    tabindex="1"
                    clearable
                    prepend-inner-icon="mdi-file-document-check-outline"
                  ></v-text-field>
                  <v-menu
                    ref="orderConfirmDateMenu"
                    v-model="orderConfirmDateMenu"
                    :close-on-content-click="false"
                    :return-value.sync="orderConfirmDate"
                    transition="scale-transition"
                    offset-y
                  >
                    <template v-slot:activator="{ on }">
                      <v-text-field
                        v-model="orderConfirmDateDisplay"
                        label="Order Conf. Date"
                        readonly
                        v-on="on"
                        clearable
                        tabindex="3"
                        hide-details
                        prepend-inner-icon="mdi-calendar-check"
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      v-model="defaultFormatDate2"
                      ref="picker2"
                      color="accent"
                      no-title
                      class="pb-3"
                      @input="$refs.updateGarmentDiv.focus()"
                    ></v-date-picker>
                  </v-menu>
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
                        v-model="estShippingDateDisplay"
                        :disabled="isPortalLockedGarment"
                        label="Est. Shipping Date"
                        prepend-inner-icon="mdi-airplane-clock"
                        readonly
                        v-on="on"
                        clearable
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
                    ></v-date-picker>
                  </v-menu>
                </v-card-text>
              </v-col>
            </v-row>

            <!-- div add @keyup.enter="updateGarmentInfo()" tabindex="0" for enter key -->
            <div id="updateGarmentInfo" ref="updateGarmentDiv">
              <v-card-actions class="pt-5 px-6 pb-4">
                <v-btn
                  @click="updateGarmentInfo"
                  @submit="updateGarmentInfo"
                  color="primary"
                  depressed
                  :disabled="loadingGarmentInfo"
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
                <v-btn @click="closeGarmentInfo" text>Cancel</v-btn>
              </v-card-actions>
            </div>
          </v-card>
        </v-menu>
        <!-- Fabric Supplier Menu  -->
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
            <v-tooltip bottom nudge-top="4">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-on="{ ...onFabricMenu, ...onTooltip }"
                  icon
                  class="fabric-icon mr-1"
                  :disabled="
                    garment.garmentStatus == 'locked' || !garment.isAllowFabric
                  "
                  id="edit-garment-fabric-button"
                >
                  <v-icon size="17">$fabricIcon</v-icon>
                </v-btn>
              </template>
              Edit Fabric
            </v-tooltip>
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
                        :depressed="!!hasImage"
                        block
                        class="primary--text mb-2"
                        @click="openFabricImage()"
                      >
                        <span v-if="!hasImage">
                          <v-icon size="16">mdi-plus</v-icon>
                          Photo
                        </span>
                        <span v-else>Update Photo</span>
                      </v-btn>
                      <!-- Fabric Supplier List -->
                      <v-autocomplete
                        v-if="hasSupplier"
                        :label="supplierLabel"
                        :items="fabricSourceMenuItems"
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
                            <v-list-item-title>
                              Supplier not found
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                        <template v-slot:item="{ item, on, attrs }">
                          <!-- fabric section title -->
                          <v-list-item
                            class="flex-wra mt-1 mb-n1"
                            v-if="item.id < 0"
                          >
                            <v-card-subtitle class="caps px-0 pt-3 pb-1">
                              {{ item.name }}
                            </v-card-subtitle>
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            style="display: block; padding: 0"
                            v-else-if="endOfManufacturerFabric(item)"
                          >
                            <v-list-item-title style="padding: 10px 16px">
                              {{ item.name }}
                            </v-list-item-title>
                            <v-divider class="mt-1" />
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            v-else
                          >
                            <v-list-item-title>
                              {{ item.name }}
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                      </v-autocomplete>
                      <v-text-field
                        v-if="hasCollectionField"
                        :label="collectionLabel"
                        hide-details
                        tabindex="2"
                        v-model="fabric.fabric_collection"
                      ></v-text-field>
                      <v-text-field
                        :label="fabNumberLabel"
                        hide-details
                        tabindex="3"
                        v-model="fabric.fabric_number"
                        ref="fabric1Number"
                        @input="(value) => handleFabricNumberInput(value, 1)"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasDescriptionField"
                        :label="fabDescLabel"
                        hide-details
                        tabindex="4"
                        v-model="fabric.fabric_description"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasCompositionField"
                        :label="fabCompositionLabel"
                        hide-details
                        tabindex="5"
                        v-model="fabric.fabric_composition"
                      ></v-text-field>
                      <div
                        v-if="hasLengthField && hasLengthField1"
                        class="d-flex align-end"
                      >
                        <v-text-field
                          :label="fabLengthLabel1"
                          hide-details
                          tabindex="6"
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
                        ></v-text-field>
                        <v-btn
                          x-small
                          icon
                          depressed
                          class="ml-4 my-1"
                          @click="handleClickMinus"
                          tabindex="7"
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
                          tabindex="8"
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
                      Save
                      <span v-if="secondFabric">&nbsp;All</span>
                    </v-btn>
                    <v-btn @click="closeFabricInfo" text class="pr-2">
                      Cancel
                    </v-btn>
                    <v-spacer></v-spacer>
                    <v-btn
                      v-if="!secondFabric && garment.fabricCount >= 2"
                      @click="secondFabric = !secondFabric"
                      outlined
                      color="primary"
                      class="primary--text pl-2"
                      tabindex="9"
                    >
                      <v-icon size="16" class="mr-1">mdi-plus</v-icon>
                      Fabric
                    </v-btn>
                  </v-card-actions>
                </v-col>
                <v-divider vertical v-if="secondFabric"></v-divider>
                <v-col v-if="secondFabric && garment.fabricCount >= 2">
                  <v-card-text>
                    <form autocomplete="off">
                      <v-btn
                        v-if="garment.garmentStatus !== 'locked'"
                        :outlined="!hasImage2"
                        :depressed="!!hasImage2"
                        block
                        class="primary--text mb-2"
                        @click="openFabricImage1()"
                      >
                        <span v-if="!hasImage2">
                          <v-icon size="16">mdi-plus</v-icon>
                          Photo
                        </span>
                        <span v-else>Update Photo</span>
                      </v-btn>
                      <!-- in case of manufacturer supplier only -->
                      <v-autocomplete
                        v-if="hasSupplier"
                        :label="supplierLabel"
                        :items="fabricSourceMenuItems"
                        item-text="name"
                        item-value="id"
                        v-model="fabric2.fabric_source"
                        hide-details
                        ref="fabricSourceInput2"
                        @change="handleFabricSourceChange2"
                        tabindex="10"
                      >
                        <template v-slot:no-data>
                          <v-list-item>
                            <v-list-item-title>
                              Supplier not found
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                        <template v-slot:item="{ item, on, attrs }">
                          <v-list-item class="flex-wrap" v-if="item.id < 0">
                            <v-list-item-title
                              class="grey--text text--lighten-1"
                            >
                              {{ item.name }}
                            </v-list-item-title>
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            style="display: block; padding: 0"
                            v-else-if="endOfManufacturerFabric(item)"
                          >
                            <v-list-item-title style="padding: 10px 16px">
                              {{ item.name }}
                            </v-list-item-title>
                            <v-divider />
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            v-else
                          >
                            <v-list-item-title>
                              {{ item.name }}
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                      </v-autocomplete>
                      <v-text-field
                        v-if="hasCollectionField"
                        :label="collectionLabel"
                        hide-details
                        tabindex="11"
                        v-model="fabric2.fabric_collection"
                      ></v-text-field>
                      <v-text-field
                        :label="fabNumberLabel"
                        hide-details
                        tabindex="12"
                        v-model="fabric2.fabric_number"
                        ref="fabric2Number"
                        @input="(value) => handleFabricNumberInput(value, 2)"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasDescriptionField"
                        :label="fabDescLabel"
                        hide-details
                        tabindex="13"
                        v-model="fabric2.fabric_description"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasCompositionField"
                        :label="fabCompositionLabel"
                        hide-details
                        tabindex="14"
                        v-model="fabric2.fabric_composition"
                      ></v-text-field>
                      <div
                        v-if="hasLengthField && hasLengthField2"
                        class="d-flex align-end"
                      >
                        <v-text-field
                          :label="fabLengthLabel2"
                          hide-details
                          tabindex="15"
                          v-model="fabric2.fabric_length"
                          v-on:keypress="isNumber($event)"
                          inputmode="decimal"
                          pattern="[0-9]*"
                          :suffix="fabric2.fabric_unit ? 'meters' : 'yards'"
                          style="max-width: 138px"
                        ></v-text-field>
                        <v-btn
                          x-small
                          icon
                          depressed
                          outlined
                          class="ml-4 my-1"
                          @click="handleClickMinus2"
                          tabindex="16"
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
                          tabindex="17"
                        >
                          <v-icon>mdi-plus</v-icon>
                        </v-btn>
                      </div>
                    </form>
                  </v-card-text>
                  <v-card-actions class="pt-3 px-6 pb-4">
                    <v-btn
                      v-show="!thirdFabric"
                      text
                      @click="secondFabric = !secondFabric"
                      class="error--text"
                    >
                      <v-icon color="error" size="15" class="mr-1">
                        mdi-trash-can-outline
                      </v-icon>
                      Remove
                    </v-btn>
                    <v-spacer></v-spacer>
                    <v-btn
                      v-if="!thirdFabric && garment.fabricCount === 3"
                      @click="thirdFabric = !thirdFabric"
                      outlined
                      color="primary"
                      class="primary--text pl-2"
                      tabindex="9"
                    >
                      <v-icon size="16" class="mr-1">mdi-plus</v-icon>
                      Fabric
                    </v-btn>
                  </v-card-actions>
                </v-col>
                <v-divider vertical v-if="thirdFabric"></v-divider>
                <v-col v-if="thirdFabric && garment.fabricCount === 3">
                  <v-card-text>
                    <form autocomplete="off">
                      <v-btn
                        v-if="garment.garmentStatus !== 'locked'"
                        :outlined="!hasImage2"
                        :depressed="!!hasImage2"
                        block
                        class="primary--text mb-2"
                        @click="openFabricImage2()"
                      >
                        <span v-if="!hasImage2">
                          <v-icon size="16">mdi-plus</v-icon>
                          Photo
                        </span>
                        <span v-else>Update Photo</span>
                      </v-btn>
                      <!-- in case of manufacturer supplier only -->
                      <v-autocomplete
                        v-if="hasSupplier"
                        :label="supplierLabel"
                        :items="fabricSourceMenuItems"
                        item-text="name"
                        item-value="id"
                        v-model="fabric3.fabric_source"
                        hide-details
                        ref="fabricSourceInput3"
                        @change="handleFabricSourceChange3"
                        tabindex="10"
                      >
                        <template v-slot:no-data>
                          <v-list-item>
                            <v-list-item-title>
                              Supplier not found
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                        <template v-slot:item="{ item, on, attrs }">
                          <v-list-item class="flex-wrap" v-if="item.id < 0">
                            <v-list-item-title
                              class="grey--text text--lighten-1"
                            >
                              {{ item.name }}
                            </v-list-item-title>
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            style="display: block; padding: 0"
                            v-else-if="endOfManufacturerFabric(item)"
                          >
                            <v-list-item-title style="padding: 10px 16px">
                              {{ item.name }}
                            </v-list-item-title>
                            <v-divider />
                          </v-list-item>
                          <v-list-item
                            v-bind="attrs"
                            v-on="on"
                            class="flex-wrap"
                            v-else
                          >
                            <v-list-item-title>
                              {{ item.name }}
                            </v-list-item-title>
                          </v-list-item>
                        </template>
                      </v-autocomplete>
                      <v-text-field
                        v-if="hasCollectionField"
                        :label="collectionLabel"
                        hide-details
                        tabindex="11"
                        v-model="fabric3.fabric_collection"
                      ></v-text-field>
                      <v-text-field
                        :label="fabNumberLabel"
                        hide-details
                        tabindex="12"
                        v-model="fabric3.fabric_number"
                        ref="fabric3Number"
                        @input="(value) => handleFabricNumberInput(value, 3)"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasDescriptionField"
                        :label="fabDescLabel"
                        hide-details
                        tabindex="13"
                        v-model="fabric3.fabric_description"
                      ></v-text-field>
                      <v-text-field
                        v-if="hasCompositionField"
                        :label="fabCompositionLabel"
                        hide-details
                        tabindex="14"
                        v-model="fabric3.fabric_composition"
                      ></v-text-field>
                      <div
                        v-if="hasLengthField && hasLengthField3"
                        class="d-flex align-end"
                      >
                        <v-text-field
                          :label="fabLengthLabel3"
                          hide-details
                          tabindex="15"
                          v-model="fabric3.fabric_length"
                          v-on:keypress="isNumber($event)"
                          inputmode="decimal"
                          pattern="[0-9]*"
                          :suffix="fabric3.fabric_unit ? 'meters' : 'yards'"
                          style="max-width: 138px"
                        ></v-text-field>
                        <v-btn
                          x-small
                          icon
                          depressed
                          outlined
                          class="ml-4 my-1"
                          @click="handleClickMinus3"
                          tabindex="16"
                        >
                          <v-icon>mdi-minus</v-icon>
                        </v-btn>
                        <v-btn
                          x-small
                          icon
                          depressed
                          outlined
                          class="ml-2 my-1"
                          @click="handleClickPlus3"
                          tabindex="17"
                        >
                          <v-icon>mdi-plus</v-icon>
                        </v-btn>
                      </div>
                    </form>
                  </v-card-text>
                  <v-card-actions class="pt-3 px-6 pb-4">
                    <v-btn
                      text
                      @click="thirdFabric = !thirdFabric"
                      class="error--text"
                    >
                      <v-icon color="error" size="15" class="mr-1">
                        mdi-trash-can-outline
                      </v-icon>
                      Remove
                    </v-btn>
                  </v-card-actions>
                </v-col>
              </v-row>
            </div>
          </v-card>
        </v-menu>
        <!-- Preview Garment -->
        <v-tooltip bottom nudge-top="4">
          <template v-slot:activator="{ on: onTooltip }">
            <v-btn
              icon
              @click.prevent="$emit('preview', garment)"
              v-on="{ ...onTooltip }"
              class="mr-1"
              :loading="isPreviewLoading"
              id="preview-garment-button"
            >
              <v-icon size="19" style="margin-top: 0px">
                mdi-file-eye-outline
              </v-icon>
            </v-btn>
          </template>
          <span>Preview</span>
        </v-tooltip>
        <!-- Copy Garment -->
        <v-tooltip bottom nudge-top="4">
          <template v-slot:activator="{ on: onTooltip }">
            <v-btn
              icon
              :disabled="isFreeTier && garmentsCount >= 10"
              @click="handleOpenDuplicateModalClicked(garment)"
              v-on="{ ...onTooltip }"
              class="mr-1"
              id="clone-garment-button"
            >
              <v-icon size="17">mdi-content-copy</v-icon>
            </v-btn>
          </template>
          <span>Clone</span>
        </v-tooltip>
        <!-- other ... menu -->
        <v-menu left offset-x transition="slide-y-transition" close-delay="200">
          <template v-slot:activator="{ on, attrs }">
            <v-btn icon v-bind="attrs" v-on="on">
              <v-icon size="20">mdi-dots-vertical</v-icon>
            </v-btn>
          </template>
          <v-list v-if="!loadingEDModal" dense class="py-1">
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
              <v-list-item-icon class="mr-2">
                <v-icon size="18">mdi-file-document-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Download PDF</v-list-item-title>
            </v-list-item>
            <v-list-item class="pl-4 pr-10" @click="downloadExcel(garment)">
              <v-list-item-icon class="mr-2">
                <v-icon size="18">mdi-file-excel-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Download Excel</v-list-item-title>
            </v-list-item>
            <v-divider class="my-1"></v-divider>
            <v-list-item
              @click="$refs.lockPromptModal.open()"
              :disabled="garment.garmentStatus === 'locked'"
              class="pl-4 pr-10"
            >
              <v-list-item-icon class="mr-2">
                <v-icon
                  size="18"
                  :disabled="garment.garmentStatus === 'locked'"
                >
                  mdi-lock-outline
                </v-icon>
              </v-list-item-icon>
              <v-list-item-title>Lock</v-list-item-title>
            </v-list-item>
            <v-divider class="my-1"></v-divider>
            <v-list-item
              @click="$refs.removeModal.open()"
              :disabled="
                garment.garmentStatus === 'locked' && $auth.isStoreUser
              "
              class="pl-4 pr-10"
            >
              <v-list-item-icon class="mr-2">
                <v-icon
                  color="error"
                  size="17"
                  :disabled="
                    garment.garmentStatus === 'locked' && $auth.isStoreUser
                  "
                >
                  mdi-trash-can-outline
                </v-icon>
              </v-list-item-icon>
              <v-list-item-title class="error--text">
                <span
                  v-if="
                    garment.garmentStatus === 'locked' && !$auth.isStoreUser
                  "
                >
                  Delete (Admin)
                </span>
                <span v-else>Delete</span>
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
    </v-card-text>

    <!-- CARD HEADER -->
    <!--Manufacturer Name and Garment Number-->
    <v-card-text class="py-0 d-flex flex-row align-center caption">
      <span v-if="garment.form && garment.form.manufacturer">
        {{ garment.form.manufacturer.showName }}
      </span>
      <span
        v-else-if="garment.garmentStatus === 'locked' && garment.lockedData"
      >
        {{
          garment.lockedData.manufacturerDisplayName
            ? garment.lockedData.manufacturerDisplayName
            : garment.lockedData.manufacturerName
        }}
      </span>
      <v-fade-transition>
        <span class="text-sep" v-if="garment.garmentNumber">·</span>
      </v-fade-transition>
      <v-slide-y-reverse-transition>
        <div v-if="garment.garmentNumber">
          {{ garment.garmentNumber }}
        </div>
      </v-slide-y-reverse-transition>
      <!-- Try-On Fitting Indicator -->
      <v-chip
        v-show="garment.isTryonFitting && isGarmentShowBasted(garment)"
        label
        small
        class="grey lighten-4 ml-2"
      >
        <v-icon size="14" left>mdi-scissors-cutting</v-icon>
        {{ tryonFittingLabel }}
      </v-chip>
    </v-card-text>
    <!--Garment Type-->
    <v-card-title style="line-height: 1.3; padding-bottom: 2px" class="pt-0">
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

    <!-- Status Chip -->
    <v-card-text class="py-3 d-flex flex-row align-center">
      <RetailerStatusChip
        :item="garment"
        :garmentStatusTimeline="$refs.garmentStatusTimeline"
        @fetch-data="fetchData"
        @prompt="handleStatusChange"
        @prompt-cancelled="handleCancelGarment"
      />
      <!-- Need By and Status Icons -->
      <v-chip
        v-if="garment.retNeedByDate"
        small
        label
        color="grey lighten-4"
        class="ml-1 px-2 grey--text text--darken-2"
        style="height: 26px"
      >
        Need {{ garment.retNeedByDate | filteredDate }}
      </v-chip>
      <StatusIcons :garment="garment" />
      <v-text-field
        :value="priceDisplay"
        @input="onPriceInput"
        @blur="savePriceToBackend"
        prefix="$"
        outlined
        dense
        hide-details
        placeholder="0.00"
        inputmode="numeric"
        class="ml-auto price-input"
        style="max-width: 110px"
        clearable
      ></v-text-field>
    </v-card-text>
    <v-card-text class="pt-0" style="padding-bottom: 22px">
      <v-row no-gutters class="mx-n2" id="edit-form-buttons">
        <v-col cols="6" class="px-2">
          <v-btn
            @click="openEditDesignModal(garment)"
            block
            large
            class="edit-btn px-3"
            :disabled="garment.garmentStatus === 'locked' || styleLoading"
            text
            id="edit-style-button"
          >
            <div
              class="garment-status-icon"
              :class="stylePulse ? `pulse-${stylePulse}` : ''"
            >
              <v-progress-circular
                v-if="styleLoading"
                size="14"
                color="primary"
                width="2"
                indeterminate
              ></v-progress-circular>

              <!-- details none -->
              <v-icon
                v-else-if="
                  !garment.statusFabric &&
                  (garment.statusDesign === 'NEW' ||
                    garment.statusDesign === 'NONE')
                "
                size="18"
                color="grey"
              >
                mdi-plus-circle-outline
              </v-icon>

              <!-- required field missing -->
              <v-icon
                v-else-if="
                  garment.statusDesign === 'REQUIRED' ||
                  garment.statusFabric === 'REQUIRED'
                "
                size="18"
                color="error"
              >
                mdi-alert
              </v-icon>

              <!-- details available -->
              <v-icon v-else size="18" color="success">mdi-check-circle</v-icon>
            </div>
            <span class="button-text">Style</span>
          </v-btn>
        </v-col>
        <v-col cols="6" class="px-2">
          <v-btn
            @click="openEMModal(garment, 'master-set')"
            block
            text
            large
            class="edit-btn px-3"
            :disabled="garment.garmentStatus === 'locked' || measureLoading"
            id="edit-measurements-button"
          >
            <div
              class="garment-status-icon"
              :class="measurePulse ? `pulse-${measurePulse}` : ''"
            >
              <v-progress-circular
                v-if="measureLoading"
                size="14"
                color="primary"
                width="2"
                indeterminate
              ></v-progress-circular>

              <!-- measurements none -->
              <v-icon
                v-else-if="
                  isMasterMeasurementAvailable.toLowerCase() === 'none' ||
                  !isMeasurementSaved
                "
                size="18"
                color="grey"
              >
                mdi-plus-circle-outline
              </v-icon>

              <!-- measurements required field missing -->
              <v-icon
                v-else-if="
                  isMasterMeasurementAvailable.toLowerCase() === 'required'
                "
                size="18"
                color="error"
              >
                mdi-alert
              </v-icon>

              <!-- measurements available -->
              <v-icon v-else size="18" color="success">mdi-check-circle</v-icon>
            </div>
            <span class="button-text">Measure</span>

            <v-icon
              v-if="
                isMeasurementProfileEnabled &&
                garment.isUseFitProfiles &&
                garment.hasNonDefaultProfile
              "
              color="success"
              class="absolute custom-profile-icon"
              size="19"
            >
              mdi-account-box-multiple-outline
            </v-icon>
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>

    <!-- fabric image modal -->
    <fabric-image-modal :garment="garment" ref="fabricImageModal" />
    <second-fabric-image-modal :fabric="fabric2" ref="fabricImageModal1" />
    <second-fabric-image-modal :fabric="fabric3" ref="fabricImageModal2" />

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
      :fabricSources="fabricSourcesForGarment"
      :trimmingLibraries="trimmingLibraries"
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
      @status-check="handleMeasurementStatusCheck"
      :linearLoading="linearLoading"
      :templates="measurementTemplates"
      :garmentId="garment.id"
      :isDisplayPostureField="isDisplayPostureField"
      :activeProfileIds="activeProfileIds"
      :trimmingLibraries="trimmingLibraries"
      @linked-applied="updateChildFields"
      @replace-fields="
        $emit('updateActiveProfileIds', garment.id);
        openEMModal(garment, 'master-set', true);
      "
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
      :fabric="fabric"
      :fabric2="fabric2"
      :fabric3="fabric3"
      :fabricSources="fabricSourcesForGarment"
      @done="handleReviewAndLock"
      @closeDownloadModal="closeDownloadModal"
      ref="reviewAndLock"
      @modalhide="$emit('softreset')"
    />
    <LockPromptModal
      ref="lockPromptModal"
      :isLoading="isLockLoading"
      @lock-confirm="lockGarment"
    />
    <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    <DuplicateModal
      ref="duplicateModal"
      :garment="garment"
      @duplicateGarments="duplicateGarments"
    />
    <GarmentStatusTimeline
      ref="garmentStatusTimeline"
      :lockGarment="lockGarment"
      @fetch-data="fetchData"
    />
    <submit-prompt-modal
      ref="submitPromptModal"
      :isLoading="isSubmitPromptModalLoading"
      @lock-confirm="submitGarment"
    ></submit-prompt-modal>
    <dialog-alert-confirm-cancelled
      ref="cancelModal"
      @continue="cancelGarment"
    />
    <dialog-old-order-warning
      ref="dialogOldOrderWarning"
      @continue="continueOldOrderWarning"
      @createNewOrder="$emit('createNewOrder')"
      :first-name="order?.customer?.firstName || ''"
      :last-name="order?.customer?.lastName || ''"
    />
  </v-card>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import _ from 'lodash';
  import moment from 'moment';
  import FabricImageModal from '@/components/store/order/DialogFabricImage';
  import SecondFabricImageModal from '@/components/store/order/DialogSecondFabricImage';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem';
  // import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import EditDesignModal from '@/components/store/edit-form/DialogEditDesign';
  import mBookendTop from '@/utils/mBookendTop.json';
  // import mBookendBottom from "@/utils/mBookendBottom.json";
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';
  import LockPromptModal from '@/components/store/review-and-lock/LockPromptModal';
  import DuplicateModal from '@/components/store/order/DialogDuplicate.vue';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import DialogAlertConfirmCancelled from '@/components/manufacturer/status/DialogAlertConfirmCancelled';
  import DialogOldOrderWarning from '@/components/store/order/DialogOldOrderWarning.vue';

  // import GarmentStatusList from "@/components/store/status/GarmentStatusList";
  import { mapActions, mapGetters, mapMutations } from 'vuex';
  import {
    convertMeasurementTemplates,
    formatFabricLength,
    parseWriteInContentForMultiSelect,
    isGarmentShowBasted,
    isGarmentNotShowBasted,
  } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    convertSpecialStatus,
    garmentStatuses,
    importantStatuses,
    invalidStatus,
    orderStatuses,
  } from '@/utils/statusUtils';
  import mixin from '@/utils/mixin';
  import GarmentStatusTimeline from '@/components/store/status/GarmentStatusTimeline';
  import SubmitPromptModal from '@/components/store/status/SubmitPromptModal.vue';
  import RetailerStatusChip from '@/components/store/RetailerStatusChip';
  import StatusIcons from '@/components/store/status/StatusIcons.vue';

  const defaultForm = Object.freeze({
    id: null,
    firstName: null,
    lastName: null,
    storeId: null,
    profilePicUrl: null,
  });
  export default {
    name: 'OrderCard',
    mixins: [mixin],
    components: {
      FabricImageModal,
      DialogDeleteItem,
      // EditMeasurementsPromptModal,
      EditMeasurementModal,
      EditDesignModal,
      ReviewAndLock,
      LockPromptModal,
      DialogAlertConfirmCancelled,
      DuplicateModal,
      DownloadPdfSnack,
      GarmentStatusTimeline,
      SecondFabricImageModal,
      // GarmentStatusList,
      SubmitPromptModal,
      RetailerStatusChip,
      StatusIcons,
      DialogOldOrderWarning,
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
      manufacturerFabricSources: {
        type: Array,
        default: () => [],
      },
      measurementSavedData: {
        type: Array,
        default: () => [],
      },
      statuses: {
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
        styleLoading: false,
        measureLoading: false,
        stylePulse: null,
        measurePulse: null,
        priceDigits: '',
        secondFabric: false,
        thirdFabric: false,
        form: Object.assign({}, defaultForm),
        loading: false,
        loadingEMModal: false,
        loadingEDModal: false,
        loadingRLModal: false,
        isLockLoading: false,
        loadingGarmentInfo: false,
        childFields: [],
        linearLoading: 0,
        fields: {},
        gtfsData: [],
        MMformData: [],
        viewReport: [],
        ReviewLockParam: {
          openModal: true,
          action: '',
        },
        importantStatuses,
        garmentStatuses,
        fabricSourcesForGarment: [],
        templates: [],
        measurementTemplates: [],
        garmentInfoMenu: false,
        fabricInfoMenu: false,
        garmentInfoData: {},
        garmentNumber: '',
        previousOrder: '',
        retNeedBy: '',
        retNeedBymenu: false,
        expectedBy: '',
        expectedBymenu: false,
        estShippingDate: '',
        estShippingDateMenu: false,
        defaultRetailerDate: '',
        defaultFormatDate: '',
        defaultFormatDate1: '',
        defaultFormatDate2: '',
        mfrRef: '',
        orderConfirmNumber: '',
        orderConfirmDate: '',
        orderConfirmDateMenu: false,
        priority: false,
        remake: false,
        shipToClient: false,
        hoverFabric: false,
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
        curStatusRef: null,
        trimmingLibraries: [],
        mBookendTop: _.cloneDeep(mBookendTop),
        isPreviewLoading: false,
        // mBookendBottom: _.cloneDeep(mBookendBottom),
        isSubmitPromptModalLoading: false,
      };
    },
    mounted() {
      this._cmAppliedHandler = ({ customerId }) => {
        if (
          customerId &&
          this.ongoingCustomer &&
          customerId === this.ongoingCustomer.id &&
          this.childFields.length
        ) {
          this.updateChildFields();
        }
      };
      this.$root.$on('cm-applied', this._cmAppliedHandler);

      this._pulseReady = false;
      this._pulseReadyTimer = setTimeout(() => {
        this._pulseReady = true;
      }, 700);
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status === 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status === 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
      this.fabricSourcesForGarment = _.cloneDeep(this.fabricSources);
      if (!this.garment.hasManufacturerFabrics) {
        this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
          (el) => !el.isStockFabric
        );
      } else {
        this.updateInStockFabricName();
      }
      if (!this.garment.hasCMTFabrics) {
        this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
          (el) => el.isStockFabric
        );
      }
      if (this.garment.hasManufacturerOrderedFabrics) {
        let stockFabricSources = this.fabricSourcesForGarment.filter(
          (el) => el.isStockFabric
        );
        let nonStockFabricSources = this.fabricSourcesForGarment.filter(
          (el) => !el.isStockFabric
        );
        let manuFabricSources = _.cloneDeep(this.manufacturerFabricSources);
        manuFabricSources = manuFabricSources.filter(
          (el) => el.manu.id == this.garment.form.manufacturer.id
        );
        manuFabricSources = manuFabricSources.map((el) => el.fabricSource);
        for (let mfs of manuFabricSources) {
          mfs.isStockFabric = 2;
        }
        this.fabricSourcesForGarment = [
          ...stockFabricSources,
          ...manuFabricSources,
          ...nonStockFabricSources,
        ];
      }

      // Removed: fabric data will load on-demand when fabric button is clicked

      // Initialize price from existing garment data
      if (this.garment.price != null) {
        this.priceDigits = String(Math.round(Number(this.garment.price))) || '';
        this.$emit('update:price', {
          id: this.garment.id,
          cents: parseInt(this.priceDigits, 10) || 0,
        });
      }
    },
    beforeDestroy() {
      this.$root.$off('cm-applied', this._cmAppliedHandler);
      clearTimeout(this._pulseReadyTimer);
      clearTimeout(this._stylePulseTimer);
      clearTimeout(this._measurePulseTimer);
    },
    computed: {
      ...mapGetters({
        isMeasurementProfileEnabled: 'isMeasurementProfileEnabled',
        ongoingCustomer: 'ongoingCustomer',
        storeId: 'storeId',
        isPOEnabled: 'isPOEnabled',
        garmentsCount: 'garmentsCount',
        isFreeTier: 'isFreeTier',
      }),
      // Internationalized display of the date-picker fields. The underlying
      // data props (retNeedBy/expectedBy/estShippingDate/orderConfirmDate) stay
      // in the stored MM/DD/YYYY format so `new Date()` parsing + the backend
      // keep working; only what the user sees is reformatted per store dateFormat.
      retNeedByDisplay: {
        get() {
          return this.retNeedBy
            ? filters.filteredDate(this.retNeedBy, true)
            : this.retNeedBy;
        },
        set(val) {
          if (!val) this.retNeedBy = null;
        },
      },
      expectedByDisplay: {
        get() {
          return this.expectedBy
            ? filters.filteredDate(this.expectedBy, true)
            : this.expectedBy;
        },
        set(val) {
          if (!val) this.expectedBy = null;
        },
      },
      estShippingDateDisplay: {
        get() {
          return this.estShippingDate
            ? filters.filteredDate(this.estShippingDate, true)
            : this.estShippingDate;
        },
        set(val) {
          if (!val) this.estShippingDate = null;
        },
      },
      orderConfirmDateDisplay: {
        get() {
          return this.orderConfirmDate
            ? filters.filteredDate(this.orderConfirmDate, true)
            : this.orderConfirmDate;
        },
        set(val) {
          if (!val) this.orderConfirmDate = null;
        },
      },
      isOlderThan30Days() {
        return moment().diff(moment(this.order?.createdDate), 'days') > 30;
      },
      priceDisplay() {
        const d = this.priceDigits;
        if (!d) return '';
        const padded = d.padStart(3, '0');
        const dollars = padded.slice(0, -2).replace(/^0+(?=\d)/, '');
        const cents = padded.slice(-2);
        const dollarsWithCommas = dollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `${dollarsWithCommas}.${cents}`;
      },
      tryonFittingLabel() {
        const tryonFittingType = this.garment.tryonFittingType;
        let str = 'Try-On';
        switch (tryonFittingType) {
          case 'rag':
            str = 'Rag';
            break;
          case 'basted':
            str = 'Basted';
            break;
        }
        return `${str} Fitting`;
      },
      styleIconState() {
        if (
          !this.garment.statusFabric &&
          (this.garment.statusDesign === 'NEW' ||
            this.garment.statusDesign === 'NONE')
        ) {
          return 'none';
        }
        if (
          this.garment.statusDesign === 'REQUIRED' ||
          this.garment.statusFabric === 'REQUIRED'
        ) {
          return 'error';
        }
        return 'success';
      },
      measureIconState() {
        const avail = (this.isMasterMeasurementAvailable || '').toLowerCase();
        if (avail === 'none' || !this.isMeasurementSaved) return 'none';
        if (avail === 'required') return 'error';
        return 'success';
      },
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
        let img = require('../../../assets/imgs/fabric_bg.png');
        if (this.garment && Object.keys(this.garment).length) {
          img = this.garment.garmentImage
            ? this.updateFabricURL(this.garment.garmentImage)
            : img;
        }
        return img;
      },
      Image2() {
        let img = require('../../../assets/imgs/fabric_bg.png');
        if (this.garment && Object.keys(this.garment).length) {
          img = this.garment.fabric_image2
            ? this.updateFabricURL(this.garment.fabric_image2)
            : img;
        }
        return img;
      },
      Image3() {
        let img = require('../../../assets/imgs/fabric_bg.png');
        if (this.garment && Object.keys(this.garment).length) {
          img = this.garment.fabric_image3
            ? this.updateFabricURL(this.garment.fabric_image3)
            : img;
        }
        return img;
      },
      hasImage() {
        return this.garment && this.garment.garmentImage;
      },
      hasImage2() {
        return Boolean(this.fabric2.fabric_image);
      },
      hasImage3() {
        return Boolean(this.fabric3.fabric_image);
      },
      /**
       * Checks if master measurement is available for the garment.
       * @returns {string} The status of the master measurement availability: "None", "Required", or "Available".
       */
      isMasterMeasurementAvailable() {
        let status = 'None';
        // Check if garment and availableMM are defined and not empty
        const garmentExists = this.garment && Object.keys(this.garment).length;
        const availableMMExists =
          this.garment.availableMM &&
          Object.keys(this.garment.availableMM).length;

        // Check if compositeGarmentType exists
        const compositeGarmentTypeExists =
          this.garment.form.compositeGarmentType;

        // If garment and availableMM exist
        if (garmentExists && availableMMExists) {
          if (this.garment.statusMeasurement === 'NONE') {
            status = 'None';
          } else if (this.garment.statusMeasurement === 'REQUIRED') {
            status = 'Required';
          } else {
            status = 'Available';
          }
        }

        // If compositeGarmentType exists
        if (compositeGarmentTypeExists) {
          const garmentTypeData =
            this.garment.form.compositeGarmentType.garmentTypeData;

          // Filter out garmentTypeData without availableMM
          const availableMM = garmentTypeData.filter(
            (el) => el.availableMM && Object.keys(el.availableMM).length === 0
          );

          // If availableMM array is not empty, return the current status
          if (availableMM.length) {
            return status;
          } else {
            if (this.garment.statusMeasurement === 'NONE') {
              status = 'None';
            } else if (this.garment.statusMeasurement === 'REQUIRED') {
              status = 'Required';
            } else {
              status = 'Available';
            }
          }
        }

        // If garment exists, garmentType exists, but availableMM doesn't exist
        if (
          garmentExists &&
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
          this.isMasterMeasurementAvailable.toLowerCase() !== 'none' &&
          this.garment.statusDesign !== 'NEW' &&
          this.garment.statusDesign !== 'NONE'
        ) {
          isready = true;
        }
        return isready;
      },
      hasSaleType() {
        return (
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing' ||
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing (Preloaded)' ||
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing Default'
        );
      },
      isDisplayPostureField() {
        return this.garment.garmentStatus === 'locked'
          ? this.garment.isDisplayPostureField
          : this.garment.form.isDisplayPostureField;
      },
      manuId() {
        if (!this.garment) {
          return null;
        }
        return this.garment.form
          ? this.garment.form.manufacturer.id
          : this.garment.manufacturerId;
      },
      isPortalLockedGarment() {
        if (!this.garmentInfoData['garment_number'] || !this.garmentnumber) {
          return false;
        }
        if (this.garment.garmentStatus !== 'locked') {
          return false;
        }
        const manufacturer = this.garment.form.manufacturer;
        if (this.garment.submittedDate && manufacturer.portal) {
          return true;
        }
        return false;
      },
      isPortalSubmittedGarment() {
        if (!this.garment.form || !this.garment.form.manufacturer) {
          return false;
        }
        if (this.isShippedGarment(this.garment)) {
          return false;
        }
        const manufacturer = this.garment.form.manufacturer;
        if (this.garment.submittedDate && manufacturer.portal) {
          return true;
        }
        return false;
      },
      hasCollectionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      hasLengthField1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric.fabric_source) {
          return false;
        }
        const fs = this.fabricSourcesForGarment.find(
          (el) => el.id === this.fabric.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasLengthField2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric2.fabric_source) {
          return false;
        }
        const fs = this.fabricSourcesForGarment.find(
          (el) => el.id === this.fabric2.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasLengthField3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric3.fabric_source) {
          return false;
        }
        const fs = this.fabricSourcesForGarment.find(
          (el) => el.id === this.fabric3.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasFabSupplierRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabSupplierRequired;
      },
      supplierLabel() {
        return `Supplier ${this.hasFabSupplierRequired ? '*' : ''}`;
      },
      hasFabCollectionRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollectionRequired;
      },
      collectionLabel() {
        return `Collection ${this.hasFabCollectionRequired ? '*' : ''}`;
      },
      hasFabNumberRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabNumberRequired;
      },
      fabNumberLabel() {
        return `Fabric # ${this.hasFabNumberRequired ? '*' : ''}`;
      },
      hasFabDescRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabDescRequired;
      },
      fabDescLabel() {
        return `Description ${this.hasFabDescRequired ? '*' : ''}`;
      },
      hasFabCompositionRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCompositionRequired;
      },
      fabCompositionLabel() {
        return `Composition ${this.hasFabCompositionRequired ? '*' : ''}`;
      },
      hasFabLengthRequired1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType === 0
        ) {
          const fs = this.fabricSourcesForGarment.find(
            (el) => el.id === this.fabric.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel1() {
        return `Length ${this.hasFabLengthRequired1 ? '*' : ''}`;
      },
      hasFabLengthRequired2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric2.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType == 0
        ) {
          const fs = this.fabricSourcesForGarment.find(
            (el) => el.id === this.fabric2.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel2() {
        return `Length ${this.hasFabLengthRequired2 ? '*' : ''}`;
      },
      hasFabLengthRequired3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric3.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType == 0
        ) {
          const fs = this.fabricSourcesForGarment.find(
            (el) => el.id === this.fabric3.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel3() {
        return `Length ${this.hasFabLengthRequired3 ? '*' : ''}`;
      },
      hasSupplier() {
        return (
          this.garment.hasCMTFabrics ||
          this.garment.hasManufacturerOrderedFabrics
        );
      },
      stockFabricSources() {
        return this.fabricSourcesForGarment.filter(
          (el) => el.isStockFabric === true
        );
      },
      manuFabricSources() {
        return this.fabricSourcesForGarment.filter(
          (el) => el.isStockFabric === 2
        );
      },
      nonStockFabricSources() {
        return this.fabricSourcesForGarment.filter((el) => !el.isStockFabric);
      },
      fabricSourceMenuItems() {
        const stockFs = [...this.stockFabricSources];
        const manuFs = [...this.manuFabricSources];
        const nonStockFs = [...this.nonStockFabricSources];
        if (stockFs.length) {
          stockFs.unshift({ id: -1, name: 'Mfr Supplied' });
        }
        if (manuFs.length) {
          manuFs.unshift({ id: -2, name: 'Mfr Ordered' });
        }
        if (nonStockFs.length) {
          nonStockFs.unshift({ id: -3, name: 'CMT Order Required' });
        }
        return [...stockFs, ...manuFs, ...nonStockFs];
      },
      activeProfileIds() {
        return (this.garment.activeProfileIds || '').split(',').map(Number);
      },
    },
    watch: {
      styleIconState(newVal, oldVal) {
        if (!this._pulseReady) return;
        if (newVal !== oldVal && (newVal === 'success' || newVal === 'error')) {
          this.stylePulse = newVal;
          clearTimeout(this._stylePulseTimer);
          this._stylePulseTimer = setTimeout(() => {
            this.stylePulse = null;
          }, 1500);
        }
      },
      measureIconState(newVal, oldVal) {
        if (!this._pulseReady) return;
        if (newVal !== oldVal && (newVal === 'success' || newVal === 'error')) {
          this.measurePulse = newVal;
          clearTimeout(this._measurePulseTimer);
          this._measurePulseTimer = setTimeout(() => {
            this.measurePulse = null;
          }, 1500);
        }
      },
      defaultFormatDate(value) {
        this.expectedBy = this.formatDate(value);
      },
      defaultFormatDate1(value) {
        this.estShippingDate = this.formatDate(value);
      },
      defaultFormatDate2(value) {
        this.orderConfirmDate = this.formatDate(value);
      },
      defaultRetailerDate(value) {
        this.retNeedBy = this.formatDate(value);
      },
      expectedBy(val) {
        if (!val) {
          this.defaultFormatDate = '';
        } else if (val && this.$refs.expectedBymenu) {
          this.$refs.expectedBymenu.save(val);
        }
      },
      retNeedBy(val) {
        if (!val) {
          this.defaultRetailerDate = '';
        } else if (val && this.$refs.retNeedBymenu) {
          this.$refs.retNeedBymenu.save(val);
        }
      },
      estShippingDate(val) {
        if (!val) {
          this.defaultFormatDate1 = '';
        } else if (val && this.$refs.estShippingDateMenu) {
          this.$refs.estShippingDateMenu.save(val);
        }
      },
      orderConfirmDate(val) {
        if (!val) {
          this.defaultFormatDate2 = '';
        } else if (val && this.$refs.orderConfirmDateMenu) {
          this.$refs.orderConfirmDateMenu.save(val);
        }
      },
      fabricInfoMenu(val) {
        if (val) {
          // Load fabric data on-demand when menu opens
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
        fetchGarmentsCount: 'fetchGarmentsCount',
        handleImgUpload: 'measurement/handleImgUpload',
      }),
      ...mapMutations({
        updateCustomerToStore: 'customer/SET_CUSTOMER',
      }),
      isGarmentShowBasted,
      isGarmentNotShowBasted,
      onPriceInput(val) {
        const digits = String(val ?? '').replace(/\D/g, '');
        this.priceDigits = digits.replace(/^0+/, '');
        this.$emit('update:price', {
          id: this.garment.id,
          cents: parseInt(this.priceDigits, 10) || 0,
        });
      },
      async savePriceToBackend() {
        const cents = parseInt(this.priceDigits, 10) || 0;
        try {
          await this.$http.put(`/garment/price/${this.garment.id}`, {
            price: cents,
          });
        } catch (e) {
          // silent
        }
      },
      handleOpenDuplicateModalClicked(garment) {
        if (this.isOlderThan30Days) {
          this.$refs.dialogOldOrderWarning.open({
            type: 'OPEN_DUPLICATE_MODAL',
            garment,
          });
        } else {
          this.openDuplicateModal(garment);
        }
      },
      continueOldOrderWarning(params) {
        if (params.type === 'OPEN_DUPLICATE_MODAL') {
          this.openDuplicateModal(params.garment);
        }
      },
      handleFabricNumberInput(value, index) {
        const el = this.$refs[`fabric${index}Number`].$refs.input;
        const sel = el.selectionStart;
        const upperValue = value.toUpperCase();

        if (index === 1) {
          this.fabric.fabric_number = upperValue;
        } else if (index === 2) {
          this.fabric2.fabric_number = upperValue;
        } else if (index === 3) {
          this.fabric3.fabric_number = upperValue;
        }
        this.$nextTick(() => {
          el.setSelectionRange(sel, sel);
        });
      },
      openGarmentStatusTimeline() {
        const { garment, order } = this;

        this.$refs.garmentStatusTimeline.open(
          garment.id,
          garment.submittedUser,
          garment.createdBy,
          order && order.customer
            ? `${order.customer.firstName} ${order.customer.lastName}`
            : '',
          garment.garmentType,
          garment.garmentImage,
          garment.garmentNumber,
          garment.form &&
            garment.form.manufacturer &&
            garment.form.manufacturer.showName,
          garment.garmentStatus
        );
      },
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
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
      openFabricImage2() {
        this.$refs.fabricImageModal2.open();
      },
      closeGarmentInfo() {
        this.garmentInfoMenu = false;
      },
      closeFabricInfo() {
        this.fabricInfoMenu = false;
      },
      async updateGarmentInfo() {
        const payload = {
          status: this.garment.garmentStatus,
          data: [],
        };
        for (const [key, value] of Object.entries(this.garmentInfoData)) {
          let obj = { id: '', value: '', garmentId: this.garment.id };

          switch (key) {
            case 'priority':
              obj.id = value;
              obj.value = this.priority ? 'Rush' : 'Standard';
              break;
            case 'garment_number':
              obj.id = value;
              obj.value = this.garmentNumber;
              break;
            case 'last_order':
              obj.id = value;
              obj.value = this.previousOrder;
              break;
            case 'expectedBy':
              obj.id = value;
              obj.value = this.expectedBy;
              break;
          }

          payload.data.push(obj);
        }

        payload.data.push({
          id: -1,
          value: this.estShippingDate,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -2,
          value: this.shipToClient,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -3,
          value: this.mfrRef,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -4,
          value: this.orderConfirmNumber,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -5,
          value: this.orderConfirmDate,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -6,
          value: this.remake,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -7,
          value: this.garment.isTryonFitting,
          garmentId: this.garment.id,
        });
        payload.data.push({
          id: -8,
          value: this.retNeedBy,
          garmentId: this.garment.id,
        });

        try {
          await this.$http.post('/garment/designFields/add', payload);

          if (this.hasSaleType) {
            await this.$http.put(`/garment/saleType/${this.garment.id}`, {
              orderType: this.garment.orderType,
              saleType: this.garment.saleType,
            });
          }

          this.garment.garmentNumber = this.garmentNumber;
          this.garment.priority = this.priority ? 'rush' : 'standard';
          this.garment.expected_by = this.expectedBy;
          this.garment.retNeedByDate = this.retNeedBy;
          this.garment.last_order = this.previousOrder;
          this.garment.shipToClient = this.shipToClient;
          this.garment.remake = this.remake;
          this.garment.estShippingDate = this.estShippingDate;
          this.garment.mfrRef = this.mfrRef;
          this.garment.orderConfirmNumber = this.orderConfirmNumber;
          this.garment.orderConfirmDate = this.orderConfirmDate;

          const obj = { message: 'Order info updated', color: 'success' };
          this.$root.openSnackbar(obj);
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }

        this.closeGarmentInfo();
      },

      async updateFabricInfo() {
        let isStockFabric = false;
        if (typeof this.fabric.fabric_source === 'string') {
          isStockFabric = (this.fabric.fabric_source || '').includes('#stock');
        }
        const payload = {
          first: {
            status: this.garment.garmentStatus,
            isStockFabric,
            data: [
              {
                garmentId: this.garment.id,
                name: 'source',
                value: isStockFabric
                  ? +this.fabric.fabric_source.split('#')[0]
                  : this.fabric.fabric_source,
              },
              {
                garmentId: this.garment.id,
                name: 'collection',
                value: this.fabric.fabric_collection,
              },
              {
                garmentId: this.garment.id,
                name: 'fabric number',
                value: this.fabric.fabric_number,
              },
              {
                garmentId: this.garment.id,
                name: 'description',
                value: this.fabric.fabric_description,
              },
              {
                garmentId: this.garment.id,
                name: 'composition',
                value: this.fabric.fabric_composition,
              },
              {
                garmentId: this.garment.id,
                name: 'fabric length',
                value: this.fabric.fabric_length,
              },
            ],
          },
          second: null,
          third: null,
        };

        if (this.secondFabric && this.fabric2.fabric_source) {
          payload.second = { ...this.fabric2 };
          if (typeof this.fabric2.fabric_source === 'string') {
            payload.second.isStockFabric = (
              this.fabric2.fabric_source || ''
            ).includes('#stock');
            if (payload.second.isStockFabric) {
              payload.second.fabric_source =
                +this.fabric2.fabric_source.split('#')[0];
            }
          } else {
            payload.second.isStockFabric = false;
          }
        }
        if (this.thirdFabric && this.fabric3.fabric_source) {
          payload.third = { ...this.fabric3 };
          if (typeof this.fabric3.fabric_source === 'string') {
            payload.third.isStockFabric = (
              this.fabric3.fabric_source || ''
            ).includes('#stock');
            if (payload.third.isStockFabric) {
              payload.third.fabric_source =
                +this.fabric3.fabric_source.split('#')[0];
            }
          } else {
            payload.third.isStockFabric = false;
          }
        }
        try {
          await this.$http.post(
            'garment/designFields/fabric/' + this.garment.id,
            payload
          );
          const obj = {
            message: 'Fabric info updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
          this.closeFabricInfo();
          this.$emit('updateCard');
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async removeItem() {
        this.loading = true;
        try {
          const resp = await this.$http.delete(`/garment/${this.garment.id}`);
          this.$emit('delete', this.garment.id);

          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          this.$root.openSnackbar(obj);
          this.loading = false;
          this.$refs.removeModal.cancel();
          this.fetchGarmentsCount(this.storeId);
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },

      async openReviewLock(item) {
        const vm = this;
        const garmentStatus = vm.garment.garmentStatus;

        if (garmentStatus === 'locked') {
          const manufacturerID =
            item.form && item.form.manufacturer
              ? item.form.manufacturer.id
              : item.manufacturerId;
          const data = await vm.getFieldsData({ id: manufacturerID });
          vm.viewReport = data;
        } else {
          const data = await vm.getFieldsData(item.form.manufacturer);
          vm.fields = data;
          vm.gtfsData = await vm.getGTFS();
        }

        if (vm.ReviewLockParam.openModal) {
          await new Promise((resolve) => {
            setTimeout(async () => {
              await vm.$refs.reviewAndLock.open();
              resolve();
            }, 0);
          });
        } else {
          if (vm.ReviewLockParam.action === 'download') {
            vm.$refs.downloadPdfSnack.open();
            vm.$refs.reviewAndLock.print('orderCard'); //HERE
          } else if (vm.ReviewLockParam.action === 'downloadExcel') {
            vm.$refs.downloadPdfSnack.open();
            vm.$refs.reviewAndLock.downloadExcel();
          } else if (vm.ReviewLockParam.action === 'lock') {
            const reviewAndLock = vm.$refs.reviewAndLock;

            await reviewAndLock.setBackBookendDesign();
            await reviewAndLock.setItemGI();
            await reviewAndLock.setFabricAndButton();
            await reviewAndLock.setItemMeasurementBasicInfo();
            await reviewAndLock.setUserGeneratedFormFields();
            await reviewAndLock.setBackBookendMeasurements();

            await new Promise((resolve) => {
              setTimeout(async () => {
                await reviewAndLock.lockGarment('orderCard');
                resolve();
              }, 0);
            });
          }
        }
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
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
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async openEditDesignModal(item) {
        const vm = this;
        vm.loadingEDModal = true;
        vm.styleLoading = true;
        try {
          await vm.getTrimmingLibraries(
            item?.form?.manufacturer?.hasManagedForms
          );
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
                    if (mapel.inputType === 'MULTI_SELECT') {
                      const filteredArr = [];
                      let gtfselArray;
                      if (gtfsel.value.charAt(0) === '[') {
                        gtfselArray = JSON.parse(gtfsel.value);
                      } else {
                        gtfselArray = gtfsel.value.split(',');
                      }
                      if (gtfselArray[0].value) {
                        gtfselArray.forEach((element) => {
                          filteredArr.push(element.value);
                        });
                      } else {
                        gtfselArray.forEach((element) => {
                          const getVal = element.split('->');
                          filteredArr.push(getVal[0]);
                        });
                      }
                      let selectedArray = [];
                      mapel.options.forEach((optionsel, i) => {
                        const valFound = filteredArr.find(
                          (str) => str === optionsel.value
                        );
                        if (valFound) {
                          selectedArray.push(optionsel.id);
                        }
                      });
                      mapel['selected'] = selectedArray;
                      parseWriteInContentForMultiSelect(mapel, gtfsel);
                    } else if (
                      mapel.inputType === 'SINGLE_SELECT' &&
                      gtfsel.value
                    ) {
                      mapel.options = this.expandTrimmingLibraries(
                        mapel.options,
                        this.trimmingLibraries
                      );
                      const gtfselArray = gtfsel.value.split('->');
                      let selectedArray = [];
                      mapel.options.forEach((optionsel, i) => {
                        const valFound = gtfselArray.find(
                          (str) => str === optionsel.value
                        );
                        if (valFound) {
                          selectedArray.push(optionsel.id);
                        }
                      });
                      mapel['selected'] = selectedArray[0];
                      mapel['writeInContent'] = gtfsel.writeInContent;
                      if (selectedArray.length > 0) {
                        const selectedOption = mapel.options.find(
                          (option) => option.id === selectedArray[0]
                        );
                        selectedOption.writeInContent = gtfsel.writeInContent;
                      }
                    } else if (
                      mapel.inputType === 'TRIMMING_LIBRARY' &&
                      gtfsel.value
                    ) {
                      const gtfselArray = gtfsel.value.split('->');
                      let selectedArray = [];
                      mapel.libraryOptions.forEach((optionsel, i) => {
                        const valFound = gtfselArray.find(
                          (str) => Number(str) === optionsel.id
                        );
                        if (valFound) {
                          selectedArray.push(optionsel.id);
                        }
                      });
                      mapel['selected'] = selectedArray[0];
                      mapel['writeInContent'] = gtfsel.writeInContent;
                      if (selectedArray.length > 0) {
                        const selectedOption = mapel.libraryOptions.find(
                          (option) => option.id === selectedArray[0]
                        );
                        selectedOption.writeInContent = gtfsel.writeInContent;
                      }
                    } else {
                      mapel['selected'] = gtfsel.value;
                    }
                    mapel['gtfsId'] = gtfsel.id;
                    mapel['isReadonlyField'] = gtfsel.isReadonlyField;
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
              for (const iterator of data.compositeGarmentType
                .garmentTypeData) {
                if (!iterator.childFields) continue;
                iterator.childFields.map((mapel) => {
                  gtfs.forEach((gtfsel) => {
                    if (gtfsel.fieldId === mapel.id) {
                      if (mapel.inputType === 'MULTI_SELECT') {
                        const filteredArr = [];
                        let gtfselArray;
                        if (gtfsel.value.charAt(0) === '[') {
                          gtfselArray = JSON.parse(gtfsel.value);
                        } else {
                          gtfselArray = gtfsel.value.split(',');
                        }
                        if (gtfselArray[0].value) {
                          gtfselArray.forEach((element) => {
                            filteredArr.push(element.value);
                          });
                        } else {
                          gtfselArray.forEach((element) => {
                            const getVal = element.split('->');
                            filteredArr.push(getVal[0]);
                          });
                        }
                        let selectedArray = [];
                        (mapel.options || []).forEach((optionsel, i) => {
                          const valFound = filteredArr.find(
                            (str) => str === optionsel.value
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel['selected'] = selectedArray;
                        parseWriteInContentForMultiSelect(mapel, gtfsel);
                      } else if (mapel.inputType === 'SINGLE_SELECT') {
                        mapel.options = this.expandTrimmingLibraries(
                          mapel.options || [],
                          this.trimmingLibraries
                        );
                        const gtfselArray = gtfsel.value.split('->');
                        let selectedArray = [];
                        (mapel.options || []).forEach((optionsel, i) => {
                          const valFound = gtfselArray.find(
                            (str) => str === optionsel.value
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel['selected'] = selectedArray[0];
                        mapel['writeInContent'] = gtfsel.writeInContent;
                        if (selectedArray.length > 0) {
                          const selectedOption = (mapel.options || []).find(
                            (option) => option.id == selectedArray[0]
                          );
                          if (selectedOption) {
                            selectedOption.writeInContent =
                              gtfsel.writeInContent;
                          }
                        }
                      } else if (mapel.inputType === 'TRIMMING_LIBRARY') {
                        const gtfselArray = gtfsel.value.split('->');
                        let selectedArray = [];
                        (mapel.libraryOptions || []).forEach((optionsel, i) => {
                          const valFound = gtfselArray.find(
                            (str) => Number(str) === optionsel.id
                          );
                          if (valFound) {
                            selectedArray.push(optionsel.id);
                          }
                        });
                        mapel['selected'] = selectedArray[0];
                        mapel['writeInContent'] = gtfsel.writeInContent;
                        if (selectedArray.length > 0) {
                          const selectedOption = (
                            mapel.libraryOptions || []
                          ).find((option) => option.id == selectedArray[0]);
                          if (selectedOption) {
                            selectedOption.writeInContent =
                              gtfsel.writeInContent;
                          }
                        }
                      } else {
                        mapel['selected'] = gtfsel.value;
                      }
                      mapel['gtfsId'] = gtfsel.id;
                      mapel['isReadonlyField'] = gtfsel.isReadonlyField;
                      return mapel;
                    }
                  });
                });
              }
            }
          }
          // Expand trimming library options for all SINGLE_SELECT fields,
          // including those with no existing saved value (not covered by the GTFS loop above).
          const allChildFields = [
            ...(data.garmentType?.childFields || []),
            ...(data.compositeGarmentType?.garmentTypeData?.flatMap(
              (gt) => gt.childFields || []
            ) || []),
          ];
          allChildFields.forEach((mapel) => {
            if (mapel.inputType === 'SINGLE_SELECT') {
              mapel.options = this.expandTrimmingLibraries(
                mapel.options,
                this.trimmingLibraries
              );
            }
          });

          setTimeout(() => {
            vm.$refs.editDesign.open(vm.garment.form.manufacturer.id);
          }, 0);
        } catch (error) {
          console.error('error', error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingEDModal = false;
        setTimeout(() => {
          vm.styleLoading = false;
        }, 1000);
      },
      close() {
        this.$emit('closeEditDesign');
      },
      async getTrimmingLibraries(params) {
        const vm = this;
        let payload;
        if (vm.garment?.form && vm.garment?.form?.manufacturer) {
          payload = {
            manufacturerId: vm.garment.form.manufacturer.id,
          };
        } else if (
          this.garment.garmentStatus === 'locked' &&
          this.garment.lockedData
        ) {
          payload = {
            manufacturerId: vm.garment?.manufacturerId,
          };
        }

        if (!params) {
          payload.storeId = vm.storeId;
        }
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      handleEditMeasurementsPrompt(item) {
        this.openEMModal(this.garment, item);
      },
      handleEditMeasurements(item, bSave = false) {
        this.editMasterMeasurements(item, bSave);
      },
      async handleMeasurementStatusCheck(modalStatus) {
        if (modalStatus !== this.garment.statusMeasurement) {
          try {
            await this.$http.post(
              `garment/save-measurement/${this.garment.id}`
            );
            this.$emit('updateCards');
          } catch (error) {
            console.error(error);
          }
        }
      },
      async handleReviewAndLock() {
        const vm = this;
        vm.loadingRLModal = true;
        try {
          await this.$http.post(`garment/lock-multiple`, {
            custId: vm.ongoingCustomer.id,
            storeId: vm.storeId,
            garments: [this.garment.id],
            createdBy: this.$auth.user.picture,
          });

          const obj = {
            message: 'Garment locked',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.lockPromptModal.close();
          vm.isLockLoading = false;
          vm.isSubmitPromptModalLoading = false;
          vm.$refs.submitPromptModal.close();
          vm.$refs.reviewAndLock.close();
          vm.$emit('reviewed', vm.garment.id);
          vm.$set(vm.garment, ['garmentStatus'], 'locked');
          vm.loadingRLModal = false;
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.lockPromptModal.close();
          vm.isLockLoading = false;
          vm.isSubmitPromptModalLoading = false;
          vm.$refs.submitPromptModal.close();
          if (vm.$refs.reviewAndLock) {
            vm.$refs.reviewAndLock.closeLockModal();
          }
          vm.loadingRLModal = false;
        }
      },
      async saveIndividual(item) {
        const vm = this;
        if (!item) return;
        const formEl = item.val;
        const itemEl = item.res;
        vm.linearLoading++;
        let payload = [];
        //check for composite
        let garmentTypeId = null;
        if (formEl.isTopField) {
          garmentTypeId = null;
        } else if (this.MMformData.compositeGarmentType && itemEl.garmentType) {
          garmentTypeId = itemEl.garmentType.id;
        } else if (itemEl.garmentType) {
          garmentTypeId = itemEl.garmentType.id;
        }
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
              option.id === formEl.selected || option.value === formEl.selected
          );
          if (selectedOption) {
            obj['value'] = selectedOption.mfCode
              ? `${selectedOption.value}->${selectedOption.mfCode}`
              : selectedOption.value.toString();
            obj['writeInContent'] = selectedOption.writeInContent || '';
            if (selectedOption.itemType === 'WRITE_IN') {
              obj['isWriteInContentField'] = true;
            }
          } else {
            console.warn('selectedOption is not exist');
          }
        } else if (
          formEl.inputType === 'TRIMMING_LIBRARY' &&
          (formEl.selected || formEl.selected === 0)
        ) {
          const selectedOption = formEl.libraryOptions.find(
            (option) => option.id === formEl.selected
          );
          if (selectedOption) {
            obj['value'] = selectedOption.mfCode
              ? `${formEl.selected}->${selectedOption.mfCode}`
              : formEl.selected.toString();
            obj['writeInContent'] = selectedOption.writeInContent || '';
            if (selectedOption.itemType === 'WRITE_IN') {
              obj['isWriteInContentField'] = true;
            }
          } else {
            console.warn('selectedOption is not exist');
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
              (option) => option.id === i || option.value == i
            );
            if (selectedOption && selectedOption.mfCode) {
              value = `${selectedOption.value}->${selectedOption.mfCode}`;
            } else if (selectedOption && selectedOption.value) {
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
            console.error(error);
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
      async editMasterMeasurements(item, bSave = false) {
        const vm = this;
        if (!bSave) {
          vm.loadingEMModal = true;
        }
        let payload = [];
        for (const itemEl of item) {
          const itemGarmentTypeId = itemEl.garmentType
            ? itemEl.garmentType.id
            : null;
          const manufactureId = itemEl.manufacturer
            ? itemEl.manufacturer.id
            : null;
          const customerId = this.ongoingCustomer.id;
          for (const formEl of itemEl.form) {
            const garmentTypeId = formEl.isTopField ? null : itemGarmentTypeId;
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
                obj.writeInContent = selectedOption.writeInContent || '';
                if (selectedOption.itemType === 'WRITE_IN') {
                  obj.isWriteInContentField = true;
                }
              }
            } else if (
              formEl.inputType === 'TRIMMING_LIBRARY' &&
              (formEl.selected || formEl.selected === 0)
            ) {
              const selectedOption = formEl.libraryOptions.find(
                (option) =>
                  option.id === formEl.selected ||
                  option.displayOrder === formEl.selected
              );
              if (selectedOption) {
                obj.value = selectedOption.mfCode
                  ? `${selectedOption.id}->${selectedOption.mfCode}`
                  : selectedOption.id.toString();
                obj.writeInContent = selectedOption.writeInContent || '';
                if (selectedOption.itemType === 'WRITE_IN') {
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
                  (option) => option.id === i
                );
                if (selectedOption && selectedOption.mfCode) {
                  value = `${selectedOption.value}->${selectedOption.mfCode}`;
                } else if (selectedOption && selectedOption.value) {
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
              }
              await vm.$http.post(`garment/save-measurement/${vm.garment.id}`);
              vm.$root.openSnackbar(obj);
              vm.$refs.addMeasurementsModal.close();
              vm.loadingEMModal = false;
            }
          } catch (error) {
            console.error(error);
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
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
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
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async openEMModal(item, emFor, bLinked) {
        const vm = this;
        vm.measureLoading = true;
        vm.getTrimmingLibraries(item?.form?.manufacturer?.hasManagedForms);
        const gtfs = await vm.getGTFS();
        const data = await vm.getFieldsData(item.form.manufacturer);
        vm.fetchMeasurementTemplates(item.form.manufacturer);
        vm.MMformData = data;
        try {
          const resp = await vm.$http.get(
            `measurement/master/garment/${vm.ongoingCustomer.id}/${vm.storeId}/${vm.garment.id}`
          );
          const respMeasureSection = await vm.$http.post(
            `/customers/measurement-section/${vm.ongoingCustomer.id}`,
            {
              garmentId: item.id,
            }
          );

          const { forms, customerMeasurementSections } =
            respMeasureSection.data;
          const mastermeasurement = resp.data;
          if (item && Object.keys(item).length && data && data.garmentType) {
            const { manufacturer } = item.form;
            let cfArray = [];
            let obj = {};
            obj['form'] = data.garmentType.childFields
              .filter((el) => el.type === 'MEASUREMENT')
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
                  if (inputType === 'MULTI_SELECT') {
                    ele.selected = vm.setValueMultiselectID(item);
                    ele.gtfsId = item.gtfs.id;
                    parseWriteInContentForMultiSelect(ele, item.gtfs);
                  } else if (inputType === 'SINGLE_SELECT') {
                    item.field.options = this.expandTrimmingLibraries(
                      item.field.options,
                      this.trimmingLibraries
                    );
                    ele.selected = vm.setValueSingleselectID(item);
                    ele.gtfsId = item.gtfs.id;
                    ele.writeInContent = item.gtfs.writeInContent;
                    if (typeof ele.selected === 'number' && ele.selected >= 0) {
                      const selectedOption = ele.options.find(
                        (option) =>
                          option.id === ele.selected ||
                          option.displayOrder === ele.selected
                      );
                      if (item.gtfs.writeInContent && selectedOption) {
                        selectedOption.writeInContent =
                          item.gtfs.writeInContent;
                      }
                    }
                  } else if (inputType === 'TRIMMING_LIBRARY') {
                    ele.selected = vm.setValueTrimmingLibrarySelectID(item);
                    ele.gtfsId = item.gtfs.id;
                    ele.writeInContent = item.gtfs.writeInContent;
                    if (typeof ele.selected === 'number' && ele.selected >= 0) {
                      const selectedOption = ele.libraryOptions.find(
                        (option) => option.id === ele.selected
                      );
                      selectedOption.writeInContent = item.gtfs.writeInContent;
                    }
                  } else {
                    ele.gtfsId = item.gtfs.id;
                    ele.selected = item.gtfs.value;
                  }
                  ele.isReadonlyField = item.gtfs.isReadonlyField;
                }
                return ele;
              });
            obj['manufacturer'] = item.form.manufacturer;
            obj['name'] = data.garmentType.name;
            obj['garmentId'] = item.id;
            obj['emFor'] = emFor;
            obj['garmentType'] = data.garmentType;
            obj['sections'] = [];
            obj['formObj'] = forms.find((form) => form.id === item.form.id);
            obj['measurementSection'] = customerMeasurementSections.find(
              (mSection) =>
                mSection.parentGarmentType.id === data.garmentType.id &&
                mSection.manufacturer.id === item.form.manufacturer.id
            );
            cfArray.push(obj);
            vm.childFields = cfArray;
            if (emFor === 'master-set') {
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
              //     }
              //     return mapel;
              //   });
              // });
              vm.childFields = vm.mBookendTop.concat(
                vm.childFields
                // vm.mBookendBottom
              );
            }

            if (!bLinked) {
              setTimeout(() => {
                vm.$refs.addMeasurementsModal.open(
                  vm.garment.showManuCode,
                  vm.manuId
                );
              }, 0);
            } else {
              setTimeout(() => {
                vm.$refs.addMeasurementsModal.checkMeasurementSections();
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
              obj['form'] = (element.childFields || [])
                .filter((el) => el.type === 'MEASUREMENT')
                .map((ele) => {
                  let item = null;
                  if (vm.garment.statusMeasurement !== 'MODIFIED') {
                    item = mastermeasurement.find(
                      (elem) =>
                        elem.gtfs.fieldId === ele.id &&
                        elem.manufacturer &&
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
                    if (inputType === 'MULTI_SELECT') {
                      ele.selected = vm.setValueMultiselectID(item);
                      ele.gtfsId = item.gtfs.id;
                    } else if (inputType === 'SINGLE_SELECT') {
                      item.field.options = this.expandTrimmingLibraries(
                        item.field.options,
                        this.trimmingLibraries
                      );
                      ele.selected = vm.setValueSingleselectID(item);
                      ele.gtfsId = item.gtfs.id;
                    } else if (inputType === 'TRIMMING_LIBRARY') {
                      ele.selected = vm.setValueTrimmingLibrarySelectID(item);
                      ele.gtfsId = item.gtfs.id;
                    } else {
                      ele.selected = item.gtfs.value;
                      ele.gtfsId = item.gtfs.id;
                    }
                    ele.isReadonlyField = item.gtfs.isReadonlyField;
                  }
                  return ele;
                });
              obj['manufacturer'] = item.form.manufacturer;
              obj['name'] = item.value ? item.value[0] : element.name;
              obj['garmentId'] = item.id;
              obj['emFor'] = emFor;
              obj['garmentType'] = element;
              obj['sections'] = [];
              obj['formObj'] = forms.find(
                (form) =>
                  form.garmentType.id === element.id &&
                  form.manufacturer.id === item.form.manufacturer.id
              );
              obj['measurementSection'] = customerMeasurementSections.find(
                (mSection) =>
                  mSection.parentGarmentType.id === element.id &&
                  mSection.manufacturer.id === item.form.manufacturer.id
              );
              cfArray.push(obj);
            });
            vm.childFields = cfArray;
            if (emFor === 'master-set') {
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
              //     }
              //     return mapel;
              //   });
              // });
              vm.childFields = vm.mBookendTop.concat(
                vm.childFields
                // vm.mBookendBottom
              );
            }

            if (!bLinked) {
              setTimeout(() => {
                vm.$refs.addMeasurementsModal.open(true, vm.manuId);
              }, 0);
            } else {
              setTimeout(() => {
                vm.$refs.addMeasurementsModal.checkMeasurementSections();
              }, 0);
            }
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        setTimeout(() => {
          vm.measureLoading = false;
        }, 1000);
      },
      async viewForm(param) {
        this.isPreviewLoading = true;
        await this.fetchFabricSourceInfo();
        this.ReviewLockParam = {
          openModal: true,
          action: 'viewForm',
        };
        await this.openReviewLock(param);
        this.isPreviewLoading = false;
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
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.$emit('updateOngoingCustomer');
      },
      downloadPdf(param) {
        this.ReviewLockParam = {
          openModal: false,
          action: 'download',
        };
        this.openReviewLock(param);
      },
      downloadExcel(param) {
        this.ReviewLockParam = {
          openModal: false,
          action: 'downloadExcel',
        };
        this.openReviewLock(param);
      },
      async submitGarment() {
        this.isSubmitPromptModalLoading = true;
        try {
          if (this.curStatusRef) {
            await this.curStatusRef.selectUpdateStatus();
            await this.lockGarment();
          }
        } catch (error) {
          console.error(error);
          this.isSubmitPromptModalLoading = false;
          this.$refs.submitPromptModal.close();
        }
      },
      async lockGarment() {
        this.isLockLoading = true;
        this.ReviewLockParam = {
          openModal: false,
          action: 'lock',
        };
        await this.openReviewLock(this.garment);
      },
      closeDownloadModal() {
        this.$refs.downloadPdfSnack.close();
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      async getGarmentIds() {
        const vm = this;
        vm.loadingGarmentInfo = true;
        vm.garmentNumber = vm.garment.garmentNumber;
        vm.previousOrder = vm.garment.last_order;
        vm.expectedBy = vm.garment.expected_by;
        vm.retNeedBy = vm.garment.retNeedByDate;
        vm.priority = vm.garment.priority === 'rush' ? true : false;
        vm.estShippingDate = vm.garment.estShippingDate;
        vm.shipToClient = vm.garment.shipToClient;
        vm.remake = vm.garment.remake;
        vm.mfrRef = vm.garment.mfrRef;
        vm.orderConfirmNumber = vm.garment.orderConfirmNumber;
        vm.orderConfirmDate = vm.garment.orderConfirmDate;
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
            console.error(error);
            const obj = {
              message: `${
                error.response?.statusText ?? 'Something went wrong'
              }`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
        vm.loadingGarmentInfo = false;
      },
      // function to open duplicate modal for multiple
      openDuplicateModal(param) {
        this.$refs.duplicateModal.open(param);
      },
      async duplicateGarments(param) {
        const vm = this;
        if (!param.data.form) {
          const obj = {
            message: 'Action not supported',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const payload = {
          garmentId: parseInt(param.data.id),
          orderId: vm.order.id,
          noOfDuplicates: +param.noOfItems,
          cardOrder: param.data.cardOrder,
          isDifferentFabric: param.isDifferentFabric,
        };
        if (param.garmentTypeId) {
          payload.garmentTypeId = param.garmentTypeId;
        }
        try {
          const resp = await this.$http.post('/garment/duplicate', payload);
          if (resp.data === 'action not supported') {
            const obj = {
              message: 'Action not supported',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return;
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.$emit('updateCard');
      },
      getStatus(workflowStatus) {
        let status = garmentStatuses.find(
          (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
        );
        if (!status) {
          const orderStatus = orderStatuses.find(
            (o) => o.name.toUpperCase() === workflowStatus.toUpperCase()
          );
          if (orderStatus) {
            status = { ...orderStatus };
            status.name = convertSpecialStatus(status.name);
          } else {
            return { ...invalidStatus };
          }
        }
        return status;
      },
      // getColor(workflowStatus) {
      //   let status = garmentStatuses.find(
      //     (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
      //   );
      //   if (!status) {
      //     return "#333333";
      //   }
      //   return status.color;
      // },
      // getIcon(workflowStatus) {
      //   let status = garmentStatuses.find(
      //     (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
      //   );
      //   if (!status) {
      //     return "";
      //   }
      //   return status.icon;
      // },
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      fetchData() {
        this.$emit('updateCard', this.garment.id);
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
      async fetchFabricSourceInfo() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${vm.garment.id}`
          );

          const { first, second, third } = resp.data;

          if (first) {
            if (first.isStockFabric) {
              this.fabric.fabric_source = first.id + '#stock';
            } else {
              this.fabric.fabric_source = first.id;
            }
            this.fabric.fabric_unit = first.fabric_unit;
            this.fabric.fabric_image = first.fabric_image;
            this.fabric.fabric_collection = first.fabric_collection;
            this.fabric.fabric_number = first.fabric_number;
            this.fabric.fabric_description = first.fabric_description;
            this.fabric.fabric_composition = first.fabric_composition;
            this.fabric.fabric_length = first.fabric_length;
            this.fabric.fabric_target_unit = first.fabric_target_unit;
            this.fabric.isStockFabric = first.isStockFabric;
          } else {
            this.fabric.fabric_source = 0;
            this.fabric.isStockFabric = false;
          }

          if (second) {
            if (second.isStockFabric) {
              this.fabric2.fabric_source = second.id + '#stock';
            } else {
              this.fabric2.fabric_source = second.id;
            }
            this.fabric2.fabric_unit = second.fabric_unit;
            this.fabric2.fabric_image = second.fabric_image;
            this.fabric2.fabric_collection = second.fabric_collection;
            this.fabric2.fabric_number = second.fabric_number;
            this.fabric2.fabric_description = second.fabric_description;
            this.fabric2.fabric_composition = second.fabric_composition;
            this.fabric2.fabric_length = second.fabric_length;
            this.fabric2.fabric_target_unit = second.fabric_target_unit;
            this.fabric2.isStockFabric = second.isStockFabric;
            this.secondFabric = true;
          } else {
            this.fabric2.fabric_source = 0;
            this.fabric2.fabric_unit = 0;
            this.fabric2.fabric_target_unit = 0;
            this.fabric2.fabric_image = '';
            this.fabric2.fabric_collection = '';
            this.fabric2.fabric_number = '';
            this.fabric2.fabric_description = '';
            this.fabric2.fabric_composition = '';
            this.fabric2.fabric_length = '';
            this.fabric2.isStockFabric = false;
            this.secondFabric = false;
          }

          if (third) {
            if (third.isStockFabric) {
              this.fabric3.fabric_source = third.id + '#stock';
            } else {
              this.fabric3.fabric_source = third.id;
            }
            this.fabric3.fabric_unit = third.fabric_unit;
            this.fabric3.fabric_image = third.fabric_image;
            this.fabric3.fabric_collection = third.fabric_collection;
            this.fabric3.fabric_number = third.fabric_number;
            this.fabric3.fabric_description = third.fabric_description;
            this.fabric3.fabric_composition = third.fabric_composition;
            this.fabric3.fabric_length = third.fabric_length;
            this.fabric3.fabric_target_unit = third.fabric_target_unit;
            this.fabric3.isStockFabric = third.isStockFabric;
            this.thirdFabric = true;
          } else {
            this.fabric3.fabric_source = 0;
            this.fabric3.fabric_unit = 0;
            this.fabric3.fabric_target_unit = 0;
            this.fabric3.fabric_image = '';
            this.fabric3.fabric_collection = '';
            this.fabric3.fabric_number = '';
            this.fabric3.fabric_description = '';
            this.fabric3.fabric_composition = '';
            this.fabric3.fabric_length = '';
            this.fabric3.isStockFabric = false;
            this.thirdFabric = false;
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleFabricSourceChange() {
        let fabricSource = this.fabricSourcesForGarment.find(
          (fs) => fs.id == this.fabric.fabric_source
        );
        if (fabricSource) {
          this.fabric.fabric_unit = fabricSource.unit;
          if (
            this.garment.form.default_quantity != '-1' &&
            !fabricSource.isStockFabric
          ) {
            this.fabric.fabric_length = this.garment.form.default_quantity;
          }
        } else {
          this.fabric.fabric_length = '';
        }
      },
      handleFabricSourceChange2() {
        let fabricSource = this.fabricSourcesForGarment.find(
          (fs) => fs.id == this.fabric2.fabric_source
        );
        if (fabricSource) {
          this.fabric2.fabric_unit = fabricSource.unit;
          // if (this.garment.form.default_quantity != "-1") {
          //   this.fabric2.fabric_length = this.garment.form.default_quantity;
          // }
        } else {
          this.fabric2.fabric_length = '';
        }
      },
      handleFabricSourceChange3() {
        let fabricSource = this.fabricSourcesForGarment.find(
          (fs) => fs.id == this.fabric3.fabric_source
        );
        if (fabricSource) {
          this.fabric3.fabric_unit = fabricSource.unit;
          // if (this.garment.form.default_quantity != "-1") {
          //   this.fabric2.fabric_length = this.garment.form.default_quantity;
          // }
        } else {
          this.fabric3.fabric_length = '';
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
      handleClickPlus3() {
        this.fabric3.fabric_length = formatFabricLength(
          this.fabric3.fabric_length,
          this.fabric3.fabric_unit,
          false
        );
      },
      handleClickMinus3() {
        this.fabric3.fabric_length = formatFabricLength(
          this.fabric3.fabric_length,
          this.fabric3.fabric_unit,
          true
        );
      },
      updateFabricURL(url) {
        if (!url) {
          return '';
        }

        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }
        const dynamicWidth = 'w_400,f_auto,q_auto:eco/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      updateInStockFabricName() {
        const inStockFabric = this.fabricSourcesForGarment[0];
        if (
          inStockFabric &&
          this.garment.form &&
          this.garment.form.manufacturer
        ) {
          inStockFabric.name = this.garment.form.manufacturer.showName;
        }
      },
      handleMenuOpen(v) {
        if (v) {
          this.$refs.garmentStatusList && this.$refs.garmentStatusList.reset();
        }
      },
      endOfManufacturerFabric(item) {
        if (!item.isStockFabric) {
          return false;
        }
        const index = this.fabricSourcesForGarment.indexOf(item);
        if (index == -1) {
          return false;
        }
        const fs = this.fabricSourcesForGarment[index + 1];
        return fs && fs.isStockFabric != item.isStockFabric;
      },
      async updateChildFields() {
        try {
          const resp = await this.$http.get(
            `measurement/master/garment/${this.ongoingCustomer.id}/${this.storeId}/${this.garment.id}`
          );
          const mastermeasurement = resp.data;
          if (!mastermeasurement || !this.childFields.length) return;

          const activeField =
            this.$refs.addMeasurementsModal?.selectedChildElement;

          this.childFields.forEach((gr) => {
            const manufacturer = gr.manufacturer;
            if (!manufacturer) return;
            gr.form.forEach((el) => {
              if (activeField && el === activeField) return;
              const mm = mastermeasurement.find(
                (elem) =>
                  elem.gtfs.fieldId === el.id &&
                  elem.manufacturer &&
                  elem.manufacturer.name === manufacturer.name
              );
              if (!mm) return;
              const { inputType } = mm.field;
              if (inputType === 'MULTI_SELECT') {
                el.selected = this.setValueMultiselectID(mm);
              } else if (inputType === 'SINGLE_SELECT') {
                el.selected = this.setValueSingleselectID(mm);
              } else if (inputType === 'TRIMMING_LIBRARY') {
                el.selected = this.setValueTrimmingLibrarySelectID(mm);
              } else {
                el.selected = mm.gtfs.value;
              }
              el.gtfsId = mm.gtfs.id;
            });
          });
          this.childFields = [...this.childFields];
          this.$refs.addMeasurementsModal?.remountCurrentField?.();
        } catch (e) {
          // silent — field refresh is best-effort
        }
      },
      isShippedGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        return garmentWorkflowStatusHistory.some(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
      },
      handleStatusChange({ ref }) {
        this.curStatusRef = ref;
        this.garment.garmentStatus != 'locked'
          ? this.$refs.submitPromptModal.open()
          : ref.selectUpdateStatus();
      },
      handleCancelGarment({ ref }) {
        this.curStatusRef = ref;
        ref.selectUpdateStatus();
      },
      async cancelGarment() {
        if (this.curStatusRef) {
          this.curStatusRef.selectUpdateStatus();
        }
      },
    },
    filters,
  };
</script>

<style lang="scss" scoped>
  .custom-profile-icon {
    right: 0;
    background: rgb(232 250 255);
    border-radius: 4px;
    color: #468c98 !important;
    padding: 2px;
  }

  .theme--light.v-btn.v-btn--icon {
    color: rgba(0, 0, 0, 0.44);
  }
  .fabric-icon::v-deep {
    .v-icon {
      opacity: 0.44 !important;
    }
    &.v-btn--disabled .v-icon {
      opacity: 0.2 !important;
    }
  }
  .edit-btn::v-deep {
    // border-color: #dadada;
    outline: 1px solid rgba(0, 0, 0, 0.09);

    &:hover {
      &::before {
        opacity: 0.04 !important;
      }
    }
    > .v-btn__content {
      justify-content: flex-start;
      align-content: center;
    }
  }
  .v-card.garment-card::v-deep {
    // outline: thin solid rgba(0, 0, 0, 0.058);
    box-shadow: //default shadow for card
      rgba(50, 50, 93, 0.25) 0px 2px 5px -1px,
      rgba(0, 0, 0, 0.3) 0px 1px 3px -1px !important;

    // &:hover {
    //   outline: thin solid rgba(0, 0, 0, 0.3);
    // }
    > .v-card__text.mfr-number {
      color: rgba(0, 0, 0, 0.46) !important;
    }
  }

  .fabric-gradient {
    position: absolute;
    bottom: 0;
  }
  ::v-deep > .gradient-layer {
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    background: linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.03) 0%,
      rgba(0, 0, 0, 0) 100%
    );
    z-index: 1;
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
        .v-list-item__title {
          padding: 0;
          font-size: 0.875rem;
        }
      }
    }
  }

  // .v-list-item::v-deep {
  //   max-height: 48px;
  // }
  // .card-hover:hover {
  //   box-shadow: 0 0 0 1px #ccc;
  // }
  .handle {
    cursor: move;
    text-shadow: black 0px 1px 0px;
    opacity: 0.7;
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

  // .v-picker::v-deep .v-date-picker-table {
  //   height: auto;
  // }
  .v-card > *:first-child:not(.v-btn):not(.v-chip):not(.v-avatar),
  .v-card > .v-card__progress + *:not(.v-btn):not(.v-chip):not(.v-avatar) {
    border-top-left-radius: $card-border-radius !important;
    border-top-right-radius: $card-border-radius !important;
  }
  .v-card .left-image {
    border-top-left-radius: $card-border-radius !important;
  }
  .v-card .right-image {
    border-top-right-radius: $card-border-radius !important;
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
  .v-ripple__container,
  .v-ripple__container::before,
  .v-ripple__container::after {
    border-radius: 0px !important;
  }
  .button-text {
    margin: 0 0 0 26px;
  }

  .garment-status-icon {
    position: absolute;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    isolation: isolate;

    &::after {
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

    &.pulse-success::after {
      background: rgba(102, 187, 106, 0.75);
      animation: garment-pulse-success 1.5s ease-out forwards;
    }

    &.pulse-error::after {
      background: rgba(239, 83, 80, 0.75);
      animation: garment-pulse-error 1.5s ease-out forwards;
    }
  }

  @keyframes garment-pulse-success {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }

  @keyframes garment-pulse-error {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }
</style>
