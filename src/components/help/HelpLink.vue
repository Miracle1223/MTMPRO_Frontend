<template>
  <div class="d-inline-block">
    <a
      href="#"
      @click.prevent="siteGateLink(path)"
      :title="title || text"
      :aria-label="title || text"
      class="underline hover-links"
      rel="noopener"
    >
      <span v-if="text">Learn more about {{ text }}</span>
      <span v-else>Learn more</span>
    </a>
    <v-icon size="15" color="grey" class="ml-1">mdi-open-in-new</v-icon>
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
      text: {
        type: String,
        default: 'this',
      },
      title: {
        type: String,
        default: '',
      },
    },
    methods: {
      // Map the template's click handler name (siteGateLink) to the imported utility
      siteGateLink: navigateToSupportSite,
    },
  };
</script>

<style scoped></style>
