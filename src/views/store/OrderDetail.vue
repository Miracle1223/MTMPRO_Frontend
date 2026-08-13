<template>
  <div>
    <v-container>
      <v-card flat>
        <div
          class="px-6 d-flex pt-2"
          :class="
            $vuetify.breakpoint.smAndDown
              ? 'flex-column align-start'
              : 'flex-row align-center'
          "
        >
          <v-card-title class="pa-0 headline">
            <span v-if="!hideDetails">
              Order {{ `${storeId}${order.aliasId}` }}
            </span>
            <span v-else>{{ customer | name }}</span>
          </v-card-title>
          <div :class="{ 'ml-auto': $vuetify.breakpoint.mdAndUp }">
            <v-btn text @click="hideDetails = !hideDetails" class="mr-1">
              <v-icon left>
                {{ !hideDetails ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
              </v-icon>
              {{ !hideDetails ? 'Hide' : 'Show' }} Details
            </v-btn>
            <v-btn
              :text="!isPinnedOrder"
              :outlined="isPinnedOrder"
              color="primary darken-1"
              @click="togglePinOrder"
            >
              <v-icon size="16" left v-if="!isPinnedOrder" color="favorite">
                mdi-star
              </v-icon>
              <v-icon v-else size="16" color="favorite" left>
                mdi-star-off
              </v-icon>
              <span v-if="!isPinnedOrder">Add to Favorites</span>
              <span v-else>Remove Favorite</span>
            </v-btn>
          </div>
        </div>
        <v-card-text v-if="!hideDetails" class="pt-3">
          <v-row class="d-flex gx-6">
            <v-col
              class="col-12 col-xs-12 col-sm-6"
              :class="isMultiStoreOrderUi ? 'col-md-3' : 'col-md-4'"
            >
              <v-card outlined height="100%">
                <v-card-text>
                  <v-list dense class="list-table py-0">
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Customer
                      </v-list-item-content>
                      <v-list-item-content>
                        <div>
                          <router-link
                            v-if="customer"
                            class="underline"
                            :to="'../../customers/' + customer.id"
                          >
                            {{ customer | name }}
                          </router-link>
                          <span v-if="customer && customer.pronouns">
                            ({{ getPronoun(customer.pronouns) }})
                          </span>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Date -->
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Date
                      </v-list-item-content>
                      <v-list-item-content class="">
                        <div class="d-flex flex-row align-center">
                          <div>
                            <date-span :date="order.createdDate" />
                          </div>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Sales Rep -->
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Sales Rep
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
                        <div class="d-flex flex-row align-center">
                          <v-avatar
                            v-if="$vuetify.breakpoint.smAndUp"
                            size="24"
                            class="user-avatar"
                            :class="{ primary: !order.storeUserNickName }"
                          >
                            <img
                              v-if="order.storeUserPicture"
                              :src="order.storeUserPicture"
                              class="img-optimize"
                            />
                          </v-avatar>
                          <div class="ml-2">
                            {{ order.storeUserFirstName }}
                          </div>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Order # -->
                    <v-list-item>
                      <v-list-item-content>
                        <v-list-item-title>
                          <div
                            class="d-flex flex-row align-center font-weight-bold"
                          >
                            Order #
                            <v-tooltip bottom max-width="200">
                              <template v-slot:activator="{ on, attrs }">
                                <v-icon
                                  class="ml-2"
                                  size="15"
                                  color="grey lighten-1"
                                  v-on="on"
                                  v-bind="attrs"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              For internal reference only. This number not
                              submitted to any manufacturers.
                            </v-tooltip>
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title>
                          <div class="d-flex flex-row align-center">
                            <div>{{ `${storeId}${order.aliasId}` }}</div>
                            <v-tooltip bottom max-width="200">
                              <template v-slot:activator="{ on, attrs }">
                                <v-btn
                                  icon
                                  small
                                  class="ml-3"
                                  @click="copyLink"
                                  v-on="on"
                                  v-bind="attrs"
                                >
                                  <v-icon size="18" class="" color="grey">
                                    mdi-link
                                  </v-icon>
                                </v-btn>
                              </template>
                              <span>Copy order link</span>
                            </v-tooltip>
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>

                    <!-- Location -->
                    <v-list-item
                      v-if="
                        isMultiStoreOrderUi && $vuetify.breakpoint.smAndDown
                      "
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          <div
                            class="d-flex flex-row align-center font-weight-bold"
                          >
                            Origin Location
                            <v-tooltip bottom max-width="200">
                              <template v-slot:activator="{ on, attrs }">
                                <v-icon
                                  class="ml-2"
                                  size="15"
                                  color="grey lighten-1"
                                  v-on="on"
                                  v-bind="attrs"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              For internal reference only. This is the location
                              where the order was created.
                            </v-tooltip>
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title>
                          <div
                            v-if="$auth.isStoreUser"
                            v-html="originalStoreLocationName"
                          ></div>
                          <div v-else>
                            <v-select
                              v-model="originStoreLocationId"
                              @change="changeOriginLocation"
                              :items="locations"
                              item-text="location"
                              item-value="id"
                              dense
                              solo
                              flat
                              color="grey darken-4"
                              :menu-props="{
                                offsetY: true,
                                transition: 'slide-y-transition',
                                nudgeBottom: 2,
                              }"
                              class="inline-select"
                              hide-details
                            ></v-select>
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item
                      v-if="
                        isMultiStoreOrderUi && $vuetify.breakpoint.smAndDown
                      "
                    >
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Ship To
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-2"
                                size="15"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            This is the location that the garment will be
                            shipped to. This information is sent to the
                            manufacturer, and is included on each garment PDF in
                            this order.
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content class="cursor-pointer">
                        <v-select
                          v-model="storeLocationId"
                          @change="changeLocation"
                          :items="locations"
                          item-text="location"
                          item-value="id"
                          dense
                          color="grey darken-4"
                          :menu-props="{
                            offsetY: true,
                            transition: 'slide-y-transition',
                            nudgeBottom: 2,
                          }"
                          class="inline-select"
                          solo
                          flat
                          hide-details
                        ></v-select>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item
                      v-if="
                        hasRTCGarments &&
                        ($vuetify.breakpoint.smAndDown || !isMultiStoreOrderUi)
                      "
                    >
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          RTC Sale Type
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            Applies to all Rochester Tailoring Company garments
                            on this order.
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content class="cursor-pointer">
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
                          class="inline-select"
                          solo
                          flat
                          hide-details
                        ></v-select>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>
            </v-col>
            <!-- Middle Col -->
            <v-col
              v-if="$vuetify.breakpoint.mdAndUp && isMultiStoreOrderUi"
              class="col-12 col-xs-12 col-md-3"
            >
              <!-- Location -->
              <v-card outlined height="100%">
                <v-card-text>
                  <v-list
                    v-if="isMultiStoreOrderUi && $vuetify.breakpoint.mdAndUp"
                    dense
                    class="list-table py-0"
                  >
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Origin Location
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            For internal reference only. This is the location
                            where the order was created.
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
                        <!-- <div
                          v-if="$auth.isStoreUser"
                          v-html="originalStoreLocationName"
                        ></div> -->
                        <div>
                          <v-select
                            v-model="originStoreLocationId"
                            @change="changeOriginLocation"
                            :items="locations"
                            item-text="location"
                            item-value="id"
                            dense
                            color="grey darken-4"
                            :menu-props="{
                              offsetY: true,
                              transition: 'slide-y-transition',
                              nudgeBottom: 2,
                            }"
                            class="inline-select"
                            solo
                            flat
                            hide-details
                          ></v-select>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Ship To
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            This is the location that the garment will be
                            shipped to. This information is sent to the
                            manufacturer, and is included on each garment PDF in
                            this order.
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-select
                          v-model="storeLocationId"
                          @change="changeLocation"
                          :items="locations"
                          item-text="location"
                          item-value="id"
                          dense
                          color="grey darken-4"
                          :menu-props="{
                            offsetY: true,
                            transition: 'slide-y-transition',
                            nudgeBottom: 2,
                          }"
                          class="inline-select"
                          solo
                          flat
                          hide-details
                        ></v-select>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- RTC Sale Type -->
                    <v-list-item v-if="hasRTCGarments" style="margin-top: 38px">
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          RTC Sale Type
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            Applies to all Rochester Tailoring Company garments
                            on this order.
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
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
                          class="inline-select"
                          solo
                          flat
                          hide-details
                        >
                          <!-- append-icon="" -->
                        </v-select>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col
              v-if="$vuetify.breakpoint.mdAndUp"
              class="col-12 col-xs-12"
              :class="isMultiStoreOrderUi ? 'col-md-3' : 'col-md-4'"
            >
              <v-card outlined height="100%">
                <v-card-text>
                  <v-list dense class="list-table py-0">
                    <!-- <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Subtotal
                      </v-list-item-content>
                      <v-list-item-content>
                        <div>{{ subTotal }}</div>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Tax
                      </v-list-item-content>
                      <v-list-item-content>
                        <div>{{ subTotal }}</div>
                      </v-list-item-content>
                    </v-list-item> -->
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Total
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            Does not include any applicable taxes (US/Can).
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
                        <div>{{ formatCentsAsDollars(totalCents) }}</div>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Receipt #
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-text-field
                          v-model="receiptNumber"
                          outlined
                          dense
                          hide-details
                          single-line
                          @blur="savePayment"
                        />
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Payment Status -->
                    <v-list-item>
                      <v-list-item-content class="font-weight-bold">
                        Payment Status
                      </v-list-item-content>
                      <v-list-item-content class="cursor-pointer">
                        <v-select
                          v-model="paymentStatus"
                          :items="paymentStatusOptions"
                          item-text="label"
                          item-value="value"
                          dense
                          color="grey darken-4"
                          :menu-props="{
                            offsetY: true,
                            transition: 'slide-y-transition',
                            nudgeBottom: 2,
                          }"
                          class="inline-select"
                          solo
                          flat
                          hide-details
                          @change="notifyPaymentStatusUpdated"
                        >
                          <template v-slot:selection="{ item }">
                            <span
                              :class="[
                                'pay-pill',
                                'pay-pill--' + item.value.replace('_', '-'),
                              ]"
                            >
                              <span class="pay-pill__dot"></span>
                              {{ item.label }}
                            </span>
                          </template>
                          <template v-slot:item="{ item }">
                            <span
                              :class="[
                                'pay-pill',
                                'pay-pill--' + item.value.replace('_', '-'),
                              ]"
                            >
                              <span class="pay-pill__dot"></span>
                              {{ item.label }}
                            </span>
                          </template>
                        </v-select>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Balance Due details -->
                    <template v-if="paymentStatus === 'balance_due'">
                      <v-list-item>
                        <v-list-item-content class="font-weight-bold">
                          Amount Paid
                        </v-list-item-content>
                        <v-list-item-content>
                          <v-text-field
                            :value="amountPaidDisplay"
                            @input="onAmountPaidInput"
                            @blur="savePayment"
                            prefix="$"
                            outlined
                            dense
                            hide-details
                            placeholder="0.00"
                            inputmode="numeric"
                            single-line
                            clearable
                          ></v-text-field>
                        </v-list-item-content>
                      </v-list-item>
                      <v-list-item>
                        <v-list-item-content class="font-weight-bold">
                          Balance Due
                        </v-list-item-content>
                        <v-list-item-content>
                          <div>{{ balanceDueDisplay }}</div>
                        </v-list-item-content>
                      </v-list-item>
                      <v-list-item>
                        <v-list-item-content>
                          <v-btn
                            color="success"
                            depressed
                            small
                            block
                            @click="markAsPaid"
                            dark
                          >
                            Mark as Paid
                          </v-btn>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                    <!-- Open with a non-zero total: offer a one-click Mark as Paid -->
                    <template
                      v-else-if="paymentStatus === 'open' && totalCents > 0"
                    >
                      <v-btn block small @click="markAsPaid" class="mt-3">
                        Mark as Paid
                      </v-btn>
                    </template>
                  </v-list>
                </v-card-text>
              </v-card>
            </v-col>
            <!-- Notes -->
            <v-col
              class="col-12 col-xs-12 col-sm-6"
              :class="[
                isMultiStoreOrderUi ? 'col-md-3' : 'col-md-4',
                !$vuetify.breakpoint.mdAndUp ? 'ml-auto' : '',
              ]"
            >
              <div style="height: 100%">
                <v-hover v-slot="{ hover }">
                  <v-card
                    :outlined="!isFocused"
                    :flat="isFocused"
                    class="notes-card"
                    :class="
                      ($vuetify.breakpoint.mdAndUp
                        ? 'ml-4'
                        : $vuetify.breakpoint.sm
                        ? 'ml-0'
                        : '') && !isFocused
                        ? 'hover-card-border'
                        : isFocused
                        ? 'tiptap-focus-div'
                        : ''
                    "
                    height="100%"
                  >
                    <!-- When inactive -->
                    <div
                      v-show="!isFocused"
                      @click="focusNotes()"
                      class="notes-text"
                      style="height: 100%"
                    >
                      <v-card-text
                        style="
                          max-height: 198px;
                          overflow: auto;
                          min-height: 106px;
                        "
                        class="custom-scroll pt-y"
                      >
                        <div v-if="notes" v-html="notes"></div>
                        <div v-else>
                          <div
                            class="grey--text d-flex align-center"
                            :class="
                              !hover ? 'text--lighten-1' : 'text--darken-2'
                            "
                          >
                            <v-icon
                              left
                              size="15"
                              :color="
                                !hover ? 'grey lighten-1' : 'grey darken-2'
                              "
                            >
                              mdi-pencil
                            </v-icon>
                            Add Internal Notes
                          </div>
                          <div v-if="hover" class="caption">
                            Only you and your team can see this
                          </div>
                        </div>
                      </v-card-text>
                    </div>
                    <!-- When active -->
                    <div v-show="isFocused">
                      <tiptap-vuetify
                        :card-props="{ flat: true }"
                        ref="tipTap"
                        placeholder=""
                        :extensions="extensions"
                        v-model="notes"
                        @blur="saveNotes"
                      ></tiptap-vuetify>
                      <div style="position: absolute; bottom: 10px; left: 12px">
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
                </v-hover>
              </div>
            </v-col>
          </v-row>
          <!-- Customer Photos Component -->
          <div class="mt-4">
            <div class="font-weight-bold" style="margin-bottom: 6px">
              Customer Photos
            </div>
            <customer-photos
              v-if="customer"
              ref="CustomerPhotos"
              :id="`${customer.id}`"
            />
          </div>
        </v-card-text>
      </v-card>
    </v-container>

    <div style="position: sticky; top: 0; z-index: 2" class="white">
      <v-container class="py-0">
        <v-card flat>
          <v-card-text style="padding-bottom: 18px">
            <div :class="$vuetify.breakpoint.xs ? 'd-block' : 'd-flex'">
              <!-- Add Garments -->
              <v-btn
                :dark="isFreeTier ? garmentsCount < 10 : true"
                color="primary"
                :class="
                  $vuetify.breakpoint.xs
                    ? 'd-block mb-3 w-100'
                    : $vuetify.breakpoint.sm
                    ? 'mr-2'
                    : 'mr-2 pl-3'
                "
                :loading="isloadingCO"
                :disabled="isFreeTier && garmentsCount >= 10"
                @click="handleAddGarmentsClicked"
                id="add-garments-button"
              >
                <v-icon left size="17">mdi-plus</v-icon>
                <span v-if="$vuetify.breakpoint.smAndUp">Add&nbsp;</span>
                Garments
                <!-- <v-chip
                  v-if="$vuetify.breakpoint.mdAndUp"
                  class="keyboard-hint ml-2"
                  x-small
                  label
                  dark
                  >{{ isMac ? "⌘" : "CTRL" }} + G
                </v-chip> -->
              </v-btn>
              <!-- Measure All -->
              <v-btn
                v-if="garForMeasurement.length"
                @click="$refs.addOrderMeasurements.open()"
                :class="
                  $vuetify.breakpoint.xs
                    ? 'd-block mb-3 w-100'
                    : $vuetify.breakpoint.sm
                    ? 'mr-2'
                    : 'mr-2'
                "
                id="measure-garments-button"
              >
                <v-icon left size="16">mdi-calculator</v-icon>
                Measure Garments
              </v-btn>
              <!-- master measurement form -->
              <customer-master-measurement-button
                v-if="
                  isMasterMeasurementFormEnabled &&
                  isMasterMeasurementFormEnabledForStore
                "
                :mmMeasureLoading="mmMeasureLoading"
                @open-mm-form="handleOpenMasterMeasurementForm"
                id="master-measurement-button"
              />

              <!--Delete Button-->
              <v-btn
                v-if="!garmentCards.length && !loadCards"
                :block="$vuetify.breakpoint.xs"
                class="responsive-button error--text"
                :class="$vuetify.breakpoint.smAndUp ? 'ml-0' : ''"
                @click="removeItem()"
                depressed
                id="delete-empty-order-button"
              >
                <v-icon left color="error" size="16">
                  mdi-trash-can-outline
                </v-icon>
                <span v-if="$vuetify.breakpoint.smAndUp">
                  Delete Empty Order
                </span>
                <span v-else>Delete</span>
              </v-btn>
              <v-spacer></v-spacer>
              <!-- Send for Review -->
              <v-btn
                v-if="
                  isReviewProcess && isUseReviewProcess && garmentCards.length
                "
                :loading="loadingReviewOrderModal"
                :disabled="loadCards"
                :class="
                  $vuetify.breakpoint.xs &&
                  garmentCards.length &&
                  ($auth.isGlobalAdmin ||
                    $auth.isStoreOwner ||
                    $auth.isStoreAdmin ||
                    order.isOrderSubmission)
                    ? 'd-block w-100 mb-3'
                    : $vuetify.breakpoint.xs
                    ? 'd-block w-100'
                    : $vuetify.breakpoint.sm
                    ? 'mr-2'
                    : 'mr-2'
                "
                @click="showIncompleteModal(1)"
                :block="$vuetify.breakpoint.xs"
                id="mark-for-review-button"
              >
                <!-- :disabled="!$auth.isGlobalAdmin" -->
                <v-icon size="18" left>mdi-clipboard-check-outline</v-icon>
                Mark for Review
              </v-btn>
              <!-- Send to Production -->
              <v-btn
                v-if="
                  garmentCards.length &&
                  ($auth.isGlobalAdmin ||
                    $auth.isStoreOwner ||
                    $auth.isStoreAdmin ||
                    order.isOrderSubmission)
                "
                :loading="loadingsubmitOrderModal"
                :disabled="loadCards"
                @click="showIncompleteModal(2)"
                :block="$vuetify.breakpoint.xs"
                id="check-and-submit-button"
              >
                <!-- :disabled="!$auth.isGlobalAdmin" -->
                <v-icon size="18" left>mdi-send-check-outline</v-icon>
                Check and Submit
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-container>
      <v-divider class="grey lighten-2" />
    </div>

    <!-- New Table Section TEST -->
    <!-- <v-container>
      <v-data-table headers="headers" :items="items"></v-data-table>
    </v-container> -->

    <!-- Card Container -->
    <v-container
      fluid
      class="pt-0 px-0 pb-12"
      style="background: rgba(0, 0, 0, 0.008); min-height: calc(100vh - 347px)"
    >
      <v-container>
        <div style="padding-top: 34px; padding-left: 18px; padding-right: 18px">
          <div class="card-container">
            <!-- Garment Cards Loading Skeleton -->
            <template v-if="loadCards">
              <div class="row wrap" style="margin: -16px">
                <v-col
                  v-for="i in 3"
                  :key="'skeleton-' + i"
                  class="col-md-4 col-sm-6 col-xs-12"
                  style="padding: 22px"
                >
                  <v-skeleton-loader
                    type="card, actions"
                    height="300"
                    class="mx-auto"
                  />
                </v-col>
              </div>
            </template>

            <!-- Actual Garment Cards -->
            <draggable
              v-else
              v-model="garmentCards"
              class="row wrap"
              style="margin: -16px"
              @change="changedOrder"
              animation="200"
              @start="drag = true"
              @end="drag = false"
              handle=".handle"
              force-fallback="true"
              :move="checkMove"
            >
              <v-col
                v-for="garment in garmentCards"
                :key="garment.id"
                class="col-md-4 col-sm-6 col-xs-12"
                style="padding: 22px"
              >
                <v-slide-y-reverse-transition>
                  <order-card
                    v-show="garment.show"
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
                  />
                </v-slide-y-reverse-transition>

                <div class="ghost-bg" style="height: calc(100% - 10px)"></div>
              </v-col>

              <v-col
                class="not-droppable"
                sm="6"
                md="4"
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
              <v-col
                class="not-droppable"
                sm="6"
                md="4"
                @dragover.prevent
                v-if="!loadCards"
              >
                <!-- Shortcut Card -->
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
              </v-col>
              <!-- <v-col class="d-flex justify-center" v-if="loadCards">
                  <v-progress-circular
                    :size="50"
                    color="primary"
                    indeterminate
                  ></v-progress-circular>
                </v-col> -->
            </draggable>
          </div>
        </div>
      </v-container>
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
  // import mBookendBottom from "@/utils/mBookendBottom.json";
  import mixin from '@/utils/mixin';
  import SubmitOrderModal from '@/components/store/order/CheckAndSubmitModal.vue';
  import AlertIncompleteOrdersModal from '@/components/store/order/DialogAlertIncompleteOrders.vue';
  import MarkForModal from '@/components/store/order/DialogMarkForReview.vue';
  import CustomerPhotos from '@/components/store/customer-detail/customer-photos/CustomerPhotos.vue';
  import MultiReviewAndLock from '@/components/store/review-and-lock/MultiReviewAndLock.vue';
  import checkApp from '@/utils/checkApp';
  import DialogOldOrderWarning from '@/components/store/order/DialogOldOrderWarning.vue';
  import GarmentShortcuts from '@/components/store/order/GarmentShortcuts.vue';
  import { acquireOrderDetailTabLock } from '@/utils/orderDetailSingleTabLock';

  // import StoreLocationModal from "@/components/store/order/DialogStoreLocation.vue";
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
      GarmentShortcuts,
      // StoreLocationModal,
    },
    data() {
      return {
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
        customerFullName: null,
        customer: null,
        order: {},
        storeLocationId: null,
        originStoreLocationId: null,
        garmentCards: [],
        garmentPrices: {},
        receiptNumber: '',
        paymentStatus: 'open',
        amountPaidDigits: '',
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
        // mBookendBottom: _.cloneDeep(mBookendBottom),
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
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.garmentKey);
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
      notes(val) {
        const editor = this.$refs.tipTap.editor;
        if (!editor.focused) {
          editor.setContent(val, false);
        }
      },
      paymentStatus() {
        this.savePayment();
      },
    },
    computed: {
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
          return sum + (this.garmentPrices[g.id] || 0);
        }, 0);
      },
      // subTotal() {
      //   return this.formatCentsAsDollars(this.totalCents);
      // },
      paymentStatusOptions() {
        return [
          {
            value: 'open',
            label: 'Open',
            color: 'grey lighten-2',
            textColor: 'grey darken-2',
          },
          {
            value: 'balance_due',
            label: 'Balance Due',
            color: 'warning',
            textColor: 'white',
          },
          {
            value: 'paid',
            label: 'Paid',
            color: 'success',
            textColor: 'white',
          },
        ];
      },
      amountPaidCents() {
        return parseInt(this.amountPaidDigits, 10) || 0;
      },
      balanceDueCents() {
        return Math.max(0, this.totalCents - this.amountPaidCents);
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
        return this.formatCentsAsDollars(this.balanceDueCents);
      },
      originalStoreLocationName() {
        if (!this.originStoreLocationId) {
          return '';
        }
        const originStoreLocation = this.locations.find(
          (el) => el.id == this.originStoreLocationId
        );
        if (originStoreLocation) {
          return originStoreLocation.location;
        }
        return '';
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
      onAmountPaidInput(val) {
        const digits = String(val ?? '').replace(/\D/g, '');
        this.amountPaidDigits = digits.replace(/^0+/, '');
      },
      markAsPaid() {
        this.paymentStatus = 'paid';
        this.savePayment();
        this.notifyPaymentStatusUpdated();
      },
      // Toast shown on user-driven payment-status changes (dropdown selection
      // and the Mark as Paid button). Not fired on initial load or programmatic
      // sync, so the user only sees it when they actually change the status.
      notifyPaymentStatusUpdated() {
        this.$root.openSnackbar({
          message: 'Payment status updated',
          color: 'info',
        });
      },
      async savePayment() {
        if (!this.order || !this.order.id) return;
        try {
          await this.$http.put(`/orders/payment/${this.order.id}`, {
            receiptNumber: this.receiptNumber || null,
            paymentStatus: this.paymentStatus,
            amountPaid: this.amountPaidCents,
            balanceDue: this.balanceDueCents,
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
      focusNotes() {
        this.isFocused = true;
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
          cardOrder: vm.garmentCards.length,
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
          vm.addToGarments(true);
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
          vm.saleType = vm.order.saleType || 'Standard';
          vm.receiptNumber = vm.order.receiptNumber || '';
          vm.paymentStatus = vm.order.paymentStatus || 'open';
          if (vm.order.amountPaid) {
            vm.amountPaidDigits = String(vm.order.amountPaid);
          }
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
        }
      },
      async addToGarments(items) {
        const vm = this;
        if (items) {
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
          updatedGarment.status = updatedGarment.statusWorkflow;
          updatedGarment.garmentId = updatedGarment.id;
          updatedGarment.statuses = vm.getStatus(updatedGarment.statusWorkflow);
          updatedGarment.createdBy =
            updatedGarment.storeUserPicture || originalCard.createdBy;
          updatedGarment.created = new Date(updatedGarment.createdDate);
          updatedGarment.garmentType = updatedGarment.form
            ? updatedGarment.form.garmentType
              ? updatedGarment.form.garmentType.name
              : updatedGarment.form.compositeGarmentType?.name
            : updatedGarment.garmentTypeName;

          if (
            updatedGarment.form &&
            updatedGarment.form.manufacturer?.displayName?.length
          ) {
            updatedGarment.form.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                updatedGarment.form.manufacturer['showName'] = ele.displayName;
              }
            });
          } else if (updatedGarment.form && updatedGarment.form.manufacturer) {
            updatedGarment.form.manufacturer['showName'] =
              updatedGarment.form.manufacturer.name;
          }
          if (
            updatedGarment.form &&
            !updatedGarment.form.manufacturer?.showName
          ) {
            updatedGarment.form.manufacturer['showName'] =
              updatedGarment.form.manufacturer?.name;
          }

          if (
            updatedGarment.garmentStatus === 'locked' &&
            updatedGarment.manufacturerDisplayName
          ) {
            updatedGarment['lockedData'] = vm.lockedData;
            updatedGarment.lockedData.garmentTypeName =
              updatedGarment.garmentTypeName;
            updatedGarment.lockedData.manufacturerDisplayName =
              updatedGarment.manufacturerDisplayName;
            updatedGarment.lockedData.manufacturerName =
              updatedGarment.manufacturerName;
          } else if (updatedGarment.garmentStatus === 'locked') {
            updatedGarment['lockedData'] = vm.lockedData;
            updatedGarment.lockedData.garmentTypeName =
              updatedGarment.garmentTypeName;
            updatedGarment.lockedData.manufacturerName =
              updatedGarment.manufacturerName;
          }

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
        await this.fetchMeasurementSavedData();
        await this.fetchCustomerWithNoLoading({
          customerId: this.order.customer.id,
        });
        await this.fetchPinnedGarments();
        await this.getStoreLocations();

        this.setLoading(false); // Order details show NOW!

        // Load garment cards after (delayed, with separate loader)
        if (shouldContinue) {
          await this.fetchGarmentCards();
          // Record the visit in the user's Recents list. Permissions were
          // already enforced server-side by /orders/alias/.. above, so an
          // Associate without access to this customer can never reach here
          // and won't see this order appear in their recents.
          this.recordRecentVisit();
        }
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
        let availableMMBookend = [];
        if (!vm.ongoingCustomer && vm.customer) {
          await vm.fetchCustomerWithNoLoading({ customerId: vm.customer.id });
        }
        try {
          const resp = await vm.$http.get(
            `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`
          );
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
                  } else if (
                    !ogCustEl.parentGarmentType &&
                    !ogCustEl.manufacturer
                  ) {
                    availableMMBookend.push(ogCustEl);
                    const uniqueData = availableMMBookend.filter(
                      (elem, index, self) =>
                        self.findIndex((t) => t.id == elem.id) === index
                    );
                    gCardEl['availableMMBookend'] = uniqueData;
                  }
                });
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
                      } else if (
                        !ogCustEl.parentGarmentType &&
                        !ogCustEl.manufacturer
                      ) {
                        availableMMBookend.push(ogCustEl);
                        const uniqueData = availableMMBookend.filter(
                          (elem, index, self) =>
                            self.findIndex((t) => t.id == elem.id) === index
                        );
                        iterator['availableMMBookend'] = uniqueData;
                      }
                    });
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
        if (vm.notes && vm.notes === '<p></p>') {
          vm.notes = null;
        }
        const payload = {
          orderId: vm.order.id,
          note: vm.notes,
        };
        try {
          // if (this.notesChange) {
          const resp = await vm.$http.post('/orders/note', payload);
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          // }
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
  /* Payment-status pills — mirror the dashboard invoice pills
     (Home.vue .inv-pill): colored dot + uppercase text on a light tint. */
  .pay-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 20px;
    padding: 0 7px;
    border-radius: 4px;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.025rem;
    text-transform: uppercase;
  }
  .pay-pill__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .pay-pill--paid {
    color: #2e7060;
    background: rgba(69, 138, 119, 0.1);
  }
  .pay-pill--open {
    color: #3e5e7c;
    background: rgba(81, 120, 152, 0.1);
  }
  .pay-pill--balance-due {
    color: #6e5418;
    background: rgba(140, 110, 50, 0.14);
  }

  .notes-card {
    border-radius: $border-radius-root;
  }
  .pin-active {
    background: #c8a73c !important;
  }

  .hover-div {
    &:hover {
      background: $hover-row-background-color;
    }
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
      min-height: inherit !important; //90
      margin: 6px 8px 36px !important;
    }
  }

  .notes-text {
    cursor: pointer;
    height: 100% !important;
    max-height: inherit;
  }

  .sm-progress::v-deep {
    padding: 0px !important;
    min-width: 40px !important;
  }

  .md-progress::v-deep {
    @media screen and (max-width: 960px) {
      padding: 0px !important;
      min-width: 40px !important;

      span.prog-text {
        display: none;
      }

      i {
        margin-left: inherit !important;
        margin-right: inherit !important;
      }
    }
  }

  // .v-card__subtitle::v-deep a.customer-name {
  //   color: rgba(0, 0, 0, 0.6);
  //   text-decoration: none;
  //   &:hover {
  //     text-decoration: underline;
  //   }
  // }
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

    > .v-card {
      display: none !important;
    }

    > .ghost-bg {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 280px;
      border-radius: $card-border-radius;
      // padding: 12px;

      //ghost background
      background: linear-gradient(
        135deg,
        #d5d5d5 7.14%,
        #f9f9f9 7.14%,
        #f9f9f9 50%,
        #d5d5d5 50%,
        #d5d5d5 57.14%,
        #f9f9f9 57.14%,
        #f9f9f9 100%
      );
      background-size: 9.9px 9.9px;
    }
  }
  .empty-card {
    height: 274px;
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
