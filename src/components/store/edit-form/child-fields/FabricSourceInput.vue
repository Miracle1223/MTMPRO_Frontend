<template>
  <div>
    <form autocomplete="off">
      <v-autocomplete
        class="pb-2"
        prepend-inner-icon="mdi-magnify"
        clearable
        @click:clear="resetFabricSource()"
        :items="fabricSources"
        item-text="name"
        item-value="id"
        label="Type a fabric source name"
        v-model="fabricSourceId"
      >
        <template v-slot:no-data>
          <v-list-item>
            <v-list-item-title v-if="fabricSources && fabricSources.length">
              Type a fabric source name
            </v-list-item-title>
            <v-list-item-title v-else>No Data Available</v-list-item-title>
          </v-list-item>
        </template>
      </v-autocomplete>
    </form>
    <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn depressed text v-if="showclear" @click="resetFabricSource">
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div>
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
    showclear: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      fabricSources: [],
      fabricSourceId: 0,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  async mounted() {
    await this.fetchFabricSources();
    this.fabricSourceId = this.item.selected;
  },
  watch: {
    fabricSourceId() {
      this.update();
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
      this.$emit("update", updatedVal);
    },
    resetFabricSource() {
      this.fabricSourceId = 0;
    },
    async fetchFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/store/${this.storeId}`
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
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped></style>
