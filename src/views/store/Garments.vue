<template>
  <div>
    <v-container class="pa-0" style="max-width: 1600px">
      <v-card flat>
        <!-- <v-card-title class="headline pb-7">Garments</v-card-title> -->
        <v-card-text class="py-2">
          <div
            class="d-flex align-center justify-space-between"
            style="z-index: 3; position: relative"
          >
            <!-- Search -->
            <div class="d-flex">
              <v-text-field
                outlined
                placeholder="Search"
                prepend-inner-icon="mdi-magnify"
                v-model="search"
                hide-details
                clearable
                style="max-width: 200px"
              ></v-text-field>
            </div>
            <!-- Bulk Actions -->
            <div
              id="bulk-actions"
              class="d-flex align-center function-group border"
            >
              <div
                class="mr-2 d-flex grey--text"
                :class="{ 'text--darken-4': selectedGarments.length >= 1 }"
              >
                {{
                  selectedGarments.length === 0
                    ? 'no'
                    : `${selectedGarments.length}`
                }}
                items selected
              </div>
              <v-menu offset-y transition="slide-y-transition">
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn
                    v-on="onMenu"
                    color="primary"
                    :disabled="!selectedGarments.length"
                  >
                    <!-- :disabled="!selectedGarments.length" -->
                    <v-icon size="16" class="ml-n1 pr-1">mdi-menu-down</v-icon>
                    Update
                  </v-btn>
                </template>
                <v-card>
                  <v-list dense class="padded">
                    <!-- Status -->
                    <template v-if="isPortalGarmentSelected">
                      <v-tooltip bottom max-width="250">
                        <template v-slot:activator="{ on, attrs }">
                          <div v-on="on" v-bind="attrs">
                            <v-list-item
                              @click="updateStatus()"
                              :disabled="isPortalGarmentSelected"
                            >
                              <v-list-item-content>
                                <v-list-item-title>Status</v-list-item-title>
                              </v-list-item-content>
                            </v-list-item>
                          </div>
                        </template>
                        <span>
                          One or more selected garments has a status that is
                          currently managed by an MTMPRO supplier and cannot be
                          updated.
                        </span>
                      </v-tooltip>
                    </template>
                    <template v-else>
                      <v-list-item @click="updateStatus()">
                        <v-list-item-content>
                          <v-list-item-title>Status</v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                    <!-- Need-by date -->
                    <v-list-item @click="openDatePickerModal1()">
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">
                          mdi-calendar-alert
                        </v-icon>
                      </v-list-item-icon> -->
                      <v-list-item-content>
                        <v-list-item-title>
                          Customer Need-By Date
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Rush -->
                    <v-list-item @click="openRushStatusModal()">
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">
                          mdi-timer-alert
                        </v-icon>
                      </v-list-item-icon>-->
                      <v-list-item-content>
                        <v-list-item-title>Rush Status</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Ship to Customer -->
                    <v-list-item @click="openShipToClientModal()">
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">mdi-truck</v-icon>
                      </v-list-item-icon> -->
                      <v-list-item-content>
                        <v-list-item-title>Ship to Customer</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Garment Number -->
                    <v-list-item
                      @click="openEditGarmentNumberModal()"
                      :disabled="isPortalLockedGarmentSelected"
                    >
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon
                          :disabled="isPortalLockedGarmentSelected"
                          size="16"
                          color="grey darken-1"
                        >
                          mdi-pound
                        </v-icon>
                      </v-list-item-icon> -->
                      <v-list-item-content>
                        <v-list-item-title>Garment Number</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Est shipping date -->
                    <v-list-item
                      @click="openDatePickerModal2()"
                      :disabled="isPortalConnectedGarmentSelected"
                    >
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon
                          :disabled="isPortalConnectedGarmentSelected"
                          size="16"
                          color="grey darken-1"
                        >
                          mdi-airplane-clock
                        </v-icon>
                      </v-list-item-icon> -->
                      <v-list-item-content>
                        <v-list-item-title>
                          Est. Shipping Date
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Lock -->
                    <v-list-item @click="openLockModal()">
                      <!-- <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">mdi-lock</v-icon>
                      </v-list-item-icon> -->
                      <v-list-item-content>
                        <v-list-item-title>Lock Garments</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
              <v-btn
                v-show="selectedGarments.length"
                text
                class="ml-2"
                :disabled="!selectedGarments.length"
                @click="selectedGarments = []"
              >
                <v-icon size="17" class="ml-n1 pr-1">mdi-close</v-icon>
                Clear Selection
              </v-btn>
            </div>
            <!-- Filters -->
            <div id="filter" class="d-flex align-center function-group">
              <v-menu
                transition="slide-y-transition"
                :close-on-content-click="false"
                v-model="showFilters"
                nudge-left="220"
              >
                <!-- :close-on-click="false" -->
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn v-on="onMenu" @click="showFilters = !showFilters">
                    <v-icon left>mdi-filter-variant</v-icon>
                    Filter
                    <span
                      class="filters-indicator d-flex justify-center"
                      v-if="numberOfConditions"
                    >
                      {{ numberOfConditions }}
                    </span>
                  </v-btn>
                </template>
                <!-- Filters Menu -->
                <v-card flat width="500">
                  <v-row no-gutters>
                    <v-col cols="12" sm="6">
                      <v-card-text>
                        <!-- Created Date -->
                        <v-menu
                          ref="expectedBymenu"
                          v-model="expectedBymenu"
                          :close-on-content-click="false"
                          :return-value.sync="dates"
                          transition="slide-y"
                        >
                          <template v-slot:activator="{ on }">
                            <v-text-field
                              class="mb-4"
                              clearable
                              dense
                              v-model="dateRangeText"
                              label="Date Range"
                              readonly
                              hide-details
                              @click:clear="clearInput()"
                              v-on="on"
                              append-icon="mdi-menu-down"
                            ></v-text-field>
                          </template>
                          <v-date-picker
                            range
                            color="accent"
                            v-model="dates"
                            no-title
                          >
                            <v-card-actions class="text-right">
                              <v-btn
                                depressed
                                small
                                color="primary"
                                @click="getDateRange(dates)"
                              >
                                OK
                              </v-btn>
                              <v-btn
                                text
                                color="primary"
                                @click="cancelDateRange()"
                                small
                              >
                                Cancel
                              </v-btn>
                            </v-card-actions>
                          </v-date-picker>
                        </v-menu>
                        <!-- Manufactuer -->
                        <v-autocomplete
                          label="Manufacturer"
                          :items="manufacturers"
                          item-text="showName"
                          item-value="id"
                          v-model="curManufacturer"
                          hide-details
                          dense
                          clearable
                          tabindex="1"
                          class="mb-4"
                        >
                          <template v-slot:no-data>
                            <v-list-item>
                              <v-list-item-title>
                                No Manufacturers
                              </v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                        <!-- Garment Type -->
                        <v-autocomplete
                          label="Garment Type"
                          :items="garmentTypes"
                          item-text="name"
                          item-value="id"
                          v-model="curGarmentType"
                          hide-details
                          dense
                          clearable
                          tabindex="1"
                          class="mb-4"
                        >
                          <template v-slot:no-data>
                            <v-list-item>
                              <v-list-item-title>
                                No Garment Types
                              </v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                        <!-- Fabric Supplier -->
                        <v-autocomplete
                          label="Fabric Supplier"
                          :items="fabricSources"
                          item-text="name"
                          item-value="id"
                          v-model="curFabricSource"
                          hide-details
                          dense
                          clearable
                          tabindex="1"
                          class="mb-4"
                        >
                          <template v-slot:no-data>
                            <v-list-item>
                              <v-list-item-title>No Supplier</v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                        <!-- Multi Store -->
                        <v-autocomplete
                          v-if="isMultiStoreEnabled"
                          label="Store Origin"
                          :items="allLocations"
                          item-text="location"
                          item-value="id"
                          v-model="curLocation"
                          hide-details
                          dense
                          clearable
                          tabindex="1"
                          class="mb-4"
                        >
                          <template v-slot:no-data>
                            <v-list-item>
                              <v-list-item-title>No Store</v-list-item-title>
                            </v-list-item>
                          </template>
                          <template v-slot:item="{ item, on, props }">
                            <v-list-item
                              v-on="on"
                              v-bind="props"
                              v-if="item.id == -1"
                              style="display: block; padding: 0"
                            >
                              <v-divider v-if="item.id == -1" />
                              <v-list-item-title style="padding: 10px 16px">
                                {{ item.location }}
                              </v-list-item-title>
                            </v-list-item>
                            <v-list-item v-else v-on="on" v-bind="props">
                              <v-list-item-title>
                                {{ item.location }}
                              </v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                        <!-- User -->
                        <v-autocomplete
                          v-if="
                            !UserFilter ||
                            $auth.isGlobalAdmin ||
                            $auth.isStoreOwner ||
                            $auth.isStoreAdmin ||
                            ($auth.isStoreUser && fullAccess)
                          "
                          :items="users"
                          item-text="name"
                          item-value="id"
                          v-model="selectedUserId"
                          autocomplete
                          label="Rep"
                          hide-details
                          dense
                          clearable
                          :menu-props="{ offsetY: true }"
                          class="mb-4"
                          append-icon="mdi-menu-down"
                        ></v-autocomplete>
                        <!-- Tag -->
                        <v-autocomplete
                          label="Groups"
                          :items="tags"
                          item-text="tag_name"
                          item-value="id"
                          v-model="curTag"
                          hide-details
                          dense
                          clearable
                          tabindex="1"
                          class="mb-4"
                        >
                          <template v-slot:no-data>
                            <v-list-item>
                              <v-list-item-title>No Tag</v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                        <!-- Est. Shipping Date -->
                        <v-menu
                          ref="estShippingDateMenu"
                          v-model="estShippingDateMenu"
                          :close-on-content-click="false"
                          :return-value.sync="dates1"
                          transition="slide-y"
                        >
                          <template v-slot:activator="{ on }">
                            <v-text-field
                              class="mb-5"
                              clearable
                              dense
                              v-model="dateRangeText1"
                              label="Est. Shipping"
                              readonly
                              hide-details
                              @click:clear="clearInput1()"
                              v-on="on"
                              append-icon="mdi-menu-down"
                            ></v-text-field>
                          </template>
                          <v-date-picker
                            range
                            color="accent"
                            v-model="dates1"
                            no-title
                          >
                            <v-card-actions class="text-right">
                              <v-btn
                                depressed
                                small
                                color="primary"
                                @click="getDateRange1(dates1)"
                              >
                                OK
                              </v-btn>
                              <v-btn
                                text
                                color="primary"
                                @click="cancelDateRange1()"
                                small
                              >
                                Cancel
                              </v-btn>
                            </v-card-actions>
                          </v-date-picker>
                        </v-menu>
                        <!-- Checkbox -->
                        <v-checkbox
                          v-model="selected"
                          dense
                          flat
                          color="primary"
                          inset
                          hide-details
                          label="Expired Timers"
                          value="Expired Timers"
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        ></v-checkbox>
                        <v-checkbox
                          v-model="selected"
                          dense
                          flat
                          color="primary"
                          inset
                          hide-details
                          label="Rush"
                          value="Rush"
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        ></v-checkbox>
                        <v-checkbox
                          v-model="selected"
                          dense
                          flat
                          color="primary"
                          inset
                          hide-details
                          label="Remake"
                          value="Remake"
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        ></v-checkbox>
                        <v-checkbox
                          v-model="selected"
                          dense
                          flat
                          color="primary"
                          inset
                          hide-details
                          label="Ship To Client"
                          value="Ship To Client"
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        ></v-checkbox>
                        <v-checkbox
                          v-model="selected"
                          value="Not Submitted"
                          dense
                          flat
                          color="grey darken-4"
                          inset
                          hide-details
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        >
                          <template v-slot:label>
                            Not Submitted
                            <v-tooltip bottom max-width="200">
                              <template v-slot:activator="{ on }">
                                <v-icon
                                  v-on="on"
                                  size="15"
                                  class="ml-1"
                                  color="grey"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              <span>
                                Garments that have not been submitted for
                                production through MTMPRO
                              </span>
                            </v-tooltip>
                          </template>
                        </v-checkbox>
                        <v-checkbox
                          v-model="selected"
                          dense
                          flat
                          color="primary"
                          inset
                          hide-details
                          label="Unlocked"
                          value="Unlocked"
                          class="mt-0 pt-0 mb-1 ml-n1 status-check"
                        ></v-checkbox>
                      </v-card-text>
                    </v-col>
                    <div><v-divider vertical /></div>
                    <v-col cols="12" sm="6">
                      <v-card-text class="pt-6">
                        <div
                          v-for="(status, i) in statuses"
                          :key="i"
                          class="mb-1"
                        >
                          <div style="width: 100%" class="d-flex align-center">
                            <v-chip
                              small
                              label
                              dark
                              class="status-chip chip-filter"
                              :color="status.color"
                              @click="handleToggleStatus(status.name)"
                            >
                              <v-checkbox
                                class="status-check status-checkmark"
                                dense
                                hide-details
                                :value="status.name"
                                v-model="selectedStatuses"
                                color="primary"
                                on-icon="mdi-checkbox-marked"
                                off-icon=""
                                @click="handleToggleStatus(status.name)"
                              ></v-checkbox>
                              <div>{{ status.name }}</div>
                            </v-chip>
                            <span class="status-count d-flex mr-auto ml-2">
                              {{ status.count }}
                            </span>
                            <!-- <v-checkbox
                              class="mt-0 pt-0 status-check pl-2 pr-3 hover-checkmark"
                              dense
                              flat
                              inset
                              hide-details
                              :value="status.name"
                              v-model="selectedStatuses"
                              style="width: 100%; height: 30px"
                              color="primary"
                            >
                              <template v-slot:label>
                                <v-chip
                                  small
                                  label
                                  dark
                                  class="status-chip"
                                  :color="status.color"
                                  style="min-width: 134px; cursor: pointer"
                                >
                                  {{ status.name }}
                                </v-chip>
                                <span class="status-count d-flex ml-auto">
                                  {{ status.count }}
                                </span>
                              </template>
                            </v-checkbox> -->
                          </div>
                        </div>
                      </v-card-text>
                    </v-col>
                  </v-row>
                  <v-divider></v-divider>
                  <v-card-actions class="py-3 px-4">
                    <v-spacer></v-spacer>
                    <v-btn
                      v-if="!filterAdded"
                      :disabled="!numberOfConditions"
                      @click="saveFilter"
                      class="pl-1"
                    >
                      <v-icon left size="18">mdi-filter-variant-plus</v-icon>
                      Save Filter
                    </v-btn>
                    <div
                      v-else-if="filterAdded"
                      class="mr-5 success--text d-inline-block"
                    >
                      <span class="d-flex flex-row align-center">
                        <v-icon color="success" size="19" class="mr-1">
                          mdi-check
                        </v-icon>
                        Filter saved
                      </span>
                    </div>
                    <!-- <v-btn depressed small @click="showFilters = false">
                      Done
                      <v-icon size="20">mdi-close</v-icon>
                    </v-btn> -->
                  </v-card-actions>
                </v-card>
              </v-menu>
              <!-- Group By -->
              <v-menu offset-y transition="slide-y-transition">
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn v-on="onMenu" class="ml-2">
                    <v-icon left>mdi-format-list-group</v-icon>
                    Group
                    <span
                      class="filters-indicator d-flex justify-center"
                      v-if="options.groupBy && options.groupBy.length"
                    >
                      1
                    </span>
                  </v-btn>
                </template>
                <v-card min-width="200">
                  <v-list dense class="padded">
                    <v-list-item
                      v-for="opt in groupByOptions"
                      :key="opt.value"
                      @click="setGroupBy(opt.value)"
                    >
                      <v-list-item-content>
                        <v-list-item-title
                          :class="{
                            'primary--text font-weight-medium': isGroupedBy(
                              opt.value
                            ),
                          }"
                        >
                          {{ opt.text }}
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-icon
                        class="my-0 align-self-center"
                        v-if="isGroupedBy(opt.value)"
                      >
                        <v-icon size="18" color="primary">mdi-check</v-icon>
                      </v-list-item-icon>
                    </v-list-item>
                    <template v-if="options.groupBy && options.groupBy.length">
                      <v-divider class="my-1"></v-divider>
                      <v-list-item @click="setGroupBy(null)">
                        <v-list-item-icon class="mr-3 my-0 align-self-center">
                          <v-icon size="17">mdi-close</v-icon>
                        </v-list-item-icon>
                        <v-list-item-content>
                          <v-list-item-title>None</v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                  </v-list>
                </v-card>
              </v-menu>
              <v-btn
                class="ml-2"
                text
                @click="clearFilters"
                v-if="numberOfConditions"
              >
                <v-icon size="17" class="ml-n1 pr-1">mdi-close</v-icon>
                Clear Filter
              </v-btn>
              <!-- Saved Filters -->
              <saved-filters
                @apply-filter="applyFilter"
                @empty="initOptions"
                class="ml-2"
                :loading="!!resetSavedFilter"
              />
            </div>

            <!-- Column Settings -->
            <garment-columns
              ref="garmentColumns"
              :cols="filteredShowColumns"
              @exportModal="openExportModal"
            />
          </div>
        </v-card-text>
        <!-- <v-card-text class="pt-0 pb-3 d-flex flex-wrap" style="gap: 8px">
          <v-chip
            dark
            small
            label
            :outlined="!!selectedStatuses.length"
            color="red"
            style="overflow: visible; cursor: pointer"
            @click="selectedStatuses = []"
          >
            All {{ totalCount }}
          </v-chip>
          <v-chip
            v-for="(status, i) in statuses"
            :key="i"
            dark
            label
            :outlined="!selectedStatuses.includes(status.name)"
            small
            :color="status.color"
            style="overflow: visible; cursor: pointer"
            @click="handleToggleTag(status.name)"
          >
            {{ status.name }} {{ status.count }}
          </v-chip>
        </v-card-text> -->
        <v-card-text class="pa-0">
          <v-data-table
            flat
            ref="dataTable"
            mobile-breakpoint="200"
            fixed-header
            hide-default-footer
            :height="tableResponsiveHeight"
            v-model="selectedGarments"
            item-key="id"
            class="status-check custom-scroll"
            loading-text="Loading garments..."
            disable-pagination
            show-select
            checkbox-color="primary"
            :headers="filteredHeaders"
            :items="garments"
            :search="search"
            :options.sync="options"
            :server-items-length="total"
            :custom-group="customGroup"
            no-data-text="No Data"
            :item-class="itemRowBackground"
            :loading="isLoading && !isScrollLoading"
          >
            <template v-slot:header.data-table-select="{ props }">
              <v-simple-checkbox
                class="data-table-checkbox"
                color="primary"
                v-ripple
                v-bind="{ ...props, color: 'primary' }"
                @click="handleHeaderSelectAllClick"
              ></v-simple-checkbox>
            </template>
            <!-- Group Header -->
            <template
              v-slot:group.header="{
                group,
                groupBy,
                items,
                headers: groupHeaders,
                isOpen,
                toggle,
              }"
            >
              <td :colspan="groupHeaders.length" class="group-header-cell">
                <div class="d-flex align-center">
                  <v-btn icon small @click="toggle" class="mr-2">
                    <v-icon size="22">
                      {{ isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
                    </v-icon>
                  </v-btn>
                  <span class="font-weight-medium">
                    {{ groupByLabel(groupBy[0]) }}:
                  </span>
                  <span class="ml-1">
                    {{ formatGroupValue(groupBy[0], group) }}
                  </span>
                  <span class="grey--text text--darken-1 ml-2 caption">
                    ({{ items.length }})
                  </span>
                  <v-spacer></v-spacer>
                  <v-btn
                    icon
                    small
                    @click="setGroupBy(null)"
                    title="Clear grouping"
                  >
                    <v-icon size="18">mdi-close</v-icon>
                  </v-btn>
                </div>
              </td>
            </template>
            <!--  :loading="isLoading" -->
            <!-- :loading="isLoading" :custom-sort="customSort"            
                 :items-per-page="25"
                 :footer-props="{
                    'items-per-page-text': 'Garments per page',
                    'items-per-page-options': [25, 50, 100, -1],
                  }" -->
            <!-- <template v-slot:expanded-item="{ headers, item }">
              <td :colspan="headers.length">More info about {{ item.name }}</td>
            </template> -->
            <!-- Checkbox -->
            <template
              v-slot:item.data-table-select="{
                on,
                props,
                select,
                isSelected,
                item,
              }"
            >
              <v-simple-checkbox
                class="data-table-checkbox"
                color="primary"
                v-ripple
                v-bind="props"
                :value="isSelected"
                v-on="{
                  ...on,
                  input: (val) => {
                    select(val);
                    orderGarmentsSelected = false;
                  },
                }"
                @mousedown="press(item, isSelected)"
                @mouseup="release()"
                @mouseout="blur"
                @touchstart="press(item, isSelected)"
                @touchend="release(true)"
                @contextmenu.prevent=""
                :class="
                  longPressed &&
                  curGarment &&
                  curGarment.order.id == item.order.id
                    ? 'indet-checkbox'
                    : ''
                "
                :indeterminate="
                  longPressed &&
                  curGarment &&
                  curGarment.order.id == item.order.id
                "
                indeterminate-icon="mdi-checkbox-marked"
              ></v-simple-checkbox>
            </template>
            <!-- Date -->
            <template v-slot:[`item.created`]="{ item }">
              <span>{{ item.createdDateFormatted }}</span>
            </template>
            <!-- Sales Rep -->
            <template v-slot:[`item.createdBy`]="{ item }">
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-avatar size="26" v-on="on" color="user-avatar">
                    <img
                      alt="Avatar"
                      :src="item.createdBy"
                      class="img-optimize user"
                    />
                  </v-avatar>
                </template>
                <span>
                  {{
                    item.createdByName ||
                    `${item.storeUserFirstName || ''} ${
                      item.storeUserLastName || ''
                    }`.trim() ||
                    'N/A'
                  }}
                </span>
              </v-tooltip>
            </template>
            <!-- Customer Name -->
            <template v-slot:[`item.customer`]="{ item }">
              <div class="d-flex align-center">
                <v-menu
                  v-if="item.customerObj"
                  v-model="item.showCustomerPreviewCard"
                  offset-x
                  open-on-hover
                  :close-on-content-click="false"
                  transition="slide-x-transition"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <span v-on="on" v-bind="attrs" class="customer-name">
                      <router-link
                        class="hover-link"
                        :to="
                          '/customers/' + item.customerObj.id + '?tab=orders'
                        "
                      >
                        {{ item.customer }}
                      </router-link>
                    </span>
                  </template>
                  <customer-preview-card
                    v-if="item.showCustomerPreviewCard"
                    :customer="item.customerObj"
                    :tags="tags"
                  />
                </v-menu>
                <span v-else class="customer-name">{{ item.customer }}</span>
              </div>
            </template>
            <!-- Order # -->
            <template v-slot:[`item.orderNo`]="{ item }">
              <router-link
                :to="'/orders/' + storeId + '/' + item.order.aliasId"
                class="mr-2"
              >
                {{ `${storeId}${item.order.aliasId}` }}
              </router-link>
            </template>
            <!-- Fabrics -->
            <template v-slot:[`item.fabric`]="{ item }">
              <div class="d-flex flex-column">
                <div class="d-flex align-center">
                  <div class="nowrap">{{ item.fabricName }}</div>
                  <div v-if="item.fabricNumber" class="nowrap">
                    &nbsp;{{ item.fabricNumber }}
                  </div>
                  <div class="ml-auto">
                    <fabric-order-status
                      :isPOEnabled="isPOEnabled"
                      :fabricStatus="item.firstFabricStatus"
                      :sendDate="item.firstFabricSendDate"
                    />
                  </div>
                  <!-- <div>
                    <v-menu
                      offset-x
                      open-on-hover
                      nudge-top="96"
                      transition="slide-x-transition"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-avatar
                          tile
                          size="42"
                          class="swatch"
                          v-if="item.fabric.fabricImage"
                          v-on="on"
                          v-bind="attrs"
                        >
                          <img :src="UpdateFabricURL(item.fabric.fabricImage)" />
                        </v-avatar>
                        <v-avatar
                          tile
                          size="42"
                          color="grey lighten-2"
                          class="swatch"
                          v-else
                          ><img class="img-optimize"
                        /></v-avatar>
                      </template>
                      <v-card
                        height="230"
                        width="230"
                        :img="item.fabric.fabricImage"
                      ></v-card>
                    </v-menu>
                  </div> -->
                </div>
                <div class="d-flex align-center">
                  <div class="nowrap">{{ item.fabricName2 }}</div>
                  <div v-if="item.fabricNumber2" class="nowrap">
                    &nbsp;{{ item.fabricNumber2 }}
                  </div>
                  <div class="ml-auto">
                    <fabric-order-status
                      :isPOEnabled="isPOEnabled"
                      :fabricStatus="item.secondFabricStatus"
                      :sendDate="item.secondFabricSendDate"
                    />
                  </div>
                </div>
              </div>
            </template>

            <!-- Status -->
            <template v-slot:[`item.status`]="{ item }">
              <div class="d-flex align-center">
                <RetailerStatusChip
                  :item="item"
                  :garmentStatusTimeline="$refs.garmentStatusTimeline"
                  :statuses="statuses"
                  @fetch-data="fetchGarment"
                  @prompt="handleStatusChange"
                  @prompt-cancelled="handleCancelGarment"
                />
                <StatusIcons :garment="item" />
              </div>
            </template>
            <!-- Customer Need By -->
            <template v-slot:[`item.expectedBy`]="{ item }">
              <EditTableCellDate
                :item="item"
                @updated="updateGarmentExpectedBy"
                keyName="expectedByFormatted"
                activeKeyName="editExpectedByActive"
                :dateFormat="resolvedDateFormat"
              />
            </template>
            <template v-slot:[`item.retNeedByDate`]="{ item }">
              <EditTableCellDate
                :item="item"
                @updated="updateRetNeedByDate"
                keyName="retNeedByDate"
                activeKeyName="editRetNeedByDateActive"
                :dateFormat="resolvedDateFormat"
              />
            </template>
            <!-- Status Timer -->
            <template v-slot:[`item.statusDate`]="{ item }">
              <template v-if="isTimerStatus(item)">
                <div v-if="item.isExpired" class="expired-day">
                  {{ item.statusDelta }}
                </div>
                <div v-else>{{ item.statusDelta }}</div>
              </template>
            </template>
            <template v-slot:[`item.mfrRef`]="{ item }">
              <EditTableCellText
                :item="item"
                @updated="updateGarmentMfrRef"
                keyName="mfrRef"
                activeKeyName="editMfrRefActive"
              />
            </template>
            <template v-slot:[`item.orderConfirmNumber`]="{ item }">
              <EditTableCellText
                :item="item"
                @updated="updateGarmentOrderConfirmNumber"
                keyName="orderConfirmNumber"
                activeKeyName="editOcNumberActive"
              />
            </template>
            <template v-slot:[`item.orderConfirmDate`]="{ item }">
              <EditTableCellDate
                :item="item"
                @updated="updateGarmentOrderConfirmDate"
                keyName="orderConfirmDate"
                activeKeyName="editOcDateActive"
                :dateFormat="resolvedDateFormat"
              />
            </template>
            <template v-slot:[`item.estShippingDate`]="{ item }">
              <EditTableCellDate
                :item="item"
                @updated="updateGarmentEstShippingDate"
                keyName="estShippingDate"
                activeKeyName="editEstShippingDateActive"
                :dateFormat="resolvedDateFormat"
              />
            </template>
            <template v-slot:[`item.receiptNumber`]="{ item }">
              <span>{{ item.receiptNumber || '' }}</span>
            </template>
            <template v-slot:[`item.price`]="{ item }">
              <span v-if="item.price != null">
                {{ formatCentsAsDollars(item.price) }}
              </span>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-menu
                offset-x
                left
                transition="slide-x-reverse-transition"
                nudge-top="4"
              >
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn
                    icon
                    :small="$vuetify.breakpoint.smAndUp"
                    class="float-right"
                    v-on="onMenu"
                    depressed
                  >
                    <v-icon size="20">mdi-dots-vertical</v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-list dense class="padded">
                    <v-list-item
                      @click="navToOrderDetail(item.order, item.customer_id)"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-arrow-right-thin</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title class="d-flex align-center">
                        <div>Go to Order</div>
                        <v-btn
                          v-if="!isStandAlone"
                          @click.stop="
                            navToOrderDetailNewTab(item.order, item.customer_id)
                          "
                          icon
                          small
                          label
                          class="standard-grey ml-auto mr-1"
                        >
                          <v-icon
                            size="16"
                            color="grey darken-3"
                            style="margin-top: 0"
                          >
                            mdi-open-in-new
                          </v-icon>
                        </v-btn>
                      </v-list-item-title>
                    </v-list-item>

                    <v-list-item @click="lookup(item)">
                      <v-list-item-icon class="mr-3">
                        <v-icon size="18">mdi-format-list-checkbox</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>
                        List Garments in Order
                      </v-list-item-title>
                    </v-list-item>
                    <v-divider class="my-1"></v-divider>
                    <v-list-item @click="viewForm(item)">
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-file-eye-outline</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Preview PDF</v-list-item-title>
                    </v-list-item>
                    <v-divider class="my-1"></v-divider>
                    <v-list-item @click="downloadPdf(item)">
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-file-document-outline</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Download PDF</v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      class="pl-4 pr-10"
                      @click="downloadExcel(item)"
                    >
                      <v-list-item-icon class="mr-2">
                        <v-icon size="18">mdi-file-excel-outline</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Download Excel</v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </template>

            <!-- <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  outlined
                  small
                  label
                  color="blue"
                  @click="$refs.garmentStatusTimeline.open()"
                >
                  Status Label
                </v-chip>
              </template> -->

            <!-- Infinite Scroll Trigger - INSIDE table body -->
            <template
              v-if="!lookupMode && garments.length < total"
              v-slot:body.append
            >
              <tr ref="scrollSentinel">
                <td :colspan="filteredHeaders.length" class="text-center pa-3">
                  <v-progress-circular
                    v-if="isScrollLoading"
                    indeterminate
                    color="grey"
                    :size="24"
                    :width="2"
                  ></v-progress-circular>
                  <span v-else class="grey--text caption">
                    Scroll for more...
                  </span>
                </td>
              </tr>
            </template>
          </v-data-table>

          <!-- Status indicator outside table -->
          <!-- <div
            v-if="!lookupMode && garments.length < total && isScrollLoading"
            class="text-center py-2 grey--text caption"
          >
            Loading more garments... ({{ garments.length }} of {{ total }})
          </div> -->

          <div
            v-if="lookupMode"
            class="mt-n5 pl-6"
            style="position: relative; z-index: 4"
          >
            <v-btn depressed class="primary--text" @click="cancelLookupMode">
              <v-icon left>mdi-arrow-left</v-icon>
              Back to all garments
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
      <DialogUpdateStatus
        ref="dialogUpdateStatus"
        :selectedGarments="selectedGarments"
        @update-garments="updateSelected"
        @prompt-multiple="handleMultipleStatusChange"
      />
      <DialogEditGarmentNumber
        ref="dialogEditGarmentNumber"
        @update="updateGarmentNumber"
      />
      <DialogRadio
        ref="dialogRadio1"
        title="Ship To Customer"
        @update="updateShipToClient"
      />
      <DialogRadio
        ref="dialogRadio2"
        title="Rush Status"
        @update="updateRushStatus"
      />
      <DialogLookup
        ref="dialogLookup"
        @lookup="lookup"
        :selectedCount="selectedCount"
        :totalCount="totalCount"
      />
      <DialogDatePicker
        ref="dialogDatePicker1"
        @update="updateExpectedByDate"
      />
      <DialogDatePicker
        ref="dialogDatePicker2"
        @update="updateEstShippingDate"
      />
      <DialogAddFilter ref="dialogAddFilter" @added="handleAddedFilter" />
      <LockPromptModal
        ref="lockPromptModal"
        multiple
        :isLoading="isLockLoading"
        @lock-confirm="lockSelectedGarment"
      />
      <GarmentStatusTimeline
        ref="garmentStatusTimeline"
        :lockGarment="lockGarmentForTimeline"
        @fetch-data="fetchGarment"
      />
      <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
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
      <submit-prompt-modal
        ref="submitPromptModal"
        :isLoading="isSubmitPromptModalLoading"
        @lock-confirm="submitGarment"
      ></submit-prompt-modal>
      <dialog-alert-confirm-cancelled
        ref="cancelModal"
        @continue="cancelGarment"
      />
    </v-container>
    <dialog-export-modal
      ref="exportModal"
      :columns="filteredShowColumns"
      @export="handleExport"
    ></dialog-export-modal>
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import _ from 'lodash';
  import axios from 'axios';
  import { LONG_TAP_TIMEOUT, updateDisplayName } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    convertSpecialStatus,
    garmentStatuses,
    importantStatuses,
    invalidStatus,
    orderStatuses,
  } from '@/utils/statusUtils';
  import GarmentStatusTimeline from '@/components/store/status/GarmentStatusTimeline';
  // import GarmentStatusList from "@/components/store/status/GarmentStatusList";
  import CustomerPreviewCard from '@/components/store/CustomerPreviewCard';
  import DialogUpdateStatus from '@/components/store/garments/DialogUpdateStatus';
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import DialogLookup from '@/components/store/garments/DialogLookup';
  import DialogDatePicker from '@/components/store/garments/DialogDatePicker';
  import DialogAddFilter from '@/components/store/garments/DialogAddFilter';
  import SavedFilters from '@/components/store/garments/SavedFilters';
  import GarmentColumns from '@/components/store/garments/GarmentColumns';
  import DialogEditGarmentNumber from '@/components/store/garments/DialogEditGarmentNumber';
  import DialogRadio from '@/components/store/garments/DialogRadio';
  import FabricOrderStatus from '@/components/store/garments/FabricOrderStatus';
  import SubmitPromptModal from '@/components/store/status/SubmitPromptModal.vue';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import LockPromptModal from '@/components/store/review-and-lock/LockPromptModal.vue';
  import RetailerStatusChip from '@/components/store/RetailerStatusChip';
  import EditTableCellText from '@/components/editable/EditTableCellText.vue';
  import EditTableCellDate from '@/components/editable/EditTableCellDate.vue';
  import StatusIcons from '@/components/store/status/StatusIcons.vue';
  import DialogAlertConfirmCancelled from '@/components/manufacturer/status/DialogAlertConfirmCancelled';
  import DialogExportModal from '@/components/store/garments/DialogExportModal.vue';

  // Sentinel key used by customGroup() so empty/null group values share a
  // single bucket, and so the group header slot can detect it for "(none)" display.
  const NONE_GROUP_KEY = '__none__';

  export default {
    mixins: [mixin, checkApp],
    name: 'Garments',
    components: {
      EditTableCellText,
      EditTableCellDate,
      GarmentStatusTimeline,
      // GarmentStatusList,
      CustomerPreviewCard,
      DialogAlertConfirmCancelled,
      DialogUpdateStatus,
      ReviewAndLock,
      DialogExportModal,
      DownloadPdfSnack,
      DialogLookup,
      DialogDatePicker,
      DialogAddFilter,
      SavedFilters,
      GarmentColumns,
      DialogEditGarmentNumber,
      DialogRadio,
      FabricOrderStatus,
      SubmitPromptModal,
      LockPromptModal,
      RetailerStatusChip,
      StatusIcons,
    },
    filters,
    async created() {
      // Block the options watcher before any await so Vuetify's data-table
      // mounting (which fires update:options) doesn't trigger fetchAllOrders()
      // before column settings have loaded.
      this.initingOptions = true;

      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status === 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status === 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });

      // OPTIMIZATION: Create debounced function once (prevents multiple rapid API calls)
      this.debouncedFetchOrders = _.debounce(function () {
        this.fetchAllOrders();
      }, 300);

      try {
        // Priority 1: Only what fetchAllOrders() truly needs before its first
        // call, fetched in PARALLEL:
        //  - fetchStore() provides storeDateFormat (sent to the endpoint) and
        //    store context.
        //  - getColumnSetting() must resolve before the first fetch so column
        //    order/visibility is settled — eliminating the 1-2s visual column
        //    reorder that occurred when it loaded after data.
        // Everything else (status/filter metadata) is NOT required to render
        // rows, so it must not gate the data fetch.
        const criticalResults = await Promise.allSettled([
          this.fetchStore(),
          this.getColumnSetting(this.$auth.user.sub),
        ]);
        criticalResults.forEach((result, index) => {
          if (result.status === 'rejected') {
            const names = ['store', 'column settings'];
            console.error(`Failed to load ${names[index]}:`, result.reason);
          }
        });

        // Critical data resolved — unblock watchers and trigger the initial
        // data fetch once, explicitly, before any filter metadata loads.
        this.initingOptions = false;
        this.fetchAllOrders();

        // Priority 2: Filter-dropdown metadata (PARALLEL, NON-BLOCKING).
        // None of this is needed to render the first page of garments, so it
        // loads alongside the data fetch instead of in front of it.
        // fetchStoreStatuses → fetchStatuses populates this.statuses, which the
        // status-count chips depend on; once it arrives we re-apply the most
        // recent statusCount captured by fetchAllOrders() so the chip counts
        // fill in without a second request.
        Promise.allSettled([
          this.fetchStoreStatuses(this.storeId).then(() => {
            this.fetchStatuses();
            if (this._lastStatusCount) {
              this.getCountsPerStatus(this._lastStatusCount);
            }
          }),
          this.getGarmentTypes(),
          this.getManufacturers(),
          this.fetchSelectedFabricSources(),
          this.fetchStoreTags(),
          this.getStoreLocations(),
        ]).then((results) => {
          const names = [
            'statuses',
            'garment types',
            'manufacturers',
            'fabric sources',
            'tags',
            'locations',
          ];
          results.forEach((result, index) => {
            if (result.status === 'rejected') {
              console.error(`Failed to load ${names[index]}:`, result.reason);
            }
          });
        });

        // Priority 3: User-specific data (PARALLEL, NON-BLOCKING)
        this.$nextTick(() => {
          Promise.allSettled([
            this.getStoreUsers(),
            this.fetchManufacturerFabricSources(),
            this.getSavedFilters(this.$auth.user.sub),
          ]).then((results) => {
            results.forEach((result, index) => {
              if (result.status === 'rejected') {
                const names = [
                  'users',
                  'manufacturer fabric sources',
                  'saved filters',
                ];
                console.warn(`Failed to load ${names[index]}:`, result.reason);
              }
            });
          });
        });

        if (this.$auth.isStoreUser) {
          this.checkFullAccess();
        }
      } catch (error) {
        // Only critical failures (fetchStore) reach here
        this.initingOptions = false;
        this.$notify({
          type: 'error',
          title: 'Failed to Load Page',
          text: 'Unable to load store data. Please refresh the page.',
        });
        console.error('Critical error in component initialization:', error);
      }
    },
    mounted() {
      this.$nextTick(() => {
        const wrapper = this.$refs.dataTable?.$el?.children[0];
        if (wrapper) {
          wrapper.addEventListener('scroll', this._onTableScroll);
        }
      });
    },
    beforeDestroy() {
      const wrapper = this.$refs.dataTable?.$el?.children[0];
      if (wrapper) {
        wrapper.removeEventListener('scroll', this._onTableScroll);
      }

      // Cancel any pending API requests when component is destroyed
      if (this.cancelTokenSource) {
        this.cancelTokenSource.cancel('Component destroyed');
      }

      // Clear debounce timer
      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }
    },
    data() {
      return {
        hoveredItem: null,
        showFilters: false,
        selectGarments: false,
        panel: 0,
        modelPlaceholder: null,
        fullAccess: false,
        headers: [
          { id: 1, text: 'Date', value: 'created', width: 60, show: true },
          {
            id: 2,
            text: 'Rep',
            value: 'createdBy',
            sortable: false,
            show: true,
            width: '1%',
          },
          {
            id: 3,
            text: 'Order #',
            value: 'orderNo',
            width: '1%',
            show: true,
            sortable: false,
          },
          {
            id: 4,
            text: 'Customer',
            value: 'customer',
            width: '1%',
            cellClass: 'customer-name',
            show: true,
            // width: "180px",
          },
          {
            id: 5,
            text: 'Type',
            value: 'garmentType',
            cellClass: 'col-garment-type',
            show: true,
          },
          {
            id: 6,
            text: 'Manufacturer',
            value: 'form.manufacturer.showName',
            show: true,
          }, //form.manufacturer.showName
          // { text: "Manf", value: "manf" },
          {
            id: 7,
            text: 'Garment #',
            value: 'garmentNumber',
            sortable: false,
            show: true,
            cellClass: 'col-garment-no',
          },
          {
            id: 8,
            text: 'Mfr Ref #',
            value: 'mfrRef',
            sortable: false,
            show: false,
            cellClass: 'col-mfr-ref-no',
          },
          {
            id: 17,
            text: 'Order Conf. #',
            value: 'orderConfirmNumber',
            sortable: false,
            show: false,
            cellClass: 'col-mfr-ref-no',
          },
          {
            id: 18,
            text: 'Order Conf. Date',
            value: 'orderConfirmDate',
            show: false,
            cellClass: 'col-mfr-ref-no',
          },
          {
            id: 9,
            text: 'Fabric',
            value: 'fabric',
            sortable: false,
            show: true,
          },
          // {
          //   id: 10,
          //   text: "Fabric Source",
          //   value: "fabricName",
          //   align: " d-none",
          //   show: true,
          // },
          {
            id: 11,
            text: 'Fabric #',
            value: 'fabricNumber',
            align: ' d-none',
            show: true,
          },
          { id: 20, text: 'Ret. Need By', value: 'retNeedByDate', show: false },
          { id: 12, text: 'Cust. Need By', value: 'expectedBy', show: true },
          { id: 13, text: 'Est. Ship', value: 'estShippingDate', show: true },
          {
            id: 14,
            text: 'Status',
            value: 'status',
            sortable: false,
            show: true,
          },
          {
            id: 15,
            text: 'Timer',
            value: 'statusDate',
            align: 'center',
            width: '1%',
            sortable: false,
            show: true,
          },
          {
            id: 21,
            text: 'Receipt #',
            value: 'receiptNumber',
            sortable: false,
            show: true,
          },
          {
            id: 22,
            text: 'Price',
            value: 'price',
            sortable: false,
            show: true,
          },
          {
            id: 16,
            text: '',
            value: 'action',
            sortable: false,
            width: 40,
            show: true,
            action: true, // always last, hidden from column picker
          },
        ],
        garments: [],
        users: [],
        search: '',
        typing: false,
        debounceTimer: null,
        cancelTokenSource: null,
        dates: [],
        dates1: [],
        dateRangeText: '',
        dateRangeText1: '',
        value: '',
        selectedUserId: '',
        expectedBymenu: false,
        estShippingDateMenu: false,
        UserFilter: true,
        selected: [],
        selectedStatuses: [],
        garmentStatuses,
        importantStatuses,
        statuses: [],
        ReviewLockParam: {
          openModal: true,
          action: '',
        },
        garment: {
          lockedData: {},
          order: {},
        },
        order: {},
        fields: {},
        loadingRLModal: false,
        isLockLoading: false,
        gtfsData: [],
        viewReport: [],
        selectedGarments: [],
        fabricSources: [],
        curFabricSource: null,
        manufacturers: [],
        curManufacturer: null,
        garmentTypes: [],
        curGarmentType: null,
        tags: [],
        curTag: null,
        showCustomerPreviewCard: false,
        options: {
          groupBy: [],
          groupDesc: [],
          itemsPerPage: 100,
          multiSort: false,
          mustSort: false,
          page: 1,
          sortBy: [],
          sortDesc: [],
        },
        extraOptions: {
          statuses: [],
          manuId: null,
          garmentType: null,
          fabricSourceId: null,
          userId: null,
          tagId: null,
          locationId: null,
          dates: [],
          dates1: [],
          selected: [],
          search: '',
          orderId: null,
          offset: 1,
        },
        total: 0,
        curGarment: null,
        longPressed: false,
        orderGarmentsSelected: false,
        longPressedTimer: null,
        lookupMode: false,
        previousOptions: null,
        selectedCount: 0,
        totalCount: 0,
        isLoading: false,
        bAppend: false,
        isScrollLoading: false,
        fetchGeneration: 0,
        loadedIds: new Set(),
        initingOptions: false,
        curGarmentStatusList: null,
        curFilter: null,
        locations: [],
        curLocation: null,
        filterAdded: false,
        fabricSourcesForGarment: [],
        manufacturerFabricSources: [],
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
        resetSavedFilter: 0,
        isSubmitPromptModalLoading: false,
        formCache: new Map(), // Cache for complete form data to avoid re-fetching
        groupByOptions: [
          { text: 'Customer Name', value: 'customer' },
          { text: 'Date', value: 'createdDateFormatted' },
          { text: 'Group', value: 'groupTagLabel' },
          { text: 'Mfr Ref #', value: 'mfrRef' },
          { text: 'Order #', value: 'order.aliasId' },
          { text: 'Rep', value: 'groupRepLabel' },
        ],
      };
    },
    watch: {
      options(v) {
        if (this.initingOptions || this._suppressOptions) return;
        this.fetchAllOrders();
      },
      selectedStatuses() {
        this.extraOptions.statuses = this.selectedStatuses;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      curManufacturer() {
        this.extraOptions.manuId = this.curManufacturer;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      curGarmentType() {
        this.extraOptions.garmentType = this.curGarmentType;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      curFabricSource() {
        this.extraOptions.fabricSourceId = this.curFabricSource;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      selectedUserId() {
        this.extraOptions.userId = this.selectedUserId;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      curTag() {
        this.extraOptions.tagId = this.curTag;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      curLocation() {
        this.extraOptions.locationId = this.curLocation;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      dates() {
        this.extraOptions.dates = this.dates;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      dates1() {
        this.extraOptions.dates1 = this.dates1;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      selected() {
        this.extraOptions.selected = this.selected;
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      search() {
        this.extraOptions.search = this.search;
        if (this.initingOptions) {
          return;
        }

        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          this.fetchAllOrders();
        }, 600);
      },
      showFilters() {
        if (this.showFilters) {
          this.filterAdded = false;
        }
      },
      columnSetting() {
        if (!this.columnSetting || !this.columnSetting.length) {
          return;
        }
        // Sync show flags — filteredHeaders computed handles ordering
        this.headers.forEach((el) => {
          if (el.action) return;
          el.show = this.columnSetting.some((id) => el.id == id);
        });

        this.$refs.garmentColumns.updateColumns();
      },
      // Refresh the per-garment group label if the tag list loads or
      // changes after the garments have already been rendered.
      tags() {
        if (!this.garments?.length) return;
        this.garments.forEach((g) => {
          this.$set(g, 'groupTagLabel', this.computeGroupTagLabel(g));
        });
      },
    },
    computed: {
      ...mapGetters([
        'storeId',
        'ongoingCustomer',
        'isPOEnabled',
        'isAltsEnabled',
        'isMultiStoreEnabled',
        'savedFilters',
        'columnSetting',
        'hasAllStatuses',
        'storeStatuses',
        'storeDateFormat',
      ]),
      ...mapGetters({
        datePreference: 'internationalUserSettings/datePreference',
      }),
      // Resolve the effective date format for the current user.
      // Manufacturer admin/rep users have a personal preference that overrides the store setting.
      resolvedDateFormat() {
        const isManuf = this.$auth.isManufAdmin || this.$auth.isManufRep;
        return isManuf && this.datePreference
          ? this.datePreference
          : this.storeDateFormat;
      },
      isPortalGarmentSelected() {
        return this.selectedGarments.some((el) => {
          return this.isPortalStatusGarment(el);
        });
      },
      isPortalConnectedGarmentSelected() {
        return this.selectedGarments.some((el) => {
          return this.isPortalConnectedGarment(el);
        });
      },
      isPortalLockedGarmentSelected() {
        return this.selectedGarments.some((el) => {
          return this.isPortalLockedGarment(el);
        });
      },
      // items() {
      //   let items = [];
      //   if (
      //     this.orders.length ||
      //     this.selected.length ||
      //     this.selectedStatuses.length ||
      //     this.statuses.length
      //   ) {
      //     this.orders
      //       .filter((item) => {
      //         if (
      //           !this.statuses.find(
      //             (status) =>
      //               status.name.toUpperCase() == item.statusWorkflow.toUpperCase()
      //           )
      //         ) {
      //           return false;
      //         }

      //         if (!this.selectedStatuses.length) {
      //           return true;
      //         }
      //         if (
      //           this.selectedStatuses.length &&
      //           this.selectedStatuses.find(
      //             (status) =>
      //               status.toUpperCase() == item.statusWorkflow.toUpperCase()
      //           )
      //         ) {
      //           return true;
      //         }
      //         return false;
      //       })
      //       .forEach((item) => {
      //         let obj = {};
      //         this.updateGarment(obj, item);
      //         items.push(obj);
      //       });
      //     if (this.selectedUserId) {
      //       let filteredItem = [];
      //       items.forEach((element) => {
      //         if (element.storeUserId === this.selectedUserId) {
      //           filteredItem.push(element);
      //         }
      //       });
      //       items = filteredItem;
      //     }

      //     if (this.selected.length) {
      //       let filtercheckboxItems = [];
      //       if (this.selected.indexOf("Not Submitted") > -1) {
      //         filtercheckboxItems = items.filter(
      //           // (el) => el.productionStatus !== "Submitted"
      //           (el) => el.status !== "Garment Submitted"
      //         );
      //         items = filtercheckboxItems;
      //       }
      //       if (this.selected.indexOf("Rush") > -1) {
      //         filtercheckboxItems = items.filter((el) => el.priority === "rush");
      //         items = filtercheckboxItems;
      //       }
      //       if (this.selected.indexOf("Unlocked") > -1) {
      //         filtercheckboxItems = items.filter(
      //           (el) => el.garmentStatus !== "locked"
      //         );
      //         items = filtercheckboxItems;
      //       }
      //     }

      //     if (this.dates && this.dates.length) {
      //       if (this.dates.length == 1) {
      //         let d1 = new Date(this.dates[0]);

      //         let filterArray = [];
      //         items.forEach((element) => {
      //           const fDate = this.normalDate(element.created_org);
      //           const orderDate = new Date(fDate);

      //           if (orderDate.getTime() == d1.getTime()) {
      //             filterArray.push(element);
      //           }
      //         });
      //         items = filterArray;
      //       } else if (this.dates.length == 2) {
      //         let d1 = new Date(this.dates[0]);
      //         let d2 = new Date(this.dates[1]);
      //         if (d1.getTime() > d2.getTime()) {
      //           const temp = d1;
      //           d1 = d2;
      //           d2 = temp;
      //         }
      //         let filterArray = [];
      //         items.forEach((element) => {
      //           const fDate = this.normalDate(element.created_org);
      //           const orderDate = new Date(fDate);
      //           if (
      //             orderDate.getTime() >= d1.getTime() &&
      //             orderDate.getTime() <= d2.getTime()
      //           ) {
      //             filterArray.push(element);
      //           }
      //         });
      //         items = filterArray;
      //       }
      //     }

      //     if (this.curFabricSource) {
      //       items = items.filter((el) => {
      //         return el.fabricSourceId == this.curFabricSource;
      //       });
      //     }

      //     if (this.curManufacturer) {
      //       items = items.filter((el) => {
      //         return (
      //           el.form &&
      //           el.form.manufacturer &&
      //           el.form.manufacturer.id == this.curManufacturer
      //         );
      //       });
      //     }

      //     if (this.curGarmentType) {
      //       items = items.filter((el) => {
      //         return el.garmentType == this.curGarmentType;
      //       });
      //     }

      //     if (this.curTag) {
      //       items = items.filter((el) => {
      //         return (
      //           el.customerObj.tags &&
      //           el.customerObj.tags.some((tag) => tag.tagId == this.curTag)
      //         );
      //       });
      //     }

      //     // items.sort((a, b) => {
      //     //   return new Date(b.created).getTime() - new Date(a.created).getTime();
      //     // });
      //     return items;
      //   } else {
      //     return items;
      //   }
      // },
      // computedItemClass() {
      //   return (item) => {
      //     return [this.getClass(item), this.itemRowBackground(item)];
      //   };
      // },
      tableResponsiveHeight() {
        return this.$vuetify.breakpoint.mdAndUp && !this.lookupMode
          ? 'calc(100vh - 112px)'
          : '100%';
      },
      numberOfConditions() {
        if (!this.extraOptions) {
          return 0;
        }
        let count = 0;
        if (this.extraOptions.length) {
          count++;
        }
        if (this.extraOptions.dates.length) {
          count++;
        }
        if (this.extraOptions.manuId) {
          count++;
        }
        if (this.extraOptions.garmentType) {
          count++;
        }
        if (this.extraOptions.fabricSourceId) {
          count++;
        }
        if (this.extraOptions.userId) {
          count++;
        }
        if (this.extraOptions.tagId) {
          count++;
        }
        if (this.extraOptions.locationId) {
          count++;
        }
        if (this.extraOptions.dates1.length) {
          count++;
        }
        if (this.extraOptions.selected.length) {
          count++;
        }
        if (this.extraOptions.statuses.length) {
          count++;
        }
        return count;
      },
      allLocations() {
        return [...this.locations, { id: -1, location: 'Unassigned' }];
      },
      // Lookup map of tag id → tag_name. Customer.tags entries only carry
      // tagId, so we resolve the display name against the global tags list
      // (same pattern used by CustomerPreviewCard).
      tagsMap() {
        const map = new Map();
        (this.tags || []).forEach((t) => {
          if (t && t.id != null) map.set(t.id, t.tag_name);
        });
        return map;
      },
      filteredHeaders() {
        const visibleHeaders = this.headers.filter((el) => el.show);
        const actionHeaders = visibleHeaders.filter((el) => el.action);
        const nonActionVisible = visibleHeaders.filter((el) => !el.action);

        if (this.columnSetting && this.columnSetting.length > 0) {
          const orderMap = new Map();
          this.columnSetting.forEach((id, index) => {
            orderMap.set(id, index);
          });

          nonActionVisible.sort((a, b) => {
            const orderA = orderMap.has(a.id) ? orderMap.get(a.id) : Infinity;
            const orderB = orderMap.has(b.id) ? orderMap.get(b.id) : Infinity;
            return orderA - orderB;
          });
        }

        return [...nonActionVisible, ...actionHeaders];
      },
      filteredShowColumns() {
        return this.headers.filter((el) => el.value !== 'fabricNumber');
      },
    },
    methods: {
      formatCentsAsDollars(totalCents) {
        const safe = Math.max(0, Math.round(Number(totalCents)) || 0);
        const dollars = Math.floor(safe / 100);
        const cents = String(safe % 100).padStart(2, '0');
        const dollarsWithCommas = String(dollars).replace(
          /\B(?=(\d{3})+(?!\d))/g,
          ','
        );
        return `$${dollarsWithCommas}.${cents}`;
      },
      // Check if form data and order/store context are complete
      isFormDataComplete(garment) {
        if (!garment || !garment.form) return false;
        const manu = garment.form.manufacturer;
        const hasManufacturerDetails =
          manu &&
          typeof manu === 'object' &&
          ('displayName' in manu || 'portal' in manu);
        const hasFormType =
          garment.form.garmentType || garment.form.compositeGarmentType;
        const hasStore = garment.order?.store?.name;
        const hasStoreLocation = garment.order?.storeLocation?.location;
        return (
          hasManufacturerDetails && hasFormType && hasStore && hasStoreLocation
        );
      },

      // Fetch complete form data if form is incomplete
      // Caches result to avoid repeated API calls
      async ensureCompleteFormData(garment) {
        const vm = this;

        if (!garment) return garment;

        // Check cache first
        if (garment.form?.id && vm.formCache.has(garment.form.id)) {
          const cachedForm = vm.formCache.get(garment.form.id);
          garment.form = cachedForm;
          return garment;
        }

        // Check if form and order context are already complete
        if (vm.isFormDataComplete(garment)) {
          if (garment.form?.id) {
            vm.formCache.set(garment.form.id, garment.form);
          }
          return garment;
        }

        // Form is incomplete - fetch complete version
        try {
          const resp = await vm.$http.get(
            `/garment/complete-form/${garment.id}`
          );
          if (resp && resp.data) {
            const completeGarment = resp.data;
            if (completeGarment.form) {
              garment.form = completeGarment.form;
              if (garment.form?.id) {
                vm.formCache.set(garment.form.id, garment.form);
              }
            }
            Object.assign(garment, completeGarment);
          }
        } catch (_error) {
          // Continue anyway - use partial form
          // getFieldsData() should still work with just manufacturerId
        }
        return garment;
      },

      //hover class on mouseover
      // getClass(item) {
      //   if (item === this.hoveredItem) {
      //     return "blue--text";
      //   }
      //   return "";
      // },
      // onMouseover(item) {
      //   this.hoveredItem = item;
      //   this.highlightItems(item);
      // },
      // onMouseout(item) {
      //   this.hoveredItem = null;
      //   this.unhighlightItems();
      // },
      // highlightItems(item) {
      //   this.garments.forEach((garment) => {
      //     if (garment !== item && garment.order.aliasId === item.order.aliasId) {
      //       garment.isHighlighted = true;
      //     }
      //   });
      // },
      // unhighlightItems() {
      //   this.garments.forEach((garment) => {
      //     garment.isHighlighted = false;
      //   });
      // },
      // itemRowBackground(item) {
      // if (item.isHighlighted) {
      //   return "blue lighten-5";
      // }
      //   return item.isExpired ? "red-bg" : "";
      // },
      async fetchStore() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/${vm.storeId}`);
          vm.setStore(resp.data);
          return resp.data;
        } catch (error) {
          return null;
        }
      },
      // Initialize all UI state flags on a garment object BEFORE it enters the reactive array.
      // Vue 2 only tracks properties that exist at observation time — adding them here ensures
      // EditTableCellText/Date toggles are reactive without needing $set on every click.
      initGarmentUIFlags(g) {
        g.editMfrRefActive = false;
        g.editOcNumberActive = false;
        g.editOcDateActive = false;
        g.editEstShippingDateActive = false;
        g.editExpectedByActive = false;
        g.editRetNeedByDateActive = false;
        g.showCustomerPreviewCard = false;
        if (!g.customerObj) {
          g.customerObj = g.order?.customer || null;
        }
        // Stable string fields used by Group By (Vuetify v-data-table
        // grouping needs a single scalar value per row).
        g.groupTagLabel = this.computeGroupTagLabel(g);
        g.groupRepLabel =
          g.createdByName ||
          `${g.storeUserFirstName || ''} ${g.storeUserLastName || ''}`.trim() ||
          '';
      },
      computeGroupTagLabel(g) {
        const tagIds = (g.customerObj?.tags || [])
          .map((t) => t?.tagId)
          .filter((id) => id != null);
        if (!tagIds.length) return '';
        const map = this.tagsMap;
        return tagIds
          .map((id) => map.get(id))
          .filter(Boolean)
          .join(', ');
      },
      itemRowBackground(item) {
        return item.isExpired ? 'red-bg' : '';
      },
      //end hover class
      clearFilters() {
        this.extraOptions = {
          statuses: [],
          manuId: null,
          garmentType: null,
          fabricSourceId: null,
          userId: null,
          tagId: null,
          locationId: null,
          dates: [],
          dates1: [],
          selected: [],
          search: '',
          orderId: null,
        };

        this.selectedStatuses = [];
        this.curManufacturer = null;
        this.curGarmentType = null;
        this.curFabricSource = null;
        this.selectedUserId = '';
        this.curTag = null;
        this.curLocation = null;
        this.expectedBymenu = null;
        this.dates = [];
        this.dates1 = [];
        this.selected = [];
        this.selectedGarments = [];
        this.resetSavedFilter++;
      },
      handleToggleStatus(statusName) {
        const index = this.selectedStatuses.indexOf(statusName);
        if (index > -1) {
          this.selectedStatuses.splice(index, 1);
        } else {
          this.selectedStatuses.push(statusName);
        }
      },
      mfrShowName(item) {
        if (
          this.$auth.isStoreAdmin ||
          this.$auth.isGlobalAdmin ||
          this.$auth.isStoreOwner
        ) {
          return item.form.manufacturer.showName;
        } else return item.form.manufacturer.name;
      },
      updateStatus() {
        this.$refs.dialogUpdateStatus.open();
      },
      openDatePickerModal1() {
        this.$refs.dialogDatePicker1.open();
      },
      openDatePickerModal2() {
        this.$refs.dialogDatePicker2.open();
      },
      openEditGarmentNumberModal() {
        this.$refs.dialogEditGarmentNumber.open();
      },
      openShipToClientModal() {
        this.$refs.dialogRadio1.open();
      },
      openRushStatusModal() {
        this.$refs.dialogRadio2.open();
      },
      openLockModal() {
        this.$refs.lockPromptModal.open();
      },
      isGroupedBy(field) {
        return (
          this.options.groupBy &&
          this.options.groupBy.length > 0 &&
          this.options.groupBy[0] === field
        );
      },
      groupByLabel(field) {
        const opt = this.groupByOptions.find((o) => o.value === field);
        return opt ? opt.text : field;
      },
      formatGroupValue(field, value) {
        // customGroup() collapses all empty/null values under this key.
        if (
          value === null ||
          value === undefined ||
          value === '' ||
          value === NONE_GROUP_KEY
        ) {
          return '(none)';
        }
        // Order # is displayed as `${storeId}${aliasId}` in the table cell,
        // so format the group header to match.
        if (field === 'order.aliasId') {
          return `${this.storeId}${value}`;
        }
        return value;
      },
      customGroup(items, groupBy /* , groupDesc */) {
        const key = groupBy && groupBy[0];
        if (!key) return [];

        // Bucket items by their group value, collapsing empty/null/undefined
        // into a single NONE bucket so the "(none)" group only appears once.
        const buckets = new Map();
        items.forEach((item) => {
          const raw = _.get(item, key);
          const isEmpty = raw === null || raw === undefined || raw === '';
          const groupKey = isEmpty ? NONE_GROUP_KEY : String(raw);
          if (!buckets.has(groupKey)) buckets.set(groupKey, []);
          buckets.get(groupKey).push(item);
        });

        // Sort group keys alphabetically (case-insensitive), with the
        // "(none)" bucket pinned to the end.
        const sortedKeys = [...buckets.keys()].sort((a, b) => {
          if (a === NONE_GROUP_KEY) return 1;
          if (b === NONE_GROUP_KEY) return -1;
          return a.toLowerCase().localeCompare(b.toLowerCase());
        });

        // Vuetify v2's VDataTable.genGroupedRows expects an array of
        // { name, items } — see vuetify/lib/components/VDataTable/VDataTable.js
        // and the default groupItems() in vuetify/lib/util/helpers.js.
        return sortedKeys.map((name) => ({ name, items: buckets.get(name) }));
      },
      setGroupBy(field) {
        // Suppress the options watcher so toggling group-by doesn't
        // trigger an unnecessary refetch — grouping is purely client-side.
        this._suppressOptions = true;
        const isClearing = !field || this.isGroupedBy(field);
        this.options = {
          ...this.options,
          groupBy: isClearing ? [] : [field],
          groupDesc: isClearing ? [] : [false],
        };
        this.$nextTick(() => {
          this._suppressOptions = false;
        });
      },
      ...mapActions({
        setLoading: 'setLoading',
        fetchGarmentType: 'customer/fetchGarmentType',
        fetchCustomer: 'customer/fetchCustomer',
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading',
        getSavedFilters: 'getSavedFilters',
        getColumnSetting: 'getColumnSetting',
        setStore: 'setStore',
        fetchStoreStatuses: 'fetchStoreStatuses',
      }),
      normalDate(date) {
        if (!date) return null;
        const [month, day, year] = date.split('/');
        return `${year}-${month}-${day}`;
      },
      initOptions() {
        this.options = {
          groupBy: [],
          groupDesc: [],
          itemsPerPage: 100,
          multiSort: false,
          mustSort: false,
          page: 1,
          sortBy: [],
          sortDesc: [],
        };
        this.extraOptions = {
          statuses: [],
          manuId: null,
          garmentType: null,
          fabricSourceId: null,
          userId: null,
          tagId: null,
          locationId: null,
          dates: [],
          dates1: [],
          selected: [],
          search: '',
          orderId: null,
        };

        this.selectedStatuses = [];
        this.curManufacturer = null;
        this.curGarmentType = null;
        this.curFabricSource = null;
        this.selectedUserId = '';
        this.curTag = null;
        this.curLocation = null;
        this.expectedBymenu = null;
        this.dates = [];
        this.dates1 = [];
        this.selected = [];
        this.search = '';
        this.selectedGarments = [];
      },
      saveOptions() {
        this.previousOptions = {
          extraOptions: _.cloneDeep(this.extraOptions),
          options: _.cloneDeep(this.options),
          selectedStatuses: _.cloneDeep(this.selectedStatuses),
          curManufacturer: _.cloneDeep(this.curManufacturer),
          curGarmentType: _.cloneDeep(this.curGarmentType),
          curFabricSource: _.cloneDeep(this.curFabricSource),
          expectedBymenu: _.cloneDeep(this.expectedBymenu),
          dates: _.cloneDeep(this.dates),
          dates1: _.cloneDeep(this.dates1),
          selected: _.cloneDeep(this.selected),
          search: _.cloneDeep(this.search),
          selectedGarments: _.cloneDeep(this.selectedGarments),
        };
      },
      restoreOptions() {
        if (this.previousOptions) {
          this.options = this.previousOptions.options;
          this.extraOptions = this.previousOptions.extraOptions;
          this.selectedStatuses = this.previousOptions.selectedStatuses;
          this.curManufacturer = this.previousOptions.curManufacturer;
          this.curGarmentType = this.previousOptions.curGarmentType;
          this.curFabricSource = this.previousOptions.curFabricSource;
          this.expectedBymenu = this.previousOptions.expectedBymenu;
          this.dates = this.previousOptions.dates;
          this.dates1 = this.previousOptions.dates1;
          this.selected = this.previousOptions.selected;
          this.search = this.previousOptions.search;
          this.selectedGarments = this.previousOptions.selectedGarments;
        }
      },
      getDateRange(dateValues) {
        const vm = this;
        vm.$refs.expectedBymenu.save(dateValues);

        const newValues = dateValues.map((date) => {
          return filters.filteredDate(date);
        });

        vm.dateRangeText = newValues.join(' - ');
      },
      getDateRange1(dateValues) {
        const vm = this;
        vm.$refs.estShippingDateMenu.save(dateValues);

        const newValues = dateValues.map((date) => {
          return filters.filteredDate(date);
        });

        vm.dateRangeText1 = newValues.join(' - ');
      },
      cancelDateRange() {
        const vm = this;
        vm.expectedBymenu = false;
      },
      clearInput() {
        const vm = this;
        vm.dateRangeText = '';
        vm.dates = [];
      },
      cancelDateRange1() {
        const vm = this;
        vm.estShippingDateMenu = false;
      },
      clearInput1() {
        const vm = this;
        vm.dateRangeText1 = '';
        vm.dates1 = [];
      },
      openExportModal() {
        this.$refs.exportModal.open();
      },
      handleExport(payload) {
        // payload: { from, to, columns }
        // For now, emit an event or call existing export routine.
        // The actual export implementation can be added later.
        this.$emit('export-garments', payload);
      },
      async fetchStatuses() {
        this.statuses = this.storeStatuses.filter(
          (s) => s.isDivider == false && s.isVisible
        );
      },
      // async fetchAllOrders() {
      //   const vm = this;
      //   vm.setLoading(true);
      //   try {
      //     const resp = await vm.$http.get(
      //       "/garment/store/" + parseInt(vm.storeId)
      //     );
      //     resp.data.forEach((item) => {
      //       item.showCustomerPreviewCard = false;
      //     });
      //     vm.orders = resp.data;
      //     this.updateManufactureShowName();
      //     this.getCountsPerStatus();
      //   } catch (error) {
      //     const obj = {
      //       message: error.response?.statusText || 'An error occurred',
      //       color: "error",
      //     };
      //     vm.$root.openSnackbar(obj);
      //   } finally {
      //     vm.setLoading(false);
      //   }
      // },
      async fetchAllOrders(bAppend = false) {
        // Validate storeId exists before making API call
        if (!this.storeId) return;

        // Prevent duplicate append requests
        if (this.bAppend && bAppend) return;

        // Capture generation to detect stale responses
        const generation = ++this.fetchGeneration;

        // Cancel any in-flight request before starting a new one
        if (this.cancelTokenSource) {
          this.cancelTokenSource.cancel('Request cancelled due to new request');
          this.cancelTokenSource = null;
        }

        this.cancelTokenSource = axios.CancelToken.source();

        if (!bAppend) {
          this.isLoading = true;
        } else {
          this.isScrollLoading = true;
        }
        this.bAppend = bAppend;

        // requestItemsPerPage is kept separate from this.options to avoid
        // mutating the bound options object during append. Vuetify watches
        // options deeply (deep: true) via :options.sync — any in-place mutation
        // triggers update:options → .sync replaces the reference → options watcher
        // fires → fetchAllOrders() resets offset back to 1.
        let requestItemsPerPage;
        if (!bAppend) {
          this.extraOptions.offset = 0;
          this.options.itemsPerPage = 100;
          requestItemsPerPage = 100;
          this.loadedIds = new Set();
          if (this.$refs.dataTable && this.$refs.dataTable.$el) {
            const wrapper = this.$refs.dataTable.$el.children[0];
            if (wrapper) wrapper.scrollTop = 0;
          }
        } else {
          // Map the page number to actual row position: skip exactly what we
          // already have so rows never overlap regardless of batch size change.
          this.extraOptions.offset = this.garments.length;
          requestItemsPerPage = 50;
        }

        try {
          const resp = await this.$http.post(
            '/garment/store/' + parseInt(this.storeId) + '/optimized',
            {
              options: { ...this.options, itemsPerPage: requestItemsPerPage },
              extra: {
                ...this.extraOptions,
                dateFormat: this.resolvedDateFormat,
              },
            },
            { cancelToken: this.cancelTokenSource.token }
          );

          // Discard stale response if a newer fetch was started
          if (generation !== this.fetchGeneration) return;

          const { total, garments, statusCount } = resp.data;

          if (bAppend) {
            // Use persistent loadedIds Set — O(1) lookup, no rebuild on each append
            const newGarments = garments.filter(
              (g) => !this.loadedIds.has(g.id)
            );
            newGarments.forEach((g) => {
              this.initGarmentUIFlags(g);
              this.loadedIds.add(g.id);
            });
            this.garments.push(...newGarments);
          } else {
            garments.forEach((g) => {
              this.initGarmentUIFlags(g);
              this.loadedIds.add(g.id);
            });
            this.garments = [...garments];
          }

          // Suppress the options watcher for this tick.
          // Setting this.total changes :server-items-length, which causes Vuetify
          // to emit update:options (via its serverItemsLength watcher). The .sync
          // handler then replaces this.options reference, firing the options watcher,
          // which would call fetchAllOrders() and reset extraOptions.offset = 1 —
          // discarding any in-flight scroll append and sending page 1 again.
          this._suppressOptions = true;
          this.total = total;
          // Retain the latest counts so they can be re-applied once the
          // status list finishes loading (statuses now load in parallel with
          // this fetch rather than before it).
          this._lastStatusCount = statusCount;
          this.getCountsPerStatus(statusCount);

          this.isLoading = false;
          this.isScrollLoading = false;
          this.bAppend = false;
          this.cancelTokenSource = null;
          this.$nextTick(() => {
            this._suppressOptions = false;
          });
        } catch (error) {
          if (axios.isCancel(error)) return;
          this.handleError(error);
          this.isLoading = false;
          this.isScrollLoading = false;
          this.bAppend = false;
          this.cancelTokenSource = null;
        }
      },

      handleError(error) {
        const obj = {
          message: error.response?.statusText || 'An error occurred',
          color: 'error',
        };
        this.$root.openSnackbar(obj);
      },
      async fetchGarment(garmentId) {
        try {
          const resp = await this.$http.get(
            `/garment/store/${Number(this.storeId)}/${garmentId}`,
            { params: { dateFormat: this.resolvedDateFormat } }
          );
          this.replaceGarment(resp.data);
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      //Get store user data
      async getStoreUsers() {
        try {
          const resp = await this.$http.get(`/stores/users/${this.storeId}`);
          const filteredData = resp.data.map((el) => {
            const obj = {
              name: `${el.user_metadata.firstName} ${el.user_metadata.lastName}`,
              id: el.user_id,
              blocked: el.blocked || false,
            };
            if (el.user_id === this.$auth.user.sub) {
              this.UserFilter = el.isActive;
            }
            return obj;
          });
          this.users = filteredData.filter((el) => !el.blocked);
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },

      async navToOrderDetail(order, customer_id) {
        // localStorage.setItem("orderId", order.id);
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer_id
        ) {
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer_id });
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        }
      },
      async navToOrderDetailNewTab(order, customer_id) {
        // localStorage.setItem("orderId", order.id);
        const ntLink = this.$router.resolve(
          `/orders/${this.storeId}/${order.aliasId}`
        );
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer_id
        ) {
          window.open(ntLink.href, '_blank');
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer_id });
          window.open(ntLink.href, '_blank');
        }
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
      fetchData() {
        this.fetchAllOrders();
      },
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      // customSort(items, index, isDesc) {
      //   if (index[0] != "status_date") {
      //     items.sort((a, b) => {
      //       if (isDesc[0]) {
      //         return a[index] < b[index] ? -1 : 1;
      //       } else {
      //         return b[index] < a[index] ? -1 : 1;
      //       }
      //     });
      //   } else {
      //     items.sort((a, b) => {
      //       let da = this.diffDate(a[index]),
      //         db = this.diffDate(b[index]);

      //       if (isDesc[0]) {
      //         return da < db ? -1 : 1;
      //       } else {
      //         return db < da ? -1 : 1;
      //       }
      //     });
      //   }

      //   return items;
      // },
      replaceGarment(garment) {
        let oldGarmentIndex = this.garments.findIndex(
          (g) => g.id == garment.id
        );
        if (oldGarmentIndex === -1) {
          return false;
        }

        let skippedAttrs = [
          'storeUserEmail',
          'storeUserFirstName',
          'storeUserLastName',
          'storeUserName',
          'storeUserNickName',
          'storeUserPicture',
          'createdBy',
          'form',
          'isExpired',
        ];

        // Preserve certain attributes from the old garment
        skippedAttrs.forEach((attr) => {
          garment[attr] = this.garments[oldGarmentIndex][attr];
        });

        // Backend should return pre-computed data, but if not, compute it
        if (!garment.customer || !garment.garmentType || !garment.statuses) {
          // Fallback: compute missing properties
          garment.customer = garment.order?.customer
            ? `${garment.order.customer.firstName} ${garment.order.customer.lastName}`
            : 'N/A';
          garment.customerObj = garment.order?.customer || null;
          garment.customer_id = garment.order?.customer?.id || null;
          garment.garmentType =
            garment.form?.garmentType?.name ||
            garment.form?.compositeGarmentType?.name ||
            '';
          garment.statuses = this.getStatus(garment.statusWorkflow);
          garment.createdByName = `${garment.storeUserFirstName || ''} ${
            garment.storeUserLastName || ''
          }`.trim();
          garment.orderConfirmDate = garment.orderConfirmDate || null;
          garment.estShippingDate = garment.estShippingDate || null;
          garment.retNeedByDate = garment.retNeedByDate || null;
          garment.created = garment.createdDate
            ? new Date(garment.createdDate)
            : null;
          garment.created_org = garment.createdDate;
          garment.expectedBy = garment.expected_by
            ? new Date(garment.expected_by)
            : null;
          garment.garmentId = garment.id;
          garment.fabric = { fabricImage: garment.garmentImage };
          garment.garmentNumber = garment.garmentNumber || '';
          garment.status = garment.statusWorkflow;
          // Fabric properties - map from backend names
          garment.fabricName = garment.fabric_source;
          garment.fabricSourceId = garment.fabric_source_id;
          garment.fabricNumber = garment.fabric_number;
          garment.fabricName2 = garment.fabric_source2;
          garment.fabricSourceId2 = garment.fabric_source_id2;
          garment.fabricNumber2 = garment.fabric_number2;
        }

        // Ensure UI state flags are present so Vue 2 observes them as reactive
        garment.editMfrRefActive = false;
        garment.editOcNumberActive = false;
        garment.editOcDateActive = false;
        garment.editEstShippingDateActive = false;
        garment.editExpectedByActive = false;
        garment.editRetNeedByDateActive = false;
        garment.showCustomerPreviewCard = false;

        this.$set(this.garments, oldGarmentIndex, garment);
      },

      viewForm(param) {
        this.ReviewLockParam = {
          openModal: true,
          action: 'viewForm',
        };
        this.garment = param;
        this.openReviewLock(param);
      },
      downloadPdf(param) {
        this.ReviewLockParam = {
          openModal: false,
          action: 'download',
        };
        this.garment = param;
        this.$nextTick(() => {
          this.openReviewLock(param);
        });
      },
      downloadExcel(param) {
        this.ReviewLockParam = {
          openModal: false,
          action: 'downloadExcel',
        };
        this.garment = param;
        this.$nextTick(() => {
          this.openReviewLock(param);
        });
      },
      lockGarmentForTimeline(garmentId) {
        this.garment = this.garments.find((g) => g.id == garmentId);
        this.lockGarment();
      },
      async submitGarment() {
        this.isSubmitPromptModalLoading = true;
        try {
          await this.curGarmentStatusList.selectUpdateStatus();
          await this.lockGarment();
        } catch (error) {
          console.error(error);
          this.isSubmitPromptModalLoading = false;
          this.$refs.submitPromptModal.close();
        }
      },
      async lockGarment() {
        this.ReviewLockParam = {
          openModal: false,
          action: 'lock',
        };
        await this.openReviewLock(this.garment);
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
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchFabricSourceInfo(garmentId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${garmentId}`
          );

          const { first, second, third } = resp.data;

          if (first) {
            if (first.isStockFabric) {
              vm.fabric.fabric_source = first.id + '#stock';
            } else {
              vm.fabric.fabric_source = first.id;
            }
            vm.fabric.fabric_unit = first.fabric_unit;
            vm.fabric.fabric_target_unit = first.fabric_target_unit;
            vm.fabric.isStockFabric = first.isStockFabric;
          } else {
            vm.fabric.fabric_source = 0;
            vm.fabric.isStockFabric = false;
          }

          if (second) {
            if (second.isStockFabric) {
              vm.fabric2.fabric_source = second.id + '#stock';
            } else {
              vm.fabric2.fabric_source = second.id;
            }
            vm.fabric2.fabric_unit = second.fabric_unit;
            vm.fabric2.fabric_image = second.fabric_image;
            vm.fabric2.fabric_collection = second.fabric_collection;
            vm.fabric2.fabric_number = second.fabric_number;
            vm.fabric2.fabric_description = second.fabric_description;
            vm.fabric2.fabric_composition = second.fabric_composition;
            vm.fabric2.fabric_length = second.fabric_length;
            vm.fabric2.fabric_target_unit = second.fabric_target_unit;
            vm.fabric2.isStockFabric = second.isStockFabric;
            vm.secondFabric = true;
          } else {
            vm.fabric2.fabric_source = 0;
            vm.fabric2.fabric_unit = 0;
            vm.fabric2.fabric_target_unit = 0;
            vm.fabric2.fabric_image = '';
            vm.fabric2.fabric_collection = '';
            vm.fabric2.fabric_number = '';
            vm.fabric2.fabric_description = '';
            vm.fabric2.fabric_composition = '';
            vm.fabric2.fabric_length = '';
            vm.fabric2.isStockFabric = false;
            vm.secondFabric = false;
          }

          if (third) {
            if (third.isStockFabric) {
              vm.fabric3.fabric_source = third.id + '#stock';
            } else {
              vm.fabric3.fabric_source = third.id;
            }
            vm.fabric3.fabric_unit = third.fabric_unit;
            vm.fabric3.fabric_image = third.fabric_image;
            vm.fabric3.fabric_collection = third.fabric_collection;
            vm.fabric3.fabric_number = third.fabric_number;
            vm.fabric3.fabric_description = third.fabric_description;
            vm.fabric3.fabric_composition = third.fabric_composition;
            vm.fabric3.fabric_length = third.fabric_length;
            vm.fabric3.fabric_target_unit = third.fabric_target_unit;
            vm.fabric3.isStockFabric = third.isStockFabric;
            vm.thirdFabric = true;
          } else {
            vm.fabric3.fabric_source = 0;
            vm.fabric3.fabric_unit = 0;
            vm.fabric3.fabric_target_unit = 0;
            vm.fabric3.fabric_image = '';
            vm.fabric3.fabric_collection = '';
            vm.fabric3.fabric_number = '';
            vm.fabric3.fabric_description = '';
            vm.fabric3.fabric_composition = '';
            vm.fabric3.fabric_length = '';
            vm.fabric3.isStockFabric = false;
            vm.thirdFabric = false;
          }
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async openReviewLock(item) {
        const vm = this;

        item = await vm.ensureCompleteFormData(item);

        await vm.handleUpdateOngoingCustomer(item.customer_id);
        if (vm.garment.garmentStatus === 'locked') {
          const manufacturerID = {
            id: '',
          };
          if (item.form && item.form.manufacturer) {
            manufacturerID.id = item.form.manufacturer.id;
          } else {
            manufacturerID.id = item.manufacturerId;
          }
          const data = await vm.getFieldsData(manufacturerID);
          vm.viewReport = data;
          vm.fields = {};
          vm.gtfsData = [];
        } else {
          const data = await vm.getFieldsData(item.form.manufacturer);
          vm.fields = data;
          const gtfs = await vm.getGTFS();
          vm.gtfsData = gtfs;
          vm.viewReport = [];
        }

        await vm.fetchFabricSourceInfo(item.id);
        vm.setFabricSourceForGarment(item);

        vm.order = {
          storeUserFirstName: item.storeUserFirstName,
        };

        vm.$nextTick(async () => {
          if (vm.ReviewLockParam.openModal) {
            setTimeout(() => {
              vm.$refs.reviewAndLock.open();
            }, 0);
          } else {
            if (vm.ReviewLockParam.action === 'download') {
              vm.$refs.downloadPdfSnack.open();
              vm.$refs.reviewAndLock.print('orderCard'); //HERE
            } else if (vm.ReviewLockParam.action === 'downloadExcel') {
              vm.$refs.downloadPdfSnack.open();
              vm.$refs.reviewAndLock.downloadExcel();
            } else if (vm.ReviewLockParam.action === 'lock') {
              await vm.$refs.reviewAndLock.setBackBookendDesign();
              await vm.$refs.reviewAndLock.setItemGI();
              await vm.$refs.reviewAndLock.setFabricAndButton();
              await vm.$refs.reviewAndLock.setItemMeasurementBasicInfo();
              await vm.$refs.reviewAndLock.setUserGeneratedFormFields();
              await vm.$refs.reviewAndLock.setBackBookendMeasurements();
              setTimeout(() => {
                vm.$refs.reviewAndLock.lockGarment('orderCard');
              }, 0);
            }
          }
        });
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
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async handleReviewAndLock(payload) {
        const vm = this;
        vm.loadingRLModal = true;
        try {
          const resp = await vm.$http.post('garment/lock-multiple', payload);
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
          vm.$emit('reviewed');
          vm.$set(vm.garment, ['garmentStatus'], 'locked');
          vm.loadingRLModal = false;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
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
      closeDownloadModal() {
        this.$refs.downloadPdfSnack.close();
      },
      async handleUpdateOngoingCustomer(customerId) {
        await this.fetchCustomerWithNoLoading({ customerId });
        await this.setAvailableMM();

        // await this.fetchGarmentType();
        // this.setGarForMeasurements(customerId);
      },
      getCountsPerStatus(statusCount) {
        this.statuses.forEach((status) => {
          status.count = statusCount[status.name.toUpperCase()];
        });
      },
      async setAvailableMM() {
        const vm = this;
        vm.hardreload = false;
        let availableMMBookend = [];
        try {
          const resp = await vm.$http.get(
            `measurement/master/garment/${vm.ongoingCustomer.id}/${vm.storeId}/${vm.garment.id}`
          );
          if (vm.garment) {
            const setData = (gCardEl) => {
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
            };

            setData(vm.garment);
          }
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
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
      async fetchSelectedFabricSources() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select/${this.storeId}`
          );
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      updateInStockFabricName(item) {
        const inStockFabric = this.fabricSourcesForGarment[0];
        if (inStockFabric && item.form && item.form.manufacturer) {
          inStockFabric.name = this.garment.form.manufacturer.showName;
        }
      },
      setFabricSourceForGarment(item) {
        this.fabricSourcesForGarment = _.cloneDeep(this.fabricSources);
        if (!item.hasManufacturerFabrics) {
          this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
        } else {
          this.updateInStockFabricName(item);
        }
        if (!item.hasCMTFabrics) {
          this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
        }
        if (item.hasManufacturerOrderedFabrics) {
          let stockFabricSources = this.fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
          let nonStockFabricSources = this.fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
          let manuFabricSources = _.cloneDeep(this.manufacturerFabricSources);
          manuFabricSources = manuFabricSources.filter(
            (el) => el.manu.id == item.form.manufacturer.id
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
      },
      async getManufacturers() {
        const vm = this;
        try {
          const [resp, respShows] = await Promise.all([
            vm.$http.get(`/manufacturers?storeId=${vm.storeId}`),
            vm.$http.get(`/manufacturers/show/${vm.storeId}`),
          ]);

          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id == manu.id
            );
            manu.active = manuShow ? manuShow.isShow : true;
            if (manu.displayName && manu.displayName.length) {
              const match = manu.displayName.find(
                (el) => el.storeId === vm.storeId
              );
              manu.showName = match?.displayName || manu.name;
            } else {
              manu.showName = manu.name;
            }
          });

          vm.manufacturers = resp.data.filter((manu) => manu.active);
        } catch (error) {
          console.error('Failed to load manufacturers:', error);
          const obj = {
            message:
              error.response?.statusText || 'Failed to load manufacturers',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.manufacturers = [];
        }
      },
      async getGarmentTypes() {
        const vm = this;
        try {
          // OPTIMIZED: Use new /garment-types/names endpoint (10x faster, 90% smaller payload)
          // Only fetches id and name (all we need for the filter dropdown)
          const resp = await this.$http.get('/garment-types/names');

          if (!resp.data || !Array.isArray(resp.data)) {
            throw new Error(
              'Invalid response format from garment-types endpoint'
            );
          }

          this.garmentTypes = resp.data;
        } catch (error) {
          console.error('Failed to load garment types:', error);
          const obj = {
            message:
              error.response?.statusText || 'Failed to load garment types',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          this.garmentTypes = [];
        }
      },
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      press(item, curState) {
        if (curState || this.lookupMode) {
          return;
        }
        this.curGarment = item;
        this.longPressed = false;
        this.orderGarmentsSelected = false;

        this.longPressedTimer = setTimeout(() => {
          this.longPressed = true;
        }, LONG_TAP_TIMEOUT);
      },
      release(isMobile = false) {
        if (!this.curGarment) {
          return;
        }
        if (this.longPressed) {
          this.orderGarmentsSelected = true;
          this.selectedGarments = this.garments.filter((garment) => {
            return (
              (isMobile || garment !== this.curGarment) &&
              garment.order.id == this.curGarment.order.id
            );
          });
          this.checkLookup(this.curGarment);
        }
        this.curGarment = null;
        this.longPressed = false;
        clearTimeout(this.longPressedTimer);
      },
      blur() {
        this.curGarment = null;
        this.longPressed = false;
        this.orderGarmentsSelected = false;
        clearTimeout(this.longPressedTimer);
      },
      handleHeaderSelectAllClick() {
        if (this.selectedGarments.length > 0) {
          this.selectedGarments = [];
        } else {
          this.selectedGarments = [...this.garments];
        }
      },
      async lookup(item) {
        if (this.lookupMode) {
          return;
        }
        const wrapper = this.$refs.dataTable.$el.children[0];
        if (wrapper) {
          wrapper.scrollTop = 0;
        }
        this.initingOptions = true;

        this.saveOptions();
        this.initOptions();
        this.lookupMode = true;
        this.extraOptions.orderId = item.order.id;
        this.$nextTick(() => {
          this.initingOptions = false;
          this.fetchAllOrders();
        });
      },
      cancelLookupMode() {
        if (!this.lookupMode) {
          return;
        }
        this.lookupMode = false;
        this.initingOptions = true;
        this.restoreOptions();
        this.$nextTick(() => {
          this.initingOptions = false;
          this.fetchAllOrders();
        });
      },
      async checkLookup(item) {
        const vm = this;
        try {
          const resp = await vm.$http.post('/garment/checkLookup/', {
            orderId: vm.curGarment.order.id,
          });
          if (resp.data != vm.selectedGarments.length) {
            vm.selectedCount = vm.selectedGarments.length;
            vm.totalCount = resp.data;
            vm.$refs.dialogLookup.open(item);
          }
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateExpectedByDate(date) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/update-expected-by', {
            ids,
            date,
          });

          const obj = {
            message: 'Garment Info Updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.updateSelected();
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateEstShippingDate(date) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post(
            '/garment/update-est-shipping-date',
            {
              ids,
              date,
            }
          );

          const obj = {
            message: 'Garment Info Updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.updateSelected();
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateGarmentNumber(garmentNumber) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/update-garment-number', {
            ids,
            garmentNumber,
          });

          const obj = {
            message: 'Garment Info Updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.updateSelected();
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateShipToClient(shipToClient) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/update-ship-to-client', {
            ids,
            shipToClient,
          });

          const obj = {
            message: 'Garment Info Updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.updateSelected();
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateRushStatus(rushStatus) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/update-rush-status', {
            ids,
            rushStatus,
          });

          const obj = {
            message: 'Garment Info Updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          await vm.updateSelected();
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      /**
       * Handle scroll event on the table wrapper.
       * Triggers load-more when within 400px of the bottom.
       */
      _onTableScroll(e) {
        const el = e.target;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 400) {
          this.handleInfiniteScroll();
        }
      },
      handleInfiniteScroll() {
        if (this.isLoading || this.isScrollLoading || this.bAppend) return;
        if (this.garments.length >= this.total) return;
        if (this.lookupMode || this.initingOptions) return;

        this.fetchAllOrders(true);
      },
      async updateSelected() {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/get-selected', {
            ids,
            dateFormat: vm.resolvedDateFormat,
          });

          // Use replaceGarment() which already has all the proper logic for attribute preservation
          // and property computation
          resp.data.forEach((garment) => {
            vm.replaceGarment(garment);
          });

          // Clear selection after update
          vm.selectedGarments = [];
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async lockSelectedGarment(status) {
        const vm = this;
        vm.isLockLoading = true;
        const lockGarmentIds = this.selectedGarments.map(
          (garment) => garment.id
        );
        try {
          await this.$http.post(`garment/lock-multiple`, {
            custId: vm.ongoingCustomer?.id || -1,
            storeId: vm.storeId,
            garments: lockGarmentIds,
            createdBy: vm.$auth.user.picture,
          });

          if (status) {
            await this.$http.put('/garment/update', {
              ids: lockGarmentIds,
              note: '',
              status: status.name,
              statusId: status.id || 0,
              createdBy: this.$auth.user.picture,
              submittedUser: this.$auth.user.sub,
            });
          }
          const obj = {
            message: 'Selected garments have been locked',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          console.error(error);
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.isLockLoading = false;
        vm.$refs.lockPromptModal.close();
        vm.updateSelected();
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
      saveFilter() {
        this.$refs.dialogAddFilter.open(this.extraOptions);
      },
      applyFilter(filter) {
        try {
          const extraOptions = JSON.parse(filter);
          this.selectedStatuses = extraOptions.statuses;
          this.curManufacturer = extraOptions.manuId;
          this.curGarmentType = extraOptions.garmentType;
          this.curFabricSource = extraOptions.fabricSourceId;
          this.selectedUserId = extraOptions.userId;
          this.curTag = extraOptions.tagId;
          this.curLocation = extraOptions.locationId;
          this.dates = extraOptions.dates;
          this.dates1 = extraOptions.dates1;
          this.selected = extraOptions.selected;
          this.search = extraOptions.search;
        } catch (error) {
          console.log(error);
        }
      },
      async updateGarmentMfrRef(item, mfrRef) {
        try {
          const { garmentId } = item;
          await this.$http.put(`garment/portal/mfr/${garmentId}`, { mfrRef });

          const successObj = {
            message: 'Mfr Ref # updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateGarmentOrderConfirmNumber(item, orderConfirmNumber) {
        try {
          const { garmentId } = item;
          await this.$http.put(
            `garment/update-order-confirm-number/${garmentId}`,
            {
              orderConfirmNumber,
            }
          );

          const successObj = {
            message: 'Order Conf. # updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateGarmentOrderConfirmDate(item, orderConfirmDate) {
        try {
          const { garmentId } = item;
          await this.$http.put(
            `garment/update-order-confirm-date/${garmentId}`,
            {
              orderConfirmDate,
            }
          );

          const successObj = {
            message: 'Order Conf. Date updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateGarmentExpectedBy(item, expectedBy) {
        try {
          const { garmentId } = item;
          await this.$http.post(`garment/update-expected-by`, {
            ids: [garmentId],
            date: expectedBy,
          });

          const successObj = {
            message: 'Cust. Need By Date updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateRetNeedByDate(item, retNeedByDate) {
        try {
          const { garmentId } = item;
          await this.$http.post(`garment/update-ret-need-by`, {
            ids: [garmentId],
            date: retNeedByDate,
          });

          const successObj = {
            message: 'Ret. Need By Date updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateGarmentEstShippingDate(item, estShippingDate) {
        try {
          const { garmentId } = item;
          await this.$http.post(`garment/update-est-shipping-date`, {
            ids: [garmentId],
            date: estShippingDate,
          });

          const successObj = {
            message: 'Est. Shipping Date updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async getStoreLocations() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/store-location/${this.storeId}`
          );
          this.locations = resp.data;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleAddedFilter() {
        this.getSavedFilters(this.$auth.user.sub);
        this.filterAdded = true;
      },
      isTimerStatus(item) {
        const status = (item.status || '').toUpperCase();
        return (
          status !== 'Delivered'.toUpperCase() &&
          status !== 'Shipped to Customer'.toUpperCase() &&
          status !== 'Cancelled'.toUpperCase()
        );
      },
      handleToggleTag(statusName) {
        if (this.selectedStatuses.includes(statusName)) {
          this.selectedStatuses = this.selectedStatuses.filter(
            (el) => el.name !== statusName
          );
        } else {
          this.selectedStatuses.push(statusName);
        }
      },
      handleStatusChange({ item, ref }) {
        this.garment = item;
        this.curGarmentStatusList = ref;
        this.garment.garmentStatus != 'locked'
          ? this.$refs.submitPromptModal.open()
          : ref.selectUpdateStatus();
      },
      async handleMultipleStatusChange({ items, status, note }) {
        const name = (status.name || '').toLowerCase();

        // 1. Identify if the status is one of the 3 specific triggers
        const isLockStatus =
          name === 'production' ||
          name === 'submitted' ||
          name === 'rush production';

        if (isLockStatus) {
          // 2. Check if ANY of the selected garments are currently UNLOCKED
          // Using 'locked' as the value based on your existing filter logic
          const hasUnlockedGarments = items.some(
            (g) => g.garmentStatus !== 'locked'
          );

          if (hasUnlockedGarments) {
            // Open the lock prompt and return so no snackbar or direct update fires
            this.$refs.lockPromptModal.open(status);
            return;
          }
        }

        // 3. Standard update path:
        // Fires for all other statuses OR if the 3 statuses are chosen but items are already locked
        const ids = items.map((garment) => garment.id);

        await this.$http.put('/garment/update', {
          ids,
          note: note,
          status: status.name,
          statusId: status.id || 0,
          createdBy: this.$auth.user.picture,
          submittedUser: this.$auth.user.sub,
        });

        this.$root.openSnackbar({
          message: 'Status updated',
          color: 'success',
        });

        this.updateSelected();
      },
      handleCancelGarment({ ref }) {
        this.curGarmentStatusList = ref;
        ref.selectUpdateStatus();
      },
      async cancelGarment() {},
      isPortalStatusGarment(garment) {
        if (!this.isPortalConnectedGarment(garment)) {
          return false;
        }
        const { garmentWorkflowStatusHistory } = garment;
        const hasSubmitted = garmentWorkflowStatusHistory.some(
          (el) => el.statusWorkflow.toUpperCase() === 'Submitted'.toUpperCase()
        );
        if (!hasSubmitted) {
          return false;
        }
        const shippedIndex = garmentWorkflowStatusHistory.findIndex(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
        return shippedIndex === -1;
      },
      isPortalConnectedGarment(garment) {
        const manuf = garment.form && garment.form.manufacturer;
        return manuf && manuf.portal;
      },
      isPortalLockedGarment(garment) {
        if (garment.garmentStatus !== 'locked') {
          return false;
        }
        const manufacturer = garment.form.manufacturer;
        if (garment.submittedDate && manufacturer.portal) {
          return true;
        }
        return false;
      },
      async checkFullAccess() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/full-access/${vm.storeId}`);
          vm.fullAccess = resp.data.hasFullAccess;
        } catch (error) {
          const obj = {
            message: error.response?.statusText || 'An error occurred',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .function-group {
    &.border {
      border: 1px solid #e4e4e4;
    }
    border-radius: $border-radius-root;
    padding: 6px 10px;
    margin-left: 28px;
  }
  .v-chip.status-chip.chip-filter::v-deep {
    height: 28px;
    min-width: 160px;
    display: flex;
    align-items: center;
    padding-left: 4px;
    .status-checkmark {
      margin-top: -6px;
      margin-right: 8px;
      position: relative;
      i {
        font-size: 18px;
        margin-left: 1px;
      }
      .v-input__control {
        z-index: 1;
      }
      &:after {
        content: '';
        position: absolute;
        top: 12px;
        left: 6px;
        width: 12px;
        height: 12px;
        background-color: #fff;
        border-radius: 1px;
        z-index: 0;
      }
    }
  }
  /* 1. UTILITIES & GENERAL CLASSES */
  .nowrap {
    white-space: nowrap !important;
  }
  .customer-name {
    width: max-content;
    max-width: 200px;
    word-break: break-word;
  }
  .filter-control {
    width: 200px;
    max-width: 200px;
  }
  .filters-indicator {
    height: 18px;
    width: 18px;
    border-radius: 50%;
    background: var(--v-primary-base);
    color: white;
    margin-left: 8px;
    font-size: 0.66rem;
    display: flex; // Changed from -webkit-box for modern standards
    align-items: center;
    justify-content: center;
    font-weight: 400;
  }
  /* 2. COMPONENT & INPUT OVERRIDES (Pickers, Checkboxes, etc.) */
  .v-input.v-text-field {
    background: white;
  }

  .v-picker::v-deep {
    .v-date-picker-table {
      height: auto;
      .v-btn.v-btn--active:not(:first-of-type) {
        color: inherit;
        background-color: grey !important;
        border-color: var(--v-accent-base) !important;
      }
    }
  }

  .status-check:not(.status-checkmark)::v-deep {
    .v-input--selection-controls__ripple:before {
      content: none !important;
    }
    i.mdi-checkbox-blank-outline {
      opacity: 0.5;
    }
  }

  .indet-checkbox.v-simple-checkbox::v-deep i {
    color: #b1b1b1;
  }

  .v-input--checkbox::v-deep {
    margin-top: 8px;
  }

  .hover-check:hover {
    background-color: rgba(0, 0, 0, 0.03);
  }

  .status-count {
    font-size: 0.8rem;
  }

  /* 3. MAIN TABLE LOGIC (.v-data-table + .custom-scroll) */
  .v-data-table.custom-scroll::v-deep {
    /* Group header row — match Vuetify's selector specificity or border-bottom loses */
    &.theme--light
      > .v-data-table__wrapper
      > table
      > tbody
      > tr.v-row-group__header
      > td.group-header-cell {
      background: #fbfbfb !important;
      border-bottom: thin solid rgba(0, 0, 0, 0.12) !important;
      padding: 0 12px !important;
      height: 40px !important;
      position: static !important;
      box-shadow: none !important;
    }

    /* Header & Z-Index Management */
    th {
      z-index: 6;
      white-space: nowrap;
    }

    .v-data-table-header th.sortable .v-data-table-header__icon {
      margin-left: 0;
    }

    thead:nth-of-type(2) {
      position: sticky;
      top: 36px;
      left: 0;
      right: 20px;
      height: 1px;
      z-index: 7;
    }

    /* Progress Bar */
    .v-data-table__progress {
      position: sticky;
      top: 40px;
    }

    /* Column Specifics */
    .col-garment-type {
      max-width: 122px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 500;
    }
    .col-garment-no,
    .col-mfr-ref-no {
      width: fit-content;
      white-space: nowrap;
    }

    /* Row & Cell Sizing */
    .v-data-table__wrapper {
      padding-bottom: 50px;

      table > thead > tr > th {
        white-space: nowrap;
      }
    }

    tr:not(.v-data-table__progress):not(.v-row-group__header) {
      height: 40px !important;
      td {
        height: 40px !important;
      }
    }

    tr {
      td:not(:last-child) {
        border-right: thin solid rgba(0, 0, 0, 0.058);
      }

      // Row selection checkbox column
      td:first-child,
      th:first-child {
        max-width: 36px;
        .v-input--selection-controls__ripple {
          height: 24px;
          width: 24px;
          left: -7px;
          top: -7px;
        }
        .data-table-checkbox.v-simple-checkbox .v-icon.mdi-minus-box,
        .v-data-table__checkbox.v-simple-checkbox .v-icon.mdi-minus-box {
          color: var(--v-primary-base) !important;
        }
      }

      // Expired Row Styling
      &.red-bg {
        background-color: #fff7f7;
        &:hover {
          background-color: #fff0f0 !important;
        }
      }
    }

    .expired-day {
      padding: 2px 6px;
      border-radius: $border-radius-root;
      background: var(--v-error-base);
      color: white;
      width: fit-content;
      margin: 0px auto;
      height: 26px;
      min-width: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* 4. STICKY ACTIONS COLUMN (The Right-Side Column) */
    th:last-child,
    td:last-child {
      position: sticky !important;
      right: 0;
      z-index: 2;
      box-shadow: none !important;
    }

    td:last-child {
      background-color: white !important;
    }

    tr:hover:not(.red-bg) td:last-child {
      background-color: #fbfbf8 !important;
    }

    th:last-child {
      z-index: 4;
      border-bottom: thin solid rgba(0, 0, 0, 0.12) !important;
    }

    // Shadow Pseudo-element
    th:last-child::after,
    td:last-child::after {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      left: -6px;
      width: 6px;
      pointer-events: none;
      background: linear-gradient(
        to right,
        rgba(0, 0, 0, 0),
        rgba(0, 0, 0, 0.05)
      );
    }

    // Keep sticky cell background consistent with colored rows
    tr.red-bg td:last-child {
      background-color: #fff7f7 !important;
    }
    tr.red-bg:hover td:last-child {
      background-color: #fff0f0 !important;
    }
  }
</style>
