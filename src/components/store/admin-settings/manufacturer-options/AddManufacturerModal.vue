<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    :fullscreen="$vuetify.breakpoint.mdAndDown"
    height="600"
    width="1200"
  >
    <!-- content-class="dialog-height" -->
    <!-- width="1200" -->
    <v-card class="dialog-card">
      <!-- height="640" -->
      <!-- <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="
          reset();
          resetManf();
        "
      >
        <v-icon>mdi-close</v-icon>
      </v-btn> -->

      <v-stepper v-model="formStep" style="box-shadow: none">
        <v-stepper-header>
          <v-stepper-step step="1" :complete="formStep > 1">
            {{ formStep > 1 ? manufacturerName : 'Manufacturer' }}
          </v-stepper-step>

          <v-divider></v-divider>

          <v-stepper-step :complete="formStep > 2" step="2">
            Order Forms
          </v-stepper-step>

          <v-divider></v-divider>

          <v-stepper-step :complete="formStep > 3" step="3">
            Fabric Options
          </v-stepper-step>
          <v-divider></v-divider>

          <v-stepper-step :complete="formStep > 4" step="4">
            Order Submission
          </v-stepper-step>
        </v-stepper-header>

        <div
          class="scrollable custom-scroll"
          style="height: calc(100vh - 250px)"
        >
          <v-stepper-items>
            <v-stepper-content step="1">
              <v-card-text class="scrollable custom-scroll">
                <!-- Search and sign in -->
                <!-- <v-row style="column-gap: 36px">
                  <v-col> -->
                <div
                  class="mb-3 font-weight-bold"
                  v-if="!addingOwnManufacturer"
                >
                  Which manufacturer would you like to add?
                </div>
                <div class="mb-3 font-weight-bold" v-else>
                  What is the name of the manufacturer would you like to add?
                </div>
                <div
                  v-if="showAutocomplete"
                  class="flex-grow-1 d-flex align-center"
                >
                  <v-autocomplete
                    clearable
                    style="max-width: 350px"
                    outlined
                    hide-details
                    @click:clear="resetToSearch"
                    @blur.prevent
                    v-model="manufacturerId"
                    :items="sortedArray"
                    @change="onManufacturerSelect"
                    :search-input.sync="searchInput"
                    :placeholder="
                      mfrLoading
                        ? 'Loading manufacturer list...'
                        : 'Search ' + manufacturers.length + ' manufacturers'
                    "
                    :hide-no-data="!searchInput"
                    :filter="() => true"
                    :menu-props="addingOwnManufacturer ? { value: false } : {}"
                    :autofocus="finishedLoadingMfrs"
                    item-text="name"
                    item-value="id"
                    item-disabled="isDisabled"
                    ref="selectMfr"
                    append-icon=""
                    class="mfr-search"
                    :disabled="mfrLoading"
                  >
                    <template v-slot:prepend-inner>
                      <v-progress-circular
                        v-if="!addingOwnManufacturer && mfrLoading"
                        color="grey"
                        size="15"
                        width="1"
                        class="mx-1"
                        indeterminate
                      ></v-progress-circular>

                      <v-icon v-else-if="!addingOwnManufacturer" class="ml-2">
                        mdi-magnify
                      </v-icon>
                    </template>
                    <!-- <template v-slot:append> -->
                    <!-- <div v-if="searchInput && !manufacturerName">
                        {{ displayedItemCount }} displayed
                      </div> -->
                    <!-- <div v-else-if="loading">Loading...</div> -->
                    <!-- </template> -->
                    <template v-slot:no-data>
                      <v-card
                        class="mx-auto d-flex flex-column align-center justify-center py-4"
                        elevation="0"
                        style="max-width: 300px"
                      >
                        <v-img
                          src="../../../../assets/imgs/Hand sewing-pana.png"
                          alt="No manufacturer illustration"
                          contain
                          max-height="140"
                        ></v-img>
                        <v-card-text class="pa-0 text-center">
                          Hmm... we can't seem to find that manufacturer.
                        </v-card-text>
                        <v-btn
                          primary
                          @click="onAddOwnManufacturer"
                          class="mt-2"
                        >
                          <v-icon left>mdi-plus-circle</v-icon>
                          Add Your Own
                        </v-btn>
                      </v-card>
                    </template>
                    <template v-slot:item="data">
                      <v-list dense class="py-0 w-100">
                        <v-list-item class="px-0 d-flex align-center">
                          <v-list-item-content>
                            <v-list-item-title
                              class="justify-space-between d-flex align-center"
                            >
                              {{ data.item.name }}
                            </v-list-item-title>
                          </v-list-item-content>
                          <v-chip
                            x-small
                            label
                            class="mr-n1"
                            v-if="
                              existingVerifiedManufacturer.includes(
                                data.item.name
                              )
                            "
                          >
                            Already Added
                          </v-chip>
                        </v-list-item>
                      </v-list>
                    </template>
                  </v-autocomplete>
                  <v-card-text
                    v-if="addingOwnManufacturer"
                    class="ml-4 notice-info d-flex align-center py-2 px-3"
                    style="max-width: 400px"
                  >
                    <v-icon class="mr-2 mt-0" size="17">
                      mdi-information-outline
                    </v-icon>
                    <div class="notice-info-text">
                      You are adding your own manufacturer. Please make sure the
                      spelling is correct.
                    </div>
                    <!-- <a @click="resetToSearch" class="underline">
                      Search instead.
                    </a> -->
                  </v-card-text>
                  <div
                    v-if="addingOwnManufacturer && similarManufacturer"
                    class="mt-4 pa-4 d-flex justify-space-between"
                    style="
                      border-radius: 4px;
                      background: #00000012;
                      max-width: 400px;
                    "
                  >
                    <span>
                      Are you trying to add
                      <strong>{{ similarManufacturer.name }}</strong>
                      <span>?</span>
                    </span>
                    <v-btn
                      small
                      color="primary"
                      class="ml-4 px-6"
                      @click="selectSimilarManufacturer"
                    >
                      Yes
                    </v-btn>
                  </div>
                </div>
                <div v-else class="d-flex align-center flex-grow-1">
                  <span class="subtitle-1">{{ manufacturerName }}</span>
                  <v-icon
                    small
                    class="ml-2"
                    style="cursor: pointer"
                    @click="editManufacturer"
                  >
                    mdi-pencil
                  </v-icon>
                  <div v-if="orderFormType" class="ml-3">
                    {{ orderFormType }}
                  </div>
                </div>
                <v-slide-y-transition>
                  <div
                    v-if="orderFormType"
                    class="notice-info notice-info-text d-flex align-start py-2 px-3 mt-4"
                    style="max-width: fit-content"
                  >
                    <!-- style="max-width: 450px; left: 436px; top: 12px" -->
                    <v-icon class="mr-2" size="20">
                      {{
                        orderFormType === 'Preloaded Custom Forms'
                          ? 'mdi-file-check-outline'
                          : orderFormType === 'Managed Forms'
                          ? 'mdi-file-lock-outline'
                          : 'mdi-file-outline'
                      }}
                    </v-icon>
                    <!-- {{ orderFormType }} -->
                    <div v-if="orderFormType === 'Preloaded Custom Forms'">
                      <!-- <div class="font-weight-bold">Preloaded Forms</div> -->

                      We'll provide you with a set of order forms specifically
                      for
                      {{ manufacturerName }}, which you can customize to meet
                      your needs.
                    </div>
                    <div v-else-if="orderFormType === 'Managed Forms'">
                      <!-- <div class="font-weight-bold">Managed Forms</div> -->

                      We'll provide you with a fixed set of order forms
                      specifically for {{ manufacturerName }}.
                    </div>
                    <div v-else-if="orderFormType === 'Default Forms'">
                      <!-- <div class="font-weight-bold">Basic Order Forms</div> -->
                      We'll provide you with a set of basic, customizable order
                      forms for suits and shirts to get started.
                    </div>
                  </div>
                </v-slide-y-transition>
                <!-- </v-col> -->
                <!-- <v-slide-y-reverse-transition>
                    <v-col v-if="manufacturerName" class="relative"
                      > -->
                <!-- Conditional API Validation -->
                <!-- <v-card class="auth-card absolute mt-2" outlined>
                        <v-card-text class="px-4">
                          <div class="mb-3">
                            <div class="font-weight-bold success--text">
                              <v-icon
                                color="success"
                                size="20"
                                class="mr-2"
                                style="margin-top: -3px"
                                >mdi-lock</v-icon
                              >Account Validation Required
                            </div>
                            <div class="mt-1">
                              Please enter your portal credentials provided by
                              {{ manufacturerName }}
                            </div>
                          </div>
                          <div class="d-flex align-center mt-4">
                            <v-text-field
                              outlined
                              style="max-width: 167px"
                              label="Username"
                            ></v-text-field>
                            <v-text-field
                              class="ml-4"
                              outlined
                              style="max-width: 167px"
                              label="Password"
                            ></v-text-field>
                          </div>
                          <v-btn dark elevation="0" color="success" class="mt-4"
                            >Validate</v-btn
                          >
                        </v-card-text>
                      </v-card> -->
                <!-- <v-card class="auth-card absolute mt-2" outlined>
                        <v-card-text>
                          <div class="mb-3">
                            <div class="font-weight-bold success--text">
                              <v-icon
                                color="success"
                                size="20"
                                class="mr-2"
                                style="margin-top: -3px"
                                >mdi-connection</v-icon
                              >API Connection
                            </div>
                            <div class="mt-1">
                              {{ manufacturerName }} is connected to MTMPRO
                              using an API connection. Additional information
                              may be required from the manufacturer to finalize
                              this process. Please continue adding the
                              manufacturer, and contact support for final
                              verification.
                            </div>
                          </div>
                        </v-card-text>
                      </v-card>
                    </v-col></v-slide-y-reverse-transition
                  > -->
                <!-- </v-row> -->
                <!-- Custom Name -->
                <div class="mt-10 mb-3 d-flex align-center font-weight-bold">
                  Would you like to give&nbsp;
                  <i>{{ manufacturerName }}</i>
                  &nbsp;a custom name in the system?
                  <v-tooltip bottom max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon v-on="on" size="18" class="ml-2" color="grey">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>
                      <p>
                        This is helpful if you need additional discretion for
                        your employees and customers, or if the manufacturer's
                        name is too long to display throughout the system.
                      </p>
                      <p>This setting can be changed any time.</p>
                    </span>
                  </v-tooltip>
                </div>
                <div>
                  <v-text-field
                    v-model="customName"
                    outlined
                    style="max-width: 350px"
                    hide-details
                    placeholder="Custom Name (Optional)"
                    ref="customName"
                  ></v-text-field>
                  <v-card-text
                    v-if="isDuplicateName"
                    style="max-width: 350px"
                    class="explainer notice-error error--text mt-4"
                  >
                    You are already using this custom name for another
                    manufacturer.
                  </v-card-text>
                </div>
                <!-- Custom Name -->
                <div class="mt-10 mb-3 font-weight-bold">
                  Would you like to automatically generate an order number for
                  each garment?
                </div>
                <div>
                  <v-switch
                    dense
                    inset
                    color="primary"
                    label="Use automatic numbering"
                    v-model="automaticNumbering"
                  ></v-switch>
                </div>
                <div v-if="automaticNumbering" class="d-flex">
                  <v-text-field
                    outlined
                    v-model="prefix"
                    style="max-width: 350px"
                    hide-details
                    placeholder="Order Number Prefix (Optional)"
                    ref="prefix"
                  ></v-text-field>
                  <v-tooltip bottom max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon v-on="on" size="18" class="ml-2" color="grey">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>
                      <p>
                        The prefix will be placed before all order numbers for
                        this manufacturer. For example if you enter "ABC", your
                        order numbers will read "ABC-0001" etc.
                      </p>
                      <p>This setting can be changed any time.</p>
                    </span>
                  </v-tooltip>
                </div>
              </v-card-text>
            </v-stepper-content>
            <v-stepper-content step="2">
              <v-card-text
                v-if="!isVerified && !hasPreloadCustomForm"
                id="add-garments"
              >
                <div class="font-weight-bold">
                  Which order forms would you like to add and customize for
                  {{ manufacturerName }}?
                </div>

                <v-card-text
                  class="notice-info notice-info-text relative d-flex mt-3 mb-3 px-4 py-3"
                  style="overflow: hidden"
                >
                  <v-icon class="mr-2 mt-0" size="17">
                    mdi-information-outline
                  </v-icon>
                  <!-- <v-progress-circular
                      color="notice"
                      size="24"
                      width="3"
                      :value="progressValue"
                    ></v-progress-circular>
                     -->

                  <div class="notice-info-text">
                    Add up to 5 garment forms to get started. Additional forms
                    can be added later.
                  </div>
                  <!-- <div class="d-flex ml-auto">
                      <strong>
                        {{ selectedCount }}/{{ maxSelectable }} selected
                      </strong>
                    </div> -->

                  <v-progress-linear
                    :value="progressValue"
                    height="3"
                    color="#4b6e9e"
                    stream
                    class="absolute"
                    style="bottom: 0; left: 0; right: 0"
                  />
                </v-card-text>
              </v-card-text>
              <v-card-text class="pt-2 pb-10" v-else id="preloaded">
                Let us save you some time... MTMPRO will automatically load all
                of the necessary order forms for {{ manufacturerName }}. Click
                'Next' to continue.
                <div>
                  <img
                    src="/timer.webp"
                    class="mt-8"
                    style="height: 250px; width: auto"
                  />
                </div>
              </v-card-text>
              <v-card-text>
                <v-row
                  v-if="!isVerified && !hasPreloadCustomForm"
                  class="ml-n6"
                >
                  <v-col
                    v-for="(column, columnIndex) in garmentArray"
                    :key="columnIndex"
                    class="py-0 col-break"
                  >
                    <div class="mt-n8">
                      <div
                        v-for="(gt, index) in column"
                        :key="index"
                        class="py-0"
                      >
                        <div class="garment-item d-inline-block" v-if="gt">
                          <template v-if="gt.separator">
                            <v-card-subtitle class="caps px-0 pt-6 pb-2">
                              {{ gt.name }}
                            </v-card-subtitle>
                          </template>
                          <template v-else>
                            <v-checkbox
                              v-if="alreadyExist(gt)"
                              dense
                              v-model="selected"
                              :label="gt.name"
                              :disabled="!manufacturerId || alreadyExist(gt)"
                              hide-details
                              color="primary"
                            ></v-checkbox>
                            <v-checkbox
                              v-else
                              dense
                              v-model="garmentTypeId"
                              :value="gt.id"
                              :label="gt.name"
                              hide-details
                              color="primary"
                              :disabled="checkboxDisabled(gt)"
                            ></v-checkbox>
                          </template>
                        </div>
                      </div>
                    </div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-stepper-content>
            <v-stepper-content step="3">
              <v-card-text>
                <div class="mb-4 font-weight-bold">
                  How do you source fabric for
                  {{ manufacturerName }}? Select all that apply.
                </div>
                <!-- Mfr Provided -->
                <v-card
                  class="d-flex flex-row mb-6 py-5 px-6 hover-card-outline"
                >
                  <div
                    @click="hasManufacturerFabrics = !hasManufacturerFabrics"
                    class="d-flex align-start cursor-pointer"
                  >
                    <v-switch
                      @click.native.stop
                      v-model="hasManufacturerFabrics"
                      inset
                      dense
                      hide-details
                      class="mt-1 pt-0"
                      color="primary"
                    ></v-switch>
                    <div class="d-flex flex-column">
                      <div class="font-weight-bold mt-1 mb-1">
                        {{ manufacturerName }} provides their own fabric
                        collections
                      </div>
                      <div class="grey--text text--darken-2">
                        {{ manufacturerName }} provides fabrics books or swatch
                        cards to choose from. This is common with many shirt
                        makers and large manufacturers.
                      </div>
                    </div>
                    <!-- <div
                      class="d-flex align-start py-2 px-3 mt-2"
                      style="background: #f7f7f7; border-radius: 7px"
                    >
                      <v-icon
                        size="17"
                        class="mr-2"
                        color="grey darken-1"
                        style="margin-top: 4px"
                        >mdi-information-outline</v-icon
                      >
                      <div>
                        MTMPRO will let {{ manufacturerName }} know that they
                        supply the fabric.
                      </div>
                    </div> -->
                  </div>
                </v-card>
                <!-- Mfr Ordered -->
                <v-card class="mb-6 py-5 px-6 hover-card-outline">
                  <div
                    @click="
                      hasManufacturerOrderedFabrics =
                        !hasManufacturerOrderedFabrics
                    "
                    class="d-flex align-start cursor-pointer"
                  >
                    <v-switch
                      v-model="hasManufacturerOrderedFabrics"
                      inset
                      dense
                      hide-details
                      class="mt-1 pt-0"
                      color="primary"
                      @click.native.stop
                    ></v-switch>
                    <div class="d-flex flex-column">
                      <div class="font-weight-bold mb-1">
                        {{ manufacturerName }} orders fabric for you
                      </div>
                      <div class="grey--text text--darken-2">
                        {{ manufacturerName }} orders fabrics on your behalf
                        from third-party mills and fabric distributors.
                      </div>
                    </div>
                  </div>
                  <!-- <div
                      class="d-flex align-start py-2 px-3 mt-2"
                      style="background: #f7f7f7; border-radius: 7px"
                    >
                      <v-icon
                        size="17"
                        class="mr-2"
                        color="grey darken-1"
                        style="margin-top: 4px"
                        >mdi-information-outline</v-icon
                      >
                      <div>
                        MTMPRO will instruct {{ manufacturerName }} to order the
                        fabric for you.
                      </div>
                    </div> -->
                  <v-slide-y-reverse-transition>
                    <div
                      v-if="hasManufacturerOrderedFabrics"
                      class="mt-6"
                      style="margin-left: 50px"
                    >
                      <div class="font-weight-bold">
                        Which suppliers does {{ manufacturerName }} order from?
                      </div>
                      <!-- replace with ManageManufacturerFabrics.vue line 134 -->
                      <v-list
                        v-if="manuFabrics.length"
                        class="pt-4 pb-2"
                        max-width="250"
                        dense
                      >
                        <v-list-item
                          v-for="(fab, i) in manuFabrics"
                          :key="fab.id"
                          class="pl-0"
                        >
                          <v-list-item-content class="d-flex flex-row py-0">
                            <div style="max-width: fit-content">
                              {{ fab.name }}
                            </div>
                            <div class="ml-auto" style="max-width: fit-content">
                              <!-- <v-btn icon color="primary" @click="handleClickEdit(fab)">
                                  <v-icon size="15">mdi-pencil-outline</v-icon>
                                </v-btn> -->
                              <v-btn
                                icon
                                color="error"
                                @click="removeFabricSource(i)"
                              >
                                <v-icon size="15">mdi-trash-can-outline</v-icon>
                              </v-btn>
                            </div>
                          </v-list-item-content>
                        </v-list-item>
                      </v-list>
                      <div class="mt-3" style="max-width: 220px">
                        <v-form
                          ref="form"
                          autocomplete="off"
                          v-model="valid"
                          lazy-validation
                        >
                          <v-autocomplete
                            :items="sortedFabrics"
                            item-text="name"
                            item-value="id"
                            placeholder="Search fabric suppliers"
                            v-model="fabricSourceId"
                            outlined
                            @keydown.enter.prevent="handleEnter"
                            @change="selectFabricSource"
                            :search-input.sync="searchInput1"
                            prepend-inner-icon="mdi-magnify"
                            :hide-no-data="!searchInput1"
                            tabindex="1"
                            append-icon=""
                            ref="fabricSourceInput"
                            :rules="[
                              () =>
                                !fabricSourceAlreadyExisting ||
                                'This fabric supplier has already been added',
                            ]"
                            autofocus
                          >
                            <template v-slot:no-data>
                              <v-list dense class="py-0">
                                <v-list-item>
                                  <v-list-item-content>
                                    <v-list-item-title
                                      style="
                                        display: flex;
                                        align-items: center;
                                        gap: 16px;
                                      "
                                    >
                                      <div>Fabric supplier not found.</div>
                                    </v-list-item-title>
                                  </v-list-item-content>
                                </v-list-item>
                              </v-list>
                            </template>
                          </v-autocomplete>
                        </v-form>
                      </div>
                    </div>
                  </v-slide-y-reverse-transition>
                </v-card>

                <!-- CMT Switch -->
                <v-card class="py-5 px-6 hover-card-outline">
                  <div
                    @click="hasCMTFabrics = !hasCMTFabrics"
                    class="d-flex align-start cursor-pointer"
                  >
                    <v-switch
                      @click.native.stop
                      v-model="hasCMTFabrics"
                      inset
                      dense
                      hide-details
                      class="mt-1 pt-0"
                      color="primary "
                    ></v-switch>
                    <div class="d-flex flex-column cursor-pointer">
                      <div class="font-weight-bold mb-1">
                        You order fabric directly from fabric suppliers using
                        purchase orders
                      </div>
                      <div class="grey--text text--darken-2">
                        You send purchase orders to your mills and fabric
                        distributors to be shipped to {{ manufacturerName }} for
                        CMT production.
                      </div>
                    </div>
                    <!-- <div
                      class="d-flex align-start py-2 px-3 mt-2"
                      style="background: #f7f7f7; border-radius: 7px"
                    >
                      <v-icon
                        size="17"
                        class="mr-2"
                        color="grey darken-1"
                        style="margin-top: 4px"
                        >mdi-information-outline</v-icon
                      >
                      <div>
                        MTMPRO will display a list of CMT fabric providers to
                        choose from, and can order the fabric for you.
                      </div>
                    </div> -->
                  </div>
                  <v-slide-y-reverse-transition>
                    <div
                      v-if="hasCMTFabrics && isPOEnabled"
                      class="mt-6 mb-8 ml-10"
                      style="margin-left: 50px"
                    >
                      <div class="font-weight-bold">
                        Where should fabrics for {{ manufacturerName }} be
                        shipped? This is typically the manufacturer address.
                      </div>
                      <!-- replace with ManageManufacturerFabrics.vue line 134 -->
                      <div class="mt-3" style="max-width: 400px">
                        <v-form ref="form" autocomplete="off" lazy-validation>
                          <v-textarea
                            v-model="shippingAddress"
                            outlined
                            placeholder="Shipping address"
                            hide-details
                            autofocus
                          />
                        </v-form>
                      </div>
                    </div>
                  </v-slide-y-reverse-transition>
                </v-card>
              </v-card-text>
            </v-stepper-content>
            <v-stepper-content step="4" v-if="manufacturer">
              <v-form ref="step4Form" lazy-validation>
                <v-row v-if="isConnectedToPortal">
                  <v-col class="col-md-12">
                    <v-card flat class="mt-2 mx-6">
                      <v-card-text
                        class="pl-5 notice-info notice-info-text d-flex flex-row"
                      >
                        <div>
                          <v-icon size="42" class="mt-1 mr-4">
                            mdi-lan-pending
                          </v-icon>
                        </div>
                        <div>
                          <div class="font-weight-bold">
                            Direct Manufacturer Integration
                          </div>
                          <div>
                            <ul>
                              <li>
                                All orders will automatically be sent directly
                                to the manufacturer when they are submitted
                                through MTMPRO.
                              </li>
                              <li>
                                Sending orders by email to the manufacturer is
                                not required, but is suggested as a backup
                                method of communication.
                              </li>
                            </ul>
                          </div>
                        </div>
                      </v-card-text>
                    </v-card>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col class="col-md-5">
                    <v-card-title class="pt-6 pb-2">
                      Recipient Email
                    </v-card-title>
                    <v-card-text class="pt-0 pb-10">
                      <div class="mb-4">
                        Enter the email addresses that should receive
                        {{ manufacturerName }} orders submitted through MTMPRO.
                      </div>
                      <div class="grey--text text--darken-2 d-flex align-start">
                        <v-icon size="18" class="mt-1 mr-2">
                          mdi-information-outline
                        </v-icon>
                        <div>
                          We recommend including your operations team and any
                          relevant manufacturer contacts to ensure smooth order
                          processing.
                        </div>
                      </div>
                    </v-card-text>
                  </v-col>
                  <v-col class="col-md-7">
                    <v-card-text class="pt-8 pb-10" style="margin-top: 2px">
                      <form autocomplete="off">
                        <v-text-field
                          outlined
                          :disabled="manufacturer.isSetByGlobalAdmin"
                          :readonly="manufacturer.isSetByGlobalAdmin"
                          v-model="manufacturer.fixedMail"
                          @input.native="
                            manufacturer.fixedMail = ($event.target.value || '')
                              .replace(/\s+/g, '')
                              .trim()
                          "
                          placeholder="orders@example.com"
                          v-on:keydown.enter.prevent
                          :rules="[
                            (v) => !!v || 'Email is required',
                            rules.email,
                          ]"
                          validate-on-blur
                          style="width: 250px"
                          prepend-inner-icon="mdi-email"
                          clearable
                          autofocus
                        >
                          <template v-slot:append>
                            <v-tooltip bottom max-width="200">
                              <template
                                v-slot:activator="{ on }"
                                v-if="manufacturer.isSetByGlobalAdmin"
                              >
                                <v-icon
                                  v-on="on"
                                  size="18"
                                  color="grey"
                                  style="margin-top: 1px; cursor: pointer"
                                >
                                  mdi-info-circle-outline
                                </v-icon>
                              </template>
                              <span>
                                This is the default email address for
                                {{ manufacturerName }}
                                and cannot be changed
                              </span>
                            </v-tooltip>
                          </template>
                        </v-text-field>
                        <div
                          v-for="(email, indexE) in manufacturer.emails"
                          :key="email + indexE"
                          class="d-flex align-start"
                        >
                          <v-text-field
                            :autofocus="
                              indexE === manufacturer.emails.length - 1 &&
                              addNewEmail
                            "
                            outlined
                            v-on:keydown.enter.prevent
                            v-model="email.email"
                            @input.native="
                              email.email = ($event.target.value || '')
                                .replace(/\s+/g, '')
                                .trim()
                            "
                            class="mt-n1 primary--text"
                            placeholder="cc@example.com"
                            :rules="[
                              (v) => !!v || 'Email is required',
                              rules.email,
                            ]"
                            validate-on-blur
                            style="max-width: 250px"
                            prepend-inner-icon="mdi-email"
                            clearable
                          />
                          <v-btn
                            class="mt-1 ml-2"
                            icon
                            small
                            color="error"
                            @click="deleteEmailField(indexE)"
                          >
                            <v-icon size="15">mdi-trash-can-outline</v-icon>
                          </v-btn>
                        </div>
                      </form>
                      <v-btn
                        elevation="1"
                        @click="addEmailField()"
                        class="mt-n2"
                      >
                        <v-icon size="17" left class="mr-2">mdi-plus</v-icon>
                        CC Additional Recipient
                      </v-btn>
                    </v-card-text>
                  </v-col>
                </v-row>
                <v-divider class="ml-6"></v-divider>
                <v-row class="pt-5 pb-7">
                  <v-col class="col-md-5">
                    <v-card-title class="pt-6 pb-2">Reply Email</v-card-title>
                    <v-card-text class="pt-0 pb-10">
                      <div class="mb-3">
                        Enter the reply-to email address for your outgoing
                        orders.
                      </div>
                      Please note: This setting applies globally to all
                      manufacturers in MTMPRO.
                    </v-card-text>
                  </v-col>
                  <v-col class="col-md-7">
                    <v-card-text class="pt-8 pb-10">
                      <form
                        autocomplete="v-input--selection-controls__inputoff"
                      >
                        <v-text-field
                          v-model="replyEmail"
                          style="width: 250px !important"
                          outlined
                          name="name"
                          placeholder="reply@mycompany.com"
                          :rules="[
                            (v) => !!v || 'Email is required',
                            rules.email,
                          ]"
                          validate-on-blur
                          v-on:keydown.enter.prevent
                          prepend-inner-icon="mdi-email"
                        ></v-text-field>
                      </form>
                    </v-card-text>
                  </v-col>
                </v-row>
              </v-form>
            </v-stepper-content>
          </v-stepper-items>
        </div>
      </v-stepper>

      <!-- Loader Overlay -->
      <div
        v-if="addingManufacturer"
        class="dialog-loader-overlay d-flex flex-column align-center justify-center"
      >
        <v-progress-circular
          indeterminate
          color="primary lighten-2"
          size="40"
          width="2"
          class="mb-2"
        ></v-progress-circular>

        <v-card-title class="text-center">
          Hang tight — we're adding your manufacturer
        </v-card-title>
        <v-card-text class="grey--text text-center">
          <transition name="slide-y-reverse-transition" mode="out-in">
            <div :key="loadingTextIndex">
              {{ currentLoadingText }}
            </div>
          </transition>
        </v-card-text>
      </div>

      <v-card-actions v-if="!addingManufacturer" class="py-5" style="bottom: 0">
        <div v-if="formStep === 1">
          <v-btn
            color="primary"
            :disabled="
              manufacturerId == null ||
              manufacturerId == '' ||
              manfAlreadyExist ||
              isDuplicateName
            "
            @click="formStep = 2"
            class="mr-2"
            large
          >
            <!-- :disabled="garmentTypes.length && !loading && (manufacturerId != null)" -->
            Next
            <v-icon right>mdi-arrow-right</v-icon>
          </v-btn>
          <v-btn
            text
            @click="
              reset();
              resetManf();
            "
          >
            Cancel
          </v-btn>
        </div>
        <div v-else-if="formStep === 2">
          <v-btn
            color="primary"
            @click="formStep = 3"
            class="mr-2"
            :disabled="
              !manufacturerId ||
              (!isVerified && !hasPreloadCustomForm && !garmentTypeId.length)
            "
            large
          >
            <!--  ||
              !isMfrLimited -->
            Next
            <v-icon right>mdi-arrow-right</v-icon>
          </v-btn>
          <v-btn text @click="formStep = 1">Go Back</v-btn>
        </div>
        <div v-else-if="formStep === 3">
          <v-btn
            :disabled="!hasFabricOptionAvailable"
            color="primary"
            @click="formStep = 4"
            class="mr-2"
            large
          >
            Next
            <v-icon right>mdi-arrow-right</v-icon>
          </v-btn>
          <v-btn text @click="formStep = 2">Go Back</v-btn>
        </div>
        <div v-else-if="formStep === 4">
          <v-btn
            :loading="addingManufacturer"
            color="success"
            dark
            class="mr-2"
            @click="handleAddManufacturer"
            large
          >
            Save & Finish
          </v-btn>
          <v-btn text @click="formStep = 3">Go Back</v-btn>
        </div>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import Axios from 'axios';
  import { formInputRules } from '@/utils/utils.js';
  export default {
    props: {
      activator: String,
      existingforms: {
        type: Array,
      },
      storeManufacturers: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        loadingStrings: [
          "Hang tight — we're adding your manufacturer...",
          'Measuring twice, cutting once...',
          'Pinning down the order forms...',
          'Ironing out the integrations..',
          'Custom-fitting the order flow...',
          'Tailoring your manufacturer settings...',
        ],
        loadingTextIndex: 0,
        loadingInterval: null,
        mfrLoading: false,
        formStep: 1,
        steps: 2,
        mfrSelected: false,
        dialog: false,
        manufacturers: [],
        garmentTypes: [],
        manufacturerId: null,
        storeIds: [],
        emailArray: [],
        addingOwnManufacturer: false,
        similarManufacturer: null,
        showAutocomplete: true,
        manufacturerName: null,
        orderFormType: null,
        garmentTypeId: [],
        creating: false,
        rules: formInputRules,
        loading: false,
        selected: true,
        searchInput: '',
        searchInput1: '',
        isGlobalAdmin: false,
        isVerified: false,
        hasPreloadCustomForm: false,
        existingVerifiedManufacturer: [],
        manfAlreadyExist: false,
        selectedManufacturer: null,
        hasCMTFabrics: false,
        hasManufacturerFabrics: false,
        hasManufacturerOrderedFabrics: false,
        automaticNumbering: true,
        addingManufacturer: false,
        customName: '',
        prefix: '',
        shippingAddress: '',
        replyEmail: '',
        manufacturer: null,
        addNewEmail: false,
        valid: false,
        fabricSourceId: null,
        fabricSources: [],
        manuFabrics: [],
        selectMfr: false,
        maxSelectable: 5,
      };
    },
    mounted() {
      // Set initial loading state to false when the component is created
      this.loading = false;
    },
    computed: {
      ...mapGetters(['storeId', 'isMfrLimited', 'isPOEnabled']),

      currentLoadingText() {
        return this.loadingStrings[this.loadingTextIndex];
      },
      selectedCount(): number {
        return Math.min(this.garmentTypeId.length, this.maxSelectable);
      },
      progressValue(): number {
        // 5 items -> 100%, 1 item -> 20%, etc.
        return this.selectedCount * (100 / this.maxSelectable);
      },
      isAtLimit(): boolean {
        return this.garmentTypeId.length >= this.maxSelectable;
      },
      //manufacturer list array
      sortedArray() {
        function compare(a, b) {
          return a.name.localeCompare(b.name);
        }

        let searchResult = [];
        if (this.searchInput) {
          const searchTerm = this.searchInput.toLowerCase();
          searchResult = this.manufacturers.filter((manufacturer) =>
            manufacturer.name.toLowerCase().includes(searchTerm)
          );
        }

        return searchResult
          .filter((el) => el.isSearchable)
          .sort(compare)
          .map((manufacturer) => ({
            ...manufacturer,
            isDisabled: this.existingVerifiedManufacturer.includes(
              manufacturer.name
            ),
          }));
      },
      popularArray() {
        return this.manufacturers
          .filter(
            (manufacturer) => manufacturer.id === 3 || manufacturer.id === 4
          )
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((manufacturer) => {
            const popMfrInfo = this.popMfrInfo[manufacturer.id];
            return {
              ...manufacturer,
              additionalText: popMfrInfo.text,
              imageUrl: popMfrInfo.imageUrl,
              pricePoint: popMfrInfo.pricePoint,
            };
          });
      },
      isDuplicateName() {
        if (this.storeManufacturers && this.storeManufacturers.length) {
          return this.storeManufacturers.some(
            (manu) => manu.showName === this.customName
          );
        }
        return false;
      },
      displayedItemCount() {
        return this.sortedArray.filter((manufacturer) =>
          this.shouldShow(manufacturer)
        ).length;
      },
      totalItemCount() {
        return this.manufacturers.length;
      },

      garmentArray() {
        const gta = this.garmentTypes;
        if (!gta.length) {
          return [];
        }

        return [
          [
            // Suits
            { separator: true, name: 'Mens Suits' },
            gta[0], // Jacket
            gta[1], // Vest
            gta[2], // Trousers

            // Shirts
            { separator: true, name: 'Men Shirts' },
            gta[3], // Shirt
            gta[49], // Short Sleeve Shirt 50
            gta[4], // Shirt Jacket 5

            //Outerwear
            { separator: true, name: 'Outerwear' },
            gta[5], // Overcoat 6
            gta[42], // Topcoat 43
            gta[7], // Leather Jacket 8
            gta[37], // Bomber Jacket 38
            gta[51], // Safari Jacket 52
            gta[41], // Raincoat 42
            gta[6], // Outerwear 7
          ],
          [
            //Womens Suits
            { separator: true, name: 'Womens Suits' },
            gta[13], // Womens Jacket
            gta[14], // Womens Vest
            gta[15], // Womens Pants
            gta[16], // Womens Skirt

            //Womens Shirts
            { separator: true, name: 'Womens Shirts' },
            gta[18], // Womens Shirt
            gta[19], // Womens Blouse
          ],
          [
            //Womens Outerwear
            { separator: true, name: 'Womens Outerwear' },
            gta[20], // Womens Overcoat
            gta[21], // Womens Outerwear

            //Womens Specialty
            { separator: true, name: 'Womens Specialty' },
            gta[17], // Womens Dress
            gta[22], // Womens Custom
          ],
          [
            //Casualwear
            { separator: true, name: 'Casualwear' },
            gta[24], // Polo
            gta[8], // Knitwear
            gta[43], // T-Shirt 44
            gta[9], // Jeans
            gta[29], // Chinos
            gta[25], // Casual Pants
            gta[30], // Shorts

            //Accessories
            { separator: true, name: 'Accessories' },
            gta[23], // Neckwear
            gta[35], // Pocket Square
            gta[11], // Gloves
            gta[12], // Hat
            gta[10], // Shoes
            gta[34], // Accessory
          ],
        ];
      },
      hasFabricOptionAvailable() {
        return (
          this.hasManufacturerFabrics ||
          this.hasManufacturerOrderedFabrics ||
          this.hasCMTFabrics
        );
      },
      isConnectedToPortal() {
        if (this.manufacturer && this.manufacturer.portal) {
          return true;
        }
        return false;
      },
      canAddManufacturer() {
        if (this.isConnectedToPortal) {
          return true;
        }
        if (
          this.replyEmail &&
          this.manufacturer &&
          this.manufacturer.fixedMail
        ) {
          return true;
        }
        return false;
      },
      fabricSourceAlreadyExisting() {
        return (
          this.fabricSourceId &&
          this.manuFabrics.some((el) => el.id == this.fabricSourceId)
        );
      },
      sortedFabrics() {
        function compare(a, b) {
          if (a.name < b.name) return -1;
          if (a.name > b.name) return 1;
          return 0;
        }
        let searchResult = [];
        if (this.searchInput1) {
          searchResult = this.fabricSources.filter((f) =>
            f.name.toLowerCase().includes(this.searchInput1.toLowerCase())
          );
        }
        return searchResult.slice(0, 4).sort(compare);
      },
    },
    methods: {
      handleEnter() {},
      checkboxDisabled(gt) {
        // Already-added garments (your existing branch) stay as-is
        if (this.alreadyExist(gt)) return true;

        // If we're at the limit, disable every *unselected* checkbox
        const isSelected = this.garmentTypeId.includes(gt.id);
        return !this.manufacturerId || (!isSelected && this.isAtLimit);
      },
      addEmailField() {
        this.manufacturer.emails.push({ id: null, email: '' });
        this.addNewEmail = true;
      },
      deleteEmailField(indexE) {
        this.manufacturer.emails.splice(indexE, 1);
      },
      removeFabricSource(index) {
        this.manuFabrics.splice(index, 1);
      },
      selectFabricSource(fabricSourceId) {
        const fs = this.fabricSources.find((el) => el.id === fabricSourceId);
        if (fs) {
          this.fabricSourceId = null;
          this.searchInput1 = '';
          this.manuFabrics.push(fs);
        }
      },
      onManufacturerSelect(value) {
        if (!value) {
          this.orderFormType = null;
          return; // <-- Skip if value is empty/cleared
        }
        this.garmentTypeId = [];
        if (this.$refs.selectMfr) {
          this.$refs.selectMfr.blur();
        }
        setTimeout(() => {
          if (this.$refs.customName) {
            this.$refs.customName.focus();
          }
        }, 1000);
      },
      shouldShow(manufacturer) {
        return !this.loading && this.matchesSearch(manufacturer);
      },
      matchesSearch(manufacturer) {
        return manufacturer.name
          .toLowerCase()
          .includes(this.searchInput.toLowerCase());
      },
      init() {
        this.formStep = 1;
        this.manufacturerId = null;
        this.manufacturerName = '';
        this.orderFormType = '';
        this.customName = '';
        this.prefix = '';
        this.searchInput = '';
        this.searchInput1 = '';
        this.hasManufacturerFabrics = false;
        this.hasManufacturerOrderedFabrics = false;
        this.hasCMTFabrics = false;
        this.addNewEmail = false;
        this.fabricSources = [];
        this.manufacturers = [];
        this.fabricSourceId = null;
        this.manuFabrics = [];
      },
      open() {
        this.dialog = true;
        this.addingManufacturer = false;
        this.init();
        this.existingforms.forEach((element) => {
          if (
            // element.manufacturer.hasManagedForms &&
            !this.existingVerifiedManufacturer.includes(
              element.manufacturer.name
            )
          ) {
            this.existingVerifiedManufacturer.push(element.manufacturer.name);
          }
        });
        this.getEmails();
        this.fetchFabricSources();
      },
      resetManf() {
        this.manufacturerId = null;
        this.manufacturerName = null;
        this.orderFormType = null;
        this.isVerified = false;
        this.hasPreloadCustomForm = false;
      },
      reset() {
        this.dialog = false;
        this.manufacturer = null;
        this.manufacturers = [];
        this.garmentTypes = [];
        this.manufacturerId = null;
        this.garmentTypeId = [];
        this.manufacturerName = null;
        this.orderFormType = null;
        this.isVerified = false;
        this.hasPreloadCustomForm = false;
        this.mfrSelected = false;
        this.searchInput = null;
        this.addingOwnManufacturer = false;
        this.similarManufacturer = null;
      },
      async createForm() {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
        let data;
        if (this.$auth.isGlobalAdmin) {
          this.isGlobalAdmin = true;
        }

        if (this.isVerified || this.hasPreloadCustomForm) {
          data = {
            hasManagedForms: this.isVerified,
            storeId: vm.storeId,
            manufacturerId: vm.manufacturerId,
            hasPreloadCustomForm: this.hasPreloadCustomForm,
          };
        } else {
          data = {
            storeId: vm.storeId,
            manufacturerId: vm.manufacturerId,
            garmentTypeId: vm.garmentTypeId,
          };
        }

        // const resp = await vm.$http.post("/forms", data, options);
        vm.creating = true;
        try {
          const resp = await vm.$http.post('/forms', data);
          const obj = {
            message: this.manufacturerName + ' order forms added',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.$emit('newForm', resp.data);
          vm.creating = false;
          vm.reset();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.reset();
          vm.creating = false;
        }
      },
      alreadyExist(gt) {
        const vm = this;
        const foundGarment = vm.existingforms.find((el) => {
          if (
            el.garmentType.id === gt.id &&
            el.manufacturer.id === vm.manufacturerId
          ) {
            return el;
          }
        });
        if (
          foundGarment &&
          foundGarment.manufacturer &&
          vm.manufacturerId === foundGarment.manufacturer.id
        ) {
          return true;
        } else {
          return false;
        }
      },
      async getEmails() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/email/${vm.storeId}`);
          if (resp.data[0] && resp.data[0].email) {
            vm.replyEmail = resp.data[0].email;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getAllEmails(param) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers/email/${vm.storeId}/${param}`
          );
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturerInfo(manufacturer) {
        // get all manufacturers
        const vm = this;
        const manu = { ...manufacturer };
        try {
          const emails = await vm.getAllEmails(manu.id);
          manu.emails = [];
          manu.carbonType = `cc`;
          for (const [i, v] of emails.entries()) {
            if (i === 0) {
              manu['fixedMail'] = v.email;
              manu['fixedMailId'] = v.id;
              manu['isSetByGlobalAdmin'] = v.isPrimary;
              manu['carbonType'] = v.carbonType;
            } else {
              manu.emails.push({ email: v.email, id: v.id });
            }
          }
        } catch (error) {
          const obj = {
            message: `${error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return manu;
      },
      async getAllStores(payload) {
        try {
          const resp = await this.$http.get(`manufacturers/stores/${payload}`);
          this.storeIds = resp.data.map((obj) => obj.store.id);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getManufEmails(storeId, param) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/email/${storeId}/${param}`
          );
          this.emails = resp.data;
          if (resp.data && resp.data.length) {
            this.emailArray[0] = resp.data[0].email;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async handleAddManufacturer() {
        if (this.$refs.step4Form) {
          const isFormValid = this.$refs.step4Form.validate();

          if (!isFormValid) {
            // The form has errors. Vuetify will paint them red and we stop the API call.
            return;
          }
        }
        const isCustom = this.manufacturerId === '__custom__';
        let actualManufacturerId = this.manufacturerId;

        this.addingManufacturer = true;

        // Start the loader text rotation (changes every 2.5 seconds)
        this.loadingTextIndex = 0;
        this.loadingInterval = setInterval(() => {
          this.loadingTextIndex =
            (this.loadingTextIndex + 1) % this.loadingStrings.length;
        }, 2500);

        if (isCustom) {
          const formData = {
            name: this.manufacturerName,
            storeId: null,
            isSearchable: true,
            isGlobal: false,
            isUserOption: 1,
            isRequiredFieldEnabled: false,
            manuStoresIds: [this.storeId],
          };
          try {
            const resp = await this.$http.post('/manufacturers', formData);
            const newMfr = resp.data;
            actualManufacturerId = newMfr.id;
          } catch (error) {
            const obj = {
              message: `${error}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
          // Reassign ID
          this.manufacturerId = actualManufacturerId;
        }

        if (this.similarManufacturer) {
          const m = this.similarManufacturer;
          const storeId = m.store?.id || null;

          await this.getManufEmails(storeId, m.id);
          await this.getAllStores(m.id);

          const payload2 = {
            email: this.emailArray,
            isRequiredFieldEnabled: m.isRequiredFieldEnabled,
            isSearchable: m.isSearchable,
            isUserOption: m.isUserOption,
            manuId: m.id,
            manuStoresIds: [...this.storeIds, this.storeId],
            portalId: m.portal?.id || null,
            shippingAddress: m.shippingAddress,
            showMeasurementType: m.showMeasurementType,
            storeId,
            tryonFittingOption: m.tryonFittingOption,
            tryonFittingType: m.tryonFittingType,
          };

          await this.$http.put(`/manufacturers/email`, payload2);
        }
        // If manufacturer is not custom, fetch its info
        let emails = this.manufacturer.emails.map((el) => el.email);
        if (!this.manufacturer.isSetByGlobalAdmin) {
          emails = [this.manufacturer.fixedMail, ...emails];
        }

        const payload = {
          manufacturerId: this.manufacturerId,
          customName: this.customName,
          automaticNumbering: this.automaticNumbering,
          prefix: this.prefix,
          formIds: this.garmentTypeId,
          hasManufacturerFabrics: this.hasManufacturerFabrics,
          hasManufacturerOrderedFabrics: this.hasManufacturerOrderedFabrics,
          hasCMTFabrics: this.hasCMTFabrics,
          emails,
          replyEmail: this.replyEmail,
          shippingAddress: this.shippingAddress,
          fabricSourceIds: this.manuFabrics.map((el) => el.id),
          hasManagedForms: this.isVerified,
          hasPreloadCustomForm: this.hasPreloadCustomForm,
        };

        this.addingManufacturer = true;
        try {
          await this.$http.post(`/stores/add-form/${this.storeId}`, payload);
          this.reset();
          this.$emit('added', payload.manufacturerId);
        } catch (error) {
          this.$root.openSnackbar({
            message: `${error}`,
            color: 'error',
          });
        }
        this.addingManufacturer = false;
        this.$router
          .push({
            query: { ...this.$route.query, mfr_added: 'true' },
          })
          .catch(() => {});
      },
      async fetchFabricSources() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/fabric-sources/store/${vm.storeId}`
          );
          resp.data.sort((fs1, fs2) => {
            if (fs1.name < fs2.name) {
              return -1;
            } else if (fs1.name > fs2.name) {
              return 1;
            }
            return 0;
          });
          vm.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async onAddOwnManufacturer() {
        const name = this.searchInput?.trim();
        if (!name) return;

        this.addingOwnManufacturer = true;
        this.manufacturerId = '__custom__';
        this.manufacturerName = name;
        this.similarManufacturer = null;

        try {
          const resp = await this.$http.get('/manufacturers?fromGlobal=1');
          const hiddenManufacturers = resp.data.filter(
            (el) => el.isSearchable === true && el.isGlobal === false
          );

          console.log('hiddenManu', hiddenManufacturers);

          const lowerSearch = name.toLowerCase();

          this.similarManufacturer = hiddenManufacturers.find((m) => {
            const mName = m.name.toLowerCase();

            return (
              mName.includes(lowerSearch) ||
              mName
                .split('')
                .some(
                  (_, index) =>
                    mName.slice(index).startsWith(lowerSearch) ||
                    mName.slice(0, index + 1).endsWith(lowerSearch)
                )
            );
          });
          console.log('similarManu', this.similarManufacturer);
        } catch (error) {
          this.$root.openSnackbar({
            message: `${error}`,
            color: 'error',
          });
        }

        const tempId = '__custom__';

        // Prevent duplicates
        const alreadyInList = this.manufacturers.find((m) => m.id === tempId);
        if (!alreadyInList) {
          this.manufacturers.push({
            id: tempId,
            name,
            isSearchable: true,
          });
        } else {
          alreadyInList.name = name;
        }

        this.manufacturerId = tempId;
        this.manufacturerName = name;

        this.$nextTick(() => {
          this.searchInput = name;

          // Focus + move cursor to end
          const input = this.$refs.selectMfr?.$refs?.input;
          if (input instanceof HTMLInputElement) {
            input.focus();
            input.setSelectionRange(name.length, name.length);
          }
        });
      },
      resetToSearch() {
        this.addingOwnManufacturer = false;
        this.manufacturerId = null;
        this.searchInput = '';
        this.selectMfr = false;
        this.orderFormType = null;

        const tempIndex = this.manufacturers.findIndex(
          (m) => m.id === '__custom__'
        );
        if (tempIndex !== -1) {
          this.manufacturers.splice(tempIndex, 1);
        }
        this.$refs.selectMfr.focus();
      },
      selectSimilarManufacturer() {
        this.manufacturers.push(this.similarManufacturer);
        this.manufacturerId = this.similarManufacturer.id;
        this.addingOwnManufacturer = false;
        this.showAutocomplete = false;

        this.$nextTick(() => {
          if (this.$refs.customName) {
            this.$refs.customName.focus();
          }
        });
      },
      editManufacturer() {
        this.showAutocomplete = true;
        const tempIndex = this.manufacturers.findIndex(
          (m) => m.id === '__custom__'
        );
        if (tempIndex !== -1) {
          this.manufacturers.splice(tempIndex, 1);
        }

        this.$nextTick(() => {
          if (this.$refs.selectMfr) {
            this.$refs.selectMfr.focus();
          }
        });
      },
      getOrderFormType(item) {
        if (item.hasPreloadCustomForm) return 'Preloaded Custom Forms';
        if (item.hasManagedForms) return 'Managed Forms';
        return 'Default Forms';
      },
    },
    watch: {
      mfrLoading(newValue, oldValue) {
        // Only trigger when loading finishes (switches from true to false)
        if (oldValue === true && newValue === false) {
          this.$nextTick(() => {
            // Accessing the Vuetify component via ref
            if (this.$refs.selectMfr) {
              // Vuetify components usually need the internal 'focus' method
              this.$refs.selectMfr.focus();
            }
          });
        }
      },
      async manufacturerId(value) {
        if (typeof value === 'number') {
          const manufacturer = this.manufacturers.filter(
            (el) => el.id === value
          );
          if (manufacturer.length > 0) {
            this.manufacturer = await this.getManufacturerInfo(manufacturer[0]);
            this.orderFormType = this.getOrderFormType(manufacturer[0]);
            this.manufacturerName = manufacturer[0].name;
            this.isVerified = manufacturer[0].hasManagedForms;
            this.hasPreloadCustomForm = manufacturer[0].hasPreloadCustomForm;
            this.shippingAddress = manufacturer[0].shippingAddress;
            this.manfAlreadyExist = this.existingVerifiedManufacturer.includes(
              this.manufacturerName
            );
          }
        } else if (value === '__custom__') {
          this.manufacturerName = this.searchInput?.trim();
          this.manufacturer = {
            id: '__custom__',
            name: this.manufacturerName,
            emails: [],
            fixedMail: '',
            isSetByGlobalAdmin: false,
          };
        } else if (value === '' && this.addingOwnManufacturer) {
          this.resetToSearch();
        } else {
          this.manufacturer = null;
          this.manufacturerName = null;
          this.isVerified = false;
          this.hasPreloadCustomForm = false;
        }
      },
      dialog: {
        async handler(open) {
          const vm = this;
          if (open) {
            vm.loading = true;
            vm.mfrLoading = true;
            const gtReq = vm.$http.get(`/garment-types`);
            const manuReq = vm.$http.get(
              `/manufacturers/new-form-manufacturers?storeId=${vm.storeId}`
            );
            Axios.all([gtReq, manuReq])
              .then(
                Axios.spread((gtResp, manuResp) => {
                  vm.manufacturers = manuResp.data;
                  vm.manufacturers.forEach((el) => {
                    if (el.displayName && el.displayName.length) {
                      el.displayName.forEach((ele) => {
                        if (ele.storeId === vm.storeId) {
                          el['showName'] = ele.displayName
                            ? ele.displayName
                            : null;
                        }
                      });
                    } else {
                      el['showName'] = el.name;
                    }
                    if (!el.showName) {
                      el.showName = el.name;
                    }
                  });
                  vm.garmentTypes = gtResp.data.filter(
                    (el) => !el.garmentTypeData
                  );
                })
              )
              .catch((errors) => {
                for (let err of errors) {
                  const obj = {
                    message: err,
                    color: 'error',
                  };
                  vm.$root.openSnackbar(obj);
                }
              })
              .finally(() => {
                vm.loading = false;
                vm.mfrLoading = false;
              });
          }
        },
      },
      garmentTypeId(newVal) {
        if (Array.isArray(newVal) && newVal.length > this.maxSelectable) {
          // Keep the first 5; feel free to change trimming logic if you prefer last 5, etc.
          this.garmentTypeId = newVal.slice(0, this.maxSelectable);
        }
      },
    },
  };
</script>
<style lang="scss" scoped>
  ::v-deep
    .v-select.v-text-field:not(.v-text-field--single-line)
    div.v-select__slot
    input {
    margin-top: 0px;
  }
  .mfr-search::v-deep {
    &.v-text-field--outlined:not(.v-input--dense):not(
        .v-textarea
      ).v-text-field--enclosed
      div.v-input__prepend-inner {
      margin-top: 12px !important;
    }
  }
  ::v-deep .v-stepper__content {
    padding: 12px 24px 12px 24px;
  }
  // a
  //   ::v-deep
  //   .v-text-field--outlined:not(.v-input--dense):not(
  //     .v-textarea
  //   ).v-text-field--enclosed
  //   div.v-input__prepend-inner {
  //   margin-top: 13px !important;
  // }
  .hover-card-outline::v-deep {
    &::before {
      display: none !important;
    }
  }
  .v-input--checkbox::v-deep {
    margin-top: 1px;
    padding-top: 0;

    .v-input--selection-controls__ripple:before {
      display: none;
    }
    .v-label {
      color: black;
    }
  }

  .col-break {
    padding-left: 24px;

    &:not(:last-of-type) {
      border-right: $table-col-right-border;
    }
  }

  .auth-card::v-deep {
    // width: fit-content;
    // border: 2px solid var(--v-success-base);
    position: absolute;
    width: 100%;
    left: 0;
    right: 0;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 1) 20%,
      rgb(244, 254, 251) 80%d
    );

    // .v-input__slot {
    //   background: white;
    // }
  }
  .dialog-card {
    position: relative;
  }
  .dialog-loader-overlay {
    position: absolute;
    inset: 0;
    background: white;
    z-index: 10;
  }
</style>
