<template>
  <div style="height: 100%" class="editCellWrapper" ref="updateDiv">
    <!-- Edit mode: lazy-mounted — v-date-picker only exists when this row is being edited -->
    <div v-if="item[activeKeyName]" class="editCellActive">
      <v-menu
        ref="dateMenu"
        v-model="dateMenu"
        transition="scale-transition"
        offset-y
      >
        <template v-slot:activator="{ on }">
          <v-text-field
            v-model="dateValue"
            readonly
            v-on="on"
            clearable
            class="mt-0"
            tabindex="3"
            dense
            solo
            flat
            hide-details
            autofocus
            @click:clear="onClear"
          >
            <template v-slot:append>
              <v-icon color="success" @click="toggleEditInput" size="17">
                mdi-check
              </v-icon>
            </template>
          </v-text-field>
        </template>
        <v-date-picker
          v-model="defaultFormatDate"
          ref="picker1"
          color="accent"
          no-title
          class="pb-3"
          @input="onDatePicked"
        ></v-date-picker>
      </v-menu>
    </div>
    <!-- Display mode: plain text — no DateSpan, no Vuex subscriptions, no computed chain -->
    <div
      v-else
      class="d-flex flex-row align-center editCellInactive"
      @click="toggleEditInput"
    >
      <span>{{ item[keyName] }}</span>
      <v-icon size="15" class="ml-auto editPencilIcon" color="grey lighten-1">
        mdi-pencil
      </v-icon>
    </div>
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';

  export default {
    name: 'EditDesignSingleLineTextField',
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      keyName: {
        type: String,
        default: '',
      },
      activeKeyName: {
        type: String,
        default: '',
      },
      // The resolved date format from the store/user preference (US, EU, ISO, GLYPH).
      // Used by formatDate1 to correctly parse the display string back to YYYY-MM-DD
      // for the v-date-picker, since each format has a different field order.
      dateFormat: {
        type: String,
        default: 'US',
      },
    },
    data() {
      return {
        dateValue: null,
        dateMenu: false,
        defaultFormatDate: '',
      };
    },
    watch: {
      // Handles "click outside menu" — auto-saves and exits edit mode
      dateMenu(val) {
        if (!val) {
          this.toggleEditInput();
        }
      },
    },
    methods: {
      // Called when the clearable X is clicked — wipes both display and picker values
      onClear() {
        this.dateValue = null;
        this.defaultFormatDate = '';
      },
      // Called by v-date-picker @input — replaces the defaultFormatDate watcher
      onDatePicked(isoDate) {
        this.dateValue = this.toDisplayFormat(isoDate);
        this.$refs.updateDiv.focus();
      },
      // ISO YYYY-MM-DD → display M/D/YY
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${+month}/${+day}/${year.substr(-2)}`;
      },
      // Any display format or Date object → ISO YYYY-MM-DD (for v-date-picker v-model).
      // Must handle whatever the backend sends: US (MM/DD/YYYY), EU (DD/MM/YYYY),
      // ISO (YYYY-MM-DD or with T timestamp), GLYPH (yyyy年mm月dd日), or a Date object.
      formatDate1(date) {
        if (!date) return null;

        // Date object → extract parts directly (unambiguous)
        if (date instanceof Date) {
          const yyyy = date.getFullYear();
          const mm = String(date.getMonth() + 1).padStart(2, '0');
          const dd = String(date.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd}`;
        }

        const str = String(date).trim();

        // ISO / timestamp: YYYY-MM-DD[T...] — already in the right base format
        if (/^\d{4}-\d{1,2}-\d{1,2}/.test(str)) {
          return str.slice(0, 10);
        }

        // GLYPH: e.g. "2026年02月15日"
        const glyphMatch = str.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
        if (glyphMatch) {
          const [, yyyy, mm, dd] = glyphMatch;
          return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
        }

        // Slash-separated: MM/DD/YYYY (US), DD/MM/YYYY (EU), or MM/DD/YY
        const parts = str.split('/');
        if (parts.length !== 3) return null;

        let [a, b, c] = parts;
        // Expand 2-digit year
        if (c.length === 2) c = '20' + c;
        if (c.length !== 4) return null;

        const fmt = this.dateFormat || 'US';
        let month, day;

        if (fmt === 'EU' || fmt === 'European') {
          // DD/MM/YYYY
          day = a.padStart(2, '0');
          month = b.padStart(2, '0');
        } else {
          // US (default): MM/DD/YYYY
          month = a.padStart(2, '0');
          day = b.padStart(2, '0');
        }

        return `${c}-${month}-${day}`;
      },
      // M/D/YY → MM/DD/20YY (emit format)
      formatDate2(date) {
        if (!date) return null;
        let [month, day, year] = date.split('/');
        if (month.length == 1) {
          month = '0' + month;
        }
        if (day.length == 1) {
          day = '0' + day;
        }
        return `${month}/${day}/20${year}`;
      },
      // ISO YYYY-MM-DD → the store's display format (matches what the backend produces)
      toDisplayFormat(isoDate) {
        if (!isoDate) return null;
        const [yyyy, mm, dd] = isoDate.split('-');
        const fmt = this.dateFormat || 'US';
        if (fmt === 'EU' || fmt === 'European') return `${dd}/${mm}/${yyyy}`;
        if (fmt === 'ISO') return isoDate;
        if (fmt === 'GLYPH' || fmt === 'LOCALIZEDGLYPH')
          return `${yyyy}年${mm}月${dd}日`;
        return `${mm}/${dd}/${yyyy}`; // US default
      },
      toggleEditInput() {
        this.item[this.activeKeyName] = !this.item[this.activeKeyName];
        if (!this.item[this.activeKeyName]) {
          // Compare using ISO so format differences don't cause false "changed" detection
          const originalIso = this.formatDate1(this.item[this.keyName]);
          if (originalIso !== this.defaultFormatDate) {
            if (!this.defaultFormatDate) {
              // Cleared — wipe the field and emit empty
              this.item[this.keyName] = null;
              this.$emit('updated', this.item, null);
            } else {
              // Update local display in the store's own format — not always US
              this.item[this.keyName] = this.toDisplayFormat(
                this.defaultFormatDate
              );
              // Backend receives MM/DD/YYYY derived from ISO defaultFormatDate
              const [yyyy, mm, dd] = this.defaultFormatDate.split('-');
              this.$emit('updated', this.item, `${mm}/${dd}/${yyyy}`);
            }
          }
        } else {
          // Entering edit mode — init picker value and display value in one step
          this.defaultFormatDate = this.formatDate1(this.item[this.keyName]);
          this.dateValue = this.item[this.keyName] || '';
          this.dateMenu = true;
        }
      },
    },
  };
</script>

<style lang="scss" scoped></style>
