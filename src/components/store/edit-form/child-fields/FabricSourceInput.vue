<template>
  <div class="pt-3">
    <v-list
      flat
      :class="$vuetify.breakpoint.xsOnly ? 'mx-n6 mt-n3' : 'mx-n8 mt-n2'"
    >
      <v-list-item-group v-model="index" :multiple="false" class="options">
        <div v-for="(op, i) in fabricSources" :key="'item' + i">
          <v-card-subtitle
            v-if="i == 0 && op.isStockFabric"
            class="caps pl-8 pt-2 pb-2"
          >
            Manufacturer
          </v-card-subtitle>
          <v-card-subtitle v-else-if="i == 0" class="caps pl-8 pt-2 pb-2">
            CMT
          </v-card-subtitle>
          <v-card-subtitle
            v-if="i == 1 && fabricSources[0].isStockFabric"
            class="caps pl-8 mt-5 pb-2"
          >
            CMT
          </v-card-subtitle>
          <v-list-item
            @click="select(i)"
            tabindex="-1"
            class="pl-8 d-flex align-center"
            v-ripple="{ class: `primary--text`, center: true }"
          >
            <template v-slot:default="{ active }">
              <v-list-item-action>
                <v-checkbox :input-value="active" color="primary"></v-checkbox>
              </v-list-item-action>
              <v-list-item-content>
                <div>{{ op.name }}</div>
              </v-list-item-content>
            </template>
          </v-list-item>
        </div>
      </v-list-item-group>
    </v-list>
    <!-- <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn depressed text v-if="showclear" @click="resetFabricSource">
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div> -->
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "EditDesignFabricSourceInput",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {},
    },
    garment: {
      type: Object,
      default: () => {},
    },
    showclear: {
      type: Boolean,
      default: true,
    },
    showName: {
      type: String,
      default: "",
    },
    bAutoNext: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      fabricSources: [],
      fabricSourceId: 0,
      index: -1,
      initialVal: null,
      timer: null,
      progress: 0,
      startTimer: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  async mounted() {
    await this.fetchSelectedFabricSources();
    this.fabricSourceId = this.item.selected;
    this.initialVal = this.item.selected;
    this.index = this.fabricSources.findIndex(
      (fs) => fs.id == this.fabricSourceId
    );
    // in case of CMT fabrics only
    if (this.garment.option == 2) {
      this.fabricSources = this.fabricSources.filter((el) => !el.isStockFabric);
    } else {
      this.updateInStockFabricName();
    }
    //TIMER
    this.timer = setInterval(() => {
      if (!this.bAutoNext) {
        return;
      }
      if (this.startTimer) {
        this.progress += 15; //2.5
      }
      if (this.progress > 100) {
        this.$emit("next");
      }
    }, 50); //3.8actual timer
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  watch: {
    "item.selected"() {
      this.fabricSourceId = this.item.selected;
      this.index = this.fabricSources.findIndex(
        (fs) => fs.id == this.fabricSourceId
      );
    },
    fabricSourceId() {
      this.update();
    },
    index(v) {
      if (v != -1) {
        this.fabricSourceId = this.fabricSources[v] && this.fabricSources[v].id;
      }
    },
  },
  methods: {
    getFabricSourceName() {
      let fabricSource = this.fabricSources.find(
        (fab) => fab.id == this.fabricSourceId
      );
      if (!fabricSource) {
        return "";
      }
      return fabricSource.name;
    },
    update() {
      let updatedVal = this.item;
      updatedVal["selected_name"] = this.getFabricSourceName(
        this.fabricSourceId
      );
      updatedVal["selected"] = this.fabricSourceId;
      let fabricSource = this.fabricSources.find(
        (fab) => fab.id == this.fabricSourceId
      );
      if (!this.bAutoNext) {
        this.$nextTick(() => {
          this.$emit("beforeExit", this.item);
        });
      }
      if (!fabricSource) {
        this.$emit("update", {
          fabricSource: false,
        });
        return;
      }
      this.$emit("update", {
        fabricSource: true,
        ...fabricSource,
      });
    },
    resetFabricSource() {
      this.fabricSourceId = 0;
      this.index = 0;
      this.update();
    },
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select/${this.storeId}`
        );
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    updateInStockFabricName() {
      const inStockFabric = this.fabricSources[0];
      if (inStockFabric && this.showName) {
        inStockFabric.name = this.showName;
      }
    },
    select(i) {
      if (i == this.index) {
        this.startTimer = false;
        this.progress = 0;
      } else {
        if (this.bAutoNext) {
          this.startTimer = true;
        }
        this.progress = 0;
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
