<template>
  <div>
    <v-card-text class="py-1">
      <v-row
        align="center"
        class="pt-5 pb-0 mb-0"
        style="width: 60%; margin: 0 auto; max-width: 500px;"
      >
        <template v-for="(step, i) in steps">
          <v-icon
            size="32"
            class="mr-1"
            :color="i === currentStep ? 'primary' : 'grey lighten-1'"
            :key="'icon' + step.name"
          >
            {{
              i === currentStep
                ? "mdi-check-circle-outline"
                : currentStep >= i
                ? "mdi-check-circle-outline"
                : "mdi-checkbox-blank-circle-outline"
            }}
          </v-icon>
          <div
            class="pl-1 text-body-1"
            :key="'name' + step.name"
            :class="i === currentStep ? 'primary--text' : 'grey--text'"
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
  }
};
</script>
<style scoped lang="scss"></style>
