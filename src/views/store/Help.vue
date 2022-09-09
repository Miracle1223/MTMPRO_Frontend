<template>
  <v-div>
    <iframe
      v-resize.quiet="{ log: true }"
      width="100%"
      src="https://support.mtmpro.com/101"
      frameborder="0"
    ></iframe>
  </v-div>
</template>

<script lang="ts">
import { openSupportSite } from "@/utils/supportSite";
// import iFrameResize from "iframe-resizer/js/iframeResizer";

export default {
  directives: {
    "iframe-resize": {
      bind(el, binding) {
        // iFrameResize(binding.value, el);
      },
    },
  },
  components: {
    // openSupportSite,
  },
  created() {},
  data() {
    return {};
  },
  computed: {},
  methods: {
    openSupportSite,
  },
};
</script>

<style scoped lang="scss"></style>
