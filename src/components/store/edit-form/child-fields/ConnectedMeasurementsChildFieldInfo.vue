<template>
  <v-card outlined class="my-2">
    <v-card-text>
      <div class="d-flex align-center font-weight-bold pb-0">
        <v-icon class="mr-1">mdi-multicast</v-icon>
        <div>Connected Measurements</div>
      </div>

      <!-- <div>{{ linkedItem && linkedItem.name }}</div> -->

      <div v-if="emptyFieldsCount > 0">
        {{ emptyFieldsCount }}
        {{ emptyFieldsCount === 1 ? 'measurement' : 'measurements' }} will be
        updated automatically
      </div>
      <div v-if="nonEmptyFieldsCount > 0">
        {{ nonEmptyFieldsCount }} existing
        {{ nonEmptyFieldsCount === 1 ? 'measurement' : 'measurements' }} can be
        updated manually
      </div>
      <div>
        <a @click.stop="handleClickOverwrite" class="underline">
          Manage '{{ linkedItem && linkedItem.name }}' measurements
        </a>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
  export default {
    name: 'ConnectedMeasurementsChildFieldInfo',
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
        this.$emit('overwrite');
      },
    },
  };
</script>
<style lang="css"></style>
