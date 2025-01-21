<template>
  <div>
    <v-menu
      ref="menu"
      v-model="menu"
      :close-on-content-click="false"
      :return-value.sync="date"
      transition="scale-transition"
      min-width="290px"
    >
      <template v-slot:activator="{ on, attrs }">
        <v-text-field
          autoComplete="off"
          prepend-icon="event"
          icon-size="40"
          color="primary"
          class="input-border"
          autofocus
          solo
          flat
          hide-details
          readonly
          v-model="date"
          v-bind="attrs"
          v-on="on"
        ></v-text-field>
      </template>
      <v-date-picker
        v-model="defaultFormatDate"
        color="accent"
        :min="new Date().toISOString().substr(0, 10)"
        no-title
        scrollable
      >
        <v-spacer></v-spacer>
        <v-btn text large color="primary" @click="menu = false">Cancel</v-btn>
        <v-btn depressed large color="primary" @click="$refs.menu.save(date)">
          OK
        </v-btn>
      </v-date-picker>
    </v-menu>
    <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn depressed text v-if="showclear" @click="(date = null), update()">
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div>
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';
  export default {
    name: 'EditDesignDate',
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      showclear: {
        type: Boolean,
        default: true,
      },
    },
    data() {
      return {
        date: null,
        defaultFormatDate: null,
        menu: false,
        initialVal: null,
      };
    },
    mounted() {
      this.setDefault();
    },
    watch: {
      defaultFormatDate(value) {
        this.date = this.formatDate(value);
        this.update();
      },
    },
    methods: {
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.date;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.date = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .v-input::v-deep {
    .v-input__prepend-outer {
      margin-right: 20px;
      .v-icon {
        font-size: 28px;
        top: 2px;
      }
    }
  }
</style>
