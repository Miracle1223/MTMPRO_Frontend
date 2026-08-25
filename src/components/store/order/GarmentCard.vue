<template>
  <v-card
    :id="garment.id"
    class="mx-auto mx-2 garment-card hover-card-outline"
    :class="{
      'garment-row-card': isRowLayout,
      'panel-shadow': !isRowLayout,
    }"
    :flat="isRowLayout"
  >
    <!-- Row layout - list presentation used by the order detail page. -->
    <template v-if="isRowLayout">
      <div class="garment-row">
        <!-- Ret. need by is edited in the Edit Info drawer, not on the row.
             When a date is set it shows here so the commitment is still
             visible at a glance; rows without one lose the space entirely. -->
        <div
          v-if="
            isRush ||
            isRemake ||
            shipToClient ||
            showTryonFitting ||
            garment.retNeedByDate ||
            garment.expected_by
          "
          class="row-needby"
        >
          <!-- The three status markers, labelled rather than icon-only, so the
               row states itself without a tooltip. This layout drops the
               StatusIcons strip entirely and shows them here instead; rush is
               always first because it governs everything else on the row. -->
          <!-- Icons carry no colour prop: they inherit the chip's, so each
               flag has one colour to change rather than two to keep in step. -->
          <!-- transition-group, not transition: the three flip independently,
               and it also gives the survivors a move transition so they slide
               across instead of jumping when one is removed. -->
          <transition-group name="row-flag" tag="div" class="row-flags">
            <v-chip
              v-if="isRush"
              key="rush"
              x-small
              label
              class="row-flag row-flag--rush"
            >
              <v-icon size="14" left>mdi-timer-outline</v-icon>
              Rush
            </v-chip>
            <v-chip
              v-if="isRemake"
              key="remake"
              x-small
              label
              class="row-flag row-flag--remake"
            >
              <v-icon size="14" left>mdi-reload-alert</v-icon>
              Remake
            </v-chip>
            <v-chip
              v-if="shipToClient"
              key="ship"
              x-small
              label
              class="row-flag row-flag--ship"
            >
              <v-icon size="14" left>mdi-package-variant-closed</v-icon>
              Ship to Customer
            </v-chip>
          </transition-group>
          <!-- Then the fitting: it changes how the garment is made, so it
               outranks the dates beside it. -->
          <span v-if="showTryonFitting">
            <v-icon size="14">mdi-scissors-cutting</v-icon>
            {{ tryonFittingLabel }}
          </span>
          <span v-if="garment.retNeedByDate">
            <v-icon size="14">mdi-calendar-clock</v-icon>
            Ret. Need {{ garment.retNeedByDate | filteredDate }}
          </span>
          <span v-if="garment.expected_by">
            <v-icon size="14">mdi-calendar-account</v-icon>
            Cust. Need {{ garment.expected_by | filteredDate }}
          </span>
        </div>
        <div
          class="garment-row__top"
          :class="{
            'garment-row__top--templates': appliedTemplateNames.length,
          }"
        >
          <!-- The swatch is the fabric photo. It opens the drawer, and only
               jumps straight to capturing one while the square is still empty
               - see openFabricPhoto. The chip below always just opens the
               drawer. Already in the draggable's filter list, so clicking one
               never starts a drag. -->
          <div
            class="row-swatch d-flex align-center mr-4"
            :class="{ 'row-swatch--disabled': isFabricLocked }"
            @click="openFabricPhoto"
          >
            <v-avatar tile size="91" class="swatch rounded">
              <img :src="Image" />
            </v-avatar>
            <!-- Fabrics 2 and 3 stack over the main swatch's bottom-right
                 corner as smaller tiles - see .swatch-mini below. With both
                 present, fabric 3 sits in front and fabric 2 peeks out as a
                 sliver behind it. -->
            <transition name="swatch-fade">
              <v-avatar
                v-if="garment.fabric_image2"
                tile
                size="56"
                class="swatch rounded swatch-mini"
                :class="{ 'swatch-mini--back': garment.fabric_image3 }"
              >
                <img :src="Image2" />
              </v-avatar>
            </transition>
            <transition name="swatch-fade">
              <v-avatar
                v-if="garment.fabric_image3"
                tile
                size="56"
                class="swatch rounded swatch-mini"
              >
                <img :src="Image3" />
              </v-avatar>
            </transition>
          </div>

          <div style="min-width: 0">
            <div class="row-label">
              <span v-if="garment.form && garment.form.manufacturer">
                {{ garment.form.manufacturer.showName }}
              </span>
              <span v-else-if="garment.lockedData">
                {{
                  garment.lockedData.manufacturerDisplayName
                    ? garment.lockedData.manufacturerDisplayName
                    : garment.lockedData.manufacturerName
                }}
              </span>
            </div>
            <div class="d-flex align-center flex-wrap">
              <v-card-title class="pa-0 row-name">
                <span v-if="garment.form && garment.form.garmentType">
                  {{ garment.form.garmentType.name }}
                </span>
                <span
                  v-else-if="garment.form && garment.form.compositeGarmentType"
                >
                  {{ garment.form.compositeGarmentType.name }}
                </span>
                <span v-else>
                  {{ garment.garmentTypeName }}
                </span>
              </v-card-title>
            </div>

            <!-- The style templates whose values are currently on this garment,
                 one per part for a composite. Same treatment as the shortcut
                 tiles, so the two places read alike. Inside the name block on
                 purpose: it shares that grid cell, and the fabric row's pull is
                 relative, so the chips stay below these. -->
            <div v-if="appliedTemplateNames.length" class="row-templates">
              <applied-template-line
                v-for="(name, i) in appliedTemplateNames"
                :key="`tpl-${i}`"
                :name="name"
              />
            </div>
          </div>

          <!-- `display: contents` by default, so these three stay their own
               grid tracks exactly as before. Narrow widths flip it to a flex
               group so all three move under the name together instead of the
               row overflowing its column. -->
          <div class="row-fields">
            <div class="row-col row-col--number">
              <div class="row-label">Garment #</div>
              <v-text-field
                :value="garmentNumberDisplay"
                :disabled="isPortalLockedGarment"
                @focus="ensureGarmentInfoLoaded"
                @input="onGarmentNumberInput"
                @blur="saveGarmentNumberToBackend"
                placeholder="--"
                dense
                outlined
                hide-details
                single-line
                class="row-input"
              ></v-text-field>
            </div>

            <div class="row-col row-col--price">
              <div class="row-label">Price</div>
              <v-text-field
                :value="priceDisplay"
                @input="onPriceInput"
                @blur="savePriceToBackend"
                prefix="$"
                placeholder="0.00"
                dense
                outlined
                hide-details
                single-line
                class="row-input"
              ></v-text-field>
            </div>

            <div class="row-col row-col--qty">
              <div class="row-label">Qty</div>
              <!-- A locked garment has been submitted, so the count that went
                   with it is fixed too. -->
              <v-text-field
                :value="unitQuantityInput"
                :disabled="isGarmentLocked"
                @input="onQuantityInput"
                @blur="saveQuantityToBackend"
                placeholder="1"
                inputmode="numeric"
                dense
                outlined
                hide-details
                single-line
                class="row-input"
                :class="{ 'row-input--multi-qty': isMultiQuantity }"
              ></v-text-field>
            </div>
          </div>
          <!-- Garment types that can't take a fabric (accessories) show no
               fabric line at all, rather than a permanently dead chip. Still
               rendered if fabrics somehow exist, so data is never hidden. -->
          <div
            v-if="garment.isAllowFabric || fabricList.length"
            class="d-flex align-center flex-wrap row-fabrics"
          >
            <!-- The chip is the way into the fabric drawer; there is no
                 separate add button. Already in the draggable's filter list,
                 so clicking one never starts a drag. -->
            <div
              v-for="(f, i) in fabricList"
              :key="'fab-' + i"
              class="fabric-chip"
              :class="{ 'fabric-chip--disabled': isFabricLocked }"
              @click="openFabricMenu"
            >
              <span class="fabric-chip__source">{{ f.source }}</span>
              <span v-if="f.number" class="fabric-chip__num">
                {{ f.number }}
              </span>
              <!-- Purchase-order state for this specific fabric. Only shows
                   for PO-enabled stores once the fabric has a status. -->
              <v-tooltip v-if="fabricPoStatus(i)" bottom nudge-top="5">
                <template v-slot:activator="{ on }">
                  <span v-on="on" class="fabric-chip__po">
                    <fabric-status-chip :status="fabricPoStatus(i).status" />
                  </span>
                </template>
                {{ fabricPoStatus(i).label }}
              </v-tooltip>
            </div>
            <div
              v-if="!fabricList.length"
              class="fabric-chip fabric-chip--empty"
              :class="{ 'fabric-chip--disabled': isFabricLocked }"
              @click="openFabricMenu"
            >
              <v-icon size="14">mdi-plus</v-icon>
              Select fabric
            </div>
          </div>
        </div>

        <div class="d-flex align-center flex-wrap mt-5 row-tasks">
          <div
            class="task-chip"
            :class="{
              'task-chip--done': styleTask.done,
              'task-chip--disabled': isGarmentLocked || styleLoading,
              'task-chip--locked': isGarmentLocked,
            }"
            v-ripple="!isGarmentLocked"
            @click="openEditDesignModal(garment)"
          >
            <span
              class="garment-status-icon"
              :class="stylePulse ? `pulse-${stylePulse}` : ''"
            >
              <v-icon size="16" :color="taskColor(styleTask)">
                {{ taskIcon(styleTask) }}
              </v-icon>
            </span>
            <span class="task-chip__label">Style</span>
            <span class="task-chip__hint">{{ styleTask.hint }}</span>
          </div>
          <div
            class="task-chip ml-2"
            :class="{
              'task-chip--done': measureTask.done,
              'task-chip--disabled': isGarmentLocked || measureLoading,
              'task-chip--locked': isGarmentLocked,
            }"
            v-ripple="!isGarmentLocked"
            @click="openEMModal(garment, 'master-set')"
          >
            <span
              class="garment-status-icon"
              :class="measurePulse ? `pulse-${measurePulse}` : ''"
            >
              <v-icon size="16" :color="taskColor(measureTask)">
                {{ taskIcon(measureTask) }}
              </v-icon>
            </span>
            <span class="task-chip__label">Measure</span>
            <span class="task-chip__hint">{{ measureTask.hint }}</span>
          </div>
          <div class="ml-auto d-flex align-center">
            <v-tooltip bottom nudge-top="4">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-on="onTooltip"
                  icon
                  @click="openGarmentInfo"
                  class="mr-1"
                  id="edit-garment-info-button"
                >
                  <v-icon size="21">mdi-square-edit-outline</v-icon>
                </v-btn>
              </template>
              Edit Info
            </v-tooltip>
            <!-- Preview Garment -->
            <v-tooltip bottom nudge-top="4">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  icon
                  small
                  @click.prevent="$emit('preview', garment)"
                  v-on="{ ...onTooltip }"
                  :loading="isPreviewLoading"
                >
                  <v-icon size="18">mdi-file-eye-outline</v-icon>
                </v-btn>
              </template>
              <span>Preview</span>
            </v-tooltip>
            <!-- Copy Garment -->
            <v-tooltip bottom nudge-top="4">
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  icon
                  small
                  :disabled="isFreeTier && garmentsCount >= 10"
                  @click="handleOpenDuplicateModalClicked(garment)"
                  v-on="{ ...onTooltip }"
                >
                  <v-icon size="17">mdi-content-duplicate</v-icon>
                </v-btn>
              </template>
              <span>Duplicate</span>
            </v-tooltip>
            <garment-actions-menu
              :garment="garment"
              :loading="loadingEDModal"
              :icon-size="18"
              @download-pdf="downloadPdf(garment)"
              @download-excel="downloadExcel(garment)"
              @lock="$refs.lockPromptModal.open()"
              @remove="$refs.removeModal.open()"
            />
          </div>
          <div class="d-flex align-center justify-end row-status">
            <RetailerStatusChip
              :item="garment"
              :garmentStatusTimeline="$refs.garmentStatusTimeline"
              @fetch-data="fetchData"
              @prompt="handleStatusChange"
              @prompt-cancelled="handleCancelGarment"
            />
          </div>
        </div>
      </div>
    </template>

    <template v-else>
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
                  Submitted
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
                  Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                    Submitted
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
                <v-icon size="14">mdi-content-copy</v-icon>
              </v-btn>
            </template>
            <span>Clone</span>
          </v-tooltip>
          <!-- other ... menu -->
          <garment-actions-menu
            :garment="garment"
            :loading="loadingEDModal"
            @download-pdf="downloadPdf(garment)"
            @download-excel="downloadExcel(garment)"
            @lock="$refs.lockPromptModal.open()"
            @remove="$refs.removeModal.open()"
          />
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
          :value="unitQuantityInput"
          @input="onQuantityInput"
          @blur="saveQuantityToBackend"
          prefix="x"
          outlined
          dense
          hide-details
          placeholder="1"
          inputmode="numeric"
          class="ml-auto price-input"
          style="max-width: 74px"
        ></v-text-field>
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
          class="ml-2 price-input"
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
                <v-icon v-else size="18" color="success">
                  mdi-check-circle
                </v-icon>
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
                <v-icon v-else size="18" color="success">
                  mdi-check-circle
                </v-icon>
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
    </template>
    <!-- Edit Info drawer. Rendered once at the component root - unlike a
         menu it does not anchor to its activator, so both layout branches
         share this single instance. -->
    <garment-info-drawer
      ref="garmentInfoDrawer"
      :garment="garment"
      @saved="onGarmentInfoSaved"
    />
    <!-- Edit Fabric drawer. Same single-instance setup as the Edit Info
         drawer. The fabric objects stay owned by this card (ReviewAndLock
         and the image modals above read them); the drawer edits them in
         place. Photo clicks come back up because the image modal refs live
         here. -->
    <garment-fabric-drawer
      ref="garmentFabricDrawer"
      :garment="garment"
      :fabric="fabric"
      :fabric2="fabric2"
      :fabric3="fabric3"
      :fabric-sources="fabricSourcesForGarment"
      @saved="$emit('updateCard')"
    />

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
  import AppliedTemplateLine from '@/components/utility/AppliedTemplateLine';
  import FabricStatusChip from '@/components/utility/FabricStatusChip.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem';
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import EditDesignModal from '@/components/store/edit-form/DialogEditDesign';
  import mBookendTop from '@/utils/mBookendTop.json';
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';
  import LockPromptModal from '@/components/store/review-and-lock/LockPromptModal';
  import DuplicateModal from '@/components/store/order/DialogDuplicate.vue';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import DialogAlertConfirmCancelled from '@/components/manufacturer/status/DialogAlertConfirmCancelled';
  import DialogOldOrderWarning from '@/components/store/order/DialogOldOrderWarning.vue';

  import { mapActions, mapGetters, mapMutations } from 'vuex';
  import {
    convertMeasurementTemplates,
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
  import GarmentActionsMenu from '@/components/store/order/GarmentActionsMenu.vue';
  import GarmentInfoDrawer from '@/components/store/order/GarmentInfoDrawer.vue';
  import GarmentFabricDrawer from '@/components/store/order/GarmentFabricDrawer.vue';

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
      AppliedTemplateLine,
      FabricStatusChip,
      DialogDeleteItem,
      EditMeasurementModal,
      EditDesignModal,
      ReviewAndLock,
      LockPromptModal,
      DialogAlertConfirmCancelled,
      DuplicateModal,
      DownloadPdfSnack,
      GarmentStatusTimeline,
      SubmitPromptModal,
      RetailerStatusChip,
      StatusIcons,
      GarmentActionsMenu,
      GarmentInfoDrawer,
      GarmentFabricDrawer,
      DialogOldOrderWarning,
    },
    props: {
      // 'card' keeps the original grid card, 'row' renders the list layout
      // used by the order detail page.
      layout: {
        type: String,
        default: 'card',
      },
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
      customerName: String,
    },
    data() {
      return {
        styleLoading: false,
        measureLoading: false,
        stylePulse: null,
        measurePulse: null,
        priceDigits: '',
        unitQuantityInput: '1',
        form: Object.assign({}, defaultForm),
        loading: false,
        loadingEMModal: false,
        loadingEDModal: false,
        loadingRLModal: false,
        isLockLoading: false,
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
        // Field-id map for the row's inline Garment # save; the drawer keeps
        // its own copy inside GarmentInfoDrawer.
        garmentInfoData: {},
        // null means the field has not been typed in, '' means it was cleared
        // on purpose. They have to stay distinct: the display falls back to the
        // garment's stored number while this is null, so treating untouched as
        // '' makes a focus/blur with no typing look like a deliberate clear and
        // save a blank over the real number.
        garmentNumber: null,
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

      // Rows created before quantity existed have no value; treat them as 1.
      this.unitQuantityInput = String(Number(this.garment.unitQuantity) || 1);
      this.$emit('update:quantity', {
        id: this.garment.id,
        quantity: parseInt(this.unitQuantityInput, 10) || 1,
      });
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
      /**
       * isGarmentShowBasted reads garment.form.manufacturer, and a locked
       * garment carries lockedData instead of a form - so the form is checked
       * before that call rather than after it throws.
       */
      isRush() {
        return this.garment.priority === 'rush';
      },
      isRemake() {
        return !!this.garment.remake;
      },
      shipToClient() {
        return !!this.garment.shipToClient;
      },
      showTryonFitting() {
        if (!this.garment.isTryonFitting) {
          return false;
        }
        if (!this.garment.form || !this.garment.form.manufacturer) {
          return false;
        }
        return isGarmentShowBasted(this.garment);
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
      // The design half of styleIconState, on its own. The icon itself still
      // reflects fabric too, but fabric is edited in its own drawer, which
      // gives its own feedback - pulsing the style button when a fabric photo
      // or detail is saved reads as "your style just changed", which it did
      // not. So the pulse follows this, and the colour comes from the icon.
      styleDesignState() {
        if (
          this.garment.statusDesign === 'NEW' ||
          this.garment.statusDesign === 'NONE'
        ) {
          return 'none';
        }
        if (this.garment.statusDesign === 'REQUIRED') {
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
      isRowLayout() {
        return this.layout === 'row';
      },
      /**
       * Resolved server-side from garment.appliedTemplates, so the card can
       * never name a template whose values are no longer the ones applied.
       */
      appliedTemplateNames() {
        return this.garment?.appliedTemplateNames || [];
      },
      // garmentNumber is only populated once the Edit Info menu initialises,
      // so fall back to the garment's stored value until then.
      garmentNumberDisplay() {
        return this.garmentNumber === null
          ? this.garment.garmentNumber || ''
          : this.garmentNumber;
      },
      isFabricLocked() {
        const g = this.garment || {};
        return g.garmentStatus == 'locked' || !g.isAllowFabric;
      },
      /**
       * A locked garment has been submitted, so its style and measurements
       * are fixed. Separate from isFabricLocked, which also covers forms that
       * never allowed a fabric in the first place.
       */
      isGarmentLocked() {
        return (this.garment || {}).garmentStatus === 'locked';
      },
      /**
       * 2+ units gets the same yellow the Garment Quantity row carries on the
       * review screen, the PDF and the Excel export. Reads the input rather
       * than the saved value so the field responds as it is typed.
       */
      isMultiQuantity() {
        return (parseInt(this.unitQuantityInput, 10) || 1) >= 2;
      },
      // Locked is not the same as irrelevant: a submitted garment still has
      // fabric worth reading, whereas a type that carries no fabric has
      // nothing for the drawer to show.
      canViewFabric() {
        const g = this.garment || {};
        return Boolean(g.isAllowFabric);
      },
      // Fabrics actually set on the garment, for the row's summary line.
      fabricList() {
        const g = this.garment || {};
        return [
          { source: g.fabricSource, number: g.fabricNumber },
          { source: g.fabricSource2, number: g.fabricNumber2 },
          { source: g.fabricSource3, number: g.fabricNumber3 },
        ].filter((f) => f.source || f.number);
      },
      // Row layout task chips. 'NEW'/'NONE' means nothing entered yet;
      // 'REQUIRED' means started but missing a required field.
      styleTask() {
        return this.taskState(this.garment.statusDesign);
      },
      measureTask() {
        return this.taskState(this.garment.statusMeasurement);
      },
      Image() {
        let img = require('../../../assets/imgs/fabric_bg.png');
        if (this.garment && Object.keys(this.garment).length) {
          // The fabric image is a form field, and bad rows carry plain text
          // in it (lengths, fabric names, '[object File]'). updateFabricURL
          // returns '' for those; falling through to it as a src rendered a
          // broken image, so keep the placeholder instead.
          img = this.updateFabricURL(this.garment.garmentImage) || img;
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
      // Same guard as Image(): non-URL text in the field means no photo, so
      // the swatch keeps its default-image styling instead of styling around
      // an image that cannot render.
      hasImage() {
        return Boolean(
          this.updateFabricURL(this.garment && this.garment.garmentImage)
        );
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
      activeProfileIds() {
        return (this.garment.activeProfileIds || '').split(',').map(Number);
      },
    },
    watch: {
      // Watches the design half rather than the icon: a fabric edit moves the
      // icon too, and that is not the style changing. The pulse still takes
      // its colour from the icon, so a design step finished against a fabric
      // that is still missing pulses in the red the icon is actually showing.
      styleDesignState(newVal, oldVal) {
        if (!this._pulseReady) return;
        if (newVal === oldVal) return;
        const state = this.styleIconState;
        if (state === 'success' || state === 'error') {
          this.stylePulse = state;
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
      // Purchase-order state for the fabric at `index` in fabricList, which is
      // built from fabric 1/2/3 in order. Returns null when the store has POs
      // switched off or this fabric has no status yet, so the chip stays clean.
      /**
       * Purchase-order state for one fabric, as { status, label }: the status
       * drives the shared chip, the label is its tooltip.
       *
       * Null where the fabric will never be on a purchase order - the store
       * does not use them, or the fabric is a stock one the retailer already
       * holds. Otherwise a fabric that has not reached a PO yet is Draft
       * rather than nothing, so anything orderable reads as either "not
       * ordered" or a real PO state.
       */
      fabricPoStatus(index) {
        if (!this.isPOEnabled) return null;
        const g = this.garment || {};
        const status = [
          g.firstFabricStatus,
          g.secondFabricStatus,
          g.thirdFabricStatus,
        ][index];
        const sendDate = [
          g.firstFabricSendDate,
          g.secondFabricSendDate,
          g.thirdFabricSendDate,
        ][index];
        const sent = sendDate ? filters.filteredDate(new Date(sendDate)) : '';
        // A real status means the fabric is already on a purchase order, so
        // it reports regardless of who supplies it.
        switch (status) {
          case 'Pending':
            return { status, label: 'Purchase Order Pending' };
          case 'Sent':
            return { status, label: `Submitted ${sent}`.trim() };
          case 'Hold':
            return { status, label: 'On Hold' };
          case 'Confirmed':
            return {
              status,
              label: `Submitted ${sent} (Confirmed)`.replace('  ', ' '),
            };
        }
        // No status yet, so Draft is ours to infer - and only for a fabric
        // that will actually reach a purchase order. isStockFabric is
        // tri-state on the supplier (true = Mfr Supplied, 2 = Mfr Ordered,
        // falsy = CMT Order Required) but the garment payload flattens it to
        // a boolean, which cannot tell Mfr Ordered from CMT. So resolve the
        // supplier itself, and stay quiet unless it is positively CMT: a
        // missing Draft is far better than one promising an order that never
        // gets raised.
        const sourceId = [
          g.fabricSourceId,
          g.fabricSourceId2,
          g.fabricSourceId3,
        ][index];
        const supplier = (this.fabricSourcesForGarment || []).find(
          (fs) => fs.id === sourceId
        );
        if (!supplier || supplier.isStockFabric) {
          return null;
        }
        return { status: 'Draft', label: 'Not on a purchase order yet' };
      },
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
      // The row edits the same garment number as the Edit Info drawer, but the
      // field ids it saves against only arrive with getGarmentIds(). Fetch them
      // on first focus rather than for every row on page load.
      async ensureGarmentInfoLoaded() {
        if (this.garmentInfoData && this.garmentInfoData.garment_number) return;
        // Hold the in-flight promise: focus can fire more than once before the
        // first fetch resolves, and without this each one starts its own.
        if (!this._garmentIdsPromise) {
          this._garmentIdsPromise = this.getGarmentIds();
        }
        await this._garmentIdsPromise;
        this._garmentIdsPromise = null;
      },
      onGarmentNumberInput(val) {
        this.garmentNumber = val;
      },
      async saveGarmentNumberToBackend() {
        // Nothing was typed, so there is nothing to save. Without this, blurring
        // a field that was only clicked into saves the untouched '' over the
        // stored number.
        if (this.garmentNumber === null) return;
        // Read the typed value up front rather than after the await below: the
        // user can start editing another row while the field ids are in flight.
        const value = this.garmentNumber;
        if (value === this.garment.garmentNumber) return;
        // The field ids are fetched on focus, so they can still be in flight if
        // the user typed and left quickly. Wait for them rather than dropping
        // the edit on the floor.
        await this.ensureGarmentInfoLoaded();
        const fieldId =
          this.garmentInfoData && this.garmentInfoData.garment_number;
        if (!fieldId) {
          return;
        }
        this.garmentNumber = value;
        // Only the garment number goes in the payload. addDesignFields acts on
        // each entry it is given, so leaving the rest out means the drawer's
        // other fields keep their stored values instead of being overwritten
        // with the blanks this row never loaded.
        try {
          await this.$http.post('/garment/designFields/add', {
            status: this.garment.garmentStatus,
            data: [
              {
                id: fieldId,
                value,
                garmentId: this.garment.id,
              },
            ],
          });
          this.garment.garmentNumber = value;
        } catch (e) {
          // silent
        }
      },
      onQuantityInput(val) {
        const digits = String(val ?? '').replace(/\D/g, '');
        this.unitQuantityInput = digits.replace(/^0+/, '');
        this.$emit('update:quantity', {
          id: this.garment.id,
          quantity: parseInt(this.unitQuantityInput, 10) || 1,
        });
      },
      async saveQuantityToBackend() {
        // A cleared or zeroed field means one unit; normalize so it never
        // shows blank and never multiplies the line by zero.
        const quantity = parseInt(this.unitQuantityInput, 10) || 1;
        this.unitQuantityInput = String(quantity);
        // ReviewAndLock and check-and-submit read this same garment object,
        // so the value has to land on it too - otherwise the preview shows
        // the quantity from page load. Before the await: clicking Preview is
        // what blurs the field, and the modal must not open ahead of it.
        this.garment.unitQuantity = quantity;
        try {
          await this.$http.put(`/garment/unit-quantity/${this.garment.id}`, {
            unitQuantity: quantity,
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
          this.$refs.removeModal.cancel();
          this.fetchGarmentsCount(this.storeId);
        } catch (error) {
          console.error(error);
          // statusText is an empty string over HTTP/2, so ?? never fell back
          // and the snackbar rendered blank. Use the server's message instead.
          const obj = {
            message:
              error.response?.data?.message || 'Failed to delete the garment',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.loading = false;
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
        // Guarded here as well as on the chip: the backend does not reject
        // writes to a locked garment, so this is the only thing stopping a
        // submitted order being edited.
        if (vm.isGarmentLocked) {
          return;
        }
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
      openGarmentInfo() {
        this.$refs.garmentInfoDrawer.openDrawer();
      },
      // The drawer saved the whole form; clear the row's typing state so its
      // Garment # display falls back to the updated garment value.
      onGarmentInfoSaved() {
        this.garmentNumber = null;
      },
      // Locked garments still open the drawer - it is the only way to read the
      // fabric details and photos on a submitted order - but every control in
      // it is disabled, so nothing can be changed. Garments whose type carries
      // no fabric at all have nothing to show, so they stay inert.
      openFabricMenu() {
        if (!this.canViewFabric) {
          return;
        }
        this.$refs.garmentFabricDrawer.openDrawer();
      },
      // The swatch. Once it carries a photo it is a way in to review or edit
      // that fabric, so it just opens the drawer - jumping straight to the
      // camera there reads as "replace this", which is rarely what was meant.
      // While the square is empty it stays the quick way to attach a photo,
      // using whichever source was last used (camera or file picker).
      // Keyed on the photo, not on whether a fabric is attached: picking a
      // fabric from the library still leaves the square empty, and an empty
      // square is exactly where someone goes to put an image.
      openFabricPhoto() {
        if (!this.canViewFabric) {
          return;
        }
        // Locked garments cannot take a photo, so they always open plain.
        if (this.isFabricLocked || this.hasImage) {
          this.$refs.garmentFabricDrawer.openDrawer();
          return;
        }
        this.$refs.garmentFabricDrawer.openDrawer({ startPhoto: true });
      },
      taskState(status) {
        if (!status || status === 'NEW' || status === 'NONE') {
          return { done: false, alert: false, hint: 'not started' };
        }
        if (status === 'REQUIRED') {
          return { done: false, alert: true, hint: 'needs info' };
        }
        return { done: true, alert: false, hint: 'complete' };
      },
      taskIcon(task) {
        if (task.done) {
          return 'mdi-check-circle';
        }
        return task.alert ? 'mdi-alert' : 'mdi-plus-circle-outline';
      },
      taskColor(task) {
        // Locked garments cannot be edited, so the icon drops to the same
        // grey as the muted label. A full-strength success green (or error
        // red) next to greyed-out text still read as a live control.
        if (this.isGarmentLocked) {
          return 'grey';
        }
        if (task.done) {
          return 'success';
        }
        return task.alert ? 'error' : 'grey';
      },
      async openEMModal(item, emFor, bLinked) {
        const vm = this;
        // See openEditDesignModal: the lock is enforced client-side only.
        if (vm.isGarmentLocked) {
          return;
        }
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
                    // Guard: a lookup miss returns undefined, so only spread when found.
                    if (item) {
                      item.gtfs = { ...item };
                    }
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
        // Fabric fetch lives in the Edit Fabric drawer now; it fills the same
        // shared fabric objects ReviewAndLock reads.
        await this.$refs.garmentFabricDrawer.fetchFabricSourceInfo();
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
      // Fetches the design-field id map the row's inline Garment # save posts
      // against. The drawer's form seeding moved to GarmentInfoDrawer.
      async getGarmentIds() {
        const vm = this;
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
  /* Row layout - see the `layout` prop. */
  /* Needs .v-card.garment-card to outrank the grid card's own shadow rule. */
  .v-card.garment-card.garment-row-card {
    margin: 0 !important;
    border-radius: 0;
    /* Gap between rows, filled with the page background so rows read as
       separate blocks rather than a divided list. */
    border-bottom: 6px solid var(--v-background-base);
    box-shadow: none !important;
  }
  /* The global .hover-card-outline draws an outline outside the border box,
     so the bottom edge is clipped by the garments card. Use an inset ring
     instead so all four sides stay visible. */
  /* The whole row is a drag target, and a native text selection begins on
     mousedown - before Sortable's start event - so it has to be blocked up
     front rather than once dragging has begun. Inputs stay selectable. */
  .v-card.garment-card.garment-row-card {
    user-select: none;
    -webkit-user-select: none;
  }
  /* ::v-deep because Vuetify's inner input carries no scope attribute. */
  .garment-row ::v-deep input,
  .garment-row ::v-deep textarea {
    user-select: text !important;
    -webkit-user-select: text !important;
  }
  .v-card.garment-card.garment-row-card:hover {
    outline: none !important;
    box-shadow: inset 0 0 0 3px rgba(0, 0, 0, 0.09) !important;
  }
  /* While a row is being dragged the cursor passes over every row it moves
     past; lighting each one up reads as the drop target, which it is not.
     body carries the class because Sortable's clone sits outside this scope. */
  body.is-dragging-garment .v-card.garment-card.garment-row-card:hover {
    box-shadow: none !important;
  }
  /* Hover on the row lands at once. Vuetify gives every v-icon a 0.3s colour
     transition, so a hover that recoloured an icon arrived after the border or
     background next to it. The row-tasks buttons and the fabric chip's plus
     already did this one at a time; this covers the rest of the row.
     Deliberately narrow: the mini swatches animate through swatch-fade and the
     flag chips through the row-flag group, and both keep their own timing. */
  .garment-row .v-icon,
  .garment-row ::v-deep .v-icon,
  .garment-row
    .row-swatch:not(.row-swatch--disabled)
    ::v-deep
    .v-avatar.swatch:not(.swatch-mini) {
    transition: none !important;
  }
  .garment-row {
    padding: 22px 26px;
    /* Matches the garments card's own border colour. Sits on the row content
       so it lands just above the background band between rows. */
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }
  /* Fixed columns so labels and values line up across every row, regardless
     of manufacturer or garment name length. */
  .garment-row__top {
    display: grid;
    /* Last column is fixed: an auto column lets a long status chip squeeze
       the name column, which shifts Ret. Need by / Price row to row. */
    /* Last three tracks match their inputs exactly (124 / 112 / 44) so the
       only space between fields is the 16px column-gap. A track wider than its
       input leaves dead space that reads as an uneven gap. Price is sized to
       clear "$ 88,888.88" (85px of prefix, text and padding) without the value
       running up against the border; Qty holds a single digit in the normal
       case, and garment numbers are the longest value on the row. */
    grid-template-columns: auto minmax(140px, 1fr) 124px 112px 44px;
    align-items: start;
    column-gap: 16px;
    row-gap: 0;
  }
  /* Transparent to the grid, so Garment # / Price / Qty are still the last
     three tracks above. Only the narrow rules below give it a box. */
  .garment-row .row-fields {
    display: contents;
  }
  /* The five tracks need 584px of grid (99 swatch + 140 name + 124 + 112 + 44,
     plus four 16px gaps). Below that the fields have to leave the top line or
     the row overflows its column - which is what put Qty underneath the
     payment card. How much viewport that takes depends on the nav rail: the
     grid gets viewport - 511 collapsed (62px rail) and viewport - 619 pinned
     (170px), so the two states run out 108px apart. A media query can't see
     the rail, hence the .nav-pinned class InternalApp puts on v-main. */
  @mixin row-fields-stacked {
    .garment-row__top {
      grid-template-columns: auto minmax(140px, 1fr);
    }
    .garment-row .row-fields {
      display: flex;
      column-gap: 16px;
      grid-column: 2 / -1;
      margin-top: 10px;
      /* Auto-placement follows order-modified DOM order, so this drops below
         the fabric chips without depending on them being rendered - they are
         behind a v-if. */
      order: 1;
    }
    /* Flex now, so the tracks that used to size these have to do it here. */
    .garment-row .row-col--number {
      width: 124px;
    }
    .garment-row .row-col--price {
      width: 112px;
    }
    .garment-row .row-col--qty {
      width: 44px;
    }
    /* The -29px pull is tuned to the swatch setting row 1's height in the
       five-track grid. There are three rows here and the swatch spans them,
       so it would drag the chips over the garment name. */
    .garment-row .row-fabrics {
      margin-top: 8px;
    }
  }
  /* Collapsed rail runs out at 1094; rounded up to 1100 to keep the number
     clean, which leaves 5px in hand. */
  @media only screen and (max-width: 1099.98px) {
    @include row-fields-stacked;
  }
  /* Pinned rail runs out at 1203; rounded down to 1200. The 3px that costs
     between 1200 and 1203 spills into the row's 26px right padding, so
     nothing escapes the card. */
  @media only screen and (max-width: 1199.98px) {
    .nav-pinned {
      @include row-fields-stacked;
    }
  }
  .garment-row .row-name {
    font-size: 1.5rem !important;
    line-height: 1.15;
  }
  /* .handle is absolutely positioned for the card layout (it overlays the
     fabric image). In the row it has to stay in flow. */
  .garment-row .row-swatch {
    flex-shrink: 0;
    /* Span both grid rows so the tall swatch doesn't set row 1's height and
       push the fabric line away from the garment name. */
    grid-row: 1 / -1;
    align-self: start;
    cursor: pointer;
    /* Anchor for the fabric 2/3 mini tiles. */
    position: relative;
  }
  /* Locked still opens the drawer to read the fabric, so the pointer stays.
     Only a garment with no fabric concept at all is truly inert. */
  .garment-row .row-swatch--disabled {
    cursor: pointer;
  }
  /* Same hover language as the fabric chip: the border firms up to show the
     tile is the way in, rather than the image itself reacting. The minis opt
     out - darkening their white separator reads as a glitch, not a cue. */
  .garment-row
    .row-swatch:not(.row-swatch--disabled):hover
    ::v-deep
    .v-avatar.swatch:not(.swatch-mini) {
    border-color: rgba(0, 0, 0, 0.28);
  }
  /* Whole row is the drag target (see the draggable filter in OrderDetail),
     so show the move cursor while the pointer is held down on it. */
  /* Scoped to the row content, not the whole card - the drawer is also inside
     the card, and would otherwise show the move cursor on mousedown. */
  .garment-row:active {
    cursor: move;
  }
  /* Keep the tile readable when the garment has no fabric image. */
  .garment-row ::v-deep .v-avatar.swatch {
    border: 1px solid rgba(0, 0, 0, 0.08);
    background: #faf9f7;
    border-radius: 6px !important;
  }
  /* Fabrics 2 and 3: smaller tiles over the main swatch's bottom-right
     corner, hanging 8px past its edge. The white border separates them from
     the photo underneath; the shadow lifts them off it. */
  .garment-row ::v-deep .v-avatar.swatch.swatch-mini {
    position: absolute;
    right: -8px;
    bottom: -8px;
    z-index: 2;
    border: 3px solid #fff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
    /* Fabric 2 steps aside as fabric 3 arrives (see --back below). Same 0.18s
       as the fade, so the one already there slides back while the new one
       rises in rather than jumping the instant it appears. */
    transition: right 0.18s ease;
  }
  /* Both present: fabric 2 steps behind fabric 3, showing a 14px sliver. */
  .garment-row ::v-deep .v-avatar.swatch.swatch-mini--back {
    right: 6px;
    z-index: 1;
  }
  /* A second or third fabric rises into place as it is added and sinks away as
     it is removed, so a swatch appearing over the tile reads as something that
     happened rather than a redraw. Same 0.18s as the row flags. The minis are
     positioned with right/bottom, so the transform is free to animate. */
  .garment-row ::v-deep .swatch-fade-enter-active,
  .garment-row ::v-deep .swatch-fade-leave-active {
    transition:
      opacity 0.18s ease,
      transform 0.18s ease;
  }
  .garment-row ::v-deep .swatch-fade-enter,
  .garment-row ::v-deep .swatch-fade-leave-to {
    opacity: 0;
    transform: translateY(8px);
  }
  .garment-row .row-label {
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.48);
  }
  .garment-row .row-col {
    min-width: 0;
  }
  /* Sits above the row proper. Left aligned so both dates start on the same
     edge as the swatch below them and read as a heading for the row. */
  .garment-row .row-needby {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    margin-bottom: 12px;
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.48);
  }
  /* .row-flags is in the list because the chips are spans too: wrapping them
     in the transition group took them out of reach of the child selector. */
  .garment-row .row-needby > span,
  .garment-row .row-flags > span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  /* Matches the row's own gap, so grouping the chips leaves the spacing as it
     was. :empty collapses the group when a row has no flags, otherwise the
     row's 12px gap would still apply either side of a zero-width div. */
  .garment-row .row-flags {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .garment-row .row-flags:empty {
    display: none;
  }
  /* Consistent leftward travel: a new flag arrives from the right, a removed
     one leaves to the left. */
  .garment-row .row-flag-enter-active,
  .garment-row .row-flag-leave-active {
    transition:
      opacity 0.18s ease,
      transform 0.18s ease;
  }
  .garment-row .row-flag-enter {
    opacity: 0;
    transform: translateX(12px);
  }
  .garment-row .row-flag-leave-to {
    opacity: 0;
    transform: translateX(-12px);
  }
  /* Pulled out of flow so the survivors start closing the gap immediately
     rather than waiting for the leaving chip to finish. */
  .garment-row .row-flag-leave-active {
    position: absolute;
  }
  .garment-row .row-flag-move {
    transition: transform 0.18s ease;
  }
  .garment-row .row-needby .v-icon {
    color: rgba(0, 0, 0, 0.48);
  }
  /* Other cells are top-aligned so their labels line up; the status chip has
     no label, so centre it against the field row instead of pinning it up. */
  /* Action strip: one size for every icon regardless of what each component
     asks for, plus a darkened hover. */
  /* Anchored at the container, not at .v-btn: the dots icon is rendered by
     GarmentActionsMenu and the fabric icon by its own component, so a selector
     starting at our own .v-btn never reaches either. Every icon gets the same
     18px box with the glyph centred, which is what puts the tops and bottoms
     on one line regardless of how each glyph fills its em. Kept well inside the
     28px button so each one reads as a button rather than a bare icon. */
  .garment-row .row-tasks > .ml-auto .v-icon,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-icon {
    font-size: 18px !important;
    height: 18px !important;
    width: 18px !important;
    min-width: 18px !important;
    line-height: 1 !important;
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    color: rgba(0, 0, 0, 0.32);
    /* Vuetify fades .v-icon colour over 0.3s; hover should read instantly. */
    transition: none !important;
  }
  /* Reads a touch large against the rest of the set, so a pixel down. */
  .garment-row .row-tasks > .ml-auto .v-icon.mdi-content-duplicate,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-icon.mdi-content-duplicate {
    font-size: 17px !important;
  }
  /* Open outline glyph, so it reads smaller than the rest at a matched size.
     A pixel up. (The size prop on the button loses to the 18px rule above,
     so the icon's size is set here, not there.) */
  .garment-row .row-tasks > .ml-auto .v-icon.mdi-square-edit-outline,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-icon.mdi-square-edit-outline {
    font-size: 19px !important;
  }
  /* The button's grey hover overlay fades in over 0.2s by default; instant
     here so the whole hover state lands at once with the icon colour. */
  .garment-row .row-tasks > .ml-auto .v-btn,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-btn,
  .garment-row .row-tasks > .ml-auto .v-btn::before,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-btn::before {
    transition: none !important;
  }
  /* Anchored at the container for the same reason as the sizing rules above:
     the dots button belongs to a child component, so a selector that starts at
     our own .v-btn never reaches it. */
  .garment-row .row-tasks > .ml-auto .v-btn:hover .v-icon,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-btn:hover .v-icon {
    color: rgba(0, 0, 0, 0.8) !important;
  }
  /* Even spacing: one gap on the container instead of per-button margins. */
  .garment-row .row-tasks > .ml-auto {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  /* ::v-deep so this also reaches the dots button, which is rendered inside
     GarmentActionsMenu and carries that component's scope id, not ours. */
  .garment-row .row-tasks > .ml-auto .v-btn,
  .garment-row .row-tasks > .ml-auto ::v-deep .v-btn {
    margin: 0 !important;
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
  }
  /* Sits at the end of the task row, after the action icons. */
  .garment-row .row-status {
    align-self: center;
    margin-left: 20px;
  }
  /* Compact inline fields for Garment # / Qty / Price. The grid tracks above
     size these now, so filling the track keeps every gap equal to column-gap. */
  .garment-row .row-input {
    max-width: 100%;
    margin-top: 2px;
  }
  /* Outranks the global 36px rule for outlined dense fields, which is
     !important and more specific than a plain .row-input selector. */
  .garment-row
    .row-input.v-text-field--outlined.v-input--dense
    ::v-deep
    .v-input__control
    > .v-input__slot {
    min-height: 30px !important;
    height: 30px !important;
    padding: 0 8px !important;
  }
  /* 2+ units: the on-screen tint of the #fff2b3 the Garment Quantity row uses
     on the review screen, the PDF and the Excel - lighter and a little less
     saturated, since here it sits behind a live input rather than a static
     row. On the slot, not the field, so the outline and height rules above
     are untouched. */
  .garment-row .row-input--multi-qty ::v-deep .v-input__slot {
    background-color: #fcfbec;
  }
  .garment-row .row-input ::v-deep input,
  .garment-row .row-input ::v-deep .v-text-field__prefix {
    font-size: 0.8rem;
    padding: 0;
  }
  .garment-row .row-input ::v-deep .v-text-field__prefix {
    margin-right: 4px;
  }
  /* Spans from the name column to the end of the grid, so chips can run
     underneath the Ret. Need by and Price fields. */
  /* Grid row 1 is sized by the tall swatch, so this lands well below the
     garment name. Pull it back up under the name. */
  /* Same rhythm as the shortcut tile's template lines: 0.75rem on a 1.2rem
     line box, rather than the 1.6 body leading this would otherwise inherit. */
  .garment-row .row-templates {
    margin-top: 6px;
  }
  .garment-row .row-fabrics {
    grid-column: 2 / -1;
    /* Tuned against the 76px swatch: the pull sets the gap under the garment
       name, and the swatch size sets where its bottom lands. Both move
       together, so changing one means re-tuning the other. */
    margin-top: -29px;
  }
  /* The pull above only works while the swatch is the tallest thing in row 1.
     Template lines make the name block taller than the swatch, so row 1 already
     ends below the name and the pull would drag the chips over the templates. */
  .garment-row__top--templates .row-fabrics {
    margin-top: 8px;
  }
  .garment-row .fabric-chip {
    display: flex;
    align-items: baseline;
    gap: 6px;
    border: 1px solid rgba(0, 0, 0, 0.14);
    border-radius: 6px;
    padding: 4px 9px;
    margin-right: 7px;
    cursor: pointer;
  }
  .garment-row .fabric-chip:hover {
    border-color: rgba(0, 0, 0, 0.38);
  }
  .garment-row .fabric-chip__source {
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.86);
  }
  /* Matches .fabric-chip__source: the number reads as part of the fabric's
     name rather than a secondary detail. */
  .garment-row .fabric-chip__num {
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.86);
    font-variant-numeric: tabular-nums;
  }
  /* Sits inline with the fabric name; no baseline shift from the icon box. */
  /* Holds the status chip inside the fabric chip. Flex so the chip sits on
     the label's optical centre rather than its baseline, and a little further
     from the fabric number than the old icon needed. */
  .garment-row .fabric-chip__po {
    display: inline-flex;
    align-items: center;
    margin-left: 6px;
    /* Pulled back into the chip's own padding: the status tag carries enough
       inset of its own that the 9px on the chip reads as a gap after it. */
    margin-right: -4px;
  }
  .garment-row .fabric-chip--empty {
    border: 1px dashed rgba(0, 0, 0, 0.22);
    color: rgba(0, 0, 0, 0.4);
    font-size: 0.78rem;
    cursor: pointer;
    /* The filled chip aligns its parts on the baseline; the plus has no
       baseline of its own, so this one centres instead. Tighter gap than the
       6px the filled chip uses between words, since the glyph carries its
       own whitespace. */
    align-items: center;
    gap: 4px;
  }
  .garment-row .fabric-chip--empty .v-icon {
    color: inherit;
    /* The chip's own border and text switch instantly on hover; Vuetify gives
       every v-icon a 0.3s colour transition, which left the plus fading in
       behind the label it is meant to match. */
    transition: none;
  }
  .garment-row .fabric-chip--empty:hover {
    border-color: rgba(0, 0, 0, 0.38);
    color: rgba(0, 0, 0, 0.6);
  }
  /* Muted because it cannot be edited, but still the way in to read it.
     Muting the border and text rather than setting opacity on the chip: the
     status chip inside carries its own meaning and has to keep its full
     colour, and a parent's opacity cannot be undone by a child. */
  .garment-row .fabric-chip--disabled {
    cursor: pointer;
    border-color: rgba(0, 0, 0, 0.09);
  }
  .garment-row .fabric-chip--disabled .fabric-chip__source,
  .garment-row .fabric-chip--disabled .fabric-chip__num {
    color: rgba(0, 0, 0, 0.52);
  }
  .garment-row .fabric-chip--disabled:hover {
    border-color: rgba(0, 0, 0, 0.22);
    color: rgba(0, 0, 0, 0.4);
  }
  .garment-row .task-chip {
    display: flex;
    align-items: center;
    gap: 7px;
    /* The standard button's treatment, copied from style.scss
       .v-btn--is-elevated: a hairline outline and a shallow drop shadow rather
       than a border. The border stays on as a transparent 1px so the chip keeps
       the height it had, and so the done state below still has one to colour. */
    border: 1px solid transparent;
    outline: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: rgba(0, 0, 0, 0.2) 0px 4px 4px -3px;
    background: #fff;
    border-radius: 7px;
    padding: 7px 12px;
    cursor: pointer;
    transition: none;
    /* Anchors the ripple, which is absolutely positioned. Deliberately no
       overflow: hidden - the status pulse on the icon scales to 3.5x and has
       to escape the chip. Vuetify's ripple container clips itself. */
    position: relative;
  }
  /* Done keeps the outline it already had - its own green - so the grey
     hairline comes off rather than ringing the chip a second time. */
  .garment-row .task-chip--done {
    border-color: rgba(69, 138, 119, 0.35);
    outline: none;
    background: rgba(69, 138, 119, 0.06);
  }
  /* Hover states - the done variant comes second so it wins on equal
     specificity and keeps its green tint rather than going grey. The base
     hover is the standard button's: primary (#706d62) at the 3% opacity
     style.scss forces on .theme--light.v-btn:hover::before, flattened to a
     plain background since the chip has no overlay layer. The outline stays
     put - the button's does not react to hover either. */
  .garment-row .task-chip:hover {
    background: rgba(112, 109, 98, 0.03);
  }
  .garment-row .task-chip--done:hover {
    background: rgba(69, 138, 119, 0.13);
    border-color: rgba(69, 138, 119, 0.55);
  }
  /* Locked: style and measurements are fixed once the garment is submitted.
     Last so it beats the hover rules above, and pointer-events off so the
     chip cannot be clicked or show a hover state it would not honour. Matches
     the muted treatment the fabric chip uses when locked. */
  .garment-row .task-chip--disabled,
  .garment-row .task-chip--disabled:hover {
    cursor: default;
    pointer-events: none;
    background: #fff;
    border-color: rgba(0, 0, 0, 0.09);
  }
  /* Flat only when locked, which is permanent: the raised treatment says
     "press me" and a locked chip will not honour it. Deliberately not on
     --disabled, which a chip also wears for the moment its modal is loading -
     stripping the shadow there made the chip look like it collapsed under the
     click. */
  .garment-row .task-chip--locked,
  .garment-row .task-chip--locked:hover {
    outline: none;
    box-shadow: none;
  }
  /* .garment-status-icon is absolutely positioned for the card layout; in the
     chip it has to stay in flow. The ::after pulse still anchors to it. */
  .garment-row .task-chip .garment-status-icon {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }
  .garment-row .task-chip__label {
    font-size: 0.81rem;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.86);
  }
  .garment-row .task-chip--done .task-chip__label {
    color: rgba(0, 0, 0, 0.78);
  }
  .garment-row .task-chip__hint {
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.44);
  }
  /* Below the --done and base label rules rather than up with the rest of the
     locked block: all three are one class deep, so source order is what
     decides, and --done was quietly winning the label back to near-black. */
  .garment-row .task-chip--disabled .task-chip__label,
  .garment-row .task-chip--disabled .task-chip__hint {
    color: rgba(0, 0, 0, 0.38);
  }
  /* Tints stay the pale ones StatusIcons uses elsewhere; the icons and text sit
     at the dusty, low-saturation weight of the error red and payment green
     rather than at full strength, so these read as status rather than alarm. */
  .garment-row .row-flag {
    font-weight: 500;
    letter-spacing: 0.02em;
    .v-icon {
      color: currentColor;
    }
  }
  /* Deeper than the alert icons they take their hues from: these sit on a
     white row all day, so a moodier tone reads as a label, not a warning. */
  .garment-row .row-flag--rush {
    background: #f6e9e9 !important;
    color: #6f2f31;
  }
  .garment-row .row-flag--remake {
    background: #f5eee1 !important;
    color: #6b5734;
  }
  .garment-row .row-flag--ship {
    background: #eaeef6 !important;
    color: #42556e;
  }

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
    box-shadow: //default shadow for card
      rgba(50, 50, 93, 0.25) 0px 2px 5px -1px,
      rgba(0, 0, 0, 0.3) 0px 1px 3px -1px !important;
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
  .v-card__text.fabric-text::v-deep {
    padding: 0 0 0 14px;
    .fabric-status-pad {
      padding-right: 2px;
    }
  }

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
