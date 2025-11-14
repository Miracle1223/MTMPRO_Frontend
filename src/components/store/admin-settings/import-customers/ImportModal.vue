<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    :fullscreen="$vuetify.breakpoint.mdAndDown"
    height="600"
    width="900"
  >
    <v-card>
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="reset()"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>

      <v-stepper class="pb-5" v-model="formStep" style="box-shadow: none">
        <v-stepper-header class="pt-2">
          <v-stepper-step step="1" :complete="formStep > 1">
            Select File
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 2" step="2">
            Map Fields
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 3" step="3">
            Duplicates
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 4" step="4">
            Summary
          </v-stepper-step>
        </v-stepper-header>
        <div style="height: calc(100vh - 280px)">
          <v-stepper-items>
            <v-stepper-content step="1">
              <v-card-text
                class="d-flex flex-column align-center justify-center"
                style="height: 80%"
              >
                <!-- Upload Area -->
                <div
                  class="upload-box d-flex flex-column align-center justify-center text-center pa-6"
                  @drop.prevent="handleFileDrop"
                  @dragover.prevent
                  @click="triggerFileInput"
                >
                  <div>
                    Drag file here or
                    <span class="select-link" @click.stop="triggerFileInput">
                      select a file to upload
                    </span>
                  </div>
                  <div class="text--secondary text-caption mt-2">
                    Accepted formats .xlsx .xls .csv
                  </div>
                  <input
                    ref="fileInput"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    class="d-none"
                    @change="handleFileSelect"
                  />
                </div>
                <!-- Selected file display -->
                <div v-if="selectedFile" class="mt-3 text-body-2">
                  Selected File:
                  <strong>{{ selectedFile.name }}</strong>
                </div>
              </v-card-text>
            </v-stepper-content>
            <v-stepper-content step="2">
              <v-row v-if="previewData.length" class="mt-4" no-gutters>
                <v-col cols="12">
                  <v-row
                    v-for="(cell, index) in previewData"
                    :key="index"
                    class="align-center"
                  >
                    <v-col cols="6" class="text-body-2">
                      {{ cell }}
                    </v-col>

                    <!-- Field mapping select -->
                    <v-col cols="3">
                      <v-select
                        v-model="selectedMappings[index]"
                        :items="mappingOptions"
                        outlined
                        dense
                        hide-details
                        placeholder="Select field"
                      ></v-select>
                    </v-col>

                    <!-- Dynamic Type select for phone fields -->
                    <v-col
                      cols="3"
                      v-if="
                        ['Primary Phone', 'Secondary Phone'].includes(
                          selectedMappings[index]
                        )
                      "
                    >
                      <v-select
                        v-model="phoneTypeMappings[index]"
                        :items="phoneTypeOptions"
                        outlined
                        dense
                        hide-details
                        placeholder="Select Type"
                      ></v-select>
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>
            </v-stepper-content>
            <v-stepper-content step="3">
              <v-card-text>
                <!-- Dynamic Excel Preview Table -->
                <v-card outlined>
                  <v-card-title class="subtitle-1 font-weight-medium">
                    Preview Imported Data
                  </v-card-title>

                  <div>
                    <v-data-table
                      :headers="dynamicHeaders"
                      :items="dynamicItems"
                      dense
                      class="elevation-1"
                      hide-default-footer
                      :items-per-page="-1"
                      style="max-height: 350px; overflow-y: scroll"
                      fixed-header
                    >
                      <template v-slot:body="{ items }">
                        <tbody>
                          <tr v-for="(row, i) in items" :key="i">
                            <td v-for="(header, j) in dynamicHeaders" :key="j">
                              {{ row[header.value] }}
                            </td>
                          </tr>
                        </tbody>
                      </template>
                    </v-data-table>
                  </div>
                </v-card>

                <v-row class="mt-4">
                  <v-col cols="12">
                    <v-checkbox
                      class="no-top-margin"
                      v-model="skipDuplicateName"
                      :label="`Do not import any records with matching first name and last name in ${store?.name}`"
                      hide-details
                      dense
                    ></v-checkbox>
                  </v-col>

                  <v-col cols="12">
                    <v-checkbox
                      class="no-top-margin"
                      v-model="skipDuplicateEmail"
                      :label="`Do not import any records with matching email address in ${store?.name}`"
                      hide-details
                      dense
                    ></v-checkbox>
                  </v-col>
                </v-row>

                <div
                  v-if="!skipDuplicateName || !skipDuplicateEmail"
                  class="mt-4 text-body-2 grey--text text--darken-1"
                >
                  Not selecting any options may result in some duplicate
                  customer records being imported.
                </div>
              </v-card-text>
            </v-stepper-content>
            <v-stepper-content step="4">
              <v-card-text>
                <div
                  v-if="isImporting"
                  class="d-flex flex-column align-center justify-center"
                  style="height: 300px"
                >
                  <v-progress-circular
                    indeterminate
                    color="primary"
                    size="64"
                  ></v-progress-circular>
                  <h3 class="mt-4">Importing Customers...</h3>
                </div>

                <div v-else>
                  <h3 class="mb-4 font-weight-medium text-primary">
                    Import Summary
                  </h3>
                  <v-card elevation="2" class="pa-4 rounded-lg">
                    <v-row>
                      <v-col cols="12" sm="6" md="3" class="text-center">
                        <v-icon color="success" size="28">
                          mdi-check-circle
                        </v-icon>
                        <div
                          class="mt-2 text-subtitle-1 font-weight-medium text-success"
                        >
                          {{ total }}
                        </div>
                        <div class="text-caption text-medium-emphasis">
                          Created
                        </div>
                      </v-col>

                      <v-col cols="12" sm="6" md="3" class="text-center">
                        <v-icon color="info" size="28">mdi-content-copy</v-icon>
                        <div
                          class="mt-2 text-subtitle-1 font-weight-medium text-info"
                        >
                          {{ importResults?.skippedDuplicateName?.length }}
                        </div>
                        <div class="text-caption text-medium-emphasis">
                          Number of skipped records (Duplicate Name)
                        </div>
                      </v-col>

                      <v-col cols="12" sm="6" md="3" class="text-center">
                        <v-icon color="indigo" size="28">
                          mdi-email-alert
                        </v-icon>
                        <div
                          class="mt-2 text-subtitle-1 font-weight-medium text-indigo"
                        >
                          {{ importResults?.skippedDuplicateEmail?.length }}
                        </div>
                        <div class="text-caption text-medium-emphasis">
                          Number of skipped records (Duplicate Email)
                        </div>
                      </v-col>

                      <v-col cols="12" sm="6" md="3" class="text-center">
                        <v-icon color="error" size="28">
                          mdi-alert-circle
                        </v-icon>
                        <div
                          class="mt-2 text-subtitle-1 font-weight-medium text-error"
                        >
                          {{ importResults?.failed?.length }}
                        </div>
                        <div class="text-caption text-medium-emphasis">
                          Failed
                        </div>
                      </v-col>
                    </v-row>
                  </v-card>
                </div>
              </v-card-text>
            </v-stepper-content>
          </v-stepper-items>
        </div>
      </v-stepper>
      <v-card-actions class="absolute pb-6" style="bottom: 0; right: 0px">
        <div v-if="formStep === 1">
          <v-btn
            color="primary"
            elevation="0"
            :disabled="selectedFile == null"
            @click="formStep = 2"
            class="mr-2"
          >
            Next
          </v-btn>
          <v-btn text @click="reset()">Cancel</v-btn>
        </div>
        <div v-else-if="formStep === 2">
          <v-btn
            elevation="0"
            color="primary"
            :disabled="!allMappingsSelected"
            @click="formStep = 3"
            class="mr-2"
          >
            Next
          </v-btn>
          <v-btn text @click="formStep = 1">Go Back</v-btn>
        </div>
        <div v-else-if="formStep === 3">
          <v-btn
            elevation="0"
            color="primary"
            @click="importData()"
            class="mr-2"
          >
            Import
          </v-btn>
          <v-btn text @click="formStep = 2">Go Back</v-btn>
        </div>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import * as XLSX from 'xlsx';
  import { mapGetters } from 'vuex';
  import store from '@/store';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        importResults: null,
        total: null,
        formStep: 1,
        tableHeaders: [],
        tableRows: [],
        steps: 2,
        dialog: false,
        loading: false,
        selected: true,
        selectedFile: null,
        previewData: [],
        selectedMappings: [],
        phoneTypeMappings: [],
        skipDuplicateName: true,
        skipDuplicateEmail: true,
        isImporting: false,
        phoneTypeOptions: ['Mobile', 'Work', 'Home', 'Other'],
        mappingOptions: [
          'City',
          'Company',
          'Email',
          'First Name',
          'Last Name',
          'LinkedIn URL',
          'Notes',
          'Primary Phone',
          'Secondary Phone',
          'State / Provience',
          'Street Line 1',
          'Street Line 2',
          'Title',
          'Website URL',
          'ZIP',
        ],
      };
    },
    mounted() {
      this.loading = false;
    },
    computed: {
      ...mapGetters(['storeId', 'store']),
      allMappingsSelected(): boolean {
        if (!Array.isArray(this.previewData) || this.previewData.length === 0)
          return false;
        if (!Array.isArray(this.selectedMappings)) return false;

        return (
          this.selectedMappings.length === this.previewData.length &&
          this.selectedMappings.every(
            (v) => typeof v === 'string' && v.trim().length > 0
          )
        );
      },

      dynamicHeaders() {
        return this.selectedMappings.map((field, index) => ({
          text: field || `Column ${index + 1}`,
          value: `col_${index}`,
        }));
      },

      dynamicItems() {
        return this.tableRows.map((row) => {
          const newRow = {};
          Object.keys(row).forEach((key, index) => {
            newRow[`col_${index}`] = row[key];
          });
          return newRow;
        });
      },
    },
    methods: {
      init() {
        this.formStep = 1;
      },
      open() {
        this.dialog = true;
        this.init();
      },
      reset() {
        this.dialog = false;
        this.selectedFile = null;
        this.previewData = [];
        this.selectedMappings = [];
        this.phoneTypeMappings = [];
        this.formStep = 1;
        this.skipDuplicateName = true;
        this.skipDuplicateEmail = true;
        const input: HTMLInputElement | undefined = this.$refs.fileInput as
          | HTMLInputElement
          | undefined;
        if (input) input.value = '';
      },
      triggerFileInput() {
        this.$refs.fileInput.click();
      },
      handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
          this.selectedFile = file;
          this.readExcelFile(file);
        }
      },
      handleFileDrop(event) {
        const file = event.dataTransfer.files[0];
        if (file) {
          this.selectedFile = file;
          this.readExcelFile(file);
        }
      },
      readExcelFile(file: File) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          const result = e.target?.result;
          if (result && typeof result !== 'string') {
            const data = new Uint8Array(result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const json = XLSX.utils.sheet_to_json<string[]>(worksheet, {
              header: 1,
            }) as string[][];
            if (Array.isArray(json) && json.length) {
              this.previewData = json[1];
              this.selectedMappings = Array(json[0].length).fill(null);
            }
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
              defval: '',
            });
            if (Array.isArray(jsonData) && jsonData.length) {
              this.tableRows = jsonData;
              this.tableHeaders = Object.keys(jsonData[0]);
            }
          }
        };
        reader.readAsArrayBuffer(file);
      },
      async importData() {
        try {
          this.loading = true;
          this.isImporting = true;
          this.formStep = 4;

          const reader = new FileReader();
          reader.onload = async (e: ProgressEvent<FileReader>) => {
            const result = e.target?.result;
            if (result && typeof result !== 'string') {
              const data = new Uint8Array(result);
              const workbook = XLSX.read(data, { type: 'array' });
              const sheetName = workbook.SheetNames[0];
              const worksheet = workbook.Sheets[sheetName];
              const json = XLSX.utils.sheet_to_json<string[]>(worksheet, {
                header: 1,
              }) as string[][];

              const rows = json.filter(
                (row) => Array.isArray(row) && row.some((cell) => cell)
              );
              const headerRow = rows[0];
              const dataRows = rows.slice(1);

              // explicit mapping dictionary
              const fieldMap: Record<string, string> = {
                'First Name': 'firstName',
                'Last Name': 'lastName',
                Email: 'email',
                City: 'city',
                'State / Provience': 'state',
                ZIP: 'zip',
                Notes: 'notes',
                'Primary Phone': 'phonePrimary',
                'Secondary Phone': 'phoneSecondary',
                Pronouns: 'pronouns',
                'Street Line 1': 'streetLine1',
                'Street Line 2': 'streetLine2',
                Company: 'company',
                Title: 'title',
                'Website URL': 'websiteUrl',
                'LinkedIn URL': 'linkedinUrl',
              };

              // build proper DTO payload
              const customers = dataRows.map((row) => {
                const obj: any = {};
                this.selectedMappings.forEach((selectedField, idx) => {
                  if (!selectedField) return;
                  const backendKey = fieldMap[selectedField] || selectedField;
                  let cellValue = row[idx] || null;

                  // Wrap notes field in <p>...</p>
                  if (backendKey === 'notes' && cellValue) {
                    cellValue = `<p>${cellValue}</p>`;
                  }

                  // Add phone fields + types
                  if (
                    backendKey === 'phonePrimary' ||
                    backendKey === 'phoneSecondary'
                  ) {
                    obj[backendKey] = cellValue;

                    const typeValue = this.phoneTypeMappings[idx];
                    if (typeValue) {
                      const typeKey =
                        backendKey === 'phonePrimary'
                          ? 'phonePrimaryType'
                          : 'phoneSecondaryType';
                      obj[typeKey] = typeValue;
                    }
                  } else {
                    obj[backendKey] = cellValue;
                  }
                });

                obj.storeId = this.storeId;
                return obj;
              });

              const payload = {
                customers,
                skipDuplicateName: this.skipDuplicateName,
                skipDuplicateEmail: this.skipDuplicateEmail,
              };

              const resp = await this.$http.post('/customers/bulk', payload, {
                headers: { 'Content-Type': 'application/json' },
              });

              this.importResults = resp.data.details;
              this.total = resp.data.importedCount;
              this.isImporting = false;

              const body = {
                importedCustomersCount: this.total,
                user:
                  this.$auth.user['https://api.mtmpro.com/firstName'] +
                  ' ' +
                  this.$auth.user['https://api.mtmpro.com/lastName'],
                storeId: this.storeId,
              };

              const res = await this.$http.post('/import-details', body, {
                headers: { 'Content-Type': 'application/json' },
              });

              this.$emit('import-finished');
            }
          };

          reader.readAsArrayBuffer(this.selectedFile);
        } catch (err) {
          console.error('Import failed', err);
          this.$root.openSnackbar({
            message: 'Failed to import customers.',
            color: 'error',
          });
          this.isImporting = false;
        } finally {
          this.loading = false;
        }
      },
    },
  };
</script>
<style lang="scss" scoped>
  ::v-deep
    .v-text-field--outlined:not(.v-input--dense):not(
      .v-textarea
    ).v-text-field--enclosed
    div.v-input__prepend-inner {
    margin-top: 13px !important;
  }
  .v-input--checkbox::v-deep {
    margin-top: 1px;
    padding-top: 0;

    .v-input--selection-controls__ripple:before {
      display: none;
    }
  }

  .upload-area {
    border: 1px dashed #9e9e9e;
    background-color: #f7f7f7;
    padding: 24px;
    width: 100%;
    max-width: 400px;
    transition: background-color 0.2s ease;
  }

  .upload-area:hover {
    background-color: #f0f0f0;
    cursor: pointer;
  }
  .upload-box {
    border: 2px dotted #aaa;
    border-radius: 6px;
    background-color: #f5f5f5;
    cursor: pointer;
    width: 100%;
    height: 100%;
  }
  .select-link {
    text-decoration: underline;
    color: #000;
    cursor: pointer;
  }
  .table-scroll-wrapper {
    width: 100%;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: 8px;
  }

  .table-scroll-wrapper table {
    min-width: max-content;
  }

  .no-top-margin ::v-deep(.v-input--selection-controls__input) {
    margin-top: 0 !important;
  }
</style>
