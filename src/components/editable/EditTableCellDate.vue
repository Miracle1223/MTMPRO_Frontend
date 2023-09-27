<template>
  <div style="height: 100%" class="editCellWrapper" ref="updateDiv">
    <div v-if="item[activeKeyName]" class="editCellActive">
      <!-- textfield save on 1) icon click 2) enter key or 3) field blur -->
      <v-menu
        ref="dateMenu"
        v-model="dateMenu"
        :close-on-content-click="false"
        :return-value.sync="dateValue"
        transition="scale-transition"
        offset-y
      >
        <template v-slot:activator="{ on }">
          <v-text-field
            v-model="dateValue"
            prepend-inner-icon="mdi-airplane-clock"
            readonly
            v-on="on"
            clearable
            class="mt-0"
            tabindex="3"
            hide-details
          >
            <template v-slot:append>
              <v-icon color="success" @click="toggleEditInput" size="17">
                mdi-check
              </v-icon>
            </template>
          </v-text-field>
        </template>
        <v-date-picker
          :min="new Date().toISOString().slice(0, 10)"
          v-model="defaultFormatDate"
          ref="picker1"
          color="accent"
          no-title
          class="pb-3"
          @input="$refs.updateDiv.focus()"
        >
        </v-date-picker>
      </v-menu>
    </div>
    <div
      v-else
      @click="toggleEditInput"
      class="d-flex flex-row align-center editCellInactive"
    >
      <div>{{ item[keyName] | normalDate1 }}</div>
      <v-icon size="15" class="ml-auto editPencilIcon" color="grey lighten-1">
        mdi-pencil
      </v-icon>
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
import { filters } from "@/utils/filters";

export default {
  name: "EditDesignSingleLineTextField",
  mixins: [mixin],
  filters,
  props: {
    item: {
      type: Object,
      default: () => {},
    },
    keyName: {
      type: String,
      default: "",
    },
    activeKeyName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      dateValue: null,
      dateMenu: false,
      defaultFormatDate: "",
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
    dateValue(val) {
      if (!val) {
        this.defaultFormatDate = "";
      } else if (val && this.$refs.dateMenu) {
        this.$refs.dateMenu.save(val);
      }
    },
  },
  methods: {
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    },
    estShippingDate(val) {
      if (!val) {
        this.defaultFormatDate = "";
      } else if (val && this.$refs.estShippingDateMenu) {
        this.$refs.estShippingDateMenu.save(val);
      }
    },
    toggleEditInput() {
      this.item[this.activeKeyName] = !this.item[this.activeKeyName];
      if (!this.item[this.activeKeyName]) {
        if (this.item[this.keyName] != this.dateValue) {
          this.item[this.keyName] = this.dateValue;
          this.$emit("updated", this.item, this.dateValue);
        }
      } else {
        this.dateValue = this.item[this.keyName];
      }
    },
  },
};
</script>

<style lang="scss" scoped></style>
