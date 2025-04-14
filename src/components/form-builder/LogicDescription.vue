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
        <div
          v-for="(item, index) in logicObj.option"
          :key="index"
          class="d-inline"
        >
          <v-chip small class="py-0" style="margin: -2px 4px 0 0">
            {{ item.fieldName }}
          </v-chip>
          <span style="margin-right: 2px">
            {{
              item.isChosen == 3 || item.isChosen == 1
                ? 'is'
                : item.isChosen == 2
                ? 'is not'
                : ''
            }}
          </span>
          <span v-for="(option, index) in item.fieldOptions" :key="index">
            <v-chip small outlined style="margin: -2px 4px 0 0">
              {{ option }}
            </v-chip>
            <!-- 'or' between multiple options -->
            <span
              v-if="index < item.fieldOptions.length - 1"
              style="margin-right: 4px"
            >
              or
            </span>
          </span>
          <div
            v-if="index < logicObj.option.length - 1"
            class="text-center d-flex align-center"
          >
            <div class="condition-seperator">
              {{ logicObj.option[index + 1].relation ? 'and' : 'or' }}
            </div>
            <v-divider></v-divider>
          </div>
        </div>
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
  };
</script>

<style scoped>
  .condition-seperator {
    font-size: 0.7rem;
    font-weight: 600;
    margin-right: 4px;
  }
</style>
