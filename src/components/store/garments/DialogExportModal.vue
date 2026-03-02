<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="700"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card>
      <v-card-title>Export Garments List to Excel</v-card-title>

      <v-card-subtitle class="caps pt-8">Date Range</v-card-subtitle>
      <v-card-text class="pt-0">
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="selectedPreset"
              :items="datePresets"
              label="Report Period"
              outlined
              hide-details="auto"
              :disabled="loading"
              @change="applyPreset"
              class="date-presets"
            ></v-select>
          </v-col>

          <v-col cols="12" sm="6" md="4">
            <v-menu
              v-model="fromMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="fromDate"
                  label="From"
                  prepend-inner-icon="mdi-calendar"
                  outlined
                  readonly
                  v-bind="attrs"
                  v-on="on"
                  :disabled="loading || selectedPreset === 'All Dates'"
                  clearable
                  hide-details="auto"
                  @click:clear="clearDate('from')"
                />
              </template>
              <v-date-picker
                v-model="fromDate"
                :max="toDate"
                @input="handleManualDateChange('from')"
              />
            </v-menu>
          </v-col>

          <v-col cols="12" sm="6" md="4">
            <v-menu
              v-model="toMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="toDate"
                  label="To"
                  prepend-inner-icon="mdi-calendar"
                  outlined
                  readonly
                  v-bind="attrs"
                  v-on="on"
                  :disabled="loading || selectedPreset === 'All Dates'"
                  clearable
                  hide-details="auto"
                  @click:clear="clearDate('to')"
                />
              </template>
              <v-date-picker
                v-model="toDate"
                :min="fromDate"
                @input="handleManualDateChange('to')"
              />
            </v-menu>
          </v-col>
        </v-row>

        <v-card-subtitle class="caps pa-0 mt-8 mb-3">Columns</v-card-subtitle>
        <v-select
          v-model="selectedColumns"
          :items="columns"
          item-text="text"
          item-value="value"
          multiple
          outlined
          hide-details="auto"
          :disabled="loading"
        >
          <template v-slot:prepend-item>
            <v-list-item ripple @click="toggleSelectAll">
              <v-list-item-action>
                <v-icon :color="selectedColumns.length > 0 ? 'primary' : ''">
                  {{ selectAllIcon }}
                </v-icon>
              </v-list-item-action>
              <v-list-item-content>
                <v-list-item-title>Select All</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-divider class="my-2"></v-divider>
          </template>

          <template v-slot:selection="{ index }">
            <span v-if="index === 0">
              {{
                selectedColumns.length === columns.length
                  ? 'All Columns'
                  : `Custom Selection (${selectedColumns.length} Item${
                      selectedColumns.length === 1 ? '' : 's'
                    })`
              }}
            </span>
          </template>
        </v-select>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn
          color="primary"
          elevation="2"
          :loading="loading"
          :disabled="!canExport"
          @click="doExport"
        >
          <v-icon left>mdi-file-excel</v-icon>
          Export
        </v-btn>
        <v-btn text @click="reset" :disabled="loading">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import FileSaver from 'file-saver';

  export default {
    name: 'DialogExportModal',

    data() {
      return {
        dialog: false,
        loading: false,

        selectedPreset: 'Custom Dates',
        fromDate: null,
        toDate: null,
        fromMenu: false,
        toMenu: false,

        selectedColumns: [],

        columns: [
          { text: 'Date', value: 'createdDate' },
          { text: 'Order #', value: 'orderNo' },
          { text: 'Customer', value: 'customerName' },
          { text: 'Type', value: 'garmentType' },
          { text: 'Manufacturer', value: 'manufacturerName' },
          { text: 'Garment #', value: 'garmentNumber' },
          { text: 'Mfr Ref #', value: 'mfrRef' },
          { text: 'Order Conf. #', value: 'orderConfirmationNumber' },
          { text: 'Order Conf. Date', value: 'orderConfirmationDate' },
          { text: 'Fabric', value: 'fabric' },
          { text: 'Ret. Need By', value: 'retExpectedBy' },
          { text: 'Cust. Need By', value: 'custExpectedBy' },
          { text: 'Est. Ship', value: 'estShippingDate' },
          { text: 'Status', value: 'status' },
        ],

        datePresets: [
          'Custom Dates',
          { divider: true },
          'All Dates',
          { divider: true },
          'Today',
          'Yesterday',
          { divider: true },
          'Last 7 days',
          'Last 30 days',
          'Last 90 days',
          'Last 6 months',
          'Last 12 months',
          { divider: true },
          'This week',
          'This week to date',
          { divider: true },
          'This month',
          'This month to date',
          { divider: true },
          'This quarter',
          'This quarter to date',
          { divider: true },
          'This year',
          'This year to date',
          'This year to last month',
          { divider: true },
          'Last week',
          'Last week to date',
          { divider: true },
          'Last month',
          'Last month to date',
          'Last month to today',
          { divider: true },
          'Last quarter',
          'Last quarter to date',
          { divider: true },
          'Last year',
          'Last year to date',
        ],
      };
    },

    computed: {
      ...mapGetters(['storeId', 'storeDateFormat']),

      selectAllIcon() {
        if (this.selectedColumns.length === this.columns.length)
          return 'mdi-checkbox-marked';
        if (this.selectedColumns.length > 0) return 'mdi-minus-box';
        return 'mdi-checkbox-blank-outline';
      },

      canExport() {
        const hasColumns = this.selectedColumns.length > 0;
        // Allow export if dates are filled OR if 'All Dates' is specifically selected
        const hasDates =
          (!!this.fromDate && !!this.toDate) ||
          this.selectedPreset === 'All Dates';
        return hasColumns && hasDates && !this.loading;
      },
    },

    methods: {
      open() {
        this.dialog = true;
        this.resetSelection();
        this.selectedPreset = 'Custom Dates';
        this.fromDate = null;
        this.toDate = null;
      },

      reset() {
        if (this.loading) return;
        this.dialog = false;
      },

      resetSelection() {
        this.selectedColumns = this.columns.map((c) => c.value);
      },

      toggleSelectAll() {
        if (this.selectedColumns.length === this.columns.length) {
          this.selectedColumns = [];
        } else {
          this.selectedColumns = this.columns.map((c) => c.value);
        }
      },

      formatDate(date) {
        if (!date) return null;
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().split('T')[0];
      },

      clearDate(type) {
        if (type === 'from') this.fromDate = null;
        if (type === 'to') this.toDate = null;
        this.selectedPreset = 'Custom Dates';
      },

      handleManualDateChange(type) {
        if (type === 'from') this.fromMenu = false;
        if (type === 'to') this.toMenu = false;
        this.selectedPreset = 'Custom Dates';
      },

      applyPreset(preset) {
        if (preset === 'Custom Dates') return;

        const today = new Date();
        let start = new Date();
        let end = new Date();

        switch (preset) {
          case 'All Dates':
            this.fromDate = null;
            this.toDate = null;
            return;
          case 'Today':
            break;
          case 'Yesterday':
            start.setDate(today.getDate() - 1);
            end.setDate(today.getDate() - 1);
            break;
          case 'Last 7 days':
            start.setDate(today.getDate() - 6);
            break;
          case 'Last 30 days':
            start.setDate(today.getDate() - 29);
            break;
          case 'Last 90 days':
            start.setDate(today.getDate() - 89);
            break;
          case 'Last 6 months':
            start.setMonth(today.getMonth() - 6);
            break;
          case 'Last 12 months':
            start.setFullYear(today.getFullYear() - 1);
            break;
          case 'This week':
            start.setDate(today.getDate() - today.getDay());
            end.setDate(start.getDate() + 6);
            break;
          case 'This week to date':
            start.setDate(today.getDate() - today.getDay());
            break;
          case 'This month':
            start = new Date(today.getFullYear(), today.getMonth(), 1);
            end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
            break;
          case 'This month to date':
            start = new Date(today.getFullYear(), today.getMonth(), 1);
            break;
          case 'This quarter':
            const qtrMonth = Math.floor(today.getMonth() / 3) * 3;
            start = new Date(today.getFullYear(), qtrMonth, 1);
            end = new Date(today.getFullYear(), qtrMonth + 3, 0);
            break;
          case 'This quarter to date':
            start = new Date(
              today.getFullYear(),
              Math.floor(today.getMonth() / 3) * 3,
              1
            );
            break;
          case 'This year':
            start = new Date(today.getFullYear(), 0, 1);
            end = new Date(today.getFullYear(), 11, 31);
            break;
          case 'This year to date':
            start = new Date(today.getFullYear(), 0, 1);
            break;
          case 'This year to last month':
            start = new Date(today.getFullYear(), 0, 1);
            end = new Date(today.getFullYear(), today.getMonth(), 0);
            break;
          case 'Last week':
            start.setDate(today.getDate() - today.getDay() - 7);
            end.setDate(start.getDate() + 6);
            break;
          case 'Last week to date':
            start.setDate(today.getDate() - today.getDay() - 7);
            end.setDate(start.getDate() + today.getDay());
            break;
          case 'Last month':
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            end = new Date(today.getFullYear(), today.getMonth(), 0);
            break;
          case 'Last month to date':
          case 'Last month to today':
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            end = new Date(
              today.getFullYear(),
              today.getMonth() - 1,
              today.getDate()
            );
            break;
          case 'Last quarter':
            const lastQtrMonth = Math.floor(today.getMonth() / 3) * 3 - 3;
            start = new Date(today.getFullYear(), lastQtrMonth, 1);
            end = new Date(today.getFullYear(), lastQtrMonth + 3, 0);
            break;
          case 'Last quarter to date':
            const lqdMonth = Math.floor(today.getMonth() / 3) * 3 - 3;
            start = new Date(today.getFullYear(), lqdMonth, 1);
            end = new Date(
              today.getFullYear(),
              lqdMonth + (today.getMonth() % 3),
              today.getDate()
            );
            break;
          case 'Last year':
            start = new Date(today.getFullYear() - 1, 0, 1);
            end = new Date(today.getFullYear() - 1, 11, 31);
            break;
          case 'Last year to date':
            start = new Date(today.getFullYear() - 1, 0, 1);
            end = new Date(
              today.getFullYear() - 1,
              today.getMonth(),
              today.getDate()
            );
            break;
        }

        this.fromDate = this.formatDate(start);
        this.toDate = this.formatDate(end);
      },

      async doExport() {
        try {
          this.loading = true;

          const exportColumns = this.columns
            .filter((c) => this.selectedColumns.includes(c.value))
            .map((c) => ({
              text: c.text,
              value: c.value,
            }));

          const payload = {
            from: this.fromDate,
            to: this.toDate,
            columns: exportColumns,
            dateFormat: this.storeDateFormat,
          };

          const res = await this.$http.post(
            `/garment/store/${this.storeId}/export`,
            payload,
            { responseType: 'blob' }
          );

          FileSaver.saveAs(res.data, 'Garments.xlsx');
          this.dialog = false;
        } catch (err) {
          this.$toast?.error('Export failed. Please try again.');
        } finally {
          this.loading = false;
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  ::v-deep .v-divider {
    margin: 8px 0 !important;
  }
</style>
