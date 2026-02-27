<template>
  <div class="d-inline-block">
    <a
      @click.prevent="siteGateLink(path)"
      class="underline hover-links"
      :class="theme === 'ad' ? 'ad-link-color' : ''"
      rel="noopener"
    >
      <span v-if="content">Learn more about {{ content }}</span>
      <span v-else>Learn more</span>
    </a>
    <v-icon
      size="13"
      color="grey"
      class="ml-1"
      :class="theme === 'ad' ? 'ad-icon-color' : ''"
    >
      mdi-open-in-new
    </v-icon>
  </div>
</template>

<script>
  // FIX: Import the correct function name and use it in the methods property.
  import { navigateToSupportSite } from '@/utils/siteGateLink';

  export default {
    name: 'HelpLink',
    props: {
      path: {
        type: [String, Number],
        required: true,
      },
      content: {
        type: String,
      },
      theme: {
        type: String,
      },
      // title: {
      //   type: String,
      //   default: '',
      // },
    },
    methods: {
      // Map the template's click handler name (siteGateLink) to the imported utility
      siteGateLink: navigateToSupportSite,
    },
  };
</script>

<style scoped>
  .ad-link-color {
    color: #78c2d9 !important;
  }
  .ad-icon-color {
    color: rgba(255, 255, 255, 0.5) !important;
  }
</style>
