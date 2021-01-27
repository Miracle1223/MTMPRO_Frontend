<template>
  <v-col class="px-6 mt-3">
    <v-card flat outlined>
      <v-list flat class="py-0">
        <v-list-item-group v-model="settings" :multiple="true">
          <v-list-item
            v-for="(op, index) in item.options"
            :key="index"
            tabindex="-1"
          >
            <template v-slot:default="{ active }">
              <v-list-item-action>
                <v-checkbox :input-value="active" color="primary"></v-checkbox>
              </v-list-item-action>

              <v-list-item-content>
                <v-list-item-title>{{ op.value }}</v-list-item-title>
              </v-list-item-content>
            </template>
          </v-list-item>
        </v-list-item-group>
      </v-list>
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-4 btn-darken"
      text
      @click="(settings = []), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignMultipleSelectField",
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
      settings: [],
      initialVal: null
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    settings() {
      this.update();
    }
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.settings;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.settings = this.item.selected;
        // this.initialVal = this.item.selected ? this.item.selected : [-1];
        const typeOfSelectedVal = typeof this.item.selected;
        if (typeOfSelectedVal !== "object") {
          this.initialVal = [-1];
        } else {
          this.initialVal = this.item.selected ? this.item.selected : [-1];
        }
        this.$forceUpdate();
      }
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="scss" scoped></style>
