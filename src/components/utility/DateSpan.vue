<template>
  <span v-if="date" translate="no">
    <template v-if="($auth.isManufAdmin || $auth.isManufRep) && datePreference">
      <template v-if="datePreference === 'EU'">
        <span>{{ day }}</span>
        <span class="date-sep">/</span>
        <span>{{ month }}</span>
        <span class="date-sep">/</span>
        <span>{{ year }}</span>
      </template>
      <template v-else-if="datePreference === 'ISO'">
        <span>{{ yearFull }}</span>
        <span class="date-sep">-</span>
        <span>{{ month }}</span>
        <span class="date-sep">-</span>
        <span>{{ day }}</span>
      </template>
      <template v-else-if="datePreference === 'GLYPH'">
        <span>{{ yearFull }}</span>
        <span class="date-sep">年</span>
        <span>{{ month }}</span>
        <span class="date-sep">月</span>
        <span>{{ day }}</span>
        <span class="date-sep">日</span>
      </template>
      <template v-else>
        <span>{{ month }}</span>
        <span class="date-sep">/</span>
        <span>{{ day }}</span>
        <span class="date-sep">/</span>
        <span>{{ year }}</span>
      </template>
    </template>

    <template v-else>
      <template v-if="storeDateFormat === DATE_FORMATS.European">
        <span>{{ day }}</span>
        <span class="date-sep">/</span>
        <span>{{ month }}</span>
        <span class="date-sep">/</span>
        <span>{{ year }}</span>
      </template>
      <template v-else-if="storeDateFormat === DATE_FORMATS.ISO">
        <span>{{ yearFull }}</span>
        <span class="date-sep">-</span>
        <span>{{ month }}</span>
        <span class="date-sep">-</span>
        <span>{{ day }}</span>
      </template>
      <template v-else-if="storeDateFormat === DATE_FORMATS.LOCALIZEDGLYPH">
        <span>{{ yearFull }}</span>
        <span class="date-sep">年</span>
        <span>{{ month }}</span>
        <span class="date-sep">月</span>
        <span>{{ day }}</span>
        <span class="date-sep">日</span>
      </template>
      <template v-else>
        <span>{{ month }}</span>
        <span class="date-sep">/</span>
        <span>{{ day }}</span>
        <span class="date-sep">/</span>
        <span>{{ year }}</span>
      </template>
    </template>
    <span class="ml-1" v-if="showTime">
      <span>{{ hour }}</span>
      <span class="date-sep">:</span>
      <span>{{ minute }} {{ ampm }}</span>
    </span>
  </span>
  <span v-else></span>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { DATE_FORMATS } from '@/utils/constant';

  export default {
    name: 'DateSpan',
    props: {
      date: {
        type: [String, Date],
        default: '',
      },
      fullYear: {
        type: Boolean,
        default: false,
      },
      showTime: {
        type: Boolean,
        default: false,
      },
    },
    computed: {
      ...mapGetters(['storeDateFormat']),
      ...mapGetters({
        datePreference: 'internationalUserSettings/datePreference',
      }),
      DATE_FORMATS() {
        return DATE_FORMATS;
      },
      // ✅ Create Date object ONCE and reuse it
      parsedDate() {
        return new Date(this.date);
      },
      year() {
        const dateStr = this.fullYear
          ? this.parsedDate.getFullYear()
          : this.parsedDate.getFullYear().toString().slice(-2).padStart(2, '0');
        return dateStr;
      },
      yearFull() {
        return this.parsedDate.getFullYear();
      },
      month() {
        return String(this.parsedDate.getMonth() + 1).padStart(2, '0');
      },
      day() {
        return String(this.parsedDate.getDate()).padStart(2, '0');
      },
      hour() {
        return String(this.parsedDate.getHours()).padStart(2, '0');
      },
      minute() {
        return String(this.parsedDate.getMinutes()).padStart(2, '0');
      },
      ampm() {
        return this.parsedDate.getHours() >= 12 ? 'PM' : 'AM';
      },
    },
  };
</script>
