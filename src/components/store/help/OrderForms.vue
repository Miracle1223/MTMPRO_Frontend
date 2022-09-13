<template>
  <div>
    <v-card flat>
      <v-card-text>heloooo!</v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts">
// import { openSupportSite } from "@/utils/supportSite";
// import iFrameResize from "iframe-resizer/js/iframeResizer";

export default {
  components: {},
  created() {},
  data() {
    return {};
  },
  computed: {},
  methods: {},
};
</script>

<style scoped lang="scss">
a:not(:hover) {
  border-bottom: none !important;
}
li {
  padding: 0 0 0 10px;
  line-height: 1.7rem;
  position: relative;

  a {
    position: relative;
    top: -2px;
  }

  &.video::marker {
    content: "\F040D";
    display: list-item;
    font: normal normal normal 24px/1 "Material Design Icons";
    font-size: 19px;
    text-rendering: auto;
    line-height: inherit;
    -webkit-font-smoothing: antialiased;
  }
  &.doc::marker {
    content: "\F09ED";
    display: list-item;
    font: normal normal normal 24px/1 "Material Design Icons";
    font-size: 19px;
    text-rendering: auto;
    line-height: inherit;
    -webkit-font-smoothing: antialiased;
  }
}
</style>
