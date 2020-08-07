<template>
  <v-col class="px-5">
    <v-card flat outlined>
      <v-list flat class="py-0">
        <v-list-item-group v-model="settings" :multiple="true">
          <v-list-item v-for="(op, index) in item.options" :key="index">
            <template v-slot:default="{ active, toggle }">
              <v-list-item-action>
                <v-checkbox
                  v-model="active"
                  color="primary"
                  @click="toggle"
                ></v-checkbox>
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
      class="float-right mt-2"
      text
      @click="(settings = []), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
export default {
  name: "EditDesignMultipleSelectField",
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
      settings: []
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
        this.$forceUpdate();
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
