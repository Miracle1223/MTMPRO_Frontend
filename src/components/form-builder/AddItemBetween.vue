<template>
  <div>
    <!-- Add Field Icon Between -->
    <div
      class="add-field-target"
      @click="addField"
      @mouseover="handleMouseOver"
      @mouseleave="handleMouseLeave"
    ></div>
    <div class="add-field-show" :class="{ hide: dragItem || drag }">
      <v-icon
        :color="
          !highlightHint
            ? 'grey lighten-3'
            : highlightHint && hoverAddField === fieldId
            ? 'primary darken-1'
            : 'grey lighten-1'
        "
        size="21"
        :class="{ 'hover-icon': !dragItem && !drag }"
      >
        mdi-plus-box
      </v-icon>
      <v-fade-transition>
        <div class="divider" v-show="hoverAddField === fieldId"></div>
      </v-fade-transition>
    </div>
  </div>
</template>

<script>
  export default {
    props: {
      fieldId: {
        type: [String, Number],
        required: true,
      },
      dragItem: {
        type: Boolean,
        required: true,
      },
      drag: {
        type: Boolean,
        required: true,
      },
      highlightHint: {
        type: Boolean,
        required: true,
      },
      hoverAddField: {
        type: [Number, String, Boolean],
        required: true,
      },
    },
    methods: {
      addField() {
        this.$emit('add-field', this.fieldId); // Emit with fieldId
      },
      handleMouseOver() {
        this.$emit('update:highlightHint', true); // Emit the updated value of highlightHint
        this.$emit('update:hoverAddField', this.fieldId); // Emit the fieldId for hover state
      },
      handleMouseLeave() {
        this.$emit('update:highlightHint', false); // Emit to reset highlightHint
        this.$emit('update:hoverAddField', false); // Reset hoverAddField state
      },
    },
  };
</script>
<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
