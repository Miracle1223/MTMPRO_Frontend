<template>
  <div class="order-page">
    <v-container class="pb-12">
      <v-card flat class="transparent">
        <v-card outlined class="mt-5 order-header-card">
          <v-card-text class="pa-0">
            <div
              class="d-flex pa-5"
              :class="
                $vuetify.breakpoint.smAndDown
                  ? 'flex-column align-start'
                  : 'flex-row align-start'
              "
            >
              <div style="min-width: 0">
                <div class="d-flex align-center flex-wrap">
                  <div class="d-flex align-center order-title-wrap">
                    <v-card-title class="pa-0 headline">
                      Order {{ `${storeId}${order.aliasId}` }}
                    </v-card-title>
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on, attrs }">
                        <v-btn
                          icon
                          small
                          class="ml-2 title-copy"
                          v-on="on"
                          v-bind="attrs"
                          @click="copyLink"
                        >
                          <v-icon size="14" color="grey darken-1">
                            mdi-content-copy
                          </v-icon>
                        </v-btn>
                      </template>
                      <span>Copy order link</span>
                    </v-tooltip>
                  </div>
                  <!-- Order status chip - derived from garment statuses.
                       Hidden for now.
                  <v-chip
                    v-if="orderStatusChip"
                    small
                    label
                    class="ml-3 status-chip"
                    :color="orderStatusChip.color"
                    text-color="white"
                  >
                    {{ orderStatusChip.name }}
                  </v-chip>
                  -->
                </div>
                <div class="d-flex align-center flex-wrap mt-1 header-meta">
                  <router-link
                    v-if="customer"
                    :to="'../../customers/' + customer.id"
                    class="font-weight-medium"
                  >
                    {{ customer | name }}
                  </router-link>
                  <!-- Same group tagging as the customer profile, on the
                       customer this order belongs to. -->
                  <customer-group-tags
                    v-if="customer"
                    :customer-id="customer.id"
                    class="ml-4 header-groups"
                  />
                </div>
              </div>
              <div
                class="d-flex align-center"
                :class="
                  $vuetify.breakpoint.smAndDown ? 'mt-3' : 'ml-auto justify-end'
                "
              >
                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      icon
                      v-on="on"
                      v-bind="attrs"
                      @click="togglePinOrder"
                    >
                      <v-icon size="20" color="favorite">
                        {{
                          !isPinnedOrder
                            ? 'mdi-bookmark-outline'
                            : 'mdi-bookmark'
                        }}
                      </v-icon>
                    </v-btn>
                  </template>
                  <span>
                    {{ !isPinnedOrder ? 'Bookmark Order' : 'Remove Bookmark' }}
                  </span>
                </v-tooltip>
                <!-- Applicability (review process, roles) decides whether these
                     render; an empty order only disables them, so the header
                     keeps its shape while garments come and go. -->
                <v-btn
                  v-if="isReviewProcess && isUseReviewProcess"
                  class="ml-2"
                  :loading="loadingReviewOrderModal"
                  :disabled="loadCards || !garmentCards.length"
                  @click="showIncompleteModal(1)"
                  id="mark-for-review-button"
                >
                  <v-icon size="16" left>mdi-clipboard-check-outline</v-icon>
                  Mark for Review
                </v-btn>
                <v-btn
                  v-if="
                    $auth.isGlobalAdmin ||
                    $auth.isStoreOwner ||
                    $auth.isStoreAdmin ||
                    order.isOrderSubmission
                  "
                  class="ml-2"
                  :loading="loadingsubmitOrderModal"
                  :disabled="loadCards || !garmentCards.length"
                  @click="showIncompleteModal(2)"
                  id="check-and-submit-button"
                >
                  <v-icon size="16" left>mdi-send-check-outline</v-icon>
                  Check and Submit
                </v-btn>
              </div>
            </div>

            <v-divider />

            <v-row no-gutters class="pa-5">
              <v-col cols="12" md="7" class="details-col">
                <v-card-subtitle class="caps pa-0">
                  Order Details
                </v-card-subtitle>
                <div class="d-flex flex-wrap header-details mt-3">
                  <div class="detail-item">
                    <div class="detail-label">Date written</div>
                    <div class="detail-value">
                      <date-span :date="order.createdDate" />
                    </div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Sales rep</div>
                    <div class="d-flex align-center">
                      <v-avatar
                        v-if="$vuetify.breakpoint.smAndUp"
                        size="22"
                        class="user-avatar mr-2"
                        :class="{ primary: !order.storeUserNickName }"
                      >
                        <img
                          v-if="order.storeUserPicture"
                          :src="order.storeUserPicture"
                          class="img-optimize"
                        />
                      </v-avatar>
                      <span class="detail-value">{{ salesRepName }}</span>
                    </div>
                  </div>
                  <!-- Read-only: a receipt number belongs to a payment, not to
                       the order, so it is entered beside the payment that
                       carries it and only reported here - one tag per payment
                       that has one. -->
                  <div class="detail-item">
                    <div class="detail-label">Receipt #</div>
                    <div class="detail-value receipt-chips">
                      <template v-if="receiptChips.length">
                        <span
                          v-for="chip in receiptChips"
                          :key="chip.id"
                          class="receipt-chip"
                        >
                          #{{ chip.receiptNumber }}
                        </span>
                      </template>
                      <span v-else class="receipt-chips__empty">&mdash;</span>
                    </div>
                  </div>
                  <div v-if="isMultiStoreOrderUi" class="detail-item">
                    <div class="detail-label">Origin Location</div>
                    <v-select
                      v-model="originStoreLocationId"
                      @change="changeOriginLocation"
                      :items="locations"
                      item-text="location"
                      item-value="id"
                      placeholder="Select location"
                      dense
                      color="grey darken-4"
                      :menu-props="{
                        offsetY: true,
                        transition: 'slide-y-transition',
                        nudgeBottom: 2,
                      }"
                      class="header-input"
                      outlined
                      hide-details
                    ></v-select>
                  </div>
                  <div v-if="isMultiStoreOrderUi" class="detail-item">
                    <div class="detail-label">Ship To</div>
                    <v-select
                      v-model="storeLocationId"
                      @change="changeLocation"
                      :items="locations"
                      item-text="location"
                      item-value="id"
                      placeholder="Select location"
                      dense
                      color="grey darken-4"
                      :menu-props="{
                        offsetY: true,
                        transition: 'slide-y-transition',
                        nudgeBottom: 2,
                      }"
                      class="header-input"
                      outlined
                      hide-details
                    ></v-select>
                  </div>
                  <div v-if="hasRTCGarments" class="detail-item">
                    <div class="detail-label">RTC Sale Type</div>
                    <v-select
                      v-model="saleType"
                      @change="changeSaleType"
                      :items="saleTypes"
                      dense
                      color="grey darken-4"
                      :menu-props="{
                        offsetY: true,
                        transition: 'slide-y-transition',
                        nudgeBottom: 2,
                      }"
                      class="header-input"
                      outlined
                      hide-details
                    ></v-select>
                  </div>
                </div>
              </v-col>

              <v-col cols="12" md="5" class="notes-col">
                <div class="d-flex align-center">
                  <v-card-subtitle class="caps pa-0 mr-4">
                    Notes
                  </v-card-subtitle>
                  <v-btn-toggle
                    v-model="notesTab"
                    mandatory
                    borderless
                    class="notes-segmented"
                  >
                    <v-btn v-for="tab in notesTabs" :key="tab.key" text>
                      <span>{{ tab.label }}</span>
                      <span
                        v-if="noteHasContent(tab.key)"
                        class="notes-dot"
                      ></span>
                    </v-btn>
                  </v-btn-toggle>
                </div>
                <div
                  v-show="!isFocused"
                  class="notes-display cursor-pointer"
                  :class="{ 'notes-display--empty': !activeNotesHasContent }"
                  @click="focusNotes()"
                >
                  <div
                    v-if="activeNotesHasContent"
                    class="notes-body"
                    v-html="activeNotes"
                  ></div>
                  <template v-else>
                    <span class="notes-empty">
                      <v-icon size="16" class="mr-1">mdi-plus</v-icon>
                      {{ activeNotesTab.placeholder }}
                    </span>
                    <div class="explainer notes-scope">
                      {{ activeNotesTab.scope }}
                    </div>
                  </template>
                </div>
                <div v-show="isFocused" class="notes-editor tiptap-focus-div">
                  <tiptap-vuetify
                    :key="notesTab"
                    :card-props="{ flat: true }"
                    ref="tipTap"
                    placeholder=""
                    :extensions="extensions"
                    v-model="activeNotes"
                    @blur="saveNotes"
                  ></tiptap-vuetify>
                  <div class="d-flex mt-3">
                    <v-btn small depressed class="ml-2 mb-2" @click="saveNotes">
                      Save
                    </v-btn>
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>

      <!-- New Table Section TEST -->
      <!-- <v-container>
      <v-data-table headers="headers" :items="items"></v-data-table>
    </v-container> -->

      <!-- Card Container -->
      <v-row class="ma-0 order-grid" align="start">
        <v-col cols="12" md="8" lg="9" class="pa-0 pr-md-6 order-main">
          <v-card outlined class="garments-card">
            <div
              class="d-flex align-center flex-wrap garments-card__header"
              :class="{
                'garments-card__header--divided': garmentCards.length,
                'garments-card__header--empty': isGarmentsHeaderEmpty,
              }"
            >
              <div class="d-flex align-center flex-wrap">
                <!-- These two are keyed to garmentCards, which is empty while
                     the rows load, so without this they pop in a beat after the
                     rest of the header. -->
                <template v-if="loadCards">
                  <v-skeleton-loader type="image" class="sk-toolbar-btn mr-2" />
                  <v-skeleton-loader type="image" class="sk-toolbar-btn" />
                </template>
                <!-- With no garments the large placeholder below is the call to
                     action, so the toolbar copy of it would just be a duplicate. -->
                <v-btn
                  v-if="garmentCards.length"
                  color="primary"
                  depressed
                  class="mr-2"
                  :loading="isloadingCO"
                  :disabled="isFreeTier && garmentsCount >= 10"
                  @click="handleAddGarmentsClicked"
                  id="add-garments-button"
                >
                  <v-icon left size="16">mdi-plus</v-icon>
                  Add Garments
                </v-btn>
                <!-- Hidden rather than disabled with no garments, matching
                     Measure Garments below: both act on garments that exist. -->
                <v-btn
                  v-if="garmentCards.length"
                  @click="$refs.updateAllGarments.open()"
                  id="update-all-garments-button"
                >
                  <v-icon left size="16">mdi-format-list-checks</v-icon>
                  Update All
                </v-btn>
              </div>
              <div class="ml-auto d-flex align-center flex-wrap">
                <v-btn
                  v-if="garForMeasurement.length"
                  class="mr-2"
                  @click="$refs.addOrderMeasurements.open()"
                  id="measure-garments-button"
                >
                  <v-icon left size="16">mdi-human-male-height</v-icon>
                  Measure Garments
                </v-btn>
                <customer-master-measurement-button
                  v-if="
                    isMasterMeasurementFormEnabled &&
                    isMasterMeasurementFormEnabledForStore
                  "
                  :mmMeasureLoading="mmMeasureLoading"
                  @open-mm-form="handleOpenMasterMeasurementForm"
                  id="master-measurement-button"
                />
                <v-menu
                  v-if="garmentCards.length"
                  offset-y
                  left
                  transition="slide-y-transition"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      icon
                      v-bind="attrs"
                      v-on="on"
                      id="sort-garments-button"
                    >
                      <!-- Matches the Sort control in the Add Garments drawer,
                           which is a text button and so renders in primary. -->
                      <v-icon size="17" color="primary">mdi-sort</v-icon>
                    </v-btn>
                  </template>
                  <v-list dense class="pt-1">
                    <!-- pl-6 lines the label up with the option titles below,
                         which sit 8px in from the subheader's default inset. -->
                    <v-subheader class="pl-6 pr-4 pb-0 mb-n1">
                      Sort by...
                    </v-subheader>
                    <v-list-item
                      v-for="option in sortOptions"
                      :key="option.value"
                      class="pl-4 pr-10"
                      @click="sortGarments(option.value)"
                    >
                      <v-list-item-title>{{ option.label }}</v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-menu>
              </div>
            </div>
            <!-- The band separates rows from the header; with no garments the
                 empty state should sit flush against it instead. -->
            <div v-if="garmentCards.length" class="garments-card__gap"></div>
            <div class="card-container" :class="{ 'is-dragging': drag }">
              <!-- Garment Cards Loading Skeleton -->
              <!-- Skeletons mirror the garment row layout: swatch on the
                   left, name block, two fields, status chip, task chips. -->
              <template v-if="loadCards">
                <div
                  v-for="i in 3"
                  :key="'skeleton-' + i"
                  class="garment-row-skeleton"
                >
                  <div class="d-flex align-start">
                    <v-skeleton-loader type="image" class="sk-swatch mr-2" />
                    <div class="sk-main">
                      <v-skeleton-loader type="text" class="sk-mfr" />
                      <v-skeleton-loader type="text" class="sk-name" />
                      <v-skeleton-loader type="text" class="sk-fabric" />
                    </div>
                    <div class="sk-field sk-field--number">
                      <v-skeleton-loader type="text" class="sk-label" />
                      <v-skeleton-loader type="image" class="sk-input" />
                    </div>
                    <div class="sk-field sk-field--price">
                      <v-skeleton-loader type="text" class="sk-label" />
                      <v-skeleton-loader type="image" class="sk-input" />
                    </div>
                    <div class="sk-field sk-field--qty">
                      <v-skeleton-loader type="text" class="sk-label" />
                      <v-skeleton-loader type="image" class="sk-input" />
                    </div>
                  </div>
                  <!-- The status button shares this line with the task chips in
                       a real row, not the field line above. -->
                  <div class="d-flex align-center sk-tasks">
                    <v-skeleton-loader type="image" class="sk-chip mr-2" />
                    <v-skeleton-loader type="image" class="sk-chip" />
                    <v-skeleton-loader type="image" class="sk-status ml-auto" />
                  </div>
                </div>
              </template>

              <!-- Actual Garment Cards.
                   The fallback clone is appended to this container, so it
                   becomes :last-child mid-drag - see the sortable-drag rules
                   in the styles below. It has to stay in here: Vuetify 2
                   namespaces every utility class under .v-application, so a
                   clone parked on body loses d-flex, spacing and the rest,
                   and the dragged row falls apart. -->
              <draggable
                v-else
                v-model="garmentCards"
                class="row wrap"
                style="margin: 0"
                @change="changedOrder"
                animation="200"
                @start="onGarmentDragStart"
                @end="onGarmentDragEnd"
                filter=".garment-info-drawer, .v-navigation-drawer, .v-overlay, .not-droppable, .empty-card, .row-swatch, .v-btn, .v-input, .v-chip, .fabric-chip, .task-chip, .v-menu__content, a, input, .v-select"
                :prevent-on-filter="false"
                force-fallback="true"
                :move="checkMove"
              >
                <v-col
                  v-for="garment in garmentCards"
                  :key="garment.id"
                  class="col-12"
                  style="padding: 0"
                >
                  <v-slide-y-reverse-transition>
                    <order-card
                      v-show="garment.show"
                      layout="row"
                      :garment="garment"
                      :order="order"
                      :customerName="customerFullName"
                      :fabricSources="fabricSources"
                      :manufacturerFabricSources="manufacturerFabricSources"
                      :measurementSavedData="measurementSavedData"
                      :statuses="statuses"
                      @delete="deleteCard"
                      @closeEditDesign="fetchAllDetails(false)"
                      @updateCard="handleSingleCardUpdate"
                      @updateCards="fetchAllDetails(false)"
                      @updateActiveProfileIds="updateActiveProfileIds"
                      @reviewed="handleReviewed"
                      @updateOngoingCustomer="handleUpdateOngoingCustomer()"
                      @softreset="softreset"
                      @preview="previewGarment"
                      @createNewOrder="createNewOrder"
                      @update:price="handleGarmentPriceUpdate"
                      @update:quantity="handleGarmentQuantityUpdate"
                    />
                  </v-slide-y-reverse-transition>

                  <div class="ghost-bg" style="height: calc(100% - 10px)"></div>
                </v-col>

                <v-col
                  class="not-droppable col-12 pa-0"
                  @dragover.prevent
                  v-if="!loadCards && !garmentCards.length"
                >
                  <v-card
                    flat
                    class="empty-card d-flex align-center justify-center"
                    @click="openAddGarmentModal"
                    :ripple="{ class: 'primary--text text-lighten-2' }"
                    v-if="!garmentCards.length"
                  >
                    <div
                      class="d-flex flex-column justify-center grow"
                      style="height: 100%"
                    >
                      <div class="d-block text-center mt-4">
                        <v-icon size="30">mdi-plus</v-icon>
                        <v-card-text class="pt-0 primary--text">
                          <div class="primary--text">Add Garments</div>
                          <v-chip
                            v-if="
                              $vuetify.breakpoint.mdAndUp && !isIos && !isMobile
                            "
                            class="mt-2 keyboard-hint"
                            style="
                              background-color: rgba(0, 0, 0, 0.04) !important;
                            "
                            x-small
                            label
                          >
                            <span style="color: rgba(0, 0, 0, 0.5)">
                              {{ isMac ? '⌘' : 'CTRL' }} + G
                            </span>
                          </v-chip>
                        </v-card-text>
                      </div>
                    </div>
                  </v-card>
                </v-col>
                <!-- <v-col class="d-flex justify-center" v-if="loadCards">
                  <v-progress-circular
                    :size="50"
                    color="primary"
                    indeterminate
                  ></v-progress-circular>
                </v-col> -->
              </draggable>
              <!-- Sits under the placeholder rather than in a banner at the top
                   of the page: the reader is already looking here, and the note
                   is about the empty state directly above it. -->
              <div
                v-if="autoDiscardAt && !garmentCards.length"
                class="empty-order-note d-flex align-center justify-center flex-wrap"
              >
                <span>
                  Empty orders are automatically discarded after
                  {{ discardTtlHours }} hours.
                </span>
                <span class="ml-2 text-no-wrap">
                  Discards in {{ discardCountdown }}
                </span>
                <v-btn
                  text
                  small
                  class="ml-2 discard-now-btn"
                  @click="removeItem()"
                >
                  <v-icon size="14" left>mdi-close-circle-outline</v-icon>
                  Discard Now
                </v-btn>
              </div>
            </div>
          </v-card>
          <!-- Its own card, a sibling of the garments card rather than content
               inside it: the garments card holds what is on this order, and
               shortcuts are a tool that sits beside it like Customer Photos. -->
          <div class="mt-4" v-if="!loadCards">
            <GarmentShortcuts
              :store-id="storeId"
              :pinned-garments="pinnedGarments"
              :adding-shortcut="addingShortcut"
              :is-free-tier="isFreeTier"
              :garments-count="garmentsCount"
              :is-ios="isIos"
              :is-mobile="isMobile"
              @add-pinned-garment="handleAddPinnedGarmentClicked"
              @shortcut-added="fetchPinnedGarments"
              @reorder="onPinnedGarmentsReorder"
            />
          </div>
          <div class="mt-4">
            <v-card outlined class="photos-card">
              <v-card-text class="pa-5">
                <v-card-subtitle class="caps pa-0 mb-3">
                  Customer Photos
                </v-card-subtitle>
                <customer-photos
                  v-if="customer"
                  ref="CustomerPhotos"
                  :id="`${customer.id}`"
                />
              </v-card-text>
            </v-card>
          </div>
        </v-col>
        <v-col cols="12" md="4" lg="3" class="pa-0 order-rail">
          <v-card outlined class="payment-card">
            <!-- Loading has to come first: the empty state below reads off
                 garmentCards, which is still [] while the rows are being
                 fetched, so an order that does have garments would otherwise
                 be told to add one. -->
            <v-card-text v-if="loadCards" class="pa-5">
              <div class="d-flex align-center justify-space-between">
                <v-card-subtitle class="caps pa-0">Payment</v-card-subtitle>
                <v-skeleton-loader type="image" class="sk-pay-status" />
              </div>
              <v-skeleton-loader type="image" class="sk-pay-amount mt-3" />
              <v-skeleton-loader type="text" class="sk-pay-note" />
              <v-divider class="my-4" />
              <v-skeleton-loader type="image" class="sk-pay-btn" />
            </v-card-text>
            <!-- Empty state: keyed to having no garments, not to a zero total,
                 so an order with unpriced garments keeps the live card. -->
            <v-card-text v-else-if="!garmentCards.length" class="pa-5">
              <div class="d-flex align-center justify-space-between">
                <v-card-subtitle class="caps pa-0">Payment</v-card-subtitle>
                <!-- Display only. There is nothing to pay for, so the status
                     dropdown would offer states that cannot apply yet. -->
                <payment-status-chip status="not_started" />
              </div>

              <div class="pay-amount pay-amount--empty mt-3">$&mdash;</div>
              <div class="pay-empty-note">
                The order total is calculated from its garments. Add one and
                pricing appears here.
              </div>

              <v-divider class="my-4" />

              <v-btn depressed block disabled>Record Payment</v-btn>
            </v-card-text>
            <v-card-text v-else class="pa-5">
              <div class="d-flex align-center justify-space-between">
                <v-card-subtitle class="caps pa-0">Payment</v-card-subtitle>
                <v-menu offset-y left nudge-bottom="4">
                  <template v-slot:activator="{ on, attrs }">
                    <button
                      type="button"
                      class="pay-status-trigger d-flex align-center"
                      v-on="on"
                      v-bind="attrs"
                    >
                      <payment-status-chip :status="effectivePaymentStatus" />
                      <v-icon size="16" class="ml-1" color="grey">
                        mdi-chevron-down
                      </v-icon>
                    </button>
                  </template>
                  <v-list dense>
                    <v-list-item
                      v-for="opt in paymentStatusOptions"
                      :key="opt"
                      @click="selectPaymentStatus(opt)"
                    >
                      <payment-status-chip :status="opt" />
                    </v-list-item>
                  </v-list>
                </v-menu>
              </div>

              <div class="d-flex align-baseline flex-wrap mt-3">
                <span class="pay-amount">
                  {{ formatCentsAsDollars(totalCents) }}
                </span>
              </div>
              <!-- With no payments the progress bar and paid/total meta say
                   nothing useful, so a single info line replaces them. All of
                   this reports recorded money, never the amount field: typing
                   a figure into the box below is not a payment, so it must not
                   fill the bar or read as paid. -->
              <div v-if="recordedCents === 0" class="pay-no-payments">
                <v-icon size="16" class="mr-1">mdi-information-outline</v-icon>
                No payment recorded
              </div>
              <template v-else>
                <div v-if="outstandingCents > 0" class="pay-balance-note">
                  {{ balanceDueDisplay }} balance due
                </div>

                <v-progress-linear
                  :value="paidPercent"
                  height="8"
                  rounded
                  :color="paidBarColor"
                  background-color="rgba(0, 0, 0, 0.07)"
                  class="mt-4"
                ></v-progress-linear>

                <div class="d-flex justify-space-between mt-2 pay-meta">
                  <span>{{ formatCentsAsDollars(recordedCents) }} paid</span>
                  <span>of {{ formatCentsAsDollars(totalCents) }} total</span>
                </div>
              </template>

              <v-divider class="my-4" />

              <!-- The way back to the fields on a part-paid order, in place of
                   a small + Add on the list header below: taking the rest of
                   the money is the only thing left to do here, so it reads as
                   the one action rather than a link beside a heading. Nothing
                   owed means nothing to add, and while the fields are open it
                   would only reopen what is already on screen. -->
              <v-btn
                v-if="
                  paymentRecords.length && outstandingCents && !addingPayment
                "
                depressed
                block
                :disabled="recordingPayment"
                class="mb-4"
                @click="startAddPayment"
              >
                <v-icon size="16" left>mdi-plus</v-icon>
                Add another payment
              </v-btn>

              <!-- The way in to a payment. They go once one is recorded, since
                   the record below already carries both values and leaving them
                   would offer a second, editable copy of the same two numbers -
                   until Add another payment asks for them back. Same condition
                   as the button they feed. -->
              <template v-if="!paymentRecords.length || addingPayment">
                <v-card-subtitle class="caps pa-0">
                  Record a payment
                </v-card-subtitle>
                <div class="mt-3">
                  <div class="detail-label">Amount</div>
                  <v-text-field
                    ref="amountField"
                    :value="amountPaidDisplay"
                    @input="onAmountPaidInput"
                    prefix="$"
                    outlined
                    dense
                    hide-details
                    placeholder="0.00"
                    inputmode="numeric"
                    single-line
                    clearable
                  ></v-text-field>
                </div>

                <!-- Shortcuts for the field above. Full and Half are the two
                     amounts worth a button; Other just hands the field back
                     for a figure only the user knows. Whichever matches what
                     is in the field reads as picked. The amounts themselves
                     stay out of the labels - they are already on the field
                     these fill and in the total above it. Half only earns a
                     button on the first payment - see showHalfPreset. -->
                <div class="pay-presets mt-2">
                  <v-btn
                    small
                    depressed
                    class="pay-preset rounded-pill"
                    :class="{ 'pay-preset--on': amountPreset === 'full' }"
                    :disabled="!outstandingCents"
                    @click="applyAmountPreset('full')"
                  >
                    Full
                  </v-btn>
                  <v-btn
                    v-if="showHalfPreset"
                    small
                    depressed
                    class="pay-preset rounded-pill"
                    :class="{ 'pay-preset--on': amountPreset === 'half' }"
                    :disabled="!outstandingCents"
                    @click="applyAmountPreset('half')"
                  >
                    Half
                  </v-btn>
                  <v-btn
                    small
                    depressed
                    class="pay-preset rounded-pill"
                    :class="{ 'pay-preset--on': amountPreset === 'other' }"
                    :disabled="!outstandingCents"
                    @click="applyAmountPreset('other')"
                  >
                    Other
                  </v-btn>
                </div>

                <!-- Not saved on blur: the number belongs to the payment being
                     recorded, and recordPayment carries it through to the order
                     and its garments. Saving here would also mean a blank field
                     on a second payment could wipe the last one. -->
                <div class="mt-3">
                  <div class="detail-label">Receipt #</div>
                  <v-text-field
                    v-model="receiptNumber"
                    outlined
                    dense
                    hide-details
                    single-line
                  ></v-text-field>
                </div>
              </template>

              <!-- Records exactly what is in the field above, so it is dead
                   until an amount is entered. Shown alongside those fields,
                   whether they are here because nothing is recorded yet or
                   because + Add asked for them. `dark` only while enabled: it
                   would force white text onto the grey disabled ground. -->
              <v-btn
                v-if="!paymentRecords.length || addingPayment"
                color="success"
                depressed
                block
                :dark="amountPaidCents > 0"
                :disabled="!amountPaidCents || recordingPayment"
                :loading="recordingPayment"
                class="mt-4"
                @click="recordPayment(amountPaidCents)"
              >
                Record Payment
              </v-btn>

              <!-- The log behind the totals above. Adding to it is offered by
                   the button over the divider, not from this header. -->
              <div v-if="paymentRecords.length" class="pay-records mt-4">
                <v-card-subtitle class="caps pa-0 mb-2">
                  Payments
                </v-card-subtitle>

                <div
                  v-for="payment in paymentRecords"
                  :key="payment.id"
                  class="pay-record"
                >
                  <v-icon size="16" class="pay-record__check" color="success">
                    mdi-check-circle-outline
                  </v-icon>
                  <span class="pay-record__amount">
                    {{ formatCentsAsDollars(payment.amount) }}
                  </span>
                  <span class="pay-record__date">
                    <date-span :date="payment.createdDate" />
                  </span>
                  <span class="pay-record__who">
                    {{ payment.createdByName || 'Unknown user' }}
                    <span
                      v-if="payment.receiptNumber"
                      class="pay-record__receipt receipt-chip"
                    >
                      #{{ payment.receiptNumber }}
                    </span>
                  </span>
                  <!-- Wrapped because v-menu renders its activator as a
                       sibling of its own div, not a child: unwrapped that is
                       two grid items, and the stray button auto-placed itself
                       into the first free cell, left of the name. -->
                  <span class="pay-record__menu">
                    <v-menu offset-y left nudge-bottom="4">
                      <template v-slot:activator="{ on, attrs }">
                        <v-btn icon x-small v-on="on" v-bind="attrs">
                          <v-icon size="16" color="grey">
                            mdi-dots-vertical
                          </v-icon>
                        </v-btn>
                      </template>
                      <v-list dense>
                        <v-list-item
                          :disabled="deletingPaymentId === payment.id"
                          @click="deletePaymentRecord(payment)"
                        >
                          <v-list-item-icon class="mr-2">
                            <v-icon size="18" color="error">
                              mdi-close-circle-outline
                            </v-icon>
                          </v-list-item-icon>
                          <v-list-item-title>Remove Payment</v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </span>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
      <!-- Cards only, not fetchAllDetails: everything the dialog edits
           (dates, ship-to, remake, priority) lives on the garment cards, and
           the full chain re-ran ten sequential requests - fabric sources,
           statuses, the order, customer, pinned shortcuts, locations - for
           data this dialog cannot change. It was most of the wait between
           saving and the cards updating. -->
      <dialog-update-all-garments
        ref="updateAllGarments"
        :garments="garmentCards"
        @updated="updateCard(false)"
      />
      <!-- submit orders modal -->
      <SubmitOrderModal
        :submitOrderData="submitOrderData"
        :customer="customer"
        :orderId="orderId"
        @updateCard="updateCard"
        ref="submitOrderModal"
      />
      <AddGarmentModal
        @garments="addToGarments"
        @pinGarment="fetchPinnedGarments"
        @close="showAddGarmentModal = false"
        ref="addGarmentModal"
        :order="order"
      />
      <!-- dialogue / modal for selecting garment-type -->
      <AddOrderMeasurementsModal
        :itemsForMeasurements="garForMeasurement"
        :preselect="true"
        @continue="openEMModal"
        ref="addOrderMeasurements"
      />
      <!-- full screen dialog for editing Master Measurements -->
      <edit-measurement-modal
        :loading="loadingEMModal"
        :garment="childFields"
        :customerName="customerFullName"
        @done="editMasterMeasurements"
        @beforeExit="saveIndividual"
        :linearLoading="linearLoading"
        :saveQueueHasErrors="saveQueueHasErrors"
        :saveQueueFailedCount="saveQueueFailedCount"
        @retry-failed-saves="retrySaveQueue"
        :templates="measurementTemplates"
        :activeProfileIds="activeProfileIds"
        @replace-fields="openEMModal(curSel, 'master-set', true)"
        ref="addMeasurementsModal"
      />
      <!-- mark for review modal -->
      <mark-for-modal
        :submitOrderData="submitOrderData"
        :customer="customer"
        :orderId="orderId"
        @updateCard="updateCard"
        ref="markForReviewModal"
      />
      <alert-incomplete-orders-modal
        ref="incompleteModal"
        :incompleteGarments="incompleteGarments"
        @continue="continueToModal"
      />
      <multi-review-and-lock
        ref="multiReviewAndLock"
        :order="order"
        :garments="garmentCards"
        :fabricSourcesForStore="fabricSources"
        :manufacturerFabricSources="manufacturerFabricSources"
      />
      <dialog-old-order-warning
        ref="dialogOldOrderWarning"
        @continue="continueOldOrderWarning"
        @createNewOrder="createNewOrder"
        :first-name="customer?.firstName || ''"
        :last-name="customer?.lastName || ''"
      />
    </v-container>

    <v-dialog v-model="tabBlocked" persistent max-width="500">
      <v-card>
        <v-card-title class="pb-1">Order Open in Another Tab</v-card-title>
        <v-card-text class="pt-1 d-flex">
          <div class="mb-4">
            <img
              src="@/assets/imgs/tabs.png"
              alt="duplicate tabs"
              style="width: 100%; width: 200px"
            />
          </div>
          <div class="ml-4">
            This order is currently open in another tab on your browser. To
            avoid conflicts, please close this tab or go back to the previous
            page.
          </div>
        </v-card-text>
        <v-card-actions class="pt-0">
          <v-spacer></v-spacer>
          <v-btn v-if="canUseBrowserBack" text @click="$router.go(-1)">
            <v-icon size="16" left>mdi-arrow-left</v-icon>
            Go Back
          </v-btn>
          <v-btn elevation="0" color="primary" @click="closeTab">
            <v-icon size="16" left>mdi-close</v-icon>
            Close Tab
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import draggable from 'vuedraggable';
  import _ from 'lodash';
  import moment from 'moment';
  import MeasurementSaveQueue from '@/utils/measurementSaveQueue';
  import OrderCard from '@/components/store/order/GarmentCard.vue';
  // Lazy load - only loads when component is first rendered
  const AddGarmentModal = () =>
    import('@/components/store/order/add-garments/DialogAddGarments.vue');
  import AddOrderMeasurementsModal from '@/components/store/DialogAddMeasurements.vue';
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import { mapActions, mapGetters } from 'vuex';
  import {
    convertMeasurementTemplates,
    parseWriteInContentForMultiSelect,
    getPronoun,
  } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    invalidStatus,
    orderStatuses,
    garmentStatuses,
    importantStatuses,
    convertSpecialStatus,
  } from '@/utils/statusUtils';
  import mBookendTop from '@/utils/mBookendTop.json';
  import mixin from '@/utils/mixin';
  import SubmitOrderModal from '@/components/store/order/CheckAndSubmitModal.vue';
  import AlertIncompleteOrdersModal from '@/components/store/order/DialogAlertIncompleteOrders.vue';
  import MarkForModal from '@/components/store/order/DialogMarkForReview.vue';
  import CustomerPhotos from '@/components/store/customer-detail/customer-photos/CustomerPhotos.vue';
  import MultiReviewAndLock from '@/components/store/review-and-lock/MultiReviewAndLock.vue';
  import checkApp from '@/utils/checkApp';
  import DialogOldOrderWarning from '@/components/store/order/DialogOldOrderWarning.vue';
  import GarmentShortcuts from '@/components/store/order/GarmentShortcuts.vue';
  import DialogUpdateAllGarments from '@/components/store/order/DialogUpdateAllGarments.vue';
  import CustomerGroupTags from '@/components/store/CustomerGroupTags.vue';
  import { acquireOrderDetailTabLock } from '@/utils/orderDetailSingleTabLock';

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
    Blockquote,
    HardBreak,
    HorizontalRule,
    History,
  } from 'tiptap-vuetify';
  import CustomerMasterMeasurementButton from '@/components/store/customer-detail/CustomerMasterMeasurementButton.vue';
  import PaymentStatusChip, {
    STATUS_META as PAYMENT_STATUS_META,
  } from '@/components/utility/PaymentStatusChip.vue';

  export default {
    name: 'OrderDetail',
    mixins: [mixin, checkApp],

    components: {
      OrderCard,
      MarkForModal,
      AddGarmentModal,
      AddOrderMeasurementsModal,
      EditMeasurementModal,
      draggable,
      SubmitOrderModal,
      TiptapVuetify,
      AlertIncompleteOrdersModal,
      CustomerPhotos,
      CustomerMasterMeasurementButton,
      MultiReviewAndLock,
      DialogOldOrderWarning,
      DialogUpdateAllGarments,
      CustomerGroupTags,
      GarmentShortcuts,
      PaymentStatusChip,
      // StoreLocationModal,
    },
    data() {
      return {
        // Ticks once a minute so the empty-order countdown stays current.
        discardNow: Date.now(),
        headers: [
          { text: 'Make', value: 'manf' },
          { text: 'Gar #', value: 'garmentNumber' },
          { text: 'Fabric Supplier', value: 'fabricName' },
          { text: 'Fabric #', value: 'fabricNumber' },
          { text: 'Fabric', value: 'fabric' },
          { text: 'Status', value: 'status' },
          { text: 'Created by', value: 'createdBy' },
          { text: false, value: 'action', sortable: false },
        ],
        hideDetails: false,
        notes: null,
        stylePreferences: null,
        wishList: null,
        notesTab: 0,
        notesTabs: [
          {
            key: 'order',
            label: 'Order Notes',
            placeholder: 'Add a note for this order',
            scope:
              'Saved to this order only. Never sent to your manufacturers.',
          },
          {
            key: 'stylePreferences',
            label: 'Style Preferences',
            placeholder: 'Add style preferences',
            scope: 'Saved to customer, always shown on the order screen.',
          },
          {
            key: 'wishList',
            label: 'Wish List',
            placeholder: 'Add a wish list item',
            scope: 'Saved to customer, always shown on the order screen.',
          },
        ],
        customerFullName: null,
        customer: null,
        order: {},
        storeLocationId: null,
        originStoreLocationId: null,
        garmentCards: [],
        // Set by the draggable's @start/@end. Declared here so it is reactive:
        // assigning it only in the handlers left the is-dragging class dead.
        drag: false,
        garmentPrices: {},
        garmentQuantities: {},
        sortOptions: [
          { value: 'number', label: 'Garment Number' },
          { value: 'type', label: 'Garment Type' },
          { value: 'price', label: 'Price' },
        ],
        receiptNumber: '',
        paymentStatus: 'open',
        // The payment log behind the totals - see recordPayment.
        paymentRecords: [],
        recordingPayment: false,
        // Keeps the amount and receipt fields on screen against an order that
        // already has a payment, which is the one case they would be hidden.
        addingPayment: false,
        deletingPaymentId: null,
        amountPaidDigits: '',
        // The last shortcut clicked. Only consulted when the amount field is
        // empty, which is the one state the amount cannot speak for itself -
        // see amountPreset.
        amountPresetPick: null,
        showAddGarmentModal: false,
        submitOrderData: [],
        garForMeasurement: [],
        childFields: [],
        measurementSavedData: [],
        loadingEMModal: false,
        loadingsubmitOrderModal: false,
        loadingReviewOrderModal: false,
        hardreload: true,
        linearLoading: 0,
        saveQueueHasErrors: false,
        saveQueueFailedCount: 0,
        loadCards: false,
        isInitialLoad: true,
        isFocused: false,
        lockedData: {
          garmentTypeName: null,
          manufacturerDisplayName: null,
          manufacturerName: null,
        },
        extensions: [
          Bold,
          Underline,
          Strike,
          ListItem,
          BulletList,
          OrderedList,
        ],
        orderId: null,
        fabricSources: [],
        manufacturerFabricSources: [],
        measurementTemplates: [],
        curSel: [],
        locations: [],
        statuses: [],
        importantStatuses,
        garmentStatuses,
        modalType: 0,
        saleType: '',
        saleTypes: ['Standard', 'Trunk Show', 'Employee Order'],
        mBookendTop: _.cloneDeep(mBookendTop),
        activeProfileIds: [],
        measurementFields: [],
        mmMeasureLoading: false,
        pinnedGarments: [],
        addingShortcut: null,
        isloadingCO: false,
        tabBlocked: false,
        tabLockRelease: null,
        tabLockWatchCancel: null,
      };
    },
    async created() {
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status === 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status === 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });

      const orderKey = `${this.storeId}/${this.$route.params.aliasid}`;
      const { primary, release, watchForRelease } =
        await acquireOrderDetailTabLock(orderKey);
      this.tabLockRelease = release;

      if (!primary) {
        this.tabBlocked = true;
        // Still load order data so the page under the scrim shows which order this is
        // (read-only GETs; tab lock only prevents concurrent editing in two tabs).
        this.fetchAllDetails(false);
        this.fetchStoreStatuses(this.storeId);
        if (watchForRelease) {
          this.tabLockWatchCancel = watchForRelease((newRelease) => {
            // The primary tab closed — we are now the primary holder.
            this.tabLockRelease = newRelease;
            this.tabLockWatchCancel = null;
            this.tabBlocked = false;
            this.fetchAllDetails();
            this.fetchStoreStatuses(this.storeId);
          });
        }
        return;
      }

      this.fetchAllDetails();
      this.fetchStoreStatuses(this.storeId);
    },
    mounted() {
      window.scroll(0, 0);
      document.addEventListener('keydown', this.garmentKey);
      this._cmAppliedHandler = () => {
        this.fetchGarmentCards();
      };
      this.$root.$on('cm-applied', this._cmAppliedHandler);
      this._saveQueue = new MeasurementSaveQueue(this.$http);
      this._saveQueueUnsub = this._saveQueue.onStateChange((state) => {
        this.linearLoading = state.pending + state.inflight;
        this.saveQueueHasErrors = state.failed > 0;
        this.saveQueueFailedCount = state.failed;
      });
      // Drives the empty-order countdown. A minute is plenty for a figure
      // quoted in hours and minutes.
      this._discardTicker = setInterval(() => {
        this.discardNow = Date.now();
      }, 60000);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.garmentKey);
      if (this._discardTicker) {
        clearInterval(this._discardTicker);
      }
      if (this._cmAppliedHandler) {
        this.$root.$off('cm-applied', this._cmAppliedHandler);
      }
      if (this._saveQueueUnsub) {
        this._saveQueueUnsub();
      }
      if (this._saveQueue) {
        this._saveQueue.destroy();
      }
      if (this.tabLockWatchCancel) {
        this.tabLockWatchCancel();
      }
      if (this.tabLockRelease) {
        this.tabLockRelease();
      }
    },
    watch: {
      activeNotes(val) {
        // The editor remounts on tab change (:key), so guard the ref: this can
        // fire while the old instance is being torn down.
        const tiptap = this.$refs.tipTap;
        if (!tiptap || !tiptap.editor) {
          return;
        }
        if (!tiptap.editor.focused) {
          tiptap.editor.setContent(val, false);
        }
      },
    },
    computed: {
      /**
       * Set by the backend only when this order genuinely qualifies for the
       * discard cron, and null when the cron is switched off for the
       * environment. So the notice can never promise a cleanup that will not
       * happen, and no eligibility rule is duplicated here.
       */
      autoDiscardAt() {
        return this.order && this.order.autoDiscardAt
          ? new Date(this.order.autoDiscardAt)
          : null;
      },
      /** Whole hours the order gets, derived rather than hardcoded as "72". */
      discardTtlHours() {
        if (!this.autoDiscardAt || !this.order || !this.order.createdDate) {
          return null;
        }
        const ms = this.autoDiscardAt - new Date(this.order.createdDate);
        return Math.round(ms / 3600000);
      },
      discardCountdown() {
        if (!this.autoDiscardAt) {
          return '';
        }
        const ms = this.autoDiscardAt - this.discardNow;
        if (ms <= 0) {
          return 'any moment';
        }
        const minutes = Math.floor(ms / 60000);
        const hours = Math.floor(minutes / 60);
        return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
      },
      activeNotesTab() {
        // v-btn-toggle can hand back an undefined index before it registers its
        // buttons, so this runs once with no index on first render.
        return this.notesTabs[this.notesTab] || this.notesTabs[0];
      },
      activeNotesHasContent() {
        return this.noteHasContent(this.activeNotesTab.key);
      },
      // One editor serves all three tabs, so it binds here rather than to a
      // fixed model. 'order' is order-scoped, the other two are customer-scoped.
      activeNotes: {
        get() {
          return this.noteFor(this.activeNotesTab.key);
        },
        set(val) {
          if (this.activeNotesTab.key === 'order') {
            this.notes = val;
          } else {
            this[this.activeNotesTab.key] = val;
          }
        },
      },
      /**
       * Every control in the garments card header is conditional, so an order
       * with no garments and no master-measurement button renders the header
       * with nothing in it - a bare strip of padding above the placeholder.
       * Mirrors the v-ifs in the template rather than measuring the DOM, so
       * the two stay in step.
       */
      isGarmentsHeaderEmpty() {
        return (
          // The skeleton buttons fill the header while the rows load, so the
          // trimmed padding would only be applied to then be taken away again.
          !this.loadCards &&
          !this.garmentCards.length &&
          !this.garForMeasurement.length &&
          !(
            this.isMasterMeasurementFormEnabled &&
            this.isMasterMeasurementFormEnabledForStore
          )
        );
      },
      // Whatever Auth0 gave us for the signed-in user, best label first.
      currentUserName() {
        const u = (this.$auth && this.$auth.user) || {};
        return u.name || u.nickname || u.email || null;
      },
      isMultiStoreOrderUi() {
        const fromOrderStore = this.order?.store;
        const fromOrder =
          fromOrderStore?.isMultiStoreEnabled ??
          fromOrderStore?.multiLocationEnabled;
        return this.isMultiStoreEnabled === true || fromOrder === true;
      },
      ...mapGetters([
        'garmentsCount',
        'isFreeTier',
        'ongoingCustomer',
        'storeId',
        'isMultiStoreEnabled',
        'isUseReviewProcess',
        'isReviewProcess',
        'isGarmentShortcutEnabled',
        'pinnedOrders',
        'hasAllStatuses',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
      ]),
      canUseBrowserBack() {
        return window.history.length > 1;
      },
      isOlderThan30Days() {
        return moment().diff(moment(this.order?.createdDate), 'days') > 30;
      },
      totalCents() {
        return this.garmentCards.reduce((sum, g) => {
          // Price is per unit, so a row bills at price x quantity. Rows that
          // predate quantity have none, so they count as a single unit.
          const quantity = this.garmentQuantities[g.id] || 1;
          return sum + (this.garmentPrices[g.id] || 0) * quantity;
        }, 0);
      },
      // Just the stored values - PaymentStatusChip owns the label and colours,
      // so listing them here again is how the two drifted apart before.
      paymentStatusOptions() {
        return ['open', 'balance_due', 'paid'];
      },
      amountPaidCents() {
        return parseInt(this.amountPaidDigits, 10) || 0;
      },
      // What it would take to settle the order, counting only money actually
      // recorded. Deliberately not derived from the amount field: the "Full"
      // button would count itself down as the figure it offers was typed in.
      outstandingCents() {
        return Math.max(0, this.totalCents - this.recordedCents);
      },
      // Money actually on the books. Everything that reports what has been
      // paid - the bar, the paid figure, the balance note - reads this rather
      // than the amount field, which only holds a figure someone is proposing.
      recordedCents() {
        return this.paymentRecords.reduce((sum, p) => sum + (p.amount || 0), 0);
      },
      // What the chip and the bar report. The stored status records what was
      // true when it was written, and a price or quantity edited afterwards
      // moves the total from under it - an order settled at the old figure is
      // not settled at the new one. Recorded money short of the total is
      // Partial, whatever the order still says.
      effectivePaymentStatus() {
        if (
          this.totalCents > 0 &&
          this.recordedCents > 0 &&
          this.recordedCents < this.totalCents
        ) {
          return 'balance_due';
        }
        return this.paymentStatus;
      },
      // The receipt numbers on the log, for the header to report. Payments
      // taken without one are skipped rather than shown as a bare "#".
      receiptChips() {
        return this.paymentRecords.filter((p) => p.receiptNumber);
      },
      // Half is a way of splitting the bill, which is a decision made on the
      // first payment. Once one is recorded the rest is a balance being
      // cleared, and half of what is left is not a figure anyone asks for -
      // so the row drops to settle it (Full) or name your own (Other).
      showHalfPreset() {
        return !this.paymentRecords.length;
      },
      // Which shortcut the amount currently matches, so one of them can read
      // as picked. Anything that is neither Full nor Half is, by definition,
      // some other amount - which is what moves the selection to Other on its
      // own once a figure is typed over what Full or Half filled in.
      amountPreset() {
        if (!this.amountPaidCents) {
          // An empty field is the only case the amount cannot answer for, and
          // Other is the only shortcut that leaves one behind: it clears the
          // field by design, so it has to stay picked on the click alone.
          return this.amountPresetPick === 'other' ? 'other' : null;
        }
        if (this.amountPaidCents === this.outstandingCents) {
          return 'full';
        }
        // Only while Half is on screen: with it hidden, half of the balance is
        // just another typed figure, and crediting it to a button nobody can
        // see would leave the row with nothing lit.
        if (
          this.showHalfPreset &&
          this.amountPaidCents === Math.round(this.outstandingCents / 2)
        ) {
          return 'half';
        }
        return 'other';
      },
      amountPaidDisplay() {
        const d = this.amountPaidDigits;
        if (!d) return '';
        const padded = d.padStart(3, '0');
        const dollars = padded.slice(0, -2).replace(/^0+(?=\d)/, '');
        const cents = padded.slice(-2);
        const dollarsWithCommas = dollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `${dollarsWithCommas}.${cents}`;
      },
      balanceDueDisplay() {
        return this.formatCentsAsDollars(this.outstandingCents);
      },
      // "Alex R." - first name plus last initial.
      salesRepName() {
        const first = this.order?.storeUserFirstName || '';
        const last = this.order?.storeUserLastName || '';
        if (!last) {
          return first;
        }
        return `${first} ${last.charAt(0)}.`.trim();
      },
      paidPercent() {
        if (!this.totalCents) {
          return 0;
        }
        return Math.min(100, (this.recordedCents / this.totalCents) * 100);
      },
      // Taken from the chip's own palette and keyed off the same status, so a
      // part-paid bar cannot read success green next to a Partial chip. Falls
      // back to the theme green for paid, which is the bar's own colour.
      paidBarColor() {
        const status = this.effectivePaymentStatus;
        const meta = PAYMENT_STATUS_META[status];
        return status === 'paid' || !meta ? 'success' : meta.dot;
      },
      storeLocationName() {
        if (!this.storeLocationId) {
          return '';
        }
        const storeLocation = this.locations.find(
          (el) => el.id == this.storeLocationId
        );
        if (storeLocation) {
          return storeLocation.location;
        }
        return '';
      },
      isPinnedOrder() {
        return this.pinnedOrders.some((po) => po.order.id == this.order.id);
      },
      // The API has no order-level status, so the header chip is derived from
      // the garments. Only shown when they all agree - a mixed order shows none.
      orderStatusChip() {
        const cards = this.garmentCards || [];
        if (!cards.length || !cards[0].statuses) {
          return null;
        }
        const first = cards[0].statuses;
        const allMatch = cards.every(
          (g) => g.statuses && g.statuses.name === first.name
        );
        return allMatch ? first : null;
      },
      incompleteGarments() {
        return this.garmentCards.filter((el) => {
          if (el.garmentStatus === 'locked') {
            return false;
          }
          const statusDesign = el.statusDesign;
          const statusMeasurement = el.statusMeasurement;
          if (
            statusDesign !== 'NEW' &&
            statusDesign !== 'NONE' &&
            statusDesign !== 'REQUIRED' &&
            statusMeasurement !== 'NEW' &&
            statusMeasurement !== 'NONE' &&
            statusMeasurement !== 'REQUIRED'
          ) {
            return false;
          }
          return true;
        });
      },
      hasRTCGarments() {
        return this.garmentCards.some(
          (el) =>
            el.form.manufacturer.name === 'Rochester Tailored Clothing' ||
            el.form.manufacturer.name ===
              'Rochester Tailored Clothing (Preloaded)' ||
            el.form.manufacturer.name === 'Rochester Tailored Clothing Default'
        );
      },
    },
    methods: {
      ...mapActions({
        fetchGarmentsCount: 'fetchGarmentsCount',
        setLoading: 'setLoading',
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading',
        fetchGarmentType: 'customer/fetchGarmentType',
        handleImgUpload: 'measurement/handleImgUpload',
        getPinnedOrders: 'getPinnedOrders',
        pinOrder: 'pinOrder',
        fetchStoreStatuses: 'fetchStoreStatuses',
        addRecentOrder: 'addRecentOrder',
      }),
      getPronoun,
      handleGarmentPriceUpdate({ id, cents }) {
        this.$set(this.garmentPrices, id, cents);
      },
      handleGarmentQuantityUpdate({ id, quantity }) {
        this.$set(this.garmentQuantities, id, quantity);
      },
      garmentTypeName(garment) {
        return (
          garment.form?.garmentType?.name ||
          garment.form?.compositeGarmentType?.name ||
          garment.garmentTypeName ||
          ''
        );
      },
      // Reorders the list, then stores it. What is on screen is the order of
      // record, so a sort is saved exactly the way a drag is - and a drag made
      // afterwards is just the next edit to it, which is what wins on reload.
      sortGarments(key) {
        const compare = { numeric: true, sensitivity: 'base' };
        const byNumber = (a, b) =>
          String(a.garmentNumber || '').localeCompare(
            String(b.garmentNumber || ''),
            undefined,
            compare
          );
        // A price being edited lives in garmentPrices and has not reached the
        // garment object yet, so prefer it over the stored value.
        const priceOf = (g) => Number(this.garmentPrices[g.id] ?? g.price ?? 0);
        const sorted = [...this.garmentCards];

        if (key === 'type') {
          sorted.sort(
            (a, b) =>
              this.garmentTypeName(a).localeCompare(
                this.garmentTypeName(b),
                undefined,
                compare
              ) || byNumber(a, b)
          );
        } else if (key === 'price') {
          // Highest first: the rows worth attention are the expensive ones,
          // and unpriced rows would otherwise fill the top of the list.
          sorted.sort((a, b) => priceOf(b) - priceOf(a) || byNumber(a, b));
        } else {
          sorted.sort(byNumber);
        }

        this.garmentCards = sorted;
        this.changedOrder();
      },
      formatCentsAsDollars(totalCents) {
        const safe = Math.max(0, totalCents || 0);
        const dollars = Math.floor(safe / 100);
        const cents = String(safe % 100).padStart(2, '0');
        const dollarsWithCommas = String(dollars).replace(
          /\B(?=(\d{3})+(?!\d))/g,
          ','
        );
        return `$${dollarsWithCommas}.${cents}`;
      },
      // Only the field. The status deliberately does not follow it: money is
      // paid when it is recorded, not when a figure is typed into the box that
      // proposes it. See recordPayment and deletePaymentRecord, which are the
      // only places the status moves on its own.
      onAmountPaidInput(val) {
        const digits = String(val ?? '').replace(/\D/g, '');
        this.amountPaidDigits = digits.replace(/^0+/, '');
      },
      // What is still owed is the likeliest amount, so it is filled in - but as
      // a starting figure the user can type over, not a payment taken on the
      // strength of one click.
      startAddPayment() {
        this.addingPayment = true;
        this.amountPaidDigits = String(this.outstandingCents);
        this.amountPresetPick = null;
        // Blank rather than carried over: a second payment is a second
        // transaction, so it gets its own receipt. The one already recorded
        // keeps its number on its own row.
        this.receiptNumber = '';
        this.$nextTick(() => {
          const field = this.$refs.amountField;
          if (field) {
            field.focus();
          }
        });
      },
      // Fills the same field typing does. Other empties the field and hands
      // it back rather than filling anything - there is no amount to guess,
      // only the one the user has in mind. Like typing, none of this moves
      // the payment status or writes anything: the figure is a proposal until
      // Record Payment takes it.
      applyAmountPreset(preset) {
        this.amountPresetPick = preset;
        if (preset === 'other') {
          this.amountPaidDigits = '';
          this.$nextTick(() => {
            const field = this.$refs.amountField;
            if (field) {
              field.focus();
            }
          });
        } else if (preset === 'half') {
          this.amountPaidDigits = String(Math.round(this.outstandingCents / 2));
        } else {
          this.amountPaidDigits = String(this.outstandingCents);
        }
      },
      // force-fallback puts the dragged clone on document.body, outside the
      // card container - so the move cursor has to be set on the body too.
      onGarmentDragStart() {
        this.drag = true;
        document.body.classList.add('is-dragging-garment');
      },
      onGarmentDragEnd() {
        this.drag = false;
        document.body.classList.remove('is-dragging-garment');
      },
      selectPaymentStatus(value) {
        if (value === this.paymentStatus) {
          return;
        }
        this.paymentStatus = value;
        this.savePayment();
        this.notifyPaymentStatusUpdated();
      },
      /**
       * Logs a payment of amountCents and who took it. The button under the
       * field records what was typed there; + Add on the list records whatever
       * is still owed. The write goes through the one endpoint that keeps the
       * log and the order's totals in step.
       *
       * The order total is sent along because only this screen knows it: it is
       * the sum of garment price x quantity, not a column the server can read.
       */
      async recordPayment(amountCents) {
        if (!this.order || !this.order.id || this.recordingPayment) {
          return;
        }
        if (!amountCents) {
          return;
        }
        this.recordingPayment = true;
        try {
          const { data } = await this.$http.post(
            `/orders/payment/${this.order.id}/record`,
            {
              amount: amountCents,
              orderTotal: this.totalCents,
              receiptNumber: this.receiptNumber || null,
              // Display-only hint. The server records who this was from the
              // token; it falls back to this only when it cannot resolve a
              // name of its own, so the card does not read "Unknown user".
              createdByNameHint: this.currentUserName,
            }
          );
          const records = [...this.paymentRecords, data];
          this.paymentRecords = records;
          // Totals follow the records, matching what the endpoint just
          // recalculated - a part payment has to leave a balance standing.
          const paid = records.reduce((sum, p) => sum + (p.amount || 0), 0);
          this.amountPaidDigits = String(paid);
          // The click that set this is spent once the payment is on the books,
          // and so is the form + Add opened: the new record carries both values
          // now.
          this.amountPresetPick = null;
          this.addingPayment = false;
          this.paymentStatus = paid >= this.totalCents ? 'paid' : 'balance_due';
          this.notifyPaymentStatusUpdated();
        } catch (error) {
          globalErrorShow(this, error);
        }
        this.recordingPayment = false;
      },
      async deletePaymentRecord(payment) {
        if (this.deletingPaymentId) {
          return;
        }
        this.deletingPaymentId = payment.id;
        try {
          await this.$http.delete(
            `/orders/payment/record/${payment.id}?orderTotal=${this.totalCents}`
          );
          const remaining = this.paymentRecords.filter(
            (p) => p.id !== payment.id
          );
          this.paymentRecords = remaining;
          // Re-derived from what is left rather than reset, since removing one
          // of several payments does not put the order back to unpaid. Matches
          // what the endpoint just wrote.
          const paid = remaining.reduce((sum, p) => sum + (p.amount || 0), 0);
          this.amountPaidDigits = paid ? String(paid) : '';
          // Removing the last payment empties the field, and a stale pick would
          // leave Other lit against an amount nobody chose.
          this.amountPresetPick = null;
          if (!paid) {
            this.paymentStatus = 'open';
          } else {
            this.paymentStatus =
              paid >= this.totalCents ? 'paid' : 'balance_due';
          }
          this.notifyPaymentStatusUpdated();
        } catch (error) {
          globalErrorShow(this, error);
        }
        this.deletingPaymentId = null;
      },
      // Toast shown on user-driven payment-status changes (dropdown selection
      // and the Record Payment button). Not fired on initial load or programmatic
      // sync, so the user only sees it when they actually change the status.
      notifyPaymentStatusUpdated() {
        this.$root.openSnackbar({
          message: 'Payment status updated',
          color: 'info',
        });
      },
      // The manually chosen status, and nothing else. Every other column on
      // this endpoint is owned by record/deletePaymentRecord, which derive
      // them from the payment log server-side: the money because a typed
      // figure is not a payment, the receipt because it belongs to the
      // payment being recorded and a blank field here would wipe the last
      // one. The endpoint only writes the fields it is sent.
      async savePayment() {
        if (!this.order || !this.order.id) return;
        try {
          await this.$http.put(`/orders/payment/${this.order.id}`, {
            paymentStatus: this.paymentStatus,
          });
        } catch (e) {
          // silent — payment is a UI-only concern for now
        }
      },
      closeTab() {
        // window.close() only succeeds for tabs the script itself opened via
        // window.open(). For a tab the user opened manually (e.g. pasted the
        // order URL) the browser ignores it silently — no error, nothing happens.
        // Attempt it anyway, then fall back to navigating out of the order so the
        // tab-conflict the dialog warns about is actually resolved.
        window.close();
        this.$router.push({ name: 'orders' }).catch(() => {});
      },
      garmentKey(e) {
        if (e.key == 'g' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          this.openAddGarmentModal();
        }
      },
      checkMove(event) {
        return event.related.className.indexOf('not-droppable') === -1;
      },
      openAddGarmentModal() {
        this.showAddGarmentModal = true;
        this.$refs.addGarmentModal.open();
        // Component will auto-open when it mounts
      },
      handleAddGarmentsClicked() {
        if (this.isOlderThan30Days) {
          this.$refs.dialogOldOrderWarning.open({
            type: 'OPEN_ADD_GARMENT_MODAL',
          });
        } else {
          this.openAddGarmentModal();
        }
      },
      handleAddPinnedGarmentClicked(item) {
        if (this.isOlderThan30Days) {
          this.$refs.dialogOldOrderWarning.open({
            type: 'ADD_PINNED_GARMENT',
            item,
          });
        } else {
          this.handleAddGarment(item);
        }
      },
      continueOldOrderWarning(params) {
        if (params.type === 'OPEN_ADD_GARMENT_MODAL') {
          this.openAddGarmentModal();
        } else if (params.type === 'ADD_PINNED_GARMENT') {
          this.handleAddGarment(params.item);
        }
      },
      async createNewOrder() {
        const date = new Date().toISOString().substr(0, 10);
        const createdDate = this.formatDate(date);
        const vm = this;
        vm.isloadingCO = true;
        const fname = this.$auth.user['https://api.mtmpro.com/firstName']
          ? this.$auth.user['https://api.mtmpro.com/firstName']
          : 'firstName';
        const lname = this.$auth.user['https://api.mtmpro.com/lastName']
          ? this.$auth.user['https://api.mtmpro.com/lastName']
          : 'lastName';
        try {
          const resp = await vm.$http.post('/orders', {
            customerId: vm.order.customer.id,
            storeId: vm.storeId,
            storeUserName: this.$auth.user.name,
            storeUserFirstName: fname,
            storeUserLastName: lname,
            storeUserNickName: this.$auth.user.nickname,
            storeUserPicture: this.$auth.user.picture,
            storeUserEmail: this.$auth.user.email,
            storeUserId: this.$auth.user.sub,
            orderDate: createdDate,
          });
          if (resp.status === 201) {
            vm.navToOrderDetail(resp.data);
          }
          vm.isloadingCO = false;
        } catch (error) {
          globalErrorShow(vm, error);
          vm.isloadingCO = false;
        }
      },
      navToOrderDetail(order) {
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      async fetchStatuses() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/stores/statuses/' + vm.storeId);

          vm.statuses = vm.garmentStatuses.filter((item) => {
            if (
              vm.importantStatuses.find(
                (status) => status.toUpperCase() == item.name.toUpperCase()
              )
            ) {
              return true;
            }

            if (!vm.hasAllStatuses) {
              return false;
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
          globalErrorShow(this, error);
        }
      },
      copyLink() {
        const el = document.createElement('textarea');
        const snack = {
          message: 'Link copied to clipboard',
          color: 'info',
        };
        el.value = window.location.href;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        const selected =
          document.getSelection().rangeCount > 0
            ? document.getSelection().getRangeAt(0)
            : false;
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        if (selected) {
          document.getSelection().removeAllRanges();
          document.getSelection().addRange(selected);
        }
        this.$root.openSnackbar(snack);
      },
      noteFor(key) {
        return key === 'order' ? this.notes : this[key];
      },
      // Existing rows hold tiptap markup like '<p></p><p></p>', which is truthy
      // but renders blank - strip tags so those still read as empty.
      noteHasContent(key) {
        const val = this.noteFor(key);
        return !!val && val.replace(/<[^>]*>/g, '').trim().length > 0;
      },
      focusNotes() {
        this.isFocused = true;
        // Baseline for the dirty check in saveNotes. Normalised the same way
        // saveNotes normalises before comparing, so a stored '<p></p>' does not
        // read as an edit the moment the editor opens.
        this._notesBaseline =
          this.activeNotes === '<p></p>' ? null : this.activeNotes;
        setTimeout(() => {
          const el = this.$refs.tipTap.$el.querySelector('.ProseMirror');
          // el.classList.add("ProseMirror-focused");
          el.focus();
        }, 100);
      },
      async changedOrder() {
        const vm = this;
        try {
          const garmentIds = vm.garmentCards.map((g) => g.id);
          await vm.$http.put('/garment/reorder', {
            garmentIds,
            orderId: vm.orderId,
          });
        } catch (error) {
          await vm.fetchGarmentCards();
          const obj = {
            message: `${error.response?.statusText || 'Failed to reorder'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateActiveProfileIds(garmentId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/store/${vm.storeId}/${garmentId}`
          );
          const garmentCard = vm.garmentCards.find((el) => el.id === garmentId);
          if (garmentCard) {
            garmentCard.activeProfileIds = resp.data.activeProfileIds;
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async handleAddGarment(item) {
        const vm = this;
        const formObj = {
          orderId: vm.orderId,
          priority: 'STANDARD',
          status: 'NEW',
          customId: vm.order.customId,
          storeId: vm.storeId,
          createdBy: vm.$auth.user.picture,
          quantity: [1],
          garmentFormId: [item.formId],
          // Bottom of the list. length is not the bottom once deletes have
          // left gaps: five rows 0-4 with the first three deleted leaves 3,4,
          // and length (2) would sort above both.
          cardOrder: vm.garmentCards.length
            ? Math.max(...vm.garmentCards.map((g) => g.cardOrder || 0)) + 1
            : 0,
        };
        try {
          vm.addingShortcut = item;
          const resp = await vm.$http.post('/garment', formObj);
          const createdGarments = Array.isArray(resp.data)
            ? resp.data
            : [resp.data];
          const createdIds = createdGarments
            .map((g) => g && g.id)
            .filter(Boolean);
          const templateIds = [];
          if (item.templateId != null) {
            templateIds.push(item.templateId);
          }
          if (item.templateIdsByGarmentType?.length) {
            templateIds.push(...item.templateIdsByGarmentType);
          }
          for (let i = 0; i < templateIds.length; i++) {
            const garmentId = createdIds[i % createdIds.length];
            const templateId = templateIds[i];
            if (garmentId && templateId) {
              try {
                await vm.$http.post(
                  `/garment/${garmentId}/apply-style-template/${templateId}`
                );
              } catch (applyErr) {
                console.warn('Apply template failed', applyErr);
              }
            }
          }
          // Bottom, matching the max+1 cardOrder sent above; drawer adds go
          // top. Falls back to the full refetch if the response had no ids.
          if (createdIds.length) {
            await vm.fetchAndInsertGarments(createdIds, 'bottom');
            vm.fetchGarmentsCount(vm.storeId);
          } else {
            vm.addToGarments(true);
          }
          vm.addingShortcut = null;
        } catch (error) {
          globalErrorShow(vm, error);
          vm.addingShortcut = null;
        }
      },
      async fetchOrders() {
        const vm = this;
        // const orderId = parseInt(localStorage.getItem("orderId"));
        try {
          const resp = await vm.$http.get(
            `/orders/alias/${vm.$route.params.aliasid}/${vm.storeId}`
          );
          vm.customer = resp.data.customer;
          vm.customerFullName =
            vm.customer.firstName + ' ' + vm.customer.lastName;
          vm.order = resp.data;
          if (vm.order.storeLocation) {
            vm.storeLocationId = vm.order.storeLocation.id;
          } else {
            vm.storeLocationId = null;
          }
          if (vm.order.originStoreLocation) {
            vm.originStoreLocationId = vm.order.originStoreLocation.id;
          } else {
            vm.originStoreLocationId = null;
          }
          vm.orderId = vm.order.id;
          vm.notes = vm.order.note;
          vm.stylePreferences = vm.customer.stylePreferences;
          vm.wishList = vm.customer.wishList;
          vm.saleType = vm.order.saleType || 'Standard';
          vm.receiptNumber = vm.order.receiptNumber || '';
          vm.paymentStatus = vm.order.paymentStatus || 'open';
          if (vm.order.amountPaid) {
            vm.amountPaidDigits = String(vm.order.amountPaid);
          }
          vm.paymentRecords = vm.order.payments || [];
          return true;
        } catch (error) {
          globalErrorShow(vm, error);
          return false;
        }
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
      async fetchGarmentCards() {
        const vm = this;
        // Only show skeleton loader on initial load
        if (vm.isInitialLoad) {
          vm.loadCards = true;
        }
        try {
          await vm.fetchMeasurementSavedData();
          const resp = await vm.$http.get(
            `/garment/details/${vm.storeId}/${vm.order.id}`
          );
          const originalCards = vm.garmentCards;
          vm.garmentCards = resp.data;
          vm.garmentCards.forEach((el) => {
            const originalCard = originalCards.find(
              (card) => card.id === el.id
            );
            // First page load: show cards immediately so the list enter transition does not run.
            // Later loads: stagger show=true to keep the slide-in transition for new/updated cards.
            if (vm.isInitialLoad) {
              el.show = true;
            } else {
              el.show = originalCard?.show || false;
              setTimeout(() => {
                el.show = true;
                vm.garmentCards = [...vm.garmentCards];
              }, 50);
            }
            el.status = el.statusWorkflow;
            el.garmentId = el.id;
            el.statuses = this.getStatus(el.statusWorkflow);
            el.createdBy = el.storeUserPicture;
            el.created = new Date(el.createdDate);
            // el.customer =
            //   el.order.customer.firstName + " " + el.order.customer.lastName;
            el.garmentType = el.form
              ? el.form.garmentType
                ? el.form.garmentType.name
                : el.form.compositeGarmentType.name
              : el.garmentTypeName;

            if (
              el.form &&
              el.form.manufacturer.displayName &&
              el.form.manufacturer.displayName.length
            ) {
              el.form.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.form.manufacturer['showName'] = ele.displayName;
                }
              });
            } else if (el.form && el.form.manufacturer) {
              el.form.manufacturer['showName'] = el.form.manufacturer.name;
            }
            if (el.form && !el.form.manufacturer.showName) {
              el.form.manufacturer['showName'] = el.form.manufacturer.name;
            }
            if (el.garmentStatus === 'locked' && el.manufacturerDisplayName) {
              el['lockedData'] = this.lockedData;
              el.lockedData.garmentTypeName = el.garmentTypeName;
              el.lockedData.manufacturerDisplayName =
                el.manufacturerDisplayName;
              el.lockedData.manufacturerName = el.manufacturerName;
            } else if (el.garmentStatus === 'locked') {
              el['lockedData'] = this.lockedData;
              el.lockedData.garmentTypeName = el.garmentTypeName;
              el.lockedData.manufacturerName = el.manufacturerName;
            }
          });
          vm.setAvailableMM();
          vm.setGarForMeasurements();
        } catch (error) {
          const obj = {
            message:
              error.response?.statusText ||
              error.message ||
              'Failed to load garment cards',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loadCards = false;
          vm.isInitialLoad = false;
        }
      },
      async deleteCard(id) {
        if (id) {
          await this.fetchGarmentCards();
          await this.refreshAutoDiscardAt();
        }
      },
      /**
       * autoDiscardAt only arrives with the order payload on page load, but
       * eligibility is evaluated live on the server from the order's current
       * state - an order emptied of its garments qualifies again. Without this
       * the countdown stays gone until the page is reloaded.
       *
       * Only the one field is copied across: re-running fetchOrders would also
       * reset notes and locations, discarding anything typed but unsaved.
       */
      async refreshAutoDiscardAt() {
        if (!this.order) return;
        try {
          const resp = await this.$http.get(
            `/orders/alias/${this.$route.params.aliasid}/${this.storeId}`
          );
          this.$set(this.order, 'autoDiscardAt', resp.data.autoDiscardAt);
        } catch (e) {
          // The note is informational; leaving it stale beats a hard failure.
        }
      },
      async addToGarments(items) {
        const vm = this;
        // An array is the created garment ids: fetch just those and slot them
        // in at the top, where the backend's cardOrder shift puts drawer adds.
        // Anything else truthy is the old signal to refetch the whole order.
        if (Array.isArray(items) && items.length) {
          await this.fetchAndInsertGarments(items, 'top');
        } else if (items) {
          await this.fetchGarmentCards();
        }
        this.fetchGarmentsCount(vm.storeId);
      },
      async updateCard(isLoading = true) {
        await this.fetchGarmentCards(isLoading);
        this.fetchGarmentsCount(this.storeId);
      },
      async handleSingleCardUpdate(garmentId) {
        if (garmentId) {
          await this.fetchGarmentDetail(garmentId);
        } else {
          await this.fetchGarmentCards();
        }
        this.fetchGarmentsCount(this.storeId);
      },
      /**
       * The per-card decoration fetchGarmentCards applies, shared with the
       * single-card paths. originalCard, when given, supplies fallbacks that
       * only make sense for a card being replaced in place.
       */
      normalizeGarmentCard(el, originalCard = null) {
        const vm = this;
        el.status = el.statusWorkflow;
        el.garmentId = el.id;
        el.statuses = vm.getStatus(el.statusWorkflow);
        el.createdBy = el.storeUserPicture || originalCard?.createdBy;
        el.created = new Date(el.createdDate);
        el.garmentType = el.form
          ? el.form.garmentType
            ? el.form.garmentType.name
            : el.form.compositeGarmentType?.name
          : el.garmentTypeName;

        if (el.form && el.form.manufacturer?.displayName?.length) {
          el.form.manufacturer.displayName.forEach((ele) => {
            if (ele.storeId === vm.storeId) {
              el.form.manufacturer['showName'] = ele.displayName;
            }
          });
        } else if (el.form && el.form.manufacturer) {
          el.form.manufacturer['showName'] = el.form.manufacturer.name;
        }
        if (el.form && !el.form.manufacturer?.showName) {
          el.form.manufacturer['showName'] = el.form.manufacturer?.name;
        }

        if (el.garmentStatus === 'locked' && el.manufacturerDisplayName) {
          el['lockedData'] = vm.lockedData;
          el.lockedData.garmentTypeName = el.garmentTypeName;
          el.lockedData.manufacturerDisplayName = el.manufacturerDisplayName;
          el.lockedData.manufacturerName = el.manufacturerName;
        } else if (el.garmentStatus === 'locked') {
          el['lockedData'] = vm.lockedData;
          el.lockedData.garmentTypeName = el.garmentTypeName;
          el.lockedData.manufacturerName = el.manufacturerName;
        }
      },
      /**
       * After an add, fetch just the created garments and slot them into the
       * list. The full-order refetch this replaces re-reads every garment
       * that didn't change - most of a second on a mid-size order.
       */
      async fetchAndInsertGarments(garmentIds, position = 'top') {
        const vm = this;
        try {
          await vm.fetchMeasurementSavedData();
          const results = await Promise.all(
            garmentIds.map((id) =>
              vm.$http.get(`/garment/store/${vm.storeId}/${id}`)
            )
          );
          const cards = results.map((r) => r.data).filter(Boolean);
          cards.forEach((el) => {
            vm.normalizeGarmentCard(el);
            // Hidden first so the slide-in transition runs, same as the
            // staggered show in fetchGarmentCards.
            el.show = false;
          });
          if (position === 'top') {
            vm.garmentCards.unshift(...cards);
          } else {
            vm.garmentCards.push(...cards);
          }
          setTimeout(() => {
            cards.forEach((el) => {
              el.show = true;
            });
            vm.garmentCards = [...vm.garmentCards];
          }, 50);
          vm.setAvailableMM();
          vm.setGarForMeasurements();
        } catch (error) {
          // A half-inserted list is worse than a slow one: fall back to the
          // full refetch.
          await vm.fetchGarmentCards();
        }
      },
      async fetchGarmentDetail(garmentId) {
        const vm = this;
        if (!garmentId) {
          return;
        }

        try {
          const resp = await vm.$http.get(
            `/garment/store/${vm.storeId}/${garmentId}`
          );
          const updatedGarment = resp.data;
          if (!updatedGarment) {
            return;
          }

          const index = vm.garmentCards.findIndex((g) => g.id === garmentId);
          if (index === -1) {
            return;
          }

          const originalCard = vm.garmentCards[index];

          // Preserve UI state from existing card
          updatedGarment.show = originalCard.show || false;

          // Preserve measurement availability data from existing card
          if (originalCard.availableMM) {
            updatedGarment.availableMM = originalCard.availableMM;
          }
          if (originalCard.availableMMBookend) {
            updatedGarment.availableMMBookend = originalCard.availableMMBookend;
          }
          if (
            originalCard.form?.compositeGarmentType?.garmentTypeData &&
            updatedGarment.form?.compositeGarmentType?.garmentTypeData
          ) {
            originalCard.form.compositeGarmentType.garmentTypeData.forEach(
              (origGtd) => {
                const updatedGtd =
                  updatedGarment.form.compositeGarmentType.garmentTypeData.find(
                    (g) => g.id === origGtd.id
                  );
                if (updatedGtd) {
                  if (origGtd.availableMM) {
                    updatedGtd.availableMM = origGtd.availableMM;
                  }
                  if (origGtd.availableMMBookend) {
                    updatedGtd.availableMMBookend = origGtd.availableMMBookend;
                  }
                }
              }
            );
          }

          // Normalize values as done in fetchGarmentCards
          vm.normalizeGarmentCard(updatedGarment, originalCard);

          vm.$set(vm.garmentCards, index, updatedGarment);
        } catch (error) {
          const obj = {
            message:
              error.response?.statusText ||
              error.message ||
              'Failed to load garment details',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchAllDetails(isLoading = true) {
        this.setLoading(isLoading);

        // Load order details first (fast)
        await this.fetchSelectedFabricSources();
        await this.fetchManufacturerFabricSources();
        await this.fetchStatuses();
        const shouldContinue = await this.fetchOrders();
        // Everything below reads this.order / this.customer, which fetchOrders
        // leaves null when it fails - a deleted or unreachable order 404s here.
        // Without this the failure turns into a cascade of TypeErrors on top of
        // the error the user was already shown.
        if (!shouldContinue) {
          this.setLoading(false);
          // Also leave the page: staying here renders the component's empty
          // initial state as what looks like a real, editable order. The
          // not-found snackbar from fetchOrders is already showing.
          this.$router.replace('/orders');
          return;
        }
        await this.fetchMeasurementSavedData();
        await this.fetchCustomerWithNoLoading({
          customerId: this.order.customer.id,
        });
        await this.fetchPinnedGarments();
        await this.getStoreLocations();

        this.setLoading(false); // Order details show NOW!

        // Load garment cards after (delayed, with separate loader)
        await this.fetchGarmentCards();
        // Record the visit in the user's Recents list. Permissions were
        // already enforced server-side by /orders/alias/.. above, so an
        // Associate without access to this customer can never reach here
        // and won't see this order appear in their recents.
        this.recordRecentVisit();
      },
      recordRecentVisit() {
        if (!this.order || !this.order.id || !this.storeId) return;
        if (!this.$auth || !this.$auth.user || !this.$auth.user.sub) return;
        this.addRecentOrder({
          userId: this.$auth.user.sub,
          storeId: this.storeId,
          order: {
            id: this.order.id,
            aliasId: this.order.aliasId,
            createdDate: this.order.createdDate,
            customer: this.customer
              ? {
                  id: this.customer.id,
                  firstName: this.customer.firstName,
                  lastName: this.customer.lastName,
                }
              : null,
            garmentsCount: Array.isArray(this.garmentCards)
              ? this.garmentCards.length
              : 0,
          },
        });
      },
      async setAvailableMM() {
        const vm = this;
        vm.hardreload = false;
        if (!vm.ongoingCustomer && vm.customer) {
          await vm.fetchCustomerWithNoLoading({ customerId: vm.customer.id });
        }
        try {
          const resp = await vm.$http.get(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`
          );
          // Bookend records (no garment type, no manufacturer) are the same
          // for every card, so dedupe them once up front. The old version
          // re-filtered a growing shared array on every iteration, which
          // went quadratic and froze the page for customers with many
          // master measurement rows.
          const seenBookendIds = new Set();
          const bookends = [];
          resp.data.forEach((ogCustEl) => {
            if (!ogCustEl.parentGarmentType && !ogCustEl.manufacturer) {
              const idKey = String(ogCustEl.id);
              if (!seenBookendIds.has(idKey)) {
                seenBookendIds.add(idKey);
                bookends.push(ogCustEl);
              }
            }
          });
          if (vm.garmentCards && vm.garmentCards.length) {
            vm.garmentCards.forEach((gCardEl) => {
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.garmentType
              ) {
                resp.data.forEach((ogCustEl) => {
                  if (
                    ogCustEl.parentGarmentType !== null &&
                    ogCustEl.manufacturer !== null &&
                    ogCustEl.parentGarmentType.name.toLowerCase() ===
                      gCardEl.form.garmentType.name.toLowerCase() &&
                    ogCustEl.manufacturer.name ===
                      gCardEl.form.manufacturer.name
                  ) {
                    gCardEl['availableMM'] = ogCustEl;
                  }
                });
                if (bookends.length) {
                  gCardEl['availableMMBookend'] = bookends.slice();
                }
              }
              // composite garment
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.compositeGarmentType
              ) {
                gCardEl.form.compositeGarmentType.garmentTypeData.forEach(
                  (iterator) => {
                    resp.data.forEach((ogCustEl) => {
                      if (
                        ogCustEl.parentGarmentType &&
                        ogCustEl.manufacturer &&
                        ogCustEl.parentGarmentType.name.toLowerCase() ===
                          iterator.name.toLowerCase() &&
                        ogCustEl.manufacturer.name ===
                          gCardEl.form.manufacturer.name
                      ) {
                        iterator['availableMM'] = ogCustEl;
                      }
                    });
                    if (bookends.length) {
                      iterator['availableMMBookend'] = bookends.slice();
                    }
                  }
                );
              }
            });
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
        setTimeout(() => {
          vm.hardreload = true;
        }, 100);
      },
      async setGarForMeasurements() {
        if (this.garmentCards && this.garmentCards.length) {
          const res = this.garmentCards
            .filter((el) => el.garmentStatus === 'unlocked')
            .reduce((a, c, i, array) => {
              if (c.form && c.form.garmentType) {
                let te = a.findIndex(
                  (el) =>
                    el.form.manufacturer.name === c.form.manufacturer.name &&
                    el.form.garmentType.name === c.form.garmentType.name
                );
                if (te >= 0) {
                  return a;
                } else {
                  let obj = {};
                  const { name } = c.form.manufacturer || {};
                  obj.value = [name];
                  array[i].value = [name];
                  (obj.id = c.form.garmentType.id), (obj['action'] = false);
                  obj.name = c.form.garmentType.name;
                  obj.form = {};
                  obj['form']['garmentType'] = { ...c.form.garmentType };
                  obj['form']['manufacturer'] = { ...c.form.manufacturer };
                  obj['form']['id'] = c.form.id;
                  (obj.manufacturer = { ...c.form.manufacturer }),
                    (obj.garmentId = c.id),
                    (obj.garmentType = { ...c.form.garmentType });
                  a.push(obj);
                  return a;
                }
              } else {
                c.form.compositeGarmentType.garmentTypeData.forEach(
                  (element) => {
                    let obj = {};
                    const { name } = c.form.manufacturer || {};
                    (obj.id = element.garmentType
                      ? element.garmentType.id
                      : element.id),
                      (obj['action'] = false);
                    obj.value = [name];
                    obj.name = element.name;
                    element.value = [name];
                    obj.form = {};
                    obj['form']['garmentType'] = { ...element };
                    obj['form']['manufacturer'] = { ...c.form.manufacturer };
                    obj['form']['id'] = c.form.id;
                    (obj.manufacturer = { ...c.form.manufacturer }),
                      (obj.garmentId = c.id),
                      (obj.garmentType = { ...element });
                    a.push(obj);
                    return a;
                  }
                );
                return a;
              }
            }, []);
          const finalres = res.reduce((a, c) => {
            let te = a.findIndex(
              (el) =>
                el.form.manufacturer.name === c.form.manufacturer.name &&
                el.form.garmentType.name === c.form.garmentType.name
            );
            if (te >= 0) {
              return a;
            } else {
              a.push(c);
              return a;
            }
          }, []);
          return (this.garForMeasurement = finalres);
        } else {
          return (this.garForMeasurement = []);
        }
      },
      async openEMModal(item, emFor, bLinked = false, callback) {
        const vm = this;
        let formIds = [];
        let childfieldsData = [];
        let manuIds = [];
        if (bLinked) {
          item = vm.curSel;
        }
        vm.curSel = _.cloneDeep(item);
        try {
          const resp = await vm.$http.post(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`,
            { customerProfileIds: [] }
          );
          if (!bLinked) {
            vm.activeProfileIds = [0];
          }
          if (item.length) {
            let childfieldsData = await vm.$http.get(
              `/forms?storeId=${vm.storeId}`
            );
            childfieldsData.data.forEach((el) => {
              for (let val of item) {
                if (
                  el.garmentType &&
                  el.manufacturer &&
                  (val.form.garmentType || val.garmentType)
                ) {
                  if (
                    ((val.form.garmentType &&
                      el.garmentType.id == val.form.garmentType.id) ||
                      (val.garmentType &&
                        el.garmentType.id == val.garmentType.id)) &&
                    val.manufacturer.id == el.manufacturer.id
                  ) {
                    formIds.push(el.id);
                    manuIds.push(el.manufacturer.id);
                    val['garmentType'] = { id: el.garmentType.id };
                  }
                }
              }
            });
          }
          const payload = {
            storeId: JSON.stringify(this.storeId),
            formIds: formIds,
          };
          if (formIds.length) {
            childfieldsData = await vm.$http.post('forms/particular', payload);
            childfieldsData.data.forEach((el) => {
              for (const data of item) {
                if (
                  el.garmentType.id == data.id &&
                  data.manufacturer.id == el.manufacturer.id
                ) {
                  data.form = el.garmentType.childFields;
                }
              }
            });

            const respMeasureSection = await vm.$http.post(
              `/customers/measurement-section/${vm.ongoingCustomer.id}`,
              {
                formIds,
              }
            );

            const { forms, customerMeasurementSections } =
              respMeasureSection.data;
            const mastermeasurement = resp.data;
            if (item && item.length) {
              item.forEach((element) => {
                element.form = element.form
                  .filter((el) => el.type === 'MEASUREMENT')
                  .map((ele) => {
                    const item = mastermeasurement.find(
                      (elem) =>
                        elem.gtfs.fieldId === ele.id &&
                        elem.manufacturer &&
                        elem.manufacturer.name === element.manufacturer.name
                    );
                    if (item) {
                      const { inputType } = item.field;
                      ele.writeInContent = '';
                      if (inputType === 'MULTI_SELECT') {
                        ele.selected = vm.setValueMultiselect(item);
                        ele.gtfsId = item.gtfs.id;
                        parseWriteInContentForMultiSelect(ele, item.gtfs);
                      } else if (inputType === 'SINGLE_SELECT') {
                        ele.selected = vm.setValueSingleselect(item);
                        ele.gtfsId = item.gtfs.id;
                        ele.writeInContent = item.gtfs.writeInContent;
                        if (
                          typeof ele.selected === 'number' &&
                          ele.selected >= 0
                        ) {
                          ele.options[ele.selected].writeInContent =
                            item.gtfs.writeInContent;
                        }
                      } else {
                        ele.selected = item.gtfs.value;
                        ele.gtfsId = item.gtfs.id;
                      }
                      ele.isReadonlyField = item.gtfs.isReadonlyField;
                    }
                    return ele;
                  });

                element['sections'] = [];
                element['formObj'] = forms.find(
                  (form) =>
                    form.garmentType.id === element.garmentType.id &&
                    form.manufacturer.id === element.manufacturer.id
                );
                element['measurementSection'] =
                  customerMeasurementSections.find(
                    (mSection) =>
                      mSection.parentGarmentType.id ===
                        element.garmentType.id &&
                      mSection.manufacturer.id === element.manufacturer.id
                  );
              });
              vm.childFields = item.filter((el) => el); // removes any empty value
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
                  } else {
                    mapel.selected = '';
                  }
                  return mapel;
                });
              });
              vm.childFields = vm.mBookendTop.concat(vm.childFields);
              manuIds = [...new Set(manuIds)];
              await vm.fetchMeasurementTemplatesByManuIds(manuIds);
              if (!bLinked) {
                vm.$refs.addMeasurementsModal.open(true, manuIds);
              } else {
                setTimeout(() => {
                  vm.$refs.addMeasurementsModal.checkMeasurementSections();
                }, 0);
              }
            }
          }
          if (callback) {
            callback();
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchMeasurementTemplatesByManuIds(manuIds) {
        const vm = this;
        if (!manuIds.length) {
          return;
        }
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/${vm.storeId}?manuIds=${manuIds.join(
              ','
            )}`
          );
          vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchMasterMeasurementTemplates() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/mmf/${vm.storeId}`
          );
          vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      closeEMModal() {
        const vm = this;
        vm.$refs.addMeasurementsModal.close();
      },
      async handleUpdateOngoingCustomer() {
        const customerId = this.ongoingCustomer.id;
        await this.fetchCustomerWithNoLoading({ customerId });
        await this.fetchGarmentType();
        this.setAvailableMM();
        this.setGarForMeasurements();
      },
      softreset() {
        const customerId = this.ongoingCustomer.id;
        this.fetchCustomerWithNoLoading({ customerId });
      },
      async handleReviewed(garmentId) {
        await this.handleSingleCardUpdate(garmentId);
      },
      async saveIndividual(item) {
        try {
          const vm = this;
          const formEl = item.val;
          const itemEl = item.res;
          let payload = [];
          const garmentTypeId = itemEl.garmentType
            ? itemEl.garmentType.id
            : null;
          const manufactureId = itemEl.manufacturer
            ? itemEl.manufacturer.id
            : null;
          const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
          const customerId = this.ongoingCustomer.id;
          const typeOF = typeof formEl.selected;
          let obj = {
            isReadonlyField: formEl.isReadonlyField,
            writeInContent: '',
            isWriteInContentField: false,
          };
          if (typeOF !== 'number' && formEl.selected && !formEl.bookendType) {
            obj['fieldId'] = formEl.id;
            obj['value'] = formEl.selected.toString();
          } else if (typeOF !== 'number' && !formEl.bookendType) {
            obj['fieldId'] = formEl.id;
            obj['value'] = '';
          }
          if (
            typeOF == 'object' &&
            formEl.selected &&
            formEl.inputType === 'IMAGE' &&
            !formEl.bookendType
          ) {
            obj['fieldId'] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
          } else if (
            typeOF == 'object' &&
            formEl.inputType === 'IMAGE' &&
            !formEl.bookendType
          ) {
            obj['fieldId'] = formEl.id;
            obj['value'] = '';
          }
          if (
            typeOF == 'number' &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            obj['fieldId'] = formEl.id;
            let selectedOption = this.getSelectedItemFromSingleSelect(
              formEl.options,
              formEl.selected
            );
            if (selectedOption) {
              obj['value'] = selectedOption.value;
              obj['writeInContent'] = selectedOption.writeInContent || '';
              if (selectedOption.itemType === 'WRITE_IN') {
                obj['isWriteInContentField'] = true;
              }
            } else {
              obj['value'] = '';
              obj['writeInContent'] = '';
            }
          } else if (typeOF == 'number' && !formEl.bookendType) {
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
            typeOF == 'object' &&
            formEl.selected &&
            formEl.inputType === 'IMAGE' &&
            formEl.bookendType
          ) {
            obj['fieldId'] = formEl.fieldId;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
          } else if (
            typeOF == 'object' &&
            formEl.inputType === 'IMAGE' &&
            formEl.bookendType
          ) {
            obj['fieldId'] = formEl.fieldId;
            obj['value'] = '';
          }
          if (
            typeOF == 'number' &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj['fieldId'] = formEl.fieldId;
            let selectedOption = this.getSelectedItemFromSingleSelect(
              formEl.options,
              formEl.selected
            );
            if (selectedOption) {
              obj['value'] = selectedOption.value;
              obj['writeInContent'] = selectedOption.writeInContent || '';
              if (selectedOption.itemType === 'WRITE_IN') {
                obj['isWriteInContentField'] = true;
              } else {
                obj['writeInContent'] = '';
              }
            } else {
              obj['value'] = '';
              obj['writeInContent'] = '';
            }
          } else if (typeOF == 'number' && formEl.bookendType) {
            obj['fieldId'] = formEl.fieldId;
            obj['value'] = '';
          } else if (
            formEl.inputType === 'MULTI_SELECT' &&
            formEl.selected &&
            formEl.selected.length
          ) {
            let value;
            let selectedItems = [];
            let wrData = [];
            for (let i of formEl.selected) {
              var selectedItem = this.getSelectedItemFromSingleSelect(
                formEl.options,
                i
              );

              if (selectedItem && selectedItem.mfCode) {
                value = `${selectedItem.value}->${selectedItem.mfCode}`;
              } else if (selectedItem && selectedItem.value) {
                value = selectedItem.value;
              }
              selectedItems.push(value);
              if (selectedItem.itemType === 'WRITE_IN') {
                wrData.push({
                  oId: selectedItem.id,
                  writeInContent: selectedItem.writeInContent,
                });
              }
            }
            obj['value'] = selectedItems.toString();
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
            if (vm._saveQueue) {
              vm._saveQueue.enqueue(param);
            } else {
              try {
                await vm.$http.post('measurement/master/solo', param);
              } catch (error) {
                console.error('error', error);
                globalErrorShow(vm, error);
              }
            }
          }
        } catch (ex) {
          console.error(ex);
        }
      },
      retrySaveQueue() {
        if (this._saveQueue) {
          this._saveQueue.retryFailed();
        }
      },
      async editMasterMeasurements(item, bSave = false) {
        const vm = this;
        if (vm._saveQueue) {
          await vm._saveQueue.flush();
        }
        if (!bSave) {
          vm.loadingEMModal = true;
        }
        let payload = [];
        for (const itemEl of item) {
          const garmentTypeId = itemEl.garmentType
            ? itemEl.garmentType.id
            : null;
          const manufactureId = itemEl.manufacturer
            ? itemEl.manufacturer.id
            : null;
          const customerId = this.ongoingCustomer.id;
          for (const formEl of itemEl.form) {
            const typeOF = typeof formEl.selected;
            let obj = { writeInContent: '', isWriteInContentField: false };
            if (typeOF !== 'number' && formEl.selected && !formEl.bookendType) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = formEl.selected.toString();
              if (formEl.inputType === 'MULTI_SELECT') {
                let selectedItem = formEl.selected;
                if (formEl.gtfsId) {
                  obj['gtfsId'] = formEl.gtfsId;
                }
                obj['fieldId'] = formEl.id;
                obj['value'] = selectedItem.toString();
              } else {
                if (formEl.gtfsId) {
                  obj['gtfsId'] = formEl.gtfsId;
                }
                obj['fieldId'] = formEl.id;
                obj['value'] = formEl.selected.toString();
              }
            } else if (typeOF !== 'number' && !formEl.bookendType) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = '';
            }
            if (
              typeOF == 'object' &&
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
              typeOF == 'object' &&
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
              typeOF == 'number' &&
              formEl.selected >= 0 &&
              !formEl.bookendType
            ) {
              if (formEl.gtfsId) {
                obj['gtfsId'] = formEl.gtfsId;
              }
              obj['fieldId'] = formEl.id;
              obj['value'] = formEl.selected.toString();
            } else if (typeOF == 'number' && !formEl.bookendType) {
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
              obj['value'] = '';
              obj['fieldId'] = formEl.id;
            }
            if (
              typeOF == 'object' &&
              formEl.selected &&
              formEl.inputType === 'IMAGE' &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              let uploadedImage = await vm.handleImgUpload(formEl.selected);
              obj['value'] = uploadedImage ? uploadedImage.imgUrl : '';
            } else if (
              typeOF == 'object' &&
              formEl.inputType === 'IMAGE' &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = '';
            }
            if (
              typeOF == 'number' &&
              formEl.selected >= 0 &&
              formEl.bookendType
            ) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['fieldId'] = formEl.fieldId;
              obj['value'] = formEl.selected.toString();
            } else if (typeOF == 'number' && formEl.bookendType) {
              obj['gtfsId'] = formEl.gtfsId;
              obj['value'] = '';
              obj['fieldId'] = formEl.id;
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
              formEl.inputType === 'MULTI_SELECT' &&
              formEl.selected &&
              formEl.selected.length
            ) {
              let value;
              let selectedItem = [];
              let wrData = [];
              for (let i of formEl.selected) {
                const option = formEl.options.find(
                  (option) => option.id === i || option.displayOrder === i
                );
                if (option && option.mfCode) {
                  value = `${option.value}->${option.mfCode}`;
                } else {
                  value = option ? option.value : '';
                }
                selectedItem.push(value);
                if (option.itemType === 'WRITE_IN') {
                  wrData.push({
                    oId: formEl.options[i].id,
                    writeInContent: formEl.options[i].writeInContent,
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
          }
        }
        if (payload && payload.length) {
          const param = {
            status: 'AVAILABLE',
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
              const obj = {
                message: 'Measurements updated',
                color: 'info',
              };
              vm.$root.openSnackbar(obj);
              vm.handleUpdateOngoingCustomer();
              vm.loadingEMModal = false;
              vm.closeEMModal();
            }
          } catch (error) {
            globalErrorShow(vm, error);
            vm.loadingEMModal = false;
          }
        } else {
          const obj = {
            message: 'Form is empty',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.handleUpdateOngoingCustomer();
          vm.loadingEMModal = false;
          vm.closeEMModal();
        }
        await this.fetchGarmentCards();
      },
      async removeItem() {
        const vm = this;
        this.setLoading(true);

        // const orderId = parseInt(localStorage.getItem("orderId"));
        try {
          const resp = await vm.$http.delete(
            `/orders/alias/${vm.$route.params.aliasid}/${vm.storeId}`
          );
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$router.push(`/customers/${vm.customer.id}?tab=orders`);
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          this.setLoading(false);
        }
      },
      showIncompleteModal(type) {
        // 1: review modal, 2: submit modal
        this.modalType = type;
        // if all garments has design and measurement fields
        if (!this.incompleteGarments.length) {
          this.continueToModal();
          return;
        }
        this.$refs.incompleteModal.open();
      },
      continueToModal() {
        if (this.modalType == 1) {
          this.openMarkForReviewModal();
        } else {
          this.openSOModal();
        }
      },
      async openSOModal() {
        this.loadingsubmitOrderModal = true;
        await this.fetchSubmitOrderModalData();
        this.loadingsubmitOrderModal = false;
        this.$refs.submitOrderModal.open();
      },
      async openMarkForReviewModal() {
        this.loadingReviewOrderModal = true;
        await this.fetchSubmitOrderModalData();
        this.loadingReviewOrderModal = false;
        this.$refs.markForReviewModal.open();
      },
      async fetchSubmitOrderModalData() {
        const vm = this;
        vm.submitOrderData = [];
        try {
          const resp = await vm.$http.get(
            `/garment/details/${vm.storeId}/${vm.order.id}`
          );
          resp.data.forEach((el) => {
            let obj = {};
            if (el.form) {
              obj['garmentTypeName'] = el.form.garmentType
                ? el.form.garmentType.name
                : el.form.compositeGarmentType.name;
            } else {
              obj['garmentTypeName'] = el.garmentTypeName;
            }
            if (el.form) {
              obj['manufacturer'] = el.form.manufacturer;
            } else {
              obj['manufacturer'] = {
                name: el.manufacturerName,
                id: el.manufacturerId,
                showDisplayName: el.manufacturerDisplayName,
              };
            }
            obj['id'] = el.id;
            obj['garmentNumber'] = el.garmentNumber;
            obj['hasCMTFabrics'] = el.hasCMTFabrics;
            obj['fabric_source'] = el.fabricSource;
            obj['fabric_source_id'] = el.fabricSourceId;
            obj['fabric_number'] = el.fabricNumber;
            obj['fabric_length'] = el.fabricLength;

            obj['fabric_source2'] = el.fabricSource2;
            obj['fabric_source_id2'] = el.fabricSourceId2;
            obj['fabric_number2'] = el.fabricNumber2;
            obj['fabric_length2'] = el.fabricLength2;
            obj['fabric_image2'] = el.fabricImage2;

            obj['fabric_source3'] = el.fabricSource3;
            obj['fabric_source_id3'] = el.fabricSourceId3;
            obj['fabric_number3'] = el.fabricNumber3;
            obj['fabric_length3'] = el.fabricLength3;
            obj['fabric_image3'] = el.fabricImage3;

            obj['garmentImage'] = el.garmentImage;
            obj['garmentStatus'] = el.garmentStatus;
            obj['needBy'] = el.retNeedByDate;
            obj['priority'] = el.priority;
            obj['action'] = false;
            obj['action_po'] = false;
            obj['submittedDate'] = el.submittedDate;
            obj['isRequiredFieldEnabled'] =
              el.form &&
              el.form.manufacturer &&
              el.form.manufacturer.isRequiredFieldEnabled;
            obj['isRequiredFieldEnabled1'] = el.isRequiredFieldEnabled1;

            // obj["is_stock_1"] = this.fabricSources.some(
            //   (fs) => fs.isStockFabric && fs.id == el.fabric_source_id
            // );
            // obj["is_stock_2"] = this.fabricSources.some(
            //   (fs) => fs.isStockFabric && fs.id == el.fabric_source_id2
            // );
            obj['is_stock_1'] = el.isStockFabric;
            obj['is_stock_2'] = el.isStockFabric2;
            obj['is_stock_3'] = el.isStockFabric3;
            obj['statusDesign'] = el.statusDesign;
            obj['statusMeasurement'] = el.statusMeasurement;
            this.submitOrderData.push(obj);
          });
          this.submitOrderData.forEach((el) => {
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showDisplayName'] = ele.displayName
                    ? ele.displayName
                    : null;
                }
              });
            }
          });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async saveNotes(e) {
        if (e.relatedTarget) {
          const toolbar = this.$refs.tipTap.$el.querySelector(
            '.v-toolbar__content>div'
          );
          if (toolbar == e.relatedTarget.parentElement) {
            return;
          }
        }
        const vm = this;
        vm.isFocused = false;
        // tiptap writes <p></p> for empty content; store that as null.
        if (vm.activeNotes && vm.activeNotes === '<p></p>') {
          vm.activeNotes = null;
        }
        // Clicking into the notes and leaving is not an edit, so it should
        // neither write nor announce a save.
        if (vm.activeNotes === vm._notesBaseline) {
          return;
        }
        const field = vm.activeNotesTab.key;
        try {
          if (field === 'order') {
            const payload = {
              orderId: vm.order.id,
              note: vm.notes,
            };
            // if (this.notesChange) {
            await vm.$http.post('/orders/note', payload);
            // Names the tab that was edited rather than the backend's generic
            // string, so all three tabs read the same way.
            vm.$root.openSnackbar({
              message: `${vm.activeNotesTab.label} updated`,
              color: 'info',
            });
            // }
          } else {
            await vm.$http.put(`/customers/notes/${vm.customer.id}`, {
              [field]: vm[field],
            });
            // Keep the loaded customer in sync so the value survives a tab
            // switch without refetching the order.
            vm.customer[field] = vm[field];
            vm.$root.openSnackbar({
              message: `${vm.activeNotesTab.label} updated`,
              color: 'info',
            });
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchManufacturerFabricSources() {
        try {
          const resp = await this.$http.get(
            `/manufacturers/fabrics/${this.storeId}`
          );

          resp.data.sort((a, b) => {
            if (a.fabricSource.name > b.fabricSource.name) {
              return 1;
            } else if (a.fabricSource.name < b.fabricSource.name) {
              return -1;
            }
            return 0;
          });

          resp.data.forEach((el) => {
            el.fabricSource.id += '#stock';
          });
          this.manufacturerFabricSources = resp.data;
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      async fetchSelectedFabricSources() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select/${this.storeId}`
          );
          resp.data.forEach((fs) => {
            if (fs.isStockFabric) {
              fs.name = 'Manufacturer';
              fs.id += '#stock';
            }
          });
          this.fabricSources = resp.data;
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      async fetchPinnedGarments() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment-shortcuts/${vm.storeId}`);
          vm.pinnedGarments = Array.isArray(resp.data) ? resp.data : [];
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      onPinnedGarmentsReorder(ordered) {
        this.pinnedGarments = ordered || [];
      },
      async fetchMeasurementSavedData() {
        try {
          const resp = await this.$http.get(
            `/measurement/master/get-measurement-saved/${this.customer.id}`
          );
          this.measurementSavedData = resp.data;
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      async getStoreLocations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/store-location/${vm.storeId}`
          );
          vm.locations = resp.data;
          const preloadedLocation = vm.locations.find(
            (el) => el.isPreloadedLocation
          );
          if (preloadedLocation && !vm.storeLocationId) {
            vm.storeLocationId = preloadedLocation.id;
          }
          await vm.changeLocation(true);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      // changeStoreLocation() {
      //   this.$refs.storeLocationModal.open();
      // },
      updateStoreLocation(storeLocation) {
        this.order.storeLocation = storeLocation;
        this.storeLocationId = storeLocation.id;
      },
      updateOriginStoreLocation(originStoreLocation) {
        this.order.originStoreLocation = originStoreLocation;
        this.originStoreLocationId = originStoreLocation.id;
      },
      async changeLocation(isPreloaded = false) {
        const vm = this;
        if (!vm.storeLocationId) {
          return;
        }
        const payload = {
          locationId: vm.storeLocationId,
        };
        try {
          const resp = await vm.$http.put(
            `/orders/store-location/${vm.orderId}`,
            payload
          );

          if (!isPreloaded) {
            const obj = {
              message: 'Shipping location updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.updateStoreLocation(resp.data);
          vm.garmentCards.forEach((g) => {
            if (g.order) {
              g.order.storeLocation = resp.data;
            }
          });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async changeOriginLocation() {
        const vm = this;
        if (!vm.originStoreLocationId) {
          return;
        }
        const payload = {
          locationId: vm.originStoreLocationId,
        };
        try {
          const resp = await vm.$http.put(
            `/orders/store-origin-location/${vm.orderId}`,
            payload
          );

          const obj = {
            message: 'Origin location updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.updateOriginStoreLocation(resp.data);
          vm.garmentCards.forEach((g) => {
            if (g.order) {
              g.order.originStoreLocation = resp.data;
            }
          });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      // callMultipleLock(ids) {
      //   this.lockMultipleIds = ids;
      // },
      async togglePinOrder() {
        await this.pinOrder({
          userId: this.$auth.user.sub,
          orderId: this.order.id,
          isPinned: !this.isPinnedOrder,
        });
        await this.getPinnedOrders(this.$auth.user.sub);
      },
      async changeSaleType() {
        const vm = this;
        const payload = {
          saleType: vm.saleType,
        };
        try {
          await vm.$http.put(`/orders/sale-type/${vm.orderId}`, payload);

          vm.order.saleType = vm.saleType;
          vm.garmentCards.forEach((g) => {
            if (g.order) {
              g.order.saleType = vm.saleType;
            }
          });

          const obj = {
            message: 'Sale type updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchMasterMeasurementFormFields() {
        const vm = this;

        try {
          const resp = await vm.$http.get(
            `/stores/mm-form-fields/${vm.storeId}`
          );
          vm.measurementFields = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async handleOpenMasterMeasurementForm() {
        const vm = this;
        vm.mmMeasureLoading = true;
        try {
          const respActiveSection = await this.$http.get(
            `/customers/mmf/activeMMFSectionId/${vm.ongoingCustomer.id}/${vm.storeId}`
          );
          const resp = await this.$http.post('/measurement/master/sections', {
            storeId: this.storeId,
          });
          const activeMMFSectionId = respActiveSection.data;

          const formObj = resp.data[0];
          await vm.fetchMasterMeasurementFormFields();
          const payload = {
            id: 99999,
            form: this.measurementFields,
            showName: '',
            manufacturer: null,
            garmentType: null,
            name: 'Master Form',
            sections: [],
            activeSectionId: null,
            formObj,
            measurementSection: {
              sectionId: activeMMFSectionId ? activeMMFSectionId : null,
            },
          };
          vm.openEMModalForMasterMeasurementForm([payload]);
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.mmMeasureLoading = false;
        }
      },
      async openEMModalForMasterMeasurementForm(item, bLinked = false) {
        const vm = this;
        let manuIds = [];
        if (bLinked) {
          item = vm.curSel;
        }
        vm.curSel = _.cloneDeep(item);
        try {
          const resp = await vm.$http.post(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`,
            { customerProfileIds: [] }
          );
          if (!bLinked) {
            vm.activeProfileIds = [0];
          }
          const mastermeasurement = resp.data;
          if (item && item.length) {
            item.forEach((element) => {
              element.form = element.form
                .filter((el) => el.type === 'MEASUREMENT')
                .map((ele) => {
                  const item = mastermeasurement.find(
                    (elem) =>
                      elem.gtfs.fieldId === ele.id &&
                      elem.manufacturer === null &&
                      elem.parentGarmentType === null
                  );
                  if (item) {
                    const { inputType } = item.field;
                    if (inputType === 'MULTI_SELECT') {
                      ele.selected = vm.setValueMultiselect(item);
                      ele.gtfsId = item.gtfs.id;
                      parseWriteInContentForMultiSelect(ele, item.gtfs);
                    } else if (inputType === 'SINGLE_SELECT') {
                      ele.selected = vm.setValueSingleselect(item);
                      ele.gtfsId = item.gtfs.id;
                      ele.writeInContent = item.gtfs.writeInContent;
                      if (
                        typeof ele.selected === 'number' &&
                        ele.selected >= 0
                      ) {
                        ele.options[ele.selected].writeInContent =
                          item.gtfs.writeInContent;
                      }
                    } else {
                      ele.selected = item.gtfs.value;
                      ele.gtfsId = item.gtfs.id;
                    }
                    ele.isReadonlyField = item.gtfs.isReadonlyField;
                  }
                  return ele;
                });
            });
            vm.childFields = item.filter((el) => el); // removes any empty value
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
                } else {
                  mapel.selected = '';
                }
                return mapel;
              });
            });
            vm.childFields = vm.mBookendTop.concat(vm.childFields);
            manuIds = [...new Set(manuIds)];
            await vm.fetchMeasurementTemplatesByManuIds(manuIds);
            await vm.fetchMasterMeasurementTemplates();
            if (!bLinked) {
              vm.$refs.addMeasurementsModal.open(true, manuIds, true);
            }
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      previewGarment(garment) {
        this.$refs.multiReviewAndLock.open(garment);
      },
      getSelectedItemFromSingleSelect(options, selectedValue) {
        if (
          selectedValue != 0 &&
          (selectedValue === null ||
            selectedValue === undefined ||
            selectedValue == '' ||
            selectedValue == -1)
        ) {
          return null;
        }
        if (options.length > selectedValue) {
          return options[selectedValue];
        } else {
          return options.find((el) => el.id === selectedValue);
        }
      },
    },
    filters,
  };
</script>

<style scoped lang="scss">
  /* Order header card - title row and the details/notes split. */
  /* One continuous page surface - cards sit on it, no seam between sections.
     No white-to-colour fade like the dashboard has: the first card starts 28px
     down, inside what would still be the white stretch, so a white card would
     sit on white. The dashboard can fade because its top 260px is just the
     title on bare background. */
  .order-page {
    background: var(--v-background-base);
    /* Hairline under the app bar, which is flat and white with no edge of its
       own, so the page colour alone is too faint a boundary. Lighter than the
       card outlines (0.1) so it reads as a divider, not another card edge. */
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    min-height: 100%;
  }
  .order-header-card {
    border-radius: 12px;
  }
  /* Cormorant defaults to old-style figures, so digits sit at uneven heights.
     Lining + tabular keeps the order number even, per the design. */
  .order-header-card .v-card__title.headline {
    font-variant-numeric: lining-nums tabular-nums;
  }
  /* Copy affordance reveals on hover. The negative margin widens the hover
     target well past the icon without shifting anything in the layout. */
  .order-title-wrap {
    padding: 4px 56px 4px 0;
    margin: -4px -56px -4px 0;
  }
  .order-title-wrap .title-copy {
    opacity: 0;
    transition: opacity 0.15s ease;
  }
  .order-title-wrap:hover .title-copy,
  .order-title-wrap .title-copy:focus-visible {
    opacity: 1;
  }
  .garments-card {
    border-radius: 12px;
  }
  /* Matches the 24px gutter between the main column and the payment rail. */
  .order-grid {
    margin-top: 24px !important;
  }
  /* Hold the move cursor for the whole drag, not just the mousedown. `drag`
     is set by the draggable's @start / @end handlers. */
  .card-container.is-dragging,
  .card-container.is-dragging * {
    cursor: move !important;
    /* The whole row is the drag target now, so a mousedown on plain text
       would otherwise start a native text selection and drag it across the
       page. Only applied while dragging, so text stays selectable normally. */
    user-select: none !important;
    -webkit-user-select: none !important;
  }
  /* One divider weight across both cards - Vuetify defaults to 0.12. */
  .order-header-card .v-divider,
  .garments-card .v-divider {
    border-color: rgba(0, 0, 0, 0.06);
  }
  .payment-card,
  .photos-card {
    border-radius: 12px;
  }
  /* Placeholders for the payment card, sized to the real thing: the amount is
     a 2.375rem serif line, the button is Vuetify's 36px block. */
  .payment-card ::v-deep .v-skeleton-loader__image,
  .payment-card ::v-deep .v-skeleton-loader__text {
    margin-bottom: 0;
    height: auto;
    opacity: 0.75;
  }
  .payment-card .sk-pay-status ::v-deep .v-skeleton-loader__image {
    width: 88px;
    height: 22px;
    border-radius: 11px;
  }
  .payment-card .sk-pay-amount ::v-deep .v-skeleton-loader__image {
    width: 148px;
    height: 38px;
    border-radius: 4px;
  }
  .payment-card .sk-pay-note ::v-deep .v-skeleton-loader__text {
    width: 124px;
    height: 11px;
    margin-top: 14px;
  }
  .payment-card .sk-pay-btn ::v-deep .v-skeleton-loader__image {
    height: 36px;
    border-radius: 4px;
  }
  .payment-card .pay-amount {
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 2.375rem;
    font-weight: 300;
    line-height: 1;
    color: rgba(0, 0, 0, 0.88);
    font-variant-numeric: lining-nums tabular-nums;
  }
  .payment-card .pay-meta {
    font-size: 0.81rem;
    color: rgba(0, 0, 0, 0.56);
  }
  /* The payment log, as a list rather than a boxed card each: it sits under
     the totals it explains, so rows separated by a hairline read as part of
     the same panel. */
  .payment-card .pay-presets {
    display: flex;
    gap: 6px;
  }
  .payment-card .pay-preset {
    /* Equal thirds of the row: a zero basis rather than auto, or each button
       would size to its own label and Other would sit wider than Full.
       min-width overrides Vuetify's 64px floor for a small button, which
       would otherwise stop the three from sharing a narrow rail evenly. */
    flex: 1 1 0;
    min-width: 0;
    padding: 0 6px;
    letter-spacing: normal;
    text-transform: none;
    font-size: 0.75rem;
    font-weight: 400;
  }
  /* style.scss paints every depressed button with no colour of its own in
     primary; these read better neutral. The selector carries .v-btn,
     .v-btn--has-bg and the same :not(.primary) purely to outrank that global
     rule, which is five classes deep. */
  .payment-card .pay-preset.v-btn.v-btn--has-bg:not(.primary) {
    color: rgba(0, 0, 0, 0.78);
  }
  /* The picked one: primary outline and label, over a neutral grey fill. The
     fill stays grey rather than a primary tint - primary is a warm taupe, and
     tinting the background with it turns the pill cream. */
  .payment-card .pay-preset--on.v-btn.v-btn--has-bg:not(.primary) {
    background: rgba(0, 0, 0, 0.04);
    border-color: var(--v-primary-base);
    color: var(--v-primary-base);
  }
  /* Two lines: amount and date on the first, who and the receipt on the
     second, with the overflow menu under the date. The empty first column on
     row 2 is what keeps the name aligned with the amount above it. */
  .payment-card .pay-record {
    display: grid;
    grid-template-columns: auto 1fr auto;
    column-gap: 8px;
    align-items: center;
    padding: 8px 0;
  }
  .payment-card .pay-record + .pay-record {
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }
  .payment-card .pay-record__check {
    grid-column: 1;
    grid-row: 1;
  }
  .payment-card .pay-record__amount {
    grid-column: 2;
    grid-row: 1;
    font-size: 0.95rem;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.86);
  }
  .payment-card .pay-record__date {
    grid-column: 3;
    grid-row: 1;
    justify-self: end;
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.52);
  }
  .payment-card .pay-record__who {
    grid-column: 2;
    grid-row: 2;
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.52);
  }
  /* Reads as a tag rather than a second sentence, which is what kept the
     receipt number from needing its own "Receipt #" line in the log. Shared
     with the order header, which reports the same numbers. */
  .receipt-chip {
    background: rgba(0, 0, 0, 0.05);
    border-radius: 4px;
    padding: 1px 5px;
    font-variant-numeric: tabular-nums;
    /* Carried by the chip rather than inherited: the log gets these from the
       line it sits on, and the header would otherwise size and darken the tag
       to match the details around it. */
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.52);
  }
  /* In the log the tag hangs off the end of the name. */
  .payment-card .pay-record__receipt {
    margin-left: 4px;
  }
  /* In the header they are a list of their own, so they space themselves and
     wrap rather than pushing the details row wider. */
  .receipt-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  /* Same weight as the empty order total: a dash saying there is nothing here
     yet, not a value to read. */
  .receipt-chips__empty {
    color: rgba(0, 0, 0, 0.32);
  }
  .payment-card .pay-record__menu {
    grid-column: 3;
    grid-row: 2;
    justify-self: end;
    line-height: 0;
  }
  .payment-card .pay-balance-note {
    font-size: 0.81rem;
    color: rgba(0, 0, 0, 0.56);
    margin-top: 6px;
  }
  .payment-card .pay-no-payments {
    display: flex;
    align-items: center;
    font-size: 0.81rem;
    color: rgba(0, 0, 0, 0.56);
    margin-top: 12px;
  }
  .payment-card .pay-no-payments .v-icon {
    color: rgba(0, 0, 0, 0.44);
  }
  /* The pill is the trigger - no select chrome wrapping it. */
  .payment-card .pay-status-trigger {
    background: none;
    border: none;
    padding: 2px 0;
    cursor: pointer;
  }
  /* Vuetify gives a non-clickable v-chip cursor: default, which beat the
     button's pointer and left only the chevron looking clickable even though
     the whole trigger opens the menu. inherit rather than a second pointer,
     so the chip follows the trigger wherever it is used. */
  .payment-card .pay-status-trigger ::v-deep .v-chip,
  .payment-card .pay-status-trigger ::v-deep .v-chip * {
    cursor: inherit;
  }
  .payment-card .pay-status-trigger:focus-visible {
    outline: 2px solid var(--v-anchor-base);
    outline-offset: 2px;
    border-radius: 4px;
  }
  /* Below this the compressed garment row (see GarmentCard) still needs 489px
     (465px of row plus this column's 24px gutter), and the rail will not go
     under 300px, so the two stop fitting the grid - which is viewport - 226px
     with the nav drawer expanded, leaving 1015px as the true floor. Rather than
     let the row overflow behind the payment card, the rail moves under the
     list and both take the full width. Vuetify's own md-8 / md-4 would keep
     them side by side from 960px, so it is overridden here. */
  @media only screen and (max-width: 1059.98px) {
    .order-main,
    .order-rail {
      flex: 0 0 100% !important;
      max-width: 100% !important;
    }
    .order-main {
      padding-right: 0 !important;
    }
    /* Stacked, the payment card sits between the header card and the garment
       list rather than after it: it is the order's summary, and the list runs
       long enough that it would otherwise be off-screen. */
    .order-rail {
      order: -1;
      margin-bottom: 24px;
    }
  }
  /* Design's two-column grid: fluid main column, fixed 372px payment rail. */
  @media only screen and (min-width: 1080px) {
    /* Without nowrap the row wraps the rail underneath instead of letting
       the columns shrink, so the rail would never condense. */
    .order-grid {
      flex-wrap: nowrap !important;
    }
    .order-main {
      /* No grow: whichever column can grow ends up holding the slack, and so
         is the first to lose width when the viewport narrows. Pinning this one
         hands that job to the rail. 904px is the row's 1304px maximum minus
         the rail's 400px, so the two exactly fill the row at full width with
         no trailing gap. Shrinks only once the rail is at its minimum. */
      flex: 0 1 904px !important;
      max-width: 904px !important;
      /* Without this the column can't shrink below its content's intrinsic
         width, which forces the rail to wrap instead of condensing. */
      min-width: 0 !important;
    }
    .order-rail {
      /* The only column that grows, so it carries the slack and sheds it first
         as the viewport narrows: 400px down to 300px before the garment rows
         are asked to give up anything. */
      flex: 1 1 300px !important;
      min-width: 300px !important;
      max-width: 400px !important;
      /* Stretch so the card has room to stick against as the list scrolls. */
      align-self: stretch !important;
    }
    .order-rail .payment-card {
      position: sticky;
      top: 16px;
    }
  }
  /* Placeholder rows for the garment list. Every size here is taken from
     .garment-row in GarmentCard.vue - same padding, same 91px swatch, same
     124/112/44 field widths - so the list does not resize when the real rows
     replace these. v-skeleton-loader paints its own inner element rather than
     the tag carrying the class, hence the ::v-deep on each size rule. */
  .garment-row-skeleton {
    padding: 22px 26px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }
  /* The library ships a 6px bottom margin on text and 200px height on image;
     both are overridden per element below, so they are cleared once here. */
  .garment-row-skeleton ::v-deep .v-skeleton-loader__text,
  .garment-row-skeleton ::v-deep .v-skeleton-loader__image {
    margin-bottom: 0;
    height: auto;
    opacity: 0.75;
  }
  .garment-row-skeleton .sk-swatch ::v-deep .v-skeleton-loader__image {
    width: 91px;
    height: 91px;
    border-radius: 6px;
  }
  .garment-row-skeleton .sk-main {
    flex: 1 1 auto;
    min-width: 140px;
    margin-right: 16px;
  }
  /* Manufacturer line, garment name, fabric chip - the three stacked pieces
     of the name block, at the heights their real counterparts occupy. */
  .garment-row-skeleton .sk-mfr ::v-deep .v-skeleton-loader__text {
    width: 96px;
    height: 11px;
    margin-bottom: 8px;
  }
  .garment-row-skeleton .sk-name ::v-deep .v-skeleton-loader__text {
    width: 168px;
    height: 22px;
    border-radius: 4px;
    margin-bottom: 12px;
  }
  .garment-row-skeleton .sk-fabric ::v-deep .v-skeleton-loader__text {
    width: 120px;
    height: 24px;
    border-radius: 16px;
  }
  .garment-row-skeleton .sk-field {
    flex: 0 0 auto;
    margin-right: 16px;
  }
  .garment-row-skeleton .sk-field--number {
    width: 124px;
  }
  .garment-row-skeleton .sk-field--price {
    width: 112px;
  }
  .garment-row-skeleton .sk-field--qty {
    width: 44px;
    margin-right: 0;
  }
  .garment-row-skeleton .sk-label ::v-deep .v-skeleton-loader__text {
    width: 52px;
    height: 9px;
    margin-bottom: 7px;
  }
  /* 30px is the row input's own height, set in GarmentCard.vue. */
  .garment-row-skeleton .sk-input ::v-deep .v-skeleton-loader__image {
    height: 30px;
    border-radius: 4px;
  }
  .garment-row-skeleton .sk-tasks {
    margin-top: 18px;
  }
  .garment-row-skeleton .sk-chip ::v-deep .v-skeleton-loader__image {
    width: 132px;
    height: 34px;
    border-radius: 7px;
  }
  .garment-row-skeleton .sk-status ::v-deep .v-skeleton-loader__image {
    width: 118px;
    height: 34px;
    border-radius: 4px;
  }
  .garments-card__header {
    padding: 16px 22px 14px 22px;
  }
  /* 36px is the default v-btn height these stand in for. */
  .garments-card__header .sk-toolbar-btn ::v-deep .v-skeleton-loader__image {
    width: 132px;
    height: 36px;
    border-radius: 4px;
    margin-bottom: 0;
    opacity: 0.75;
  }
  /* With no garments every control in here drops out and the full padding
     leaves a bare 30px strip above the placeholder. Trimmed rather than
     collapsed, so the card edge still clears the dashed box. */
  .garments-card__header--empty {
    padding-top: 10px;
    padding-bottom: 8px;
  }
  /* Completes the separator the rows already use: a hairline, then the 6px
     background band below. Only with garments, so the empty state's placeholder
     still meets the toolbar without a rule across the card. */
  .garments-card__header--divided {
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }
  /* Matches the 6px band each garment row carries on its bottom edge, so the
     first row is separated from the header the same way. */
  /* The last row is now the card's bottom edge, so it drops the separators it
     needs between rows: a 6px background band and its own hairline would
     otherwise sit inside the card, below the last garment. */
  /* :has(+ .sortable-drag) covers the drag. Sortable appends its fallback
     clone here as the container's new last child, which would hand these
     rules to the clone and leave the real last row with a square bottom and
     its 6px band back - the card's bottom edge visibly breaking for the
     length of every drag. The clone cannot be moved out to body: Vuetify
     namespaces its utilities under .v-application and the row falls apart
     outside it. */
  .card-container .row.wrap > .col:last-child ::v-deep .garment-row-card,
  .card-container .row.wrap > .col:last-child ::v-deep .garment-row,
  .card-container
    .row.wrap
    > .col:has(+ .sortable-drag)
    ::v-deep
    .garment-row-card,
  .card-container .row.wrap > .col:has(+ .sortable-drag) ::v-deep .garment-row {
    border-bottom: none;
  }
  /* And it follows the garments card's 12px, or its square white corners paint
     over the card's rounded ones. Set here rather than clipping the container,
     which would also catch anything meant to overflow a row. */
  .card-container .row.wrap > .col:last-child ::v-deep .garment-row-card,
  .card-container
    .row.wrap
    > .col:has(+ .sortable-drag)
    ::v-deep
    .garment-row-card {
    border-bottom-left-radius: 12px;
    border-bottom-right-radius: 12px;
  }
  .garments-card__gap {
    height: 6px;
    background: var(--v-background-base);
  }
  /* Quiet line under the placeholder, not the amber panel it replaced: the
     dashed box above already says the order is empty, so this only has to
     explain the consequence. No top margin of its own - the placeholder card
     already carries 14px below it, which is the whole gap. */
  .empty-order-note {
    padding: 0 20px 16px;
    font-size: 0.81rem;
    line-height: 1.5;
    color: rgba(0, 0, 0, 0.56);
  }
  /* Error red: it is the one destructive action in this note. The icon has to
     be told to inherit or it renders in the app's primary.
     The ground is a faint error tint - lighter than the 8% Vuetify paints on
     hover, so the button still visibly responds. Literal rgba because
     --v-error-base is a hex and can't carry an alpha - keep it in step with
     #954345. */
  .empty-order-note .discard-now-btn {
    color: var(--v-error-base);
    background-color: rgba(149, 67, 69, 0.05);
    text-transform: none;
    letter-spacing: normal;
    .v-icon {
      color: inherit;
    }
  }
  /* Buttons here carry their own right margin (Master Measurements sets its
     own), which throws off the card's right padding when it lands last -
     e.g. when Measure Garments is hidden. Strip it from whichever is last. */
  .garments-card__header > div:last-child > *:last-child {
    margin-right: 0 !important;
  }
  /* The shared master-measurement button hardcodes mr-3 (12px) while the rest
     of this header uses mr-2 (8px). Matched here rather than in the component,
     which the customer detail page also renders. */
  #master-measurement-button.v-btn {
    margin-right: 8px !important;
  }
  .header-meta {
    font-size: 0.81rem;
    color: rgba(0, 0, 0, 0.56);
  }
  .status-chip {
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
  }
  /* Grid so text fields and selects share one column rhythm instead of
     wrapping unevenly in a flex row. */
  .header-details {
    display: grid !important;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 16px 28px;
    max-width: 760px;
  }
  /* Matches the garment row's compact fields. Outranks the global 36px rule
     for outlined dense fields, which is !important and more specific. */
  .header-details
    .header-input.v-text-field--outlined.v-input--dense
    ::v-deep
    .v-input__control
    > .v-input__slot {
    min-height: 30px !important;
    height: 30px !important;
    padding: 0 8px !important;
  }
  .header-details .header-input ::v-deep input,
  .header-details .header-input ::v-deep .v-select__selection {
    font-size: 0.8rem;
    padding: 0;
    margin: 0;
  }
  .header-details .header-input {
    max-width: 170px;
    margin-top: 0;
  }
  .details-col {
    padding-right: 28px !important;
  }
  .header-details .user-avatar {
    border-radius: 50% !important;
  }
  .detail-item {
    min-width: 0;
  }
  .detail-label {
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.48);
    margin-bottom: 0;
  }
  .detail-value {
    font-size: 0.875rem;
    color: rgba(0, 0, 0, 0.86);
    font-variant-numeric: tabular-nums;
  }
  /* No type styles here on purpose: the panel sits inside v-card-text, so the
     note body inherits the app's standard card-text treatment. */
  /* Mirrors the editor exactly: style.scss tightens
     .tiptap-vuetify-editor__content p to 2px, but the rendered result kept the
     browser's 16px, so a saved note spread out more than what was typed.
     ::v-deep is required - v-html content gets no scope attribute, so a plain
     scoped selector compiles to p[data-v-...] and never matches. */
  .notes-body ::v-deep p {
    margin-top: 2px;
    margin-bottom: 2px;
  }
  /* Segmented control: light trough, active segment lifts out on white. */
  .notes-segmented.v-btn-toggle {
    background: rgba(0, 0, 0, 0.04);
    border-radius: 7px;
    padding: 3px;
    gap: 2px;
    height: auto;
  }
  .notes-segmented.v-btn-toggle ::v-deep .v-btn.v-btn {
    height: auto !important;
    min-width: 0;
    padding: 6px 13px;
    border: none;
    border-radius: 5px !important;
    font-weight: 400;
    letter-spacing: normal;
    text-transform: none;
    color: rgba(0, 0, 0, 0.52);
    background: transparent;
    opacity: 1;
  }
  .notes-segmented.v-btn-toggle ::v-deep .v-btn.v-btn--active {
    background: #fff;
    color: rgba(0, 0, 0, 0.86);
    font-weight: 500;
    box-shadow: rgba(0, 0, 0, 0.1) 0 1px 2px 0;
  }
  /* Vuetify washes the active button with an 18% black ::before overlay, which
     turns the white segment grey. The global hover rule is !important, so
     hover feedback still comes through. */
  .notes-segmented.v-btn-toggle ::v-deep .v-btn.v-btn--active::before {
    opacity: 0;
  }
  /* Marks a tab that already holds content, so all three read at a glance. */
  .notes-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--v-success-lighten1);
    margin-left: 7px;
  }
  /* Filled state is plain text with no container; only the empty state draws a
     box, as a dashed affordance to click into. */
  .notes-display {
    margin-top: 14px;
    box-sizing: border-box;
  }
  .notes-display--empty {
    padding: 16px 18px;
    border: 1px dashed rgba(0, 0, 0, 0.18);
    border-radius: 8px;
    min-height: 64px;
  }
  /* The whole box is the click target, so it firms up to a solid border on
     hover rather than just the text reacting. No transition: the border style
     switches instantly anyway, so fading the colour only splits the change. */
  .notes-display--empty:hover {
    border-style: solid;
    border-color: var(--v-primary-base);
  }
  /* No surface of its own: style.scss already gives the editor a bordered white
     card, so a background here just stacks a second one behind it. */
  .notes-editor {
    margin-top: 14px;
    /* The active border is an outline on .tiptap-focus-div, and an outline
       follows border-radius - without this it drew square corners around a
       rounded card. 8px to match the box the empty state draws. */
    border-radius: 8px;
  }
  /* Concentric with the outline above; style.scss sets this card to 6px. */
  .notes-editor ::v-deep .v-card {
    border-radius: 8px !important;
  }
  /* The toolbar ships as a grey bar sitting on that white card. Flattened to a
     rule so the card reads as one surface. !important on the colour because the
     header carries Vuetify's .grey.lighten-4, which sets border-color too. */
  .notes-editor ::v-deep .tiptap-vuetify-editor__toolbar .v-toolbar {
    background: transparent !important;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1) !important;
  }
  /* No type styles: inherits the card-text treatment like the note body. */
  .notes-empty {
    display: inline-flex;
    align-items: center;
  }
  .notes-empty ::v-deep .v-icon {
    color: inherit;
  }
  /* Size and colour come from the shared .explainer helper-text class. */
  .notes-scope {
    margin-top: 10px;
    /* Lighter than the grey--text it used to carry: this is a standing note
       about where the text goes, not something to read every visit. */
    color: rgba(0, 0, 0, 0.38);
  }
  /* Stacked under Order Details instead of beside it, so the separation the
     rule below puts on the left has to come from the top. no-gutters on the
     row zeroes the column padding, so there is otherwise none at all. */
  @media only screen and (max-width: 959.98px) {
    .order-header-card .notes-col {
      margin-top: 28px;
    }
    .order-header-card .details-col {
      padding-right: 0 !important;
    }
  }
  @media only screen and (min-width: 960px) {
    /* Column stack so the scope line can sit at the bottom, level with the
       end of the Order Details block. no-gutters on the row zeroes column
       padding, so the gap from Order Details has to be set here. */
    .order-header-card .notes-col {
      padding-left: 48px !important;
      display: flex;
      flex-direction: column;
    }
    /* Fills the gap between the note text and the scope line, so the whole
       empty area under the note opens the editor rather than just the line
       of text itself. Column flow so the scope line below can be pushed to
       the bottom edge - growing this box alone only moves the box, not the
       line inside it. */
    .order-header-card .notes-display {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
    }
    /* Sits on the bottom edge, level with the end of the Order Details
       block, rather than trailing straight under the placeholder. */
    .order-header-card .notes-scope {
      margin-top: auto;
    }
  }

  /* Same ancestor as .payment-card .pay-amount, or that rule's extra class
     outweighs this one and the placeholder renders at full strength. */
  .payment-card .pay-amount--empty {
    color: rgba(0, 0, 0, 0.32);
  }
  .payment-card .pay-empty-note {
    font-size: 0.81rem;
    line-height: 1.5;
    color: rgba(0, 0, 0, 0.56);
    margin-top: 10px;
  }
  .tiptap-focus-div {
    outline-color: var(--v-primary-base);
    outline-width: 1px;
    outline-style: solid;
  }

  .tiptap-vuetify-editor::v-deep .v-card {
    outline: none !important;
    border: none !important;
  }

  .tiptap-vuetify-editor::v-deep {
    header {
      padding-top: 2px;
      padding-bottom: 2px;
    }

    .v-toolbar__content button i {
      font-size: 21px;
    }

    .ProseMirror {
      min-height: 56px !important;
      /* The old 36px bottom margin reserved space for the Save button, which
         used to sit over the typing area. It has its own row now. */
      margin: 6px 8px 8px !important;
    }
  }

  .sortable-drag,
  .sortable-chosen {
    opacity: 1 !important;
    // background: #f9f9f9 !important;
    z-index: 999;

    > .v-card {
      -webkit-box-shadow: 0px 8px 20px -1px rgba(0, 0, 0, 0.3);
      box-shadow: 0px 8px 20px -1px rgba(0, 0, 0, 0.3) !important;
      // border: 1px solid var(--v-primary-base);
    }
  }

  .ghost-bg {
    display: none;
  }

  .sortable-ghost {
    box-shadow: 0 !important;
    border-bottom: none !important;

    position: relative;

    /* Hidden rather than removed, so the placeholder keeps the dragged row's
       real height instead of relying on a hardcoded min-height that goes
       stale whenever the row layout changes. */
    > .v-card {
      visibility: hidden !important;
    }

    > .ghost-bg {
      display: block;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      /* Leaves the 6px band each row carries between items. */
      bottom: 6px;
      width: auto !important;
      height: auto !important;
      min-height: 0;
      /* Square: the rows it stands in for have no radius either. */
      border-radius: 0;
      // padding: 12px;

      // Pattern comes from the global .ghost-bg in style.scss.
    }
  }
  .empty-card {
    /* Matches a garment row: same height, full width, border flush to the
       card edges rather than inset like the old grid tile. */
    height: 187px;
    margin-top: 0 !important;
    /* The garment rows' 6px band, plus 8px: with no rows below it this is the
       card's bottom edge rather than a separator, and 6px reads as a crop. */
    margin-bottom: 14px !important;
    border-radius: 0 !important;
    border: 1px dashed;
    border-color: var(--v-primary-base);
    stroke-dashoffset: 2px;
    // border-radius: 6px;
    cursor: pointer;
    background: rgba(0, 0, 0, 0.022);
    transition: all 0s;
    padding: 16px 24px;
    margin-top: 12px;

    .v-icon {
      color: var(--v-primary-base);
      transition: all 0s;
    }

    // div {
    //   color: #999;
    // }

    &:hover {
      // border-color: hsla(0, 0%, 0%, 0.2);
      background: rgba(0, 0, 0, 0.038);
      // border-color: var(--v-primary-lighten2);

      .v-icon {
        color: var(--v-primary-base);
      }

      // div {
      //   color: #888;
      // }
    }

    // &:hover i {
    //   transform: scale(1.2);
    // }
  }
</style>
