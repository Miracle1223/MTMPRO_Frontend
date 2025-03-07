<template>
  <div class="d-flex flex-column">
    <div class="d-flex align-center mb-3">
      <v-icon size="16" class="mr-2">
        {{ logicObj.isVisible ? 'mdi-eye-outline' : 'mdi-eye-off-outline' }}
      </v-icon>
      {{ logicObj.isVisible ? 'Show' : 'Hide' }} by default
    </div>

    <div class="d-flex align-start" style="margin-bottom: 6px">
      <div style="margin-top: -1px">
        <v-icon size="16" class="mr-2">
          {{ logicObj.isVisible ? 'mdi-eye-off-outline' : 'mdi-eye-outline' }}
        </v-icon>
      </div>
      <div style="line-height: 2.2; margin-top: -8px">
        {{ logicObj.isVisible ? 'Hide' : 'Show' }} if
        <v-chip small class="py-0" style="margin: -2px 4px 0 4px">
          {{ logicObj.fieldName }}
        </v-chip>
        <span style="margin-right: 2px">
          {{
            logicObj.isChosen == 3 || logicObj.isChosen == 1
              ? 'is'
              : logicObj.isChosen == 2
              ? 'is not'
              : ''
          }}
        </span>
        <span v-for="(option, index) in computedOptions" :key="index">
          <v-chip small outlined style="margin: -2px 4px 0 0">
            {{ option }}
          </v-chip>
          <!-- 'or' between multiple options -->
          <span
            v-if="index < computedOptions.length - 1"
            style="margin-right: 4px"
          >
            or
          </span>
        </span>
      </div>
    </div>

    <div class="d-flex align-center">
      <v-icon size="16" class="mr-2">mdi-file-document-outline</v-icon>
      {{
        logicObj.isAlwaysVisible
          ? 'Always show on finished order'
          : 'Display on finished order depending on logic'
      }}
    </div>
  </div>
</template>

<script>
  export default {
    name: 'LogicDescription',
    props: {
      logicObj: {
        type: Object,
        required: true,
      },
    },
    computed: {
      computedOptions() {
        if (typeof this.logicObj.optionName === 'string') {
          return [this.logicObj.optionName];
        }
        if (Array.isArray(this.logicObj.optionName)) {
          return this.logicObj.optionName;
        }
        return [];
      },
    },
  };
</script>

<style scoped></style>
