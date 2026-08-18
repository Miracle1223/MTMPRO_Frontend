<template>
  <v-navigation-drawer
    v-model="open"
    fixed
    right
    temporary
    width="440"
    class="garment-info-drawer"
  >
    <v-card>
      <!-- Names the garment being edited, matching the row's treatment. -->
      <div class="drawer-heading">
        <div class="drawer-heading__mfr">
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
        <div class="drawer-heading__name">
          <span v-if="garment.form && garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-else-if="garment.form && garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else>{{ garment.garmentTypeName }}</span>
        </div>
      </div>
      <v-row>
        <v-col cols="12">
          <v-card-subtitle class="caps">Garment Details</v-card-subtitle>
          <div class="drawer-note">
            This information is included on the finished order
          </div>
          <v-card-text>
            <form autocomplete="off">
              <v-text-field
                outlined
                v-model="garmentNumber"
                :disabled="isPortalLockedGarment"
                label="Garment No."
                hide-details
                tabindex="1"
                clearable
                prepend-inner-icon="mdi-pound"
              ></v-text-field>
              <v-text-field
                outlined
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
                    outlined
                    v-model="retNeedByDisplay"
                    label="Retailer Need-By"
                    prepend-inner-icon="mdi-calendar-clock"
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
        <v-col cols="12">
          <v-card-subtitle class="caps">Tracking</v-card-subtitle>
          <div class="drawer-note">
            This information is for internal tracking purposes and is not sent
            to the manufacturer
          </div>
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
                  outlined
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
              outlined
              v-model="mfrRef"
              label="Mfr Ref No."
              hide-details
              tabindex="1"
              clearable
              prepend-inner-icon="mdi-file-document-multiple-outline"
            ></v-text-field>
            <v-text-field
              outlined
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
                  outlined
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
                  outlined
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
    </v-card>
    <!-- Pinned: the fields above scroll in the drawer's own content area, so
         Save stays reachable however long the form gets. -->
    <template v-slot:append>
      <!-- div add @keyup.enter="updateGarmentInfo()" tabindex="0" for enter key -->
      <div id="updateGarmentInfo" ref="updateGarmentDiv" class="drawer-footer">
        <v-card-actions class="pt-5 px-6 pb-4">
          <v-btn
            @click="updateGarmentInfo"
            @submit="updateGarmentInfo"
            color="primary"
            depressed
            :disabled="loading"
          >
            Save
          </v-btn>
          <v-btn @click="close" text>Cancel</v-btn>
        </v-card-actions>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { isGarmentShowBasted } from '@/utils/utils';
  import { filters } from '@/utils/filters';

  export default {
    name: 'GarmentInfoDrawer',
    props: {
      garment: {
        type: Object,
        required: true,
      },
    },
    data() {
      return {
        open: false,
        loading: false,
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
      };
    },
    computed: {
      ...mapGetters({
        storeId: 'storeId',
      }),
      // Internationalized display of the date-picker fields. The underlying
      // data props (retNeedBy/expectedBy/estShippingDate/orderConfirmDate) stay
      // in the stored MM/DD/YYYY format so `new Date()` parsing + the backend
      // keep working; only what the user sees is reformatted per store dateFormat.
      retNeedByDisplay: {
        get() {
          // retNeedBy only gets populated once the Edit Info date picker
          // initialises, so fall back to the garment's stored date until then.
          // '' means "not loaded yet"; null means the user cleared it.
          const val =
            this.retNeedBy === '' ? this.garment.retNeedByDate : this.retNeedBy;
          return val ? filters.filteredDate(val, true) : val;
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
    },
    watch: {
      open(val) {
        // v-navigation-drawer has no overlay scroll lock of its own, so the
        // page scrollbar has to be hidden here.
        document.documentElement.classList.toggle('drawer-open', !!val);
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
    },
    methods: {
      isGarmentShowBasted,
      async openDrawer() {
        this.load();
        this.open = true;
      },
      close() {
        this.open = false;
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      async load() {
        const vm = this;
        vm.loading = true;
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
        vm.loading = false;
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
          this.$emit('saved');
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }

        this.close();
      },
    },
  };
</script>

<style lang="scss" scoped>
  /* Edit Info drawer. The form came from a popover with no vertical rhythm -
     fields sat flush against each other - so spacing is set here. */
  .garment-info-drawer ::v-deep .v-card {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    box-shadow: none !important;
  }
  /* Sits in the drawer's append slot, so it stays put while the fields above
     scroll. The border and white ground come from the .v-card__actions rule
     further down, so this only needs to not be transparent behind it. */
  .drawer-footer {
    background: var(--v-background-base);
  }
  /* Block flow, not flex - the columns are stacked now, and flex was
     stretching the first one and leaving a void before the next section. */
  .garment-info-drawer ::v-deep .row {
    display: block;
    margin: 0;
  }
  /* Each section is its own card on the page background, matching the card
     language of the order page behind it. */
  .garment-info-drawer ::v-deep .v-card {
    background: var(--v-background-base) !important;
  }
  .garment-info-drawer ::v-deep .col {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 12px;
    /* col-12 sets max-width:100%; with margins on top that overflows the
       drawer, so let the width fit inside the margins instead. */
    width: auto;
    max-width: none;
    flex: none;
    margin: 0 20px 16px;
    padding: 0 0 10px;
  }
  .garment-info-drawer ::v-deep .v-card__actions {
    background: #fff !important;
  }
  .garment-info-drawer ::v-deep .drawer-heading {
    padding: 22px 24px 18px;
  }
  .garment-info-drawer ::v-deep .drawer-heading__mfr {
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.48);
  }
  .garment-info-drawer ::v-deep .drawer-heading__name {
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.15;
    color: rgba(0, 0, 0, 0.9);
    margin-top: 2px;
  }
  .garment-info-drawer ::v-deep .v-card__subtitle {
    padding: 24px 24px 6px !important;
  }
  .garment-info-drawer ::v-deep .drawer-note {
    padding: 0 24px 18px;
    font-size: 0.78rem;
    line-height: 1.4;
    color: rgba(0, 0, 0, 0.48);
  }
  .garment-info-drawer ::v-deep .v-card__text {
    padding: 0 24px 4px !important;
  }
  .garment-info-drawer ::v-deep .v-input.v-text-field {
    margin-bottom: 14px;
  }
  .garment-info-drawer ::v-deep .v-input--selection-controls {
    margin-top: 0;
    margin-bottom: 10px;
    padding-top: 0;
  }
  /* Actions pin to the bottom of the panel instead of scrolling with content. */
  .garment-info-drawer ::v-deep .v-card__actions {
    margin-top: auto;
    padding: 16px 24px !important;
    border-top: 1px solid rgba(0, 0, 0, 0.08);
    background: #fff;
  }
  /* The date pickers move focus here after a selection; no focus ring. */
  #updateGarmentInfo:focus {
    outline: none;
  }
</style>
