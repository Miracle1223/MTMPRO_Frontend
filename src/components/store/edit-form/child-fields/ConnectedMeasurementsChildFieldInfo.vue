<template>
  <v-card
    outlined
    class="my-2"
    :style="$vuetify.breakpoint.smAndDown ? 'width: 100%' : 'width: 378px'"
  >
    <v-card-text>
      <div class="d-flex align-center font-weight-bold pb-0">
        <v-icon class="mr-1">mdi-multicast</v-icon>
        <div>Connected Measurements</div>
      </div>
      <div v-if="emptyFieldsCount !== 0">
        {{ emptyFieldsCount }}
        {{ emptyFieldsCount === 1 ? "measurement" : "measurements" }} will be
        updated automatically
      </div>
      <div v-if="nonEmptyFieldsCount !== 0">
        {{ nonEmptyFieldsCount }} existing measurements must be updated manually
      </div>
      <div>
        <a @click.stop="handleClickOverwrite" class="underline"
          >Manage '{{ linkedItem && linkedItem.name }}' Measurements
        </a>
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
    linkedItem: {
      type: Object,
      default: () => {},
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
