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
      <!-- embed video -->
      <div
        v-if="loomId"
        style="
          position: relative;
          padding-bottom: 48.22627037392138%;
          height: 0;
        "
        class="mt-4"
      >
        <iframe
          :src="`https://www.loom.com/embed/${loomId}`"
          frameborder="0"
          webkitallowfullscreen
          mozallowfullscreen
          allowfullscreen
          style="position: absolute; top: 0; left: 0; width: 100%; height: 100%"
        ></iframe>
      </div>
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
    <v-card-actions class="pa-3 flex-column">
      <v-btn
        large
        color="white"
        block
        class="primary--text text--darken-1 font-weight-bold"
        @click="openSubscriptionModal"
        :disabled="$auth.isStoreUser || $auth.isStoreAdmin"
        :style="
          $auth.isStoreUser || $auth.isStoreAdmin
            ? 'color: rgba(255, 255, 255, 0.2) !important'
            : ''
        "
      >
        View Features & Pricing
      </v-btn>
      <div
        class="caption mt-1 d-flex align-center"
        style="color: rgba(255, 255, 255, 0.9) !important"
        v-if="this.$auth.isStoreUser || this.$auth.isStoreAdmin"
      >
        <v-icon size="15" class="mr-2" style="color: rgba(255, 255, 255, 0.9)">
          mdi-account-plus-outline
        </v-icon>
        Upgrading is only available to users with Owner permissions
      </div>
    </v-card-actions>

    <subscription-modal ref="subscriptionModal" />
  </v-card>
</template>

<script>
  import SubscriptionModal from '@/components/store/account-settings/SubscriptionModal.vue';

  export default {
    name: 'FeatureLockedBanner',
    components: { SubscriptionModal },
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
      loomId: {
        type: String,
        default: null,
      },
      addOn: {
        type: Boolean,
        default: null,
      },
    },
    methods: {
      openSubscriptionModal() {
        this.$refs.subscriptionModal.open();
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
