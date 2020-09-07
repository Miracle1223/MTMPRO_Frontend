<template>
  <div>
    <v-card-text>
      <v-row align="center" class="px-12 pt-4 mb-0">
        <template v-for="(step, i) in steps">
          <v-icon
            :color="
              currentStep > i || i === currentStep
                ? 'primary'
                : 'grey lighten-2'
            "
            :key="'icon' + step.name"
          >
            {{
              currentStep >= i
                ? "mdi-check-circle"
                : "mdi-checkbox-blank-circle-outline"
            }}
          </v-icon>
          <div
            class="pl-1 text-body-1"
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
    </v-card-text>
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
