<template>
  <v-card outlined class="my-2">
    <v-card-title class="py-2 font-weight-bold">
      <v-icon class="mr-2">mdi-multicast</v-icon>
      Connected Measurements
    </v-card-title>
    <v-card-text>
      <div>
        {{ emptyFieldsCount }} empty measurements will be updated automatically
      </div>
      <div>
        {{ nonEmptyFieldsCount }} existing measurements will not be updated
      </div>
      <div>
        <a @click.stop="handleClickOverwrite" class="hover-link"
          >Review and Overwrite</a
        >
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: "ConnectedMeasurementsChildFieldInfo",
  props: {
    fields: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    emptyFieldsCount() {
      return this.fields.filter((item) => !item.value).length;
    },
    nonEmptyFieldsCount() {
      return this.fields.filter((item) => item.value).length;
    },
  },
  data() {
    return {};
  },
  methods: {
    handleClickOverwrite() {
      this.$emit("overwrite");
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
