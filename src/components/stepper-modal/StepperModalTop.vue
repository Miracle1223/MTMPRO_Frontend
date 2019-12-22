<template>
  <div>
    <v-row align="center" class="px-10 py-5" no-gutters>
      <template v-for="(step, i) in steps">
        <v-icon
          :color="currentStep > i || i === currentStep ? 'primary' : 'grey'"
          :key="'icon' + step.name"
        >
          {{
            currentStep > i
              ? "mdi-check-circle"
              : "mdi-checkbox-blank-circle-outline"
          }}
        </v-icon>
        <div
          class="pl-1 title"
          :key="'name' + step.name"
          :style="
            'color:' +
              (currentStep > i || i === currentStep ? theme.primary : 'grey')
          "
        >
          {{ step.name }}
        </div>
        <v-divider
          class="mx-5"
          :key="'div' + step.name"
          v-if="i !== steps.length - 1"
        ></v-divider>
      </template>
    </v-row>
    <v-row>
      <v-divider></v-divider>
    </v-row>
  </div>
</template>

<script lang="ts">
export default {
  props: {
    currentStep: Number,
    steps: Array
  },
  computed: {
    theme() {
      return this.$vuetify.theme.themes.light;
    }
  }
};
</script>

<style scoped lang="scss"></style>
