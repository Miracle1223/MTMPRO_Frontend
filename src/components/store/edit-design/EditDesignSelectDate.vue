<template>
  <v-col class="px-6 mt-3">
    <v-card class="pa-5" flat outlined>
      <v-menu
        ref="menu"
        v-model="menu"
        :close-on-content-click="false"
        :return-value.sync="date"
        transition="scale-transition"
        offset-y
        min-width="290px"
      >
        <template v-slot:activator="{ on, attrs }">
          <v-text-field
            autofocus
            v-model="date"
            prepend-icon="event"
            color="primary"
            readonly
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
          <v-btn text color="primary" @click="menu = false">Cancel</v-btn>
          <v-btn depressed color="primary" @click="$refs.menu.save(date)"
            >OK</v-btn
          >
        </v-date-picker>
      </v-menu>
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-4 btn-darken"
      text
      @click="(date = null), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignDate",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    showclear: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      date: null,
      defaultFormatDate: null,
      menu: false,
      initialVal: null
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    defaultFormatDate(value) {
      this.date = this.formatDate(value);
      this.update();
    }
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.date;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.date = this.item.selected;
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="css" scoped></style>
