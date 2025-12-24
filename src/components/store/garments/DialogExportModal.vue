<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="900"
    :fullscreen="$vuetify.breakpoint.mdAndDown"
  >
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <span>Export Excel File</span>
        <v-btn icon @click="reset" :disabled="loading">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text>
        <div class="section-title mb-2">Date Range</div>

        <v-row>
          <v-col cols="12" md="6">
            <v-menu
              v-model="fromMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-bind="attrs"
                  v-on="on"
                  label="From"
                  prepend-icon="mdi-calendar"
                  readonly
                  :value="fromDate"
                  :disabled="loading"
                  clearable
                  @click:clear="fromDate = null"
                />
              </template>
              <v-date-picker v-model="fromDate" @input="fromMenu = false" />
            </v-menu>
          </v-col>

          <v-col cols="12" md="6">
            <v-menu
              v-model="toMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-bind="attrs"
                  v-on="on"
                  label="To"
                  prepend-icon="mdi-calendar"
                  readonly
                  :value="toDate"
                  :disabled="loading"
                  clearable
                  @click:clear="toDate = null"
                />
              </template>
              <v-date-picker v-model="toDate" @input="toMenu = false" />
            </v-menu>
          </v-col>
        </v-row>
        <div class="d-flex justify-space-between align-center mb-2">
          <div class="section-title">Columns</div>
          <div>
            <v-btn text small @click="selectAll" :disabled="loading">
              Select All
            </v-btn>
            <v-btn text small @click="clearAll" :disabled="loading">
              Clear
            </v-btn>
          </div>
        </div>

        <div class="columns-container">
          <div class="columns-grid">
            <v-checkbox
              v-for="col in columns"
              :key="col.value"
              v-model="selected[col.value]"
              :label="col.text"
              dense
              hide-details
              :disabled="loading"
            />
          </div>
        </div>
      </v-card-text>

      <v-divider />
      <v-card-actions class="px-6">
        <v-spacer />
        <v-btn
          color="primary"
          :loading="loading"
          :disabled="!canExport"
          @click="doExport"
        >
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

        fromDate: null,
        toDate: null,
        fromMenu: false,
        toMenu: false,

        selected: {},

        columns: [
          { text: 'Date', value: 'createdDate' },
          // { text: 'Rep', value: 'createdBy' },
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
      };
    },

    computed: {
      ...mapGetters(['storeId', 'storeDateFormat']),

      canExport() {
        return Object.values(this.selected).some(Boolean) && !this.loading;
      },
    },

    mounted() {
      this.resetSelection();
    },

    methods: {
      open() {
        this.dialog = true;
        this.resetSelection();
      },

      reset() {
        if (this.loading) return;
        this.dialog = false;
      },

      resetSelection() {
        this.selected = this.columns.reduce((acc, c) => {
          acc[c.value] = false;
          return acc;
        }, {});
      },

      selectAll() {
        Object.keys(this.selected).forEach((k) => {
          this.selected[k] = true;
        });
      },

      clearAll() {
        Object.keys(this.selected).forEach((k) => {
          this.selected[k] = false;
        });
      },

      async doExport() {
        try {
          this.loading = true;

          const selectedColumns = this.columns
            .filter((c) => this.selected[c.value])
            .map((c) => ({
              text: c.text,
              value: c.value,
            }));

          const payload = {
            from: this.fromDate,
            to: this.toDate,
            columns: selectedColumns,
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
  .section-title {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 8px;
  }

  .columns-container {
    max-height: 300px;
    overflow-y: auto;
  }

  .sticky-footer {
    position: sticky;
    bottom: 0;
    background: white;
    z-index: 2;
  }

  .columns-container {
    max-height: 260px;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .columns-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px 16px;
  }

  /* Tablet */
  @media (max-width: 960px) {
    .columns-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  /* Mobile */
  @media (max-width: 600px) {
    .columns-grid {
      grid-template-columns: repeat(1, 1fr);
    }
  }
</style>
