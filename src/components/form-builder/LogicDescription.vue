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

          <template
            v-for="(option, optIndex) in getSelectedOptions(
              item.fieldId,
              item.fieldOptions
            )"
          >
            <span :key="optIndex">
              <v-chip small outlined style="margin: -2px 4px 0 0">
                {{ option }}
              </v-chip>

              <span
                v-if="
                  optIndex <
                  getSelectedOptions(item.fieldId, item.fieldOptions).length - 1
                "
                style="margin-right: 4px"
              >
                or
              </span>
            </span>
          </template>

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
      fields: {
        type: Array,
        default: () => [],
      },
    },
    methods: {
      getSelectedOptions(id, fieldOptions) {
        const curField = this.fields.find((i) => i.id == id);
        if (!curField) return [];

        // BOOLEAN support
        if (curField.inputType == 'BOOLEAN') {
          return fieldOptions.slice(); // ['Yes'] / ['No']
        }
        // Create a map for quick lookup of options by id and value
        const optionMap = new Map();
        curField.options.forEach((opt) => {
          optionMap.set(opt.id, opt.value);
          optionMap.set(opt.value, opt.value); // Handle case where option is stored by value
        });

        // Return in the same order as fieldOptions, but only if they exist in the map
        return fieldOptions
          .filter((opt) => optionMap.has(opt))
          .map((opt) => optionMap.get(opt));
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
