<template>
  <div>
    <v-list flat class="py-0 mx-n8">
      <v-list-item-group v-model="settings" :multiple="false" class="options">
        <v-list-item
          v-for="(op, index) in item.options"
          :key="index"
          tabindex="-1"
          class="pl-8"
          v-ripple="{ class: `primary--text`, center: true }"
        >
          <template v-slot:default="{ active }">
            <v-list-item-action style="align-self: center">
              <v-checkbox :input-value="active" color="primary"></v-checkbox>
            </v-list-item-action>
            <v-list-item-content>
              {{ op.value }} <br />
              <span class="primary--text" v-if="showManuCode">
                {{ op.mfCode }}
              </span>
            </v-list-item-content>
          </template>
        </v-list-item>
      </v-list-item-group>
    </v-list>
    <div class="w-100 text-right">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(settings = null), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignSelectField",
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
    showManuCode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      settings: null,
      initialVal: null,
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    settings() {
      this.update();
    },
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
        const typeOfSelectedVal = typeof this.item.selected;
        if (typeOfSelectedVal !== "number") {
          // this.initialVal = this.item.selected ? this.item.selected : -1;
          this.initialVal = -1;
        } else {
          this.initialVal = this.item.selected >= 0 ? this.item.selected : -1;
        }
        this.$forceUpdate();
      }
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
.v-input--checkbox::v-deep .mdi-checkbox-marked::before {
  content: "\F0133";
}
.v-input--checkbox::v-deep .mdi-checkbox-blank-outline::before {
  content: "\F0766";
}
</style>
