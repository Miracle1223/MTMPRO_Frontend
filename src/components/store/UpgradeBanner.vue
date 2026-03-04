<template>
  <v-card
    dark
    class="panel-shadow premier-banner-background px-1 pb-1"
    max-width="650"
  >
    <v-card-title class="white--text">
      {{ title }}
      <v-icon size="20" color="white" class="ml-auto">mdi-lock-outline</v-icon>
    </v-card-title>
    <v-card-text class="white--text">
      <div style="color: rgba(255, 255, 255, 0.7)">
        {{ description }}
      </div>

      <help-link v-if="helpLinkUrl" theme="ad" :path="helpLinkUrl" />
      <div class="mt-4" v-if="addOn">
        This feature is available as an add-on.
      </div>
      <div class="mt-4" v-else>
        This feature is available on the
        <strong>Premier</strong>
        plan. Please upgrade your subscription to access {{ title }} and other
        advanced features.
      </div>
    </v-card-text>
    <v-card-actions class="pa-3">
      <v-btn
        large
        color="white"
        block
        class="primary--text text--darken-1 font-weight-bold"
        @click="$router.push('account?tab=billing')"
      >
        View Features & Pricing
        <!-- <v-icon right color="grey lighten-1" size="16">mdi-open-in-new</v-icon> -->
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
  export default {
    name: 'FeatureLockedBanner',
    props: {
      title: {
        type: String,
        default: 'Feature Locked',
      },
      description: {
        type: String,
        required: true,
      },
      helpLinkUrl: {
        type: String,
        default: null,
      },
      addOn: {
        type: Boolean,
        default: null,
      },
    },
  };
</script>

<style scoped lang="scss">
  .premier-banner-background {
    background: radial-gradient(
      circle at 20% 32%,
      #25586f,
      #174559,
      #1a3845,
      #0e2935,
      #0e1d24,
      #0c1315,
      #07090a,
      #000000
    );
    outline: 2px solid #8bb8ce;
  }
</style>
