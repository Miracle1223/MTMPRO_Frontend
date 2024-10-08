<template>
  <div>
    <template v-if="$vuetify.breakpoint.smAndUp && galleryView">
      <!--  && isGalleryEnabled -->
      <template v-for="(data, gi) in selectOptions">
        <v-card-subtitle
          v-if="data.header"
          :key="'header' + gi"
          class="caps pl-8 pt-8 pb-2"
        >
          {{ data.header.value }}

          <!-- manf code -->
          <div class="header-manf-code" v-if="showManuCode">
            {{ data.header.mfCode }}
          </div>
        </v-card-subtitle>
        <v-row class="mt-3 mb-7" :key="'row' + gi">
          <v-col
            v-for="(op, index) in data.options"
            v-show="isVisible(op)"
            :key="'option' + index"
            tabindex="-1"
            :class="
              gallerySize == 'xs'
                ? 'col-md-3 col-sm-3'
                : gallerySize == 'sm'
                ? 'col-md-4 col-sm-4'
                : gallerySize == 'md'
                ? 'col-md-6 col-sm-6'
                : gallerySize == 'lg'
                ? 'col-md-12'
                : ''
            "
          >
            <v-card
              :input-value="active"
              @click="select(op.index)"
              @keydown.enter="handleEnter(op.index)"
              flat
              style="border: 1px solid transparent"
              class="hover-card-border"
              :class="{ 'gallery-selected': settings.indexOf(op.index) >= 0 }"
              :ripple="false"
            >
              <div
                :class="
                  $vuetify.breakpoint.smAndDown ? 'pt-1 px-1' : 'pt-2 px-2'
                "
              >
                <!-- checkmark -->
                <div
                  style="position: absolute; top: 4px; left: 4px; z-index: 2"
                >
                  <v-icon
                    v-if="settings.indexOf(op.index) >= 0"
                    size="26"
                    color="primary"
                    style="z-index: 1"
                    >mdi-checkbox-marked
                  </v-icon>
                  <v-icon
                    size="24"
                    color="grey lighten-2"
                    style="position: absolute; left: 1px; top 1px; z-index: 0"
                    >mdi-checkbox-blank-outline
                  </v-icon>
                  <v-icon
                    size="24"
                    color="white"
                    style="position: absolute; left: 1px; top 1px; z-index: -1"
                    >mdi-checkbox-blank
                  </v-icon>
                </div>
                <!-- Adjust imge height based on sm md lg -->
                <div
                  v-if="op.itemType !== 'WRITE_IN'"
                  style="background-size: contain; background-position: center"
                  :style="
                    (gallerySize == 'xs'
                      ? 'height:100px;'
                      : gallerySize == 'sm'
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
                ></div>
                <v-card-text class="py-1 px-0 text-center">
                  <div>{{ op.value }}</div>
                  <!-- manf code -->
                  <div class="manf-code" v-if="showManuCode">
                    {{ op.mfCode }}
                  </div>
                  <div v-if="op.itemType === 'WRITE_IN'">
                    <write-in-option
                      :option="op"
                      :disabled="settings.indexOf(op.index) === -1"
                      @content-changed="dataChanged = true"
                      @update-option="$emit('update-option')"
                    />
                  </div>
                  <div
                    v-if="op.itemType === 'SELECT' && op.hasDescription"
                    v-html="op.description"
                  ></div>
                </v-card-text>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </template>
    </template>
    <template v-else>
      <v-list
        flat
        class="pb-0 pt-3"
        :class="$vuetify.breakpoint.xsOnly ? 'mx-n7 mt-n3' : 'mx-n8'"
      >
        <v-list-item-group v-model="settings" :multiple="true">
          <div v-for="(op, index) in item.options" :key="'opt' + index">
            <v-card-subtitle
              v-if="op.itemType === 'HEADER'"
              class="caps pl-8 pt-8 pb-2"
            >
              {{ op.value }}

              <!-- manf code -->
              <div class="header-manf-code" v-if="showManuCode">
                {{ op.mfCode }}
              </div>
            </v-card-subtitle>
            <v-list-item
              :value="index"
              @keydown.enter="handleEnter(index)"
              v-else
              v-show="isVisible(op)"
              tabindex="-1"
              class="pl-8"
            >
              <template v-slot:default="{ active }">
                <v-list-item-action style="align-self: center">
                  <v-checkbox
                    :input-value="active"
                    color="primary"
                  ></v-checkbox>
                </v-list-item-action>
                <v-list-item-content>
                  <div class="d-flex align-center" style="gap: 16px">
                    <div>
                      <div>{{ op.value }}</div>
                      <div class="manf-code" v-if="showManuCode">
                        {{ op.mfCode }}
                      </div>
                    </div>
                    <div v-if="op.itemType === 'WRITE_IN'">
                      <write-in-option
                        :option="op"
                        :disabled="!active"
                        @content-changed="dataChanged = true"
                        @update-option="$emit('update-option')"
                      />
                    </div>
                  </div>
                  <div
                    v-if="op.itemType === 'SELECT' && op.hasDescription"
                    v-html="op.description"
                  ></div>
                </v-list-item-content>
              </template>
            </v-list-item>
          </div>
        </v-list-item-group>
      </v-list>
    </template>
    <!-- <div class="w-100 text-right">
      <v-btn depressed text v-if="showclear" @click="(settings = []), update()">
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
    <v-card
      v-ripple="{ center: true, class: 'black--text' }"
      class="align-center justify-center"
      :class="$vuetify.breakpoint.xsOnly ? 'd-none' : 'd-flex'"
      style="
        height: 54px;
        width: 100%;
        margin: 30px 3px 3px 3px;
        overflow: hidden;
        cursor: pointer;
      "
      max-width="200"
      @click="$emit('next')"
    >
      Next<v-icon class="ml-2">mdi-arrow-right-bottom</v-icon></v-card
    >
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
import { mapGetters } from "vuex";
import { getSelectOptionItems } from "@/utils/utils";
import WriteInOption from "@/components/store/edit-form/child-fields/WriteInOption.vue";

export default {
  name: "EditDesignMultipleSelectField",
  components: {
    WriteInOption,
  },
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
  },
  data() {
    return {
      galleryView: true,
      gallerySize: "sm",
      settings: [],
      initialVal: null,
      active: "",
      selectOptions: [],
      dataChanged: false,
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
    handleEnter(index) {
      if (!this.settings.includes(index)) {
        this.settings.push(index);
      }
    },
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.settings;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      this.parseExtraField(this.item);
      if (Object.keys(this.item).length) {
        this.settings = this.item.selected || [];
        // this.initialVal = this.item.selected ? this.item.selected : [-1];
        const typeOfSelectedVal = typeof this.item.selected;
        if (typeOfSelectedVal !== "object") {
          this.initialVal = [-1];
        } else {
          this.initialVal = this.item.selected ? [...this.item.selected] : [-1];
        }
        this.$forceUpdate();
      }
      if (this.galleryView) {
        this.selectOptions = getSelectOptionItems(this.item.options);
      }
    },
    parseExtraField(field) {
      const arr = (field.extra || "").split(",");
      this.galleryView = arr[0] == "gallery";
      this.gallerySize = arr[1] || "md";
      // this.hint = arr[2] == "display";
    },
    select(index) {
      let pos = this.settings.indexOf(index);
      if (pos == -1) {
        this.settings.push(index);
      } else {
        this.settings.splice(pos, 1);
      }
    },
    setValue(value) {
      this.settings = value;
    },
    isVisible(opt) {
      const regex = new RegExp(this.search, "i");
      const value = opt.value || "";
      const mfCode = opt.mfCode || "";
      return value.search(regex) >= 0 || mfCode.search(regex) >= 0;
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
.gallery-selected {
  border-color: transparent !important;
}
.v-card--link:before {
  display: none;
}
.link-button.list::v-deep .v-btn__content {
  margin-top: -2px !important;
}
.v-input--checkbox::v-deep .mdi-checkbox-marked::before {
  font-size: 24px;
}
.v-input--checkbox::v-deep .mdi-checkbox-blank-outline::before {
  font-size: 24px;
}
</style>
