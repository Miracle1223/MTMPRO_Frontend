<template>
  <!-- Non-Text Area-Item -->
  <v-list-item
    v-if="item.inputType !== 'TEXT'"
    :class="{
      highlighter:
        !item.value ||
        (item.inputType === 'SINGLE_SELECT' && !item.value.value),
    }"
  >
    <!--Field Name-->
    <v-list-item-content class="align-content-center field-name">
      <div>
        <span
          class="d-inline"
          :class="{ 'mr-1': item.value && item.value.mfCode }"
        >
          {{ item.name }}
        </span>
        <span
          class="mfCode d-inline-block"
          :class="{ 'mr-1': item.name && item.mfCode }"
          v-if="item.name && item.mfCode"
        >
          {{ item.mfCode }}
        </span>
      </div>
    </v-list-item-content>

    <!--Field Value-->
    <!-- single select -->
    <v-list-item-content
      class="field-value"
      v-if="item.inputType === 'SINGLE_SELECT'"
    >
      <div>
        <span
          class="d-inline"
          :class="{ 'mr-1': item.value && item.value.mfCode }"
        >
          {{ item.value.value }}
        </span>
        <span
          v-if="item.value && item.value.mfCode"
          class="mfCode d-inline-block"
        >
          {{ item.value.mfCode }}
        </span>
      </div>
    </v-list-item-content>

    <!-- multi-select -->
    <v-list-item-content
      v-else-if="item.inputType === 'MULTI_SELECT'"
      class="field-value multi-select-content"
    >
      <div v-if="garment.garmentStatus === 'locked'">
        <ul>
          <li v-for="(item, index1) in item.value" :key="index1">
            <div>
              <span
                class="d-inline"
                :class="{
                  'mr-1': item.value && item.value.mfCode,
                }"
              >
                {{ item.value }}
              </span>
              <span v-if="item && item.mfCode" class="mfCode d-inline-block">
                {{ item.mfCode }}
              </span>
            </div>
          </li>
        </ul>
      </div>

      <div v-else>
        <ul>
          <li v-for="(item, index1) in item.selectedItem" :key="index1">
            <div>
              <span class="d-inline" :class="{ 'mr-1': item && item.mfCode }">
                {{ item.value }}
              </span>
              <span v-if="item && item.mfCode" class="mfCode d-inline-block">
                {{ item.mfCode }}
              </span>
            </div>
          </li>
        </ul>
      </div>
    </v-list-item-content>

    <!-- all other fields -->
    <v-list-item-content
      class="field-value"
      v-else
      v-html="item.value"
    ></v-list-item-content>
  </v-list-item>

  <!-- Text Item -->
  <v-list-item
    v-else-if="item.inputType == 'TEXT'"
    class="flex-column text-area-item"
    :class="{ highlighter: !item.value }"
  >
    <v-list-item-content class="align-self-start">
      <div>
        <span
          class="field-name d-inline"
          :class="{ 'mr-1': item.value && item.mfCode }"
        >
          {{ item.name }}
        </span>
        <span v-if="item.value && item.mfCode" class="mfCode d-inline-block">
          {{ item.mfCode }}
        </span>
      </div>
    </v-list-item-content>
    <v-list-item-content
      class="field-value align-self-start pt-0 text-area-content"
      v-html="item.value"
      v-if="item.value"
    ></v-list-item-content>
  </v-list-item>
</template>
<script>
  export default {
    components: {},
    props: {
      prop1: {
        type: Object,
        default: () => {},
      },
      prop2: {
        type: String,
        default: null,
      },
    },
    data() {
      return {};
    },
    mounted() {},
    beforeDestroy() {},
    methods: {},
  };
</script>
<style lang="scss" scoped></style>
