<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    :max-width="isPOEnabled ? 800 : 700"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card class="pa-2">
      <v-card-title class="justify-space-between pt-3">
        Check and Submit Garments
        <v-btn icon @click="cancel" small class="ml-3">
          <v-icon size="22">mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <!-- Top of Card -->

      <div class="px-6">
        <!-- Errors -->
        <v-card-text
          class="my-0 mb-6 notice-error notice--text"
          v-if="hasError"
        >
          <!-- Settings Errors -->
          <div
            v-if="hasError1"
            class="d-flex flex-row"
            :class="
              isPOEnabled &&
              !submitOrderData.every((item) => hasFabricInfo(item)) &&
              getTotalFabricIssue() > 0 &&
              hasError1
                ? 'mb-6'
                : ''
            "
          >
            <div>
              <v-icon
                size="22"
                class="mr-3"
                color="error"
                style="margin-top: -1px"
              >
                mdi-cog-box
              </v-icon>
            </div>
            <div>
              <!-- Fabric Reply Missing Emails -->
              <p v-if="isPOEnabled && !storeReplyEmail">
                The reply email for fabric purchase orders is missing in the
                settings.
                <span v-if="!$auth.isStoreUser">
                  <router-link
                    to="/settings?tab=fabricPos"
                    target="_blank"
                    class="underline"
                  >
                    Go to settings
                  </router-link>
                  <v-icon size="16" color="grey" class="ml-1">
                    mdi-open-in-new
                  </v-icon>
                </span>
              </p>
              <!-- Garment Mfr Missing Emails -->
              <p
                v-if="
                  !companyMails ||
                  submitOrderData.some(
                    (item) =>
                      !availableManufMails.includes(item.manufacturer.name)
                  )
                "
              >
                Missing email recipients for orders. Please add at least one
                recipient on the 'Email Recipients' tab in the manufacturer's
                settings.
                <span v-if="!$auth.isStoreUser">
                  <router-link
                    to="/settings?tab=manufacturers"
                    target="_blank"
                    class="underline"
                  >
                    Go to settings
                  </router-link>
                  <v-icon size="16" color="grey" class="ml-1">
                    mdi-open-in-new
                  </v-icon>
                </span>
              </p>
              <!-- Garment Missing Return Email -->
              <p v-if="!companyMails">
                Missing reply email for orders. Please fix on the 'Email
                Recipients' tab in the manufacturer's settings.
                <span v-if="!$auth.isStoreUser">
                  <router-link
                    to="/settings?tab=manufacturers"
                    target="_blank"
                    class="underline"
                  >
                    Go to settings
                  </router-link>
                  <v-icon size="16" color="grey" class="ml-1">
                    mdi-open-in-new
                  </v-icon>
                </span>
              </p>
              <!-- Missing Mfr Shipping Info -->
              <p
                v-if="
                  isPOEnabled &&
                  !submitOrderData.every(
                    (item) =>
                      !item.hasCMTFabrics ||
                      hasShippingInfo(item.manufacturer.id)
                  )
                "
              >
                There is missing shipping information for
                {{ missingShippingInformationManufs.join(', ') }} in the
                settings.
                <span v-if="!$auth.isStoreUser">
                  <router-link
                    to="/settings?tab=fabricPos"
                    target="_blank"
                    class="underline"
                  >
                    Go to settings
                  </router-link>
                  <v-icon size="16" color="grey" class="ml-1">
                    mdi-open-in-new
                  </v-icon>
                </span>
                <!-- Add shipping information -->
              </p>
            </div>
          </div>

          <!-- Missing Fabric Info -->
          <!-- <div
            v-if="
              isPOEnabled &&
              !submitOrderData.every((item) => hasFabricInfo(item)) &&
              getTotalFabricIssue() > 0
            "
            class="d-flex flex-row"
          >
            <div>
              <v-icon size="22" class="mr-3" color="error"
                >mdi-alert</v-icon
              >
            </div>

            <div>
              <div class="mb-1">
                {{ getTotalFabricIssue() }}
                <span v-if="getTotalFabricIssue() === 1">garment is</span
                ><span v-else>garments are</span>
                missing required fabric information. 'Supplier', 'Fabric #', and
                'Length' are required to order fabric. Hover on the warning icon
                below for the specific missing information.
              </div>
            </div>
          </div> -->
        </v-card-text>
        <div>
          <div style="max-width: 116px; margin-left: -6px; margin-bottom: 4px">
            <v-btn block @click="selectAll">Select All</v-btn>
          </div>
          <!-- sticky checkbox headers -->

          <div v-if="isPOEnabled" class="d-flex flex-row pt-2 ml-n3 mb-n6">
            <div
              class="d-flex flex-column justify-center"
              style="z-index: 1; background: white"
            >
              <div class="selector-instruction-text" style="max-width: 60px">
                Submit Garment
              </div>
              <v-icon size="22" style="color: rgba(0, 0, 0, 0.5)">
                mdi-arrow-down-thin
              </v-icon>
            </div>
            <div
              class="d-flex flex-column justify-center"
              style="z-index: 1; background: white; margin-left: 5px"
            >
              <div class="selector-instruction-text" style="max-width: 74px">
                <div>Add</div>
                <div>Fabric PO</div>
              </div>
              <v-icon size="22" style="color: rgba(0, 0, 0, 0.5)">
                mdi-arrow-down-thin
              </v-icon>
            </div>
          </div>
        </div>
      </div>

      <v-card-text class="scrollable pt-0 custom-scroll">
        <!-- style="max-width: calc(100% - 10px)" -->
        <v-data-table
          hide-default-header
          :mobile-breakpoint="200"
          class="pb-6 mt-n3"
          :headers="headers"
          :items="submitOrderData"
          :sort-desc="[false, false]"
          :sort-by="['manufacturer.name', 'garmentTypeName']"
          multi-sort
          :loading="false"
          no-data-text="There are no garments on this order. To get started, click 'Add Garments' on the order."
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          @click:row="(item) => selectItemBoth(item, 'Table')"
          show-expand
          :expanded="expanded"
        >
          <!-- Table Headers -->
          <template v-slot:[`group.header`]="{ group, items }">
            <td colspan="7" style="padding: 0 !important">
              <div class="d-flex flex-row group-header">
                <div
                  id="selector"
                  class="row-selector d-flex flex-row align-end lighten-3 w-100"
                >
                  <!-- Else show garment check all -->
                  <!-- <div>
                    <v-checkbox
                      :ref="`checkbox${group}1`"
                      v-model="headerCheckbox"
                      class="select-all"
                      :class="headerCheckbox ? 'check-color-match' : 'primary'"
                      :style="{ 'margin-right': isPOEnabled ? '22px' : '' }"
                      :value="group"
                      hide-details
                      :ripple="false"
                      :on-icon="'mdi-checkbox-multiple-marked'"
                      :off-icon="'mdi-checkbox-multiple-blank-outline'"
                      :disabled="
                        !companyMails ||
                        !availableManufMails.includes(group) ||
                        items.every((item) => checkRequiredField(item))
                      "
                      @click="handleCheckbox"
                    ></v-checkbox>
                  </div> -->

                  <!-- All Fabric Checkbox -->
                  <!-- <div v-if="isPOEnabled"> -->
                  <!-- Disabled State -->
                  <!-- <div
                      v-if="
                        !companyMails ||
                        !availableManufMails.includes(group) ||
                        items.every((item) => !hasEmails(item)) ||
                        items.every(
                          (item) => !hasShippingInfo(item.manufacturer.id)
                        ) ||
                        items.every((item) => !hasFabricInfo(item)) ||
                        !storeReplyEmail ||
                        items.every((item) => isInStock(item))
                      "
                      @click.stop
                      @mousedown.prevent
                      class="cursor-default"
                      style="margin: 0 18px 10px 8px"
                    >
                      <v-icon size="19" class="check-color-match" disabled
                        >mdi-checkbox-multiple-blank-outline</v-icon
                      >
                    </div> -->
                  <!-- Else show fabric check all -->
                  <!-- <div v-else>
                      <v-checkbox
                        :ref="`checkbox${group}2`"
                        v-model="headerCheckboxPO"
                        class="select-all"
                        :class="
                          headerCheckboxPO ? 'check-color-match' : 'primary'
                        "
                        :value="group"
                        hide-details
                        :ripple="false"
                        :on-icon="'mdi-checkbox-multiple-marked'"
                        :off-icon="'mdi-checkbox-multiple-blank-outline'"
                        @click="handleCheckbox"
                      ></v-checkbox>
                    </div> -->
                  <!-- </div> -->
                  <v-card-title
                    class="pa-0 mb-1 group-title"
                    :class="{ 'title-no-fabric': !isPOEnabled }"
                  >
                    <span v-if="items[0].manufacturer.showDisplayName">
                      {{ items[0].manufacturer.showDisplayName }}
                    </span>
                    <span v-else>{{ group }}</span>
                  </v-card-title>
                </div>
              </div>
            </td>
          </template>
          <!-- Check Boxes -->
          <template v-slot:[`item.action`]="{ item }">
            <div
              class="d-flex align-center"
              :style="isPOEnabled ? 'margin-right: 36px' : 'margin-right: 27px'"
            >
              <!-- Garment Checkbox -->
              <div
                :style="
                  isPOEnabled && !checkRequiredField(item)
                    ? 'margin-right: 43px'
                    : isPOEnabled && checkRequiredField(item)
                    ? 'margin-right: 44px'
                    : 'margin-right: 8px'
                "
              >
                <!-- Garment Error -->
                <div
                  v-if="
                    !companyMails ||
                    !availableManufMails.includes(item.manufacturer.name) ||
                    checkRequiredField(item)
                  "
                  @click.stop
                  @mousedown.prevent
                  class="cursor-default"
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        v-if="checkRequiredField(item)"
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error"
                        class="cursor-default"
                        style="margin-left: 2px"
                      >
                        mdi-alert
                      </v-icon>
                      <v-icon
                        v-else
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error"
                        class="cursor-default"
                        style="margin-left: 2px"
                      >
                        mdi-cog-box
                      </v-icon>
                    </template>
                    <span v-if="checkRequiredField(item)">
                      Required fields missing
                    </span>
                    <span v-else-if="!companyMails">
                      The reply email for order sending is missing in the
                      settings.
                    </span>
                    <span v-else>
                      The manufacturer email is missing in the settings.
                    </span>
                  </v-tooltip>
                </div>
                <!-- If already submitted -->
                <div
                  v-else-if="item.submittedDate"
                  @click.stop
                  @mousedown.prevent
                  class="cursor-default"
                >
                  <v-icon
                    size="19"
                    class="cursor-default check-color-match"
                    style="margin: 0 1px 0 3px"
                    disabled
                  >
                    mdi-checkbox-blank-off-outline
                  </v-icon>
                </div>
                <!-- checkbox -->
                <v-simple-checkbox
                  v-else
                  v-model="item.action"
                  class="garment-checkbox"
                  color="primary"
                  value
                  hide-details
                  :ripple="false"
                  :disabled="item.submittedDate"
                  @click="selectItem(item, 'Checkbox')"
                ></v-simple-checkbox>
              </div>
              <!-- Fabric Checkbox -->
              <div v-if="isPOEnabled">
                <!-- Fabric Missing Required Info -->
                <div
                  v-if="
                    !hasFabricInfo(item) ||
                    (!item.fabric_source_id && !item.fabric_source_id2)
                  "
                  @click.stop
                  @mousedown.prevent
                  class="cursor-default"
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error"
                        class="cursor-default"
                      >
                        mdi-alert
                      </v-icon>
                    </template>
                    <!-- Fabric 1 -->
                    <div
                      v-show="
                        !item.fabric_source_id ||
                        !item.fabric_number ||
                        (!item.fabric_length && !item.is_stock_1)
                      "
                    >
                      <span
                        v-show="
                          item.fabric_source_id2 ||
                          item.fabric_number2 ||
                          item.fabric_length2
                        "
                      >
                        Fabric 1 is missing&nbsp;
                      </span>
                      <span
                        v-show="
                          !item.fabric_source_id2 &&
                          !item.fabric_number2 &&
                          !item.fabric_length2
                        "
                      >
                        Missing&nbsp;
                      </span>
                      <span v-show="!item.fabric_source_id">Supplier</span>
                      <span v-show="!item.fabric_number">
                        <span v-show="!item.fabric_source_id">,</span>
                        &nbsp;Fabric #
                      </span>
                      <!-- Fab 1 length - is required -->
                      <span
                        v-show="
                          (!item.fabric_source_id && !item.fabric_length) ||
                          !isInStock(item)
                        "
                      >
                        <span
                          v-show="!item.fabric_number || !item.fabric_source_id"
                        >
                          &nbsp;and&nbsp;
                        </span>
                        Length
                      </span>
                    </div>
                    <!-- Fabric 2 -->
                    <div
                      v-show="
                        !(
                          !item.fabric_source_id2 &&
                          !item.fabric_number2 &&
                          !item.fabric_length2
                        ) &&
                        (!item.fabric_source_id2 ||
                          !item.fabric_number2 ||
                          (!item.fabric_length2 && !item.is_stock_2))
                      "
                      :class="
                        !item.fabric_source_id ||
                        !item.fabric_number ||
                        (!item.fabric_length && !item.is_stock_1)
                          ? 'mt-2'
                          : ''
                      "
                    >
                      Fabric 2 is missing&nbsp;
                      <span
                        v-show="
                          !item.fabric_source_id2 &&
                          !item.fabric_number2 &&
                          !item.fabric_length2
                        "
                      >
                        Missing&nbsp;
                      </span>
                      <span v-show="!item.fabric_source_id2">Supplier</span>
                      <span v-show="!item.fabric_number2">
                        <span v-show="!item.fabric_source_id2">,</span>
                        &nbsp;Fabric #
                      </span>
                      <span
                        v-show="
                          (!item.fabric_source_id2 && !item.fabric_length2) ||
                          !isInStock(item)
                        "
                      >
                        <span
                          v-show="
                            !item.fabric_number2 || !item.fabric_source_id2
                          "
                        >
                          &nbsp;and&nbsp;
                        </span>
                        Length
                      </span>
                    </div>
                  </v-tooltip>
                </div>
                <!-- In stock Fabric - No selection Required -->
                <div
                  v-else-if="isInStock(item)"
                  @click.stop
                  @mousedown.prevent
                  class="cursor-default"
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <div v-on="{ ...onTooltip }">
                        <v-icon size="19" class="check-color-match" disabled>
                          mdi-checkbox-blank-off-outline
                        </v-icon>
                      </div>
                    </template>
                    Manufacturer supplied fabric. No purchase order is required.
                  </v-tooltip>
                </div>
                <!-- Setting - Missing Manuf Shipping Info -->
                <div
                  v-else-if="
                    item.hasCMTFabrics &&
                    !hasShippingInfo(item.manufacturer.id) &&
                    isPOEnabled &&
                    (!isInStock(item) || !hasFabricInfo(item))
                  "
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error"
                        class="cursor-default"
                      >
                        mdi-cog-box
                      </v-icon>
                    </template>
                    <span>
                      Missing shipping address for
                      {{
                        item.manufacturer.showDisplayName
                          ? item.manufacturer.showDisplayName
                          : item.manufacturer.name
                      }}. Please add a shipping address in settings.
                    </span>
                  </v-tooltip>
                </div>
                <!-- Setting - Missing Supplier Email -->
                <div
                  v-else-if="
                    !hasEmails(item) &&
                    (!isInStock(item) || !hasFabricInfo(item))
                  "
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error "
                        class="cursor-default"
                      >
                        mdi-cog-box
                      </v-icon>
                    </template>
                    <span>
                      {{
                        item.manufacturer.showDisplayName
                          ? item.manufacturer.showDisplayName
                          : item.manufacturer.name
                      }}
                      is missing email recipients to send orders. Please add and
                      email recipient in settings.
                    </span>
                  </v-tooltip>
                </div>
                <!-- Setting - Missing Fabric Supplier Email -->
                <div
                  v-else-if="
                    !storeReplyEmail &&
                    (!isInStock(item) || !hasFabricInfo(item))
                  "
                >
                  <v-tooltip bottom max-width="150">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-icon
                        size="20"
                        v-on="{ ...onTooltip }"
                        color="error "
                        class="cursor-default"
                      >
                        mdi-cog-box
                      </v-icon>
                    </template>
                    <span>The reply address is missing in the settings.</span>
                  </v-tooltip>
                </div>
                <!-- Show Standard Fabric Checkbox -->
                <div v-else>
                  <v-simple-checkbox
                    v-model="item.action_po"
                    color="primary"
                    style="margin-right: -11px; margin-left: -2px"
                    hide-details
                    :ripple="false"
                    @click.prevent="selectItemPO(item, 'Checkbox')"
                    :disabled="
                      !companyMails ||
                      !availableManufMails.includes(item.manufacturer.name) ||
                      (item.hasCMTFabrics &&
                        !hasShippingInfo(item.manufacturer.id))
                    "
                  ></v-simple-checkbox>
                </div>
              </div>
            </div>
          </template>
          <!-- Garment Number -->
          <template v-slot:[`item.garmentNumber`]="{ item }">
            <div v-if="item.garmentNumber">#{{ item.garmentNumber }}</div>
            <div v-else class="grey--text font-italic">No Garment #</div>
          </template>
          <!-- Fabric Image -->
          <template v-slot:[`item.fabricImage`]="{ item }">
            <div class="d-flex flex-row justify-end">
              <v-avatar
                tile
                size="33"
                class="my-2 swatch rounded"
                :class="{ 'top-swatch': item.fabric_image2 }"
                v-if="item.garmentImage"
              >
                <img :src="Image(item.garmentImage)" />
              </v-avatar>
              <v-avatar
                v-if="item.fabric_image2"
                tile
                size="33"
                class="my-2 swatch rounded"
              >
                <img :src="Image(item.fabric_image2)" />
              </v-avatar>
              <v-avatar
                v-if="item.fabric_image3"
                tile
                size="33"
                class="my-2 swatch rounded"
              >
                <img :src="Image(item.fabric_image3)" />
              </v-avatar>
            </div>
          </template>
          <!-- Fabrics Info -->
          <template v-slot:[`item.fabricDetails`]="{ item }">
            <div class="d-flex flex-column">
              <div class="w-100">
                <span>{{ item.fabric_source }}</span>
                <span
                  v-if="item.fabric_number"
                  :class="{ 'ml-1': item.fabric_source }"
                >
                  {{ item.fabric_number }}
                </span>
                <span>{{ item.fabric_quantity }}</span>
              </div>
              <div class="w-100">
                <span>{{ item.fabric_source2 }}</span>
                <span v-if="item.fabric_number2" class="ml-1">
                  {{ item.fabric_number2 }}
                </span>
              </div>
              <div class="w-100">
                <span>{{ item.fabric_source3 }}</span>
                <span v-if="item.fabric_number3" class="ml-1">
                  {{ item.fabric_number3 }}
                </span>
              </div>
            </div>
            <!-- Show No Fabric Supplier -->
            <div
              v-if="
                !item.fabric_source &&
                !item.fabric_number &&
                !item.fabric_source2 &&
                !item.fabric_source3 &&
                !item.fabric_number2
              "
            >
              <span class="grey--text font-italic">
                No fabric supplier selected
              </span>
            </div>
          </template>
          <!-- Expand Content -->
          <template v-slot:expanded-item="{ headers, item }">
            <td :colspan="headers.length">
              <div
                v-if="item.submittedDate"
                class="expand-wrapper"
                style="margin-top: -1px; margin-bottom: -1px"
              >
                <div style="height: 1px" class="blue darken-3"></div>
                <v-card-text
                  class="pl-2 d-flex flex-row notice--text"
                  style="
                    padding-top: 10px;
                    padding-bottom: 10px;
                    -webkit-box-shadow: inset 0px 4px 14px -10px rgba(0, 0, 0, 0.75);
                    -moz-box-shadow: inset 0px 4px 14px -10px rgba(0, 0, 0, 0.75);
                    box-shadow: inset 0px 4px 14px -10px rgba(0, 0, 0, 0.75);
                  "
                >
                  <div class="mt-n1" style="padding-left: 6px">
                    <v-icon size="21" color="blue darken-2">
                      mdi-arrow-right-bottom
                    </v-icon>
                  </div>
                  <div class="ml-2">
                    This garment was previously submitted on
                    <date-span :date="item.submittedDate" />
                    <!-- Fabric 1 [was ordered on XX/XX/XX PO #YYY] or [is pending] and Fabric
                    2 [ was ordered on x/x/xx PO# YYY] OR [is pending]. -->
                  </div>
                </v-card-text>
              </div>
            </td>
          </template>
        </v-data-table>
      </v-card-text>

      <!-- Counters -->
      <v-card-actions>
        <v-card-text class="fit-content d-flex flex-column pa-0">
          <div class="pr-2">
            <!-- Count Garments -->
            <div class="d-flex align-center">
              <v-icon
                :color="
                  selectedCount == 0
                    ? 'grey lighten-2'
                    : selectedCount < availableGarmentsToSubmit
                    ? 'warning'
                    : selectedCount === availableGarmentsToSubmit
                    ? 'success'
                    : ''
                "
                size="18"
                class="mr-2"
              >
                {{
                  selectedCount === 0
                    ? 'mdi-checkbox-blank-outline'
                    : selectedCount < availableGarmentsToSubmit
                    ? 'mdi-checkbox-intermediate-variant'
                    : selectedCount === availableGarmentsToSubmit
                    ? 'mdi-checkbox-marked-outline'
                    : ''
                }}
              </v-icon>
              <div
                class=""
                :class="
                  selectedCount == 0
                    ? 'grey--text text--lighten-1'
                    : selectedCount < availableGarmentsToSubmit
                    ? 'warning--text'
                    : selectedCount === availableGarmentsToSubmit
                    ? 'success--text'
                    : 'grey--text text--darken-3'
                "
              >
                {{ selectedCount }} out of
                {{ availableGarmentsToSubmit }}
                garments
              </div>
            </div>
            <!-- Count Fabrics -->
            <div v-if="isPOEnabled" class="d-flex align-center">
              <v-icon
                :color="
                  selectedCountPO < totalFabricPO && selectedCountPO !== 0
                    ? 'warning'
                    : selectedCountPO === totalFabricPO && selectedCountPO !== 0
                    ? 'success'
                    : selectedCountPO === 0
                    ? 'grey lighten-2'
                    : ''
                "
                size="18"
                class="mr-2"
              >
                {{
                  selectedCountPO === 0
                    ? 'mdi-checkbox-blank-outline'
                    : selectedCountPO < totalFabricPO
                    ? 'mdi-checkbox-intermediate-variant'
                    : selectedCountPO === totalFabricPO
                    ? 'mdi-checkbox-marked-outline'
                    : ''
                }}
              </v-icon>
              <div
                class="grey--text"
                :class="
                  selectedCountPO == 0
                    ? 'grey--text text--lighten-1'
                    : selectedCountPO < totalFabricPO
                    ? 'warning--text'
                    : selectedCountPO === totalFabricPO
                    ? 'success--text'
                    : 'grey--text text--darken-3'
                "
              >
                {{ selectedCountPO }} out of {{ totalFabricPO }}
                fabrics
              </div>
            </div>
          </div>
          <div>
            <v-btn
              large
              @click="continueSending()"
              :disabled="!selectedCount && !selectedCountPO"
              :loading="isSubmitting"
              color="primary"
              class="mt-6 px-4"
              block
            >
              <v-icon left class="mr-2">mdi-send-outline</v-icon>
              Submit
            </v-btn>
          </div>
        </v-card-text>
      </v-card-actions>
      <!-- <v-card-actions class="pt-0 pb-6">
        <v-btn
          large
          @click="continueSending()"
          :disabled="!selectedCount && !selectedCountPO"
          dark
          color="primary"
          class="px-4"
        >
          <v-icon left class="mr-2">mdi-send-outline</v-icon>
          Submit
          <div
            :class="
              $vuetify.breakpoint.xsOnly
                ? 'd-flex flex-column'
                : 'd-flex flex-row'
            "
          >
            <div
              v-if="selectedCount > 0"
              class="d-flex align-center"
              :class="$vuetify.breakpoint.xsOnly ? 'justify-center' : ''"
            >
              Submit
              <span v-show="selectedCount > 0"
                >&nbsp;{{ selectedCount }}&nbsp;</span
              >
              Garments
              <span
                v-if="selectedCountPO == 0 && selectedCount > 0 && isPOEnabled"
                >&nbsp; and No Fabric POs</span
              >
           
            </div>
            <div v-if="selectedCountPO > 0 && selectedCount > 0">
              &nbsp;and&nbsp;
            </div>
            <div
              v-if="isPOEnabled && selectedCountPO > 0"
              class="d-flex align-center"
              :class="$vuetify.breakpoint.xsOnly ? 'justify-center' : ''"
            >
              Add Fabric POs
              <span v-if="selectedCountPO > 0 && selectedCount == 0"
                >&nbsp;Only</span
              >
            </div>
            <div v-if="selectedCount == 0 && selectedCountPO == 0">
              Please make a selection
            </div>
          </div>
        </v-btn>
      </v-card-actions> -->
    </v-card>
    <order-confirmation-modal
      ref="orderConfirmation"
      :orderStatus="submittingStatus"
      :garment-count="selectedCount"
      :fabric-count="selectedCountPO"
      :isLoading="isSubmitting"
      @close="handleCloseOrderConfirmationMoal"
    />
  </v-dialog>
</template>

<script>
  import OrderConfirmationModal from './OrderConfirmationModal.vue';
  import { mapGetters } from 'vuex';
  import { isNotNullish, addDelay } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import { INITIAL_ORDER_SUBMITTING_STATUS, STATUS } from '@/utils/constant';
  import { ExcelGenerator } from '@/plugins/excel';
  import { CarExcelGenerator } from '@/plugins/excel-car';
  import _ from 'lodash';

  export default {
    components: { OrderConfirmationModal },
    props: {
      activator: String,
      orderId: Number,
      submitOrderData: {
        type: Array,
        default: () => [],
      },
      customer: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        isOpen: false,
        isLoading: false,
        isSubmitting: false,
        showStatusModal: true,
        disableBtn: true,
        headers: [
          {
            text: '',
            value: 'action',
            sortable: false,
            width: '1%',
          },
          {
            text: '',
            value: 'garmentTypeName',
            sortable: false,
            width: '30%',
          },
          {
            text: '',
            value: 'fabricImage',
            sortable: false,
            width: '1%',
            align: 'right',
          },
          {
            text: '',
            value: 'fabricDetails',
            sortable: false,
            width: '300px',
          },
          {
            text: '',
            value: 'garmentNumber',
            sortable: false,
            width: '30%',
          },
        ],
        headerCheckbox: [],
        headerCheckboxPO: [],
        toggleBtn: false,
        booleanForHeaderWatch: true,
        booleanForHeaderPOWatch: true,
        companyMails: null,
        manufMails: null,
        carbonType: null,
        storeName: localStorage.getItem('storeName') || '',
        availableManufMails: [],
        availableManufIds: [],
        fabricSourceEmails: [],
        shippingAddresses: [],
        fabricShippings: [],
        manufacturers: [],
        submittingStatus: { ...INITIAL_ORDER_SUBMITTING_STATUS },
      };
    },
    methods: {
      async open() {
        await this.getManufacturers();
        await this.getEmails();
        await this.fetchSelectedFabricSourceEmails();
        await this.fetchShippingAddresses(
          this.submitOrderData.map((item) => item.manufacturer.id)
        );
        await this.fetchSpecialShippingAddresses(
          this.submitOrderData.map((item) => item.manufacturer.id)
        );
        this.isOpen = true;
        this.headerCheckbox = [];
        this.headerCheckboxPO = [];
        this.booleanForHeaderWatch = true;
        this.booleanForHeaderPOWatch = true;
        this.toggleBtn = false;
        this.isSubmitting = false;
        this.showStatusModal = false;
      },
      cancel() {
        this.isOpen = false;
      },
      Image(val) {
        let img = require('../../../assets/imgs/fabric_bg.png');
        if (val) {
          img = val;
        }
        return img;
      },
      selectAll() {
        if (this.submitOrderData.length > 0) {
          this.submitOrderData.map((param) => {
            this.selectItem(param, 'Table');
            this.selectItemPO(param, 'Table');
          });
        }
      },
      selectItemBoth(param, call) {
        this.selectItem(param, call);
        this.selectItemPO(param, call);
      },
      selectItem(param, call) {
        if (
          this.companyMails &&
          this.availableManufMails.includes(param.manufacturer.name) &&
          !this.checkRequiredField(param)
        ) {
          if (call === 'Table') {
            this.submitOrderData.forEach((el) => {
              if (el.id === param.id && !el.submittedDate) {
                el.action = !param.action;
                this.checkHeaderBox(el);
              }
            });
          } else {
            this.checkHeaderBox(param);
          }
        }
      },
      selectItemPO(param, call) {
        if (
          this.companyMails &&
          this.availableManufMails.includes(param.manufacturer.name)
        ) {
          if (call === 'Table') {
            this.submitOrderData.forEach((el) => {
              if (el.id === param.id) {
                if (param.action_po == false && !this.getPOEnabled(el)) {
                  return;
                }
                el.action_po = !param.action_po;
                this.checkHeaderBoxPO(el);
              }
            });
          } else {
            this.checkHeaderBoxPO(param);
          }
        }
      },
      getManufacturerAttachFileType(manufacturerId) {
        const manufacturer = this.manufacturers.find(
          (m) => m.id === manufacturerId
        );

        if (manufacturer && manufacturer.attachFileType) {
          return manufacturer.attachFileType;
        }

        return 'pdf';
      },

      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          vm.manufacturers = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      initializeSubmittingStatus() {
        this.submittingStatus = { ...INITIAL_ORDER_SUBMITTING_STATUS };
        if (!this.selectedCountPO) {
          this.submittingStatus.addingFabrics = STATUS.NOT_AVAILABLE;
        }
      },
      checkSubmitStatus() {
        const isSuccess =
          this.submittingStatus.lockingGarmentData !== STATUS.FAILURE &&
          this.submittingStatus.sendingToManufacturerPortal !==
            STATUS.FAILURE &&
          this.submittingStatus.compilingAndEmailing !== STATUS.FAILURE &&
          this.submittingStatus.updatingStatuses !== STATUS.FAILURE &&
          this.submittingStatus.addingFabrics !== STATUS.FAILURE;
        this.submittingStatus.checkingSystem = isSuccess
          ? STATUS.SUCCESS
          : STATUS.FAILURE;
      },
      async continueSending() {
        try {
          this.isSubmitting = true;
          this.initializeSubmittingStatus();
          if (this.selectedCount) {
            this.showStatusModal = true;
            this.isOpen = false;
            this.submittingStatus.compilingAndEmailing = STATUS.LOADING;
            this.$refs.orderConfirmation.open();
            const filteredArray = this.submitOrderData.filter(
              (el) => el.action
            );
            let garments = [];
            let toEmails = [];
            let lockGarmentIds = [],
              portalManuIds = [];
            filteredArray.forEach((el) => {
              let obj = {};
              obj['garmentId'] = el.id ? el.id : '--';
              obj['garmentName'] = el.garmentTypeName
                ? el.garmentTypeName
                : '--';
              obj['priority'] = el.priority ? el.priority : '--';
              obj['needBy'] = el.needBy
                ? filters.filteredDate(el.needBy)
                : '--';
              obj['garmentNumber'] = el.garmentNumber ? el.garmentNumber : '--';
              obj['fabricSource'] = el.fabric_source ? el.fabric_source : '--';
              obj['fabricNumber'] = el.fabric_number ? el.fabric_number : '--';
              obj['fabricQty'] = el.fabric_quantity ? el.fabric_quantity : '--';
              obj['manufacturerID'] = el.manufacturer.id
                ? el.manufacturer.id
                : '--';
              obj['manufacturerName'] = el.manufacturer.name
                ? el.manufacturer.name
                : '--';
              // send only unlocked garment to lock
              if (el.garmentStatus !== 'locked') {
                lockGarmentIds.push(obj.garmentId);
              }
              garments.push(obj);
              const hasPortal = !!el.manufacturer.portal;
              if (hasPortal && el.submittedDate) {
                return;
              }
              const getEmail = this.manufMails.filter(
                (ele) => ele.manu.id === el.manufacturer.id
              );
              if (getEmail && getEmail.length) {
                getEmail.forEach((mail) => {
                  if (
                    !toEmails.find(
                      (element) =>
                        element.manufId === mail.manu.id &&
                        element.email === mail.email
                    )
                  ) {
                    toEmails.push({
                      email: mail.email,
                      manufId: mail.manu.id,
                      carbonType: mail.carbonType,
                      hasPortal,
                    });
                  }
                });
              } else if (hasPortal) {
                portalManuIds.push(el.manufacturer.id);
              }
            });
            const customerName =
              this.customer.firstName + ' ' + this.customer.lastName;
            const currentDate = new Date().toISOString().substr(0, 10);

            const uniqueManu = [
              ...new Set([
                ...toEmails.map((item) => item.manufId),
                ...portalManuIds,
              ]),
            ]; // [ 'A', 'B']

            for (const data of uniqueManu) {
              const isPortalManufacturer = toEmails.some(
                (el) => el.manufId == data && el.hasPortal
              );
              let filteredGarments = [];
              garments.forEach((garment) => {
                if (garment.manufacturerID === data) {
                  filteredGarments.push(garment);
                }
              });
              let filteredToEmails = [];
              let filteredOnlyEmails = [];
              toEmails.forEach((mail) => {
                if (mail.manufId === data) {
                  filteredToEmails.push(mail);
                  filteredOnlyEmails.push(mail.email);
                }
              });

              const checkBCC = (obj) => obj.carbonType === 'bcc';

              if (filteredToEmails.some(checkBCC)) this.carbonType = 'bcc';
              else this.carbonType = 'cc';

              let hasMeasurements = false;
              let manufacturerName = '';
              if (filteredGarments.length) {
                const garmentId =
                  filteredGarments[filteredGarments.length - 1].garmentId;
                const resp1 = await this.$http.get(
                  `garment/check-image-pdf-data/${this.storeId}/${garmentId}`
                );
                hasMeasurements = resp1.data;
                manufacturerName = filteredGarments[0].manufacturerName;
              }

              // make excel and attach excel file as base64 string
              let excelByteStr = [];
              const manufacturerFileType =
                this.getManufacturerAttachFileType(data);
              if (manufacturerFileType === 'xls') {
                for (let i = 0; i < filteredGarments.length; i++) {
                  const garmentId = filteredGarments[i].garmentId;
                  let excelExport = new ExcelGenerator(
                    this.storeId,
                    '',
                    garmentId,
                    this.$auth.accessToken
                  );
                  let excelData = await excelExport.process(true);
                  if (excelData) {
                    excelByteStr.push(excelData);
                  } else {
                    this.submittingStatus.compilingAndEmailingFailureCount++;
                  }
                }
              } else if (manufacturerFileType === 'xls-car') {
                for (let i = 0; i < filteredGarments.length; i++) {
                  const garmentId = filteredGarments[i].garmentId;
                  let excelExport = new CarExcelGenerator(
                    this.storeId,
                    '',
                    garmentId,
                    this.$auth.accessToken
                  );
                  let excelData = await excelExport.process(true);
                  if (excelData) {
                    excelByteStr.push(excelData);
                  } else {
                    this.submittingStatus.compilingAndEmailingFailureCount++;
                  }
                }
              }
              const payload = {
                replyEmail: this.companyMails ? this.companyMails.email : '--',
                replyFileType: manufacturerFileType,
                location: window.location.origin,
                to: filteredOnlyEmails,
                carbonType: this.carbonType,
                adminEmail: this.companyMails ? this.companyMails.email : '--',
                storeId: this.storeId,
                storeName: this.storeName,
                customerName: customerName,
                date: filters.filteredDate(currentDate),
                garments: filteredGarments, //,
                hasMeasurements,
                manufacturerName,
                isPortalManufacturer,
                clothier:
                  this.$auth.user['https://api.mtmpro.com/firstName'] +
                  ' ' +
                  this.$auth.user['https://api.mtmpro.com/lastName'],
                excelFile: excelByteStr,
                //token: "Bearer " + this.$auth.accessToken,
                //apiUrl: `${process.env.VUE_APP_BASE_API_URL}`
              };
              const headers = {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + this.$auth.accessToken,
              };

              const isLocalEnvironment =
                process.env.VUE_APP_BASE_API_URL &&
                (process.env.VUE_APP_BASE_API_URL.includes('localhost') ||
                  process.env.VUE_APP_BASE_API_URL.includes('127.0.0.1') ||
                  process.env.VUE_APP_BASE_API_URL.includes('local'));

              try {
                if (isLocalEnvironment) {
                  console.log(
                    '[LOCAL ENV] Skipping email send. Payload logged below:',
                    JSON.stringify(payload, null, 2)
                  );
                  this.submittingStatus.compilingAndEmailingSuccessCount++;
                } else {
                  await this.$http.post(
                    `${process.env.VUE_APP_PDF_GEN_BASE_URL}/email-garment-orders`,
                    payload,
                    { headers: headers }
                  );
                  this.submittingStatus.compilingAndEmailingSuccessCount++;
                }
              } catch (error) {
                console.error('email', error);
                this.submittingStatus.compilingAndEmailingFailureCount++;
              }
            }
            this.submittingStatus.compilingAndEmailing = this.submittingStatus
              .compilingAndEmailingFailureCount
              ? STATUS.FAILURE
              : STATUS.SUCCESS;

            if (this.submittingStatus.compilingAndEmailing === STATUS.SUCCESS) {
              try {
                this.submittingStatus.lockingGarmentData = STATUS.LOADING;
                await addDelay(1000);
                if (lockGarmentIds.length) {
                  await this.$http.post(`garment/lock-multiple`, {
                    custId: this.customer.id,
                    storeId: this.storeId,
                    garments: lockGarmentIds,
                    createdBy: this.$auth.user.picture,
                  });
                }
                this.submittingStatus.lockingGarmentData = STATUS.SUCCESS;
              } catch (error) {
                this.submittingStatus.lockingGarmentData = STATUS.FAILURE;
                console.error('locking', error);
              }

              this.submittingStatus.updatingStatuses = STATUS.LOADING;
              await addDelay(1000);
              const isUpdateStatusSuccess =
                await this.updateGarmentStatus(garments);
              this.submittingStatus.updatingStatuses = isUpdateStatusSuccess
                ? STATUS.SUCCESS
                : STATUS.FAILURE;
            }
          }
          if (this.selectedCountPO) {
            this.submittingStatus.addingFabrics = STATUS.LOADING;
            await addDelay(1000);
            const isSuccess = await this.sendToFabricPO();
            this.submittingStatus.addingFabrics = isSuccess
              ? STATUS.SUCCESS
              : STATUS.FAILURE;
            if (!this.selectedCount) {
              this.cancel();
            }
          }
          this.$emit('updateCard');
        } catch (error) {
          console.error(error);
        }
        this.submittingStatus.checkingSystem = STATUS.LOADING;
        await addDelay(1000);
        this.checkSubmitStatus();
        await addDelay(2000);
        this.isSubmitting = false;
      },
      handleCloseOrderConfirmationMoal() {
        this.showStatusModal = false;
        this.cancel();
      },
      checkHeaderBox(param) {
        this.booleanForHeaderWatch = false;
        if (param.action) {
          const filteredArray = this.submitOrderData.filter(
            (el) =>
              param.manufacturer.id === el.manufacturer.id &&
              !el.action &&
              !el.submittedDate
          );
          if (!filteredArray.length) {
            this.headerCheckbox.push(param.manufacturer.name);
          }
        } else {
          const filteredArray = this.headerCheckbox.filter(
            (el) => param.manufacturer.name === el
          );
          if (filteredArray.length) {
            const resultArray = this.headerCheckbox.filter(
              (el) => param.manufacturer.name !== el
            );
            this.headerCheckbox = resultArray;
          }
        }
        setTimeout(() => {
          this.booleanForHeaderWatch = true;
        }, 1000);
      },
      checkHeaderBoxPO(param) {
        this.booleanForHeaderPOWatch = false;
        if (param.action_po) {
          const filteredArray = this.submitOrderData.filter(
            (el) =>
              param.manufacturer.id === el.manufacturer.id &&
              !el.action_po &&
              ((!el.is_stock_1 && el.fabric_source_id) ||
                (!el.is_stock_2 && el.fabric_source_id2))
          );
          if (!filteredArray.length) {
            this.headerCheckboxPO.push(param.manufacturer.name);
          }
        } else {
          const filteredArray = this.headerCheckboxPO.filter(
            (el) => param.manufacturer.name === el
          );
          if (filteredArray.length) {
            const resultArray = this.headerCheckboxPO.filter(
              (el) => param.manufacturer.name !== el
            );
            this.headerCheckboxPO = resultArray;
          }
        }
        setTimeout(() => {
          this.booleanForHeaderPOWatch = true;
        }, 1000);
      },
      async getEmails() {
        try {
          const resp = await this.$http.get(`/stores/email/${this.storeId}`);
          const respo = await this.$http.get(
            `/manufacturers/email/${this.storeId}`
          );

          this.companyMails = resp.data.length ? resp.data[0] : null;
          this.manufMails = respo.data.emails;
          if (!this.storeName) {
            this.storeName = respo.data.storeData[0].name;
          }
          this.manufMails.forEach((el) => {
            if (!this.availableManufMails.includes(el.manu.name)) {
              this.availableManufMails.push(el.manu.name);
            }
            if (!this.availableManufIds.includes(el.manu.id)) {
              this.availableManufIds.push(el.manu.id);
            }
          });
          this.manufacturers.forEach((el) => {
            if (!el.portal) {
              return;
            }
            if (!this.availableManufMails.includes(el.name)) {
              this.availableManufMails.push(el.name);
            }
            if (!this.availableManufIds.includes(el.id)) {
              this.availableManufIds.push(el.id);
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async updateGarmentStatus(param) {
        let idArray = [];
        param.forEach((el) => {
          idArray.push(el.garmentId);
        });
        try {
          const payload = {
            productionStatus: 'Submitted',
            submittedUser: this.$auth.user.sub,
            submittedDate: new Date(),
            ids: idArray,
          };
          await this.$http.post('/garment/prodStatus', payload);
          return true;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
          return false;
        }
      },
      async sendToFabricPO() {
        try {
          this.isLoading = true;
          const filteredArray = this.submitOrderData
            .filter((el) => el.action_po)
            .map((el) => {
              const obj = {
                garmentId: el.id,
                manuId: el.manufacturer.id,
              };
              return obj;
            });
          const payload = {
            storeId: this.storeId,
            poList: filteredArray,
          };
          const resp = await this.$http.post('/fabric-po/create', payload);

          if (resp.data) {
            const { message, purchasedFabrics } = resp.data;
            const msgs = [];
            purchasedFabrics.forEach((pf) => {
              const garment = this.submitOrderData.find(
                (garment) => garment.id == pf.garmentId
              );

              if (garment) {
                msgs.push(
                  garment.fabric_source +
                    ' ' +
                    garment.fabric_number +
                    ' was already sent in PO #' +
                    pf.fabricPO.aliasId +
                    ' on ' +
                    filters.filteredDate(new Date(pf.fabricPO.createdDate))
                );
              }
            });

            msgs.forEach((msg) => {
              const obj = {
                message: msg,
                color: 'error',
              };
              this.$root.openSnackbar(obj);
            });
          }
          this.isLoading = false;
          return true;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
          return false;
        }
      },
      async fetchSelectedFabricSourceEmails() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/email/${this.storeId}`
          );

          this.fabricSourceEmails = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      hasEmails(item) {
        let hasEmail1 = this.fabricSourceEmails.some((sourceEmail) => {
          return (
            sourceEmail.fs2storeSelected.fabricSource.id ==
            item.fabric_source_id
          );
        });
        let hasEmail2 = this.fabricSourceEmails.some((sourceEmail) => {
          return (
            sourceEmail.fs2storeSelected.fabricSource.id ==
            item.fabric_source_id2
          );
        });
        let hasEmail3 = this.fabricSourceEmails.some((sourceEmail) => {
          return (
            sourceEmail.fs2storeSelected.fabricSource.id ==
            item.fabric_source_id3
          );
        });

        // in case of one fabric
        if (!item.fabric_source_id2) {
          if (item.is_stock_1) {
            return true;
          }
          return hasEmail1;
        }

        // in case of two fabrics
        if (!item.fabric_source_id3) {
          if (item.is_stock_1 && item.is_stock_2) {
            return false;
          }
          if (!item.is_stock_1 && !hasEmail1) {
            return false;
          }
          if (!item.is_stock_2 && !hasEmail2) {
            return false;
          }
          return true;
        }

        // in case of three fabrics
        if (item.is_stock_1 && item.is_stock_2 && item.is_stock_3) {
          return false;
        }
        if (!item.is_stock_1 && !hasEmail1) {
          return false;
        }
        if (!item.is_stock_2 && !hasEmail2) {
          return false;
        }
        if (!item.is_stock_3 && !hasEmail3) {
          return false;
        }
        return true;
      },
      async fetchShippingAddresses(manuIds) {
        try {
          const resp = await this.$http.post(
            `/manufacturers/shipping-address?storeId=${this.storeId}`,
            {
              manuIds,
            }
          );
          this.shippingAddresses = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      hasShippingInfo(manuId) {
        const hasShippingInfo = this.shippingAddresses.some((shipping) => {
          return shipping.manu.id == manuId && !!shipping.shippingAddress;
        });
        const hasSpecialShippingInfo = this.fabricShippings.some((shipping) => {
          return shipping.manu.id == manuId && !!shipping.shippingAddress;
        });
        return hasShippingInfo || hasSpecialShippingInfo;
      },
      hasFabricInfo(item) {
        let firstFabric =
          isNotNullish(item.fabric_source_id) &&
          !!item.fabric_number &&
          (item.fabric_length || item.is_stock_1);
        let secondFabric =
          isNotNullish(item.fabric_source_id2) &&
          !!item.fabric_number2 &&
          (item.fabric_length2 || item.is_stock_2);
        let thirdFabric =
          isNotNullish(item.fabric_source_id3) &&
          !!item.fabric_number3 &&
          (item.fabric_length3 || item.is_stock_3);
        if (item.fabric_source_id3) {
          return firstFabric && secondFabric && thirdFabric;
        } else if (item.fabric_source_id2) {
          return firstFabric && secondFabric;
        } else {
          return firstFabric;
        }
      },
      countFabricIssue(item) {
        let firstFabric =
          (isNotNullish(item.fabric_source_id) &&
            !!item.fabric_number &&
            item.fabric_length) ||
          item.is_stock_1;
        let secondFabric =
          (isNotNullish(item.fabric_source_id2) &&
            !!item.fabric_number2 &&
            item.fabric_length2) ||
          item.is_stock_2;
        let count = 0;
        if (item.fabric_source_id) {
          count = firstFabric == false;
        }
        if (item.fabric_source_id2) {
          return count + (secondFabric == false);
        } else {
          return count;
        }
      },
      getTotalFabricIssue() {
        let total = 0;
        this.submitOrderData.forEach((item) => {
          total += this.countFabricIssue(item);
        });
        return total;
      },
      getPOEnabled(item) {
        if (item.hasCMTFabrics && !this.hasShippingInfo(item.manufacturer.id)) {
          return false;
        }

        if (!this.hasEmails(item)) {
          return false;
        }

        if (
          !this.companyMails ||
          !this.availableManufMails.includes(item.manufacturer.name) ||
          (item.hasCMTFabrics && !this.hasShippingInfo(item.manufacturer.id)) ||
          !this.storeReplyEmail ||
          !this.hasFabricInfo(item)
        ) {
          return false;
        }
        return true;
      },
      isInStock(item) {
        if (!item.fabric_source2) {
          return item.is_stock_1;
        }
        if (!item.fabric_source3) {
          return item.is_stock_1 && item.is_stock_2;
        }
        return item.is_stock_1 && item.is_stock_2 && item.is_stock_3;
      },
      // handleClickGroup(group) {
      //   if (this.$refs[`checkbox${group}1`]) {
      //     this.$refs[`checkbox${group}1`].onClick();
      //   }
      //   if (this.$refs[`checkbox${group}2`]) {
      //     this.$refs[`checkbox${group}2`].onClick();
      //   }
      // },
      // handleCheckbox(e) {
      //   if (e) {
      //     e.stopPropagation();
      //   }
      // },
      async fetchSpecialShippingAddresses(manuIds) {
        const vm = this;
        try {
          const resp = await vm.$http.post(
            `/fabric-sources/special-shipping/${vm.storeId}`,
            {
              manuIds,
            }
          );
          vm.fabricShippings = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      checkRequiredField(item) {
        if (!item.isRequiredFieldEnabled && !item.isRequiredFieldEnabled1) {
          return false;
        }
        if (
          item.statusDesign === 'NEW' ||
          item.statusDesign === 'NONE' ||
          item.statusMeasurement === 'NEW' ||
          item.statusMeasurement === 'NONE'
        ) {
          return true;
        }
        return (
          item.statusDesign === 'REQUIRED' ||
          item.statusMeasurement === 'REQUIRED'
        );
      },
    },
    watch: {
      toggleBtn(val) {
        this.disableBtn = !val;
      },
      headerCheckbox(newVal, oldVal) {
        if (newVal.length < oldVal.length && this.booleanForHeaderWatch) {
          const removedManuf = oldVal.filter((i) => !newVal.includes(i));
          this.submitOrderData.forEach((el) => {
            if (el.manufacturer.name === removedManuf[0]) {
              el.action = false;
            }
          });
        } else if (
          newVal.length > oldVal.length &&
          this.booleanForHeaderWatch
        ) {
          const addedManuf = newVal.filter((i) => !oldVal.includes(i));
          this.submitOrderData.forEach((el) => {
            if (el.manufacturer.name === addedManuf[0] && !el.submittedDate) {
              el.action = true;
            }
          });
        }
      },
      headerCheckboxPO(newVal, oldVal) {
        if (newVal.length < oldVal.length && this.booleanForHeaderPOWatch) {
          const removedManuf = oldVal.filter((i) => !newVal.includes(i));
          this.submitOrderData.forEach((el) => {
            if (el.manufacturer.name === removedManuf[0]) {
              el.action_po = false;
            }
          });
        } else if (
          newVal.length > oldVal.length &&
          this.booleanForHeaderPOWatch
        ) {
          const addedManuf = newVal.filter((i) => !oldVal.includes(i));
          this.submitOrderData.forEach((el) => {
            if (el.manufacturer.name === addedManuf[0]) {
              if (this.getPOEnabled(el)) {
                el.action_po = true;
              }
            }
          });
        }
        this.$forceUpdate();
      },
    },
    computed: {
      ...mapGetters(['storeId', 'isPOEnabled', 'store']),
      expanded() {
        return this.submitOrderData.filter((el) => el.submittedDate);
      },
      missingShippingInformationManufs() {
        const v = this.submitOrderData
          .filter(
            (item) =>
              item.hasCMTFabrics && !this.hasShippingInfo(item.manufacturer.id)
          )
          .map(
            (item) =>
              item.manufacturer.showDisplayName || item.manufacturer.name
          );
        return _.uniq(v);
      },
      storeReplyEmail() {
        return this.store ? this.store.replyEmail : '';
      },
      selectedCount() {
        const vm = this;
        let filteredArray = [];
        if (this.submitOrderData && this.submitOrderData.length) {
          filteredArray = this.submitOrderData.filter((el) => el.action);
        }
        // if (!filteredArray.length) {
        //   vm.toggleBtn = false;
        // }
        return filteredArray.length;
      },
      selectedCountPO() {
        let filteredArray = [];
        let totalCount = 0;
        if (this.submitOrderData && this.submitOrderData.length) {
          filteredArray = this.submitOrderData.filter((el) => el.action_po);
        }
        filteredArray.forEach((el) => {
          if (!el.is_stock_1 && el.fabric_source_id) {
            totalCount++;
          }
          if (!el.is_stock_2 && el.fabric_source_id2) {
            totalCount++;
          }
          if (!el.is_stock_3 && el.fabric_source_id3) {
            totalCount++;
          }
        });
        return totalCount;
      },
      totalFabricPO() {
        let totalCount = 0;
        this.submitOrderData.forEach((el) => {
          if (!el.is_stock_1 && el.fabric_source_id) {
            totalCount++;
          }
          if (!el.is_stock_2 && el.fabric_source_id2) {
            totalCount++;
          }
          if (!el.is_stock_3 && el.fabric_source_id3) {
            totalCount++;
          }
        });
        return totalCount;
      },
      hasError() {
        if (
          !this.companyMails ||
          this.submitOrderData.some(
            (item) => !this.availableManufMails.includes(item.manufacturer.name)
          )
        ) {
          return true;
        }
        if (this.isPOEnabled && !this.storeReplyEmail) {
          return true;
        }
        if (
          this.isPOEnabled &&
          !this.submitOrderData.every(
            (item) =>
              !item.hasCMTFabrics || this.hasShippingInfo(item.manufacturer.id)
          )
        ) {
          return true;
        } else return false;
        //   if (
        //     this.isPOEnabled &&
        //     !this.submitOrderData.every((item) => this.hasFabricInfo(item)) &&
        //     this.getTotalFabricIssue() > 0
        //   ) {
        //     return true;
        //   }
        //   return false;
      },
      hasError1() {
        if (
          !this.companyMails ||
          this.submitOrderData.some(
            (item) => !this.availableManufMails.includes(item.manufacturer.name)
          )
        ) {
          return true;
        }
        if (this.isPOEnabled && !this.storeReplyEmail) {
          return true;
        }
        if (
          this.isPOEnabled &&
          !this.submitOrderData.every(
            (item) =>
              !item.hasCMTFabrics || this.hasShippingInfo(item.manufacturer.id)
          )
        ) {
          return true;
        }
        return false;
      },
      availableGarmentsToSubmit() {
        return this.submitOrderData.filter((el) => !el.submittedDate).length;
      },
    },
    filters,
  };
</script>

<style scoped lang="scss">
  .garment-checkbox::v-deep .v-input--selection-controls__input {
    margin-right: -6px;
    margin-top: 0;
  }

  .v-icon.check-color-match::v-deep {
    color: rgba(0, 0, 0, 0.46);

    &.v-icon--disabled {
      color: #d7d7d7 !important;
    }
  }

  .v-input.check-color-match::v-deep {
    .theme--light.v-icon {
      color: rgba(0, 0, 0, 0.46);
    }

    &.v-input--is-disabled {
      color: #d7d7d7 !important;
    }
  }

  .notice-error p:last-of-type {
    margin-bottom: 2px !important;
  }

  .submit-button::v-deep {
    border: none !important;

    &:not(.v-btn--disabled) * {
      color: white !important;
    }

    &.mobile {
      height: fit-content;
      padding: 9px 0 10px;
    }

    .v-btn__content {
      z-index: 1;
    }

    &:not(.v-btn--disabled)::before,
    &:not(.v-btn--disabled):hover::before {
      content: '';
      position: absolute;
      background-image: linear-gradient(
        325deg,
        rgba(139, 188, 174, 1) 0%,
        rgba(61, 125, 108, 1) 100%
      ) !important;
      opacity: 1;
      // transition: opacity 0.3s linear;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;

      border-radius: $btn-border-radius;
      // animation: gradient 5s ease infinite;
      // background-size: 400% 100%;
    }

    &:hover::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      background: white;
      opacity: 0.08 !important;
    }

    &.success {
      background-color: transparent !important;

      &::after {
        opacity: 1;
      }
    }
  }

  .notice-info i {
    margin: auto;
  }

  .confirm-checkbox::v-deep .v-icon {
    &::before,
    &::after {
      font-size: 20px;
    }
  }

  // adjust height of check all
  .select-all::v-deep {
    padding-left: 6px;
    padding-right: 6px;

    .v-input--selection-controls__input {
      margin-bottom: 8px !important;
    }
  }

  .selector-instruction-text {
    font-size: 0.7rem;
    line-height: 0.96rem;
    letter-spacing: 0.016rem;
    text-align: center;
    color: rgba(0, 0, 0, 0.5);
    font-weight: 600;
    text-transform: uppercase;
  }

  .v-data-table::v-deep {
    table {
      // table-layout: fixed;
      width: 100%;
      border-collapse: collapse;

      tbody > tr > td:not(.v-data-table__mobile-row) {
        border-bottom: thin solid rgba(0, 0, 0, 0.06);
      }
    }

    .v-data-table-header__sort-badge {
      display: none;
    }

    .v-row-group__header {
      background: none !important;

      td {
        height: 72px !important;

        .group-header {
          height: 72px !important;

          .group-title {
            margin-left: 140px;
            font-size: 1.04rem !important;

            &.title-no-fabric {
              margin-left: 78px;
            }
          }
        }
      }
    }

    tr:not(.v-data-table__expanded__content):not(.v-row-group__header) {
      cursor: pointer;

      //expand row
      td:first-of-type {
        display: none;
      }

      // checkboxes
      td:nth-of-type(2) {
        width: 1%;
      }

      // garment type
      td:nth-of-type(3) {
        width: 22%;
      }

      // fabric images
      td:nth-of-type(4) {
        width: fit-content;
        max-width: 82px;
      }

      // fabric images
      td:nth-of-type(5) {
        width: 36%;
      }

      // garment #
      td:last-of-type {
        width: 25% !important;
      }
    }

    tr.v-data-table__expanded__content {
      box-shadow: none !important;
      -webkit-box-shadow: none !important;
      background: $notice-background-blue;

      td {
        padding: 0 !important;
      }
    }
  }
</style>
