<template>
  <div>
    <template
      v-if="$vuetify.breakpoint.mdAndUp && galleryView && isGalleryEnabled"
    >
      <v-row class="mb-7">
        <v-col
          v-for="(op, index) in item.options"
          v-show="isVisible(op)"
          :key="index"
          tabindex="-1"
          :class="
            gallerySize == 'sm'
              ? 'col-md-3'
              : gallerySize == 'md'
              ? 'col-md-6'
              : gallerySize == 'lg'
              ? 'col-md-12'
              : ''
          "
        >
          <v-card
            :input-value="active"
            @click="select(index)"
            outlined
            class="hover-card-outline"
            :class="index === settings ? 'gallery-selected' : ''"
          >
            <div
              style="background-size: contain; background-position: center"
              :style="
                (gallerySize == 'sm'
                  ? 'height:100px;'
                  : gallerySize == 'md'
                  ? 'height: 220px;'
                  : gallerySize == 'lg'
                  ? 'height: 400px;'
                  : '') +
                'background-image: url(' +
                op.image +
                ')'
              "
            >
              <!-- I will adjust height based on sm md lg -->
            </div>
            <v-card-text class="py-2 px-4">
              <div>{{ op.value }}</div>
              <div class="manf-code" v-if="showManuCode">
                {{ op.mfCode }}
              </div></v-card-text
            >
          </v-card>
        </v-col></v-row
      >
    </template>
    <template v-else>
      <v-list flat class="py-0 mx-n8">
        <v-list-item-group v-model="settings" :multiple="false" class="options">
          <v-list-item
            v-for="(op, index) in item.options"
            v-show="isVisible(op)"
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
                <div>{{ op.value }}</div>
                <div class="manf-code" v-if="showManuCode">
                  {{ op.mfCode }}
                </div>
              </v-list-item-content>
              <v-list-item-content>
                <v-btn
                  depressed
                  class="mb-2"
                  @click.stop="applyToLinked"
                  tabindex="5"
                  v-if="isLinkedOption(op)"
                  :disabled="!isLinkedOptionSelected(op)"
                >
                  Apply to Linked Measurements
                  <v-icon>mdi-diversify</v-icon>
                </v-btn>
              </v-list-item-content>
            </template>
          </v-list-item>
        </v-list-item-group>
      </v-list>
    </template>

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
import { mapGetters } from "vuex";
import { isNullish } from "@/utils/utils";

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
    search: {
      type: String,
      default: "",
    },
    linked: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      galleryView: true,
      gallerySize: "sm",
      settings: null,
      initialVal: null,
      hint: true,
      active: "",
      curLinkedField: null,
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
  computed: {
    ...mapGetters({
      isGalleryEnabled: "isGalleryEnabled",
    }),
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.settings;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      this.parseExtraField(this.item);
      this.getDefaultField();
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
    getDefaultField() {
      this.linked.some((data) => {
        this.curLinkedField = data.fields.find(
          (f) => f.field.id == this.item.id
        );
        return this.curLinkedField;
      });
    },
    isLinkedOption(op) {
      if (!this.curLinkedField || !this.curLinkedField.fieldOption) {
        return;
      }
      return this.curLinkedField.fieldOption.id == op.id;
    },
    isLinkedOptionSelected(op) {
      if (isNullish(this.settings)) {
        return false;
      }
      return this.item.options[this.settings].id == op.id;
    },
    parseExtraField(field) {
      const arr = (field.extra || "").split(",");
      this.galleryView = arr[0] == "gallery";
      this.gallerySize = arr[1] || "md";
      // this.hint = arr[2] == "display";
    },
    select(index) {
      if (this.settings == index) {
        this.settings = undefined;
      } else {
        this.settings = index;
      }
    },
    isVisible(opt) {
      const regex = new RegExp(this.search, "i");
      const value = opt.value || "";
      const mfCode = opt.mfCode || "";
      return value.search(regex) >= 0 || mfCode.search(regex) >= 0;
    },
    applyToLinked() {},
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
.selected {
  outline: 2px blue solid !important;
}
</style>
