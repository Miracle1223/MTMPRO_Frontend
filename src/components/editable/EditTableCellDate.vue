<template>
  <div style="height: 100%" class="editCellWrapper" ref="updateDiv">
    <div class="editCellActive" :class="item[activeKeyName] ? '' : 'd-none'">
      <!-- textfield save on 1) icon click 2) enter key or 3) field blur -->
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
          @input="$refs.updateDiv.focus()"
        ></v-date-picker>
        <!-- :min="new Date().toISOString().slice(0, 10)" -->
      </v-menu>
    </div>
    <div
      class="d-flex flex-row align-center editCellInactive"
      @click="toggleEditInput"
      :style="{ display: !item[activeKeyName] ? '' : 'none!important' }"
    >
      <!-- <div>{{ item[keyName] | normalDate1 }}</div> -->
      <date-span :date="item[keyName]" />
      <v-icon size="15" class="ml-auto editPencilIcon" color="grey lighten-1">
        mdi-pencil
      </v-icon>
    </div>
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';
  import { filters } from '@/utils/filters';
  import DateSpan from '../utility/DateSpan.vue';

  export default {
    name: 'EditDesignSingleLineTextField',
    components: {
      DateSpan,
    },
    mixins: [mixin],
    filters,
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
    },
    data() {
      return {
        dateValue: null,
        dateMenu: false,
        defaultFormatDate: '',
      };
    },
    mounted() {},
    watch: {
      dateMenu(val) {
        if (!val) {
          this.toggleEditInput();
        }
      },
      defaultFormatDate(value) {
        this.dateValue = this.formatDate(value);
      },
    },
    methods: {
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${+month}/${+day}/${year.substr(-2)}`;
      },
      formatDate1(date) {
        if (!date) return null;
        if (date instanceof Date) {
          const mm = String(date.getMonth() + 1).padStart(2, '0');
          const dd = String(date.getDate()).padStart(2, '0');
          const yyyy = date.getFullYear();
          date = `${mm}/${dd}/${yyyy}`; // e.g., "06/26/2025"
        }
        let [month, day, year] = date.split('/');
        if (month.length == 1) {
          month = '0' + month;
        }
        if (day.length == 1) {
          day = '0' + day;
        }
        return `${year}-${month}-${day}`;
      },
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
      toggleEditInput() {
        this.item[this.activeKeyName] = !this.item[this.activeKeyName];
        if (!this.item[this.activeKeyName]) {
          if (this.item[this.keyName] != this.formatDate2(this.dateValue)) {
            this.item[this.keyName] = this.formatDate2(this.dateValue);
            this.$emit('updated', this.item, this.formatDate2(this.dateValue));
          }
        } else {
          // this.dateValue = this.item[this.keyName];
          this.defaultFormatDate = this.formatDate1(this.item[this.keyName]);
          this.dateMenu = true;
        }
      },
    },
  };
</script>

<style lang="scss" scoped></style>
