<template>
  <v-dialog v-model="isOpen" persistent scrollable max-width="460">
    <v-card class="pa-1">
      <v-card-title>Update All Garments</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-4">
          Applies to all {{ garments.length }} garments on this order. Only the
          fields you set are changed; anything left blank stays as it is.
        </div>
        <!-- Field treatment follows the Edit Info drawer: outlined, not dense,
             with the fields stacked rather than in a grid. Grouped the same way
             too, so it stays obvious which of these reach the manufacturer. -->
        <v-form class="update-all-fields">
          <div class="section-note">Included on finished orders</div>
          <!-- Retailer Need By -->
          <v-menu
            ref="retNeedByMenu"
            v-model="retNeedByMenu"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on }">
              <v-text-field
                outlined
                hide-details
                clearable
                readonly
                v-on="on"
                :value="retNeedByDisplay"
                @click:clear="retNeedBy = null"
                label="Retailer Need By"
                prepend-inner-icon="mdi-calendar-clock"
              ></v-text-field>
            </template>
            <v-date-picker
              :min="today"
              v-model="retNeedByPicker"
              color="accent"
              no-title
              class="pb-3"
              @input="retNeedByMenu = false"
            ></v-date-picker>
          </v-menu>
          <!-- Tri-state rather than checkboxes: a checkbox cannot say "leave
               this one alone", which is the default here. -->
          <v-select
            v-model="rush"
            :items="boolItems"
            label="Rush Order"
            outlined
            hide-details
            clearable
            prepend-inner-icon="mdi-timer-outline"
          ></v-select>
          <div class="section-note mt-5">For internal tracking purposes</div>
          <!-- Customer Need By -->
          <v-menu
            ref="custNeedByMenu"
            v-model="custNeedByMenu"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on }">
              <v-text-field
                outlined
                hide-details
                clearable
                readonly
                v-on="on"
                :value="custNeedByDisplay"
                @click:clear="custNeedBy = null"
                label="Customer Need By"
                prepend-inner-icon="mdi-calendar-account"
              ></v-text-field>
            </template>
            <v-date-picker
              :min="today"
              v-model="custNeedByPicker"
              color="accent"
              no-title
              class="pb-3"
              @input="custNeedByMenu = false"
            ></v-date-picker>
          </v-menu>
          <v-select
            v-model="shipToClient"
            :items="boolItems"
            label="Ship to Customer"
            outlined
            hide-details
            clearable
            prepend-inner-icon="mdi-package-variant-closed"
          ></v-select>
          <v-select
            v-model="remake"
            :items="boolItems"
            label="Remake"
            outlined
            hide-details
            clearable
            prepend-inner-icon="mdi-refresh"
          ></v-select>
        </v-form>
      </v-card-text>
      <modal-buttons
        save-text="Update"
        :loading="loading"
        :disable-btn="!hasChanges || loading"
        @save="apply"
        @cancel="close"
      />
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { filters } from '@/utils/filters';
  import ModalButtons from '@/components/utility/ModalButtons';

  export default {
    name: 'DialogUpdateAllGarments',
    components: {
      ModalButtons,
    },
    props: {
      garments: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        isOpen: false,
        loading: false,
        // null means "leave alone" for every field here.
        retNeedBy: null,
        custNeedBy: null,
        rush: null,
        shipToClient: null,
        remake: null,
        retNeedByMenu: false,
        custNeedByMenu: false,
        // No "no change" option: leaving a field alone is the default state, so
        // an untouched field just shows its label. Clearing gets you back to it.
        boolItems: [
          { text: 'Yes', value: true },
          { text: 'No', value: false },
        ],
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      today() {
        return new Date().toISOString().slice(0, 10);
      },
      // The pickers work in YYYY-MM-DD; the garment fields store MM/DD/YYYY.
      retNeedByPicker: {
        get() {
          return this.toPickerDate(this.retNeedBy);
        },
        set(val) {
          this.retNeedBy = this.toStoredDate(val);
        },
      },
      custNeedByPicker: {
        get() {
          return this.toPickerDate(this.custNeedBy);
        },
        set(val) {
          this.custNeedBy = this.toStoredDate(val);
        },
      },
      retNeedByDisplay() {
        return this.retNeedBy ? filters.filteredDate(this.retNeedBy, true) : '';
      },
      custNeedByDisplay() {
        return this.custNeedBy
          ? filters.filteredDate(this.custNeedBy, true)
          : '';
      },
      hasChanges() {
        return (
          !!this.retNeedBy ||
          !!this.custNeedBy ||
          this.rush !== null ||
          this.shipToClient !== null ||
          this.remake !== null
        );
      },
      // Only these two live in the per-garment design-field map, so the extra
      // fetch per garment is only worth making when one of them is being set.
      needsFieldIds() {
        return !!this.custNeedBy || this.rush !== null;
      },
    },
    methods: {
      open() {
        this.retNeedBy = null;
        this.custNeedBy = null;
        this.rush = null;
        this.shipToClient = null;
        this.remake = null;
        this.isOpen = true;
      },
      close() {
        this.isOpen = false;
      },
      toPickerDate(stored) {
        if (!stored) return null;
        const [month, day, year] = String(stored).split('/');
        if (!year) return null;
        return `${year}-${month}-${day}`;
      },
      toStoredDate(picker) {
        if (!picker) return null;
        const [year, month, day] = picker.split('-');
        return `${month}/${day}/${year}`;
      },
      // The design-field ids are per garment, so they have to be fetched for
      // each one before its own save.
      async fieldIdsFor(garment) {
        const manufacturerId = garment.form
          ? garment.form.manufacturer.id
          : garment.manufacturerId;
        if (!manufacturerId) {
          return {};
        }
        const resp = await this.$http.get(
          `/garment/designFields/${this.storeId}/${garment.id}/${manufacturerId}`
        );
        return resp.data || {};
      },
      async apply() {
        this.loading = true;
        let updated = 0;
        let failed = 0;
        for (const garment of this.garments) {
          try {
            const data = [];
            if (this.needsFieldIds) {
              const ids = await this.fieldIdsFor(garment);
              if (this.custNeedBy && ids.expectedBy) {
                data.push({
                  id: ids.expectedBy,
                  value: this.custNeedBy,
                  garmentId: garment.id,
                });
              }
              if (this.rush !== null && ids.priority) {
                data.push({
                  id: ids.priority,
                  value: this.rush ? 'Rush' : 'Standard',
                  garmentId: garment.id,
                });
              }
            }
            // Negative ids are the backend's sentinels for columns on the
            // garment itself rather than design fields.
            if (this.retNeedBy) {
              data.push({
                id: -8,
                value: this.retNeedBy,
                garmentId: garment.id,
              });
            }
            if (this.shipToClient !== null) {
              data.push({
                id: -2,
                value: this.shipToClient,
                garmentId: garment.id,
              });
            }
            if (this.remake !== null) {
              data.push({
                id: -6,
                value: this.remake,
                garmentId: garment.id,
              });
            }
            if (!data.length) {
              continue;
            }
            // One request per garment: addDesignFields resolves each sentinel
            // id with a single find(), so batching garments into one call would
            // apply the first and silently drop the rest.
            await this.$http.post('/garment/designFields/add', {
              status: garment.garmentStatus,
              data,
            });
            updated++;
          } catch (error) {
            console.error(error);
            failed++;
          }
        }
        this.loading = false;
        this.$root.openSnackbar(
          failed
            ? {
                message: `${updated} updated, ${failed} failed`,
                color: 'error',
              }
            : {
                message: `${updated} garments updated`,
                color: 'info',
              }
        );
        this.close();
        this.$emit('updated');
      },
    },
  };
</script>

<style lang="scss" scoped>
  /* Same vertical rhythm the Edit Info drawer gives its stacked fields. */
  .update-all-fields ::v-deep .v-input {
    margin-bottom: 14px;
  }
  .update-all-fields ::v-deep .v-input:last-child {
    margin-bottom: 0;
  }
  /* Matches .drawer-note in the Edit Info drawer, which carries the same two
     lines about what does and does not reach the manufacturer. */
  .section-note {
    font-size: 0.78rem;
    line-height: 1.4;
    color: rgba(0, 0, 0, 0.48);
    margin-bottom: 10px;
  }
</style>
