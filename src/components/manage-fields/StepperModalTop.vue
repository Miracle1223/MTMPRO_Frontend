<template>
  <div>
    <v-card outlined class="mt-3 mb-6">
      <v-row class="py-2">
        <v-col class="col-md-5" v-if="manufacturer || garmentType"
          ><v-card-title class="headline word-wrap"
            >{{ manufacturer ? manufacturer.displayName : null }}
            {{ garmentType.name }}</v-card-title
          ></v-col
        >
        <v-col class="col-md-7" align="center">
          <v-card-text>
            <v-row no-gutters align="center" style="max-width:500px">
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
        </v-col>
      </v-row>
    </v-card>
  </div>
</template>

<script lang="ts">
export default {
  props: {
    currentStep: Number,
    steps: Array,
    manufacturer: Object,
    garmentType: Object
  }
};
</script>
<style scoped lang="scss"></style>
