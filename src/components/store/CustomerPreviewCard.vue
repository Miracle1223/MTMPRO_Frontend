<template>
  <v-card max-width="400">
    <v-card-text class="px-7 py-5">
      <div class="d-flex mb-4">
        <div class="d-flex">
          <v-avatar
            size="58"
            style="filter: saturate(0.75)"
            v-if="customer.profilePicUrl"
          >
            <img :src="avatarUrl" />
          </v-avatar>
          <v-icon
            v-else
            size="58"
            class="d-flex"
            color="grey lighten-2"
            style="margin: -6px -6px -8px -8px"
          >
            mdi-account-circle
          </v-icon>
        </div>
        <div class="ml-3" style="margin-top: -2px">
          <div class="font-weight-bold grey--text text--darken-4">
            {{ customer.firstName + ' ' + customer.lastName }}
          </div>
          <div>
            {{ customer.title }}
            <span v-if="customer.company">
              at
              {{ customer.company }}
            </span>
          </div>
          <div v-if="selectedTags.length" class="mt-3">
            <span v-for="tag in selectedTags" :key="tag.id" class="tag-badge">
              {{ tag.tag_name }}
            </span>
          </div>
        </div>
      </div>
      <div v-if="customer.phonePrimary" class="mb-1">
        <v-icon left size="17" style="margin-top: -1px">
          mdi-phone-outline
        </v-icon>
        <span class="phone-number">
          {{ customer.phonePrimary }}
          <span v-if="customer.phonePrimaryType" class="ml-1">
            ({{ customer.phonePrimaryType }})
          </span>
        </span>
      </div>
      <div v-if="customer.phoneSecondary" class="mb-1">
        <v-icon left size="17" style="margin-top: -1px">
          mdi-phone-outline
        </v-icon>
        <span class="phone-number">
          {{ customer.phoneSecondary }}
          <span v-if="customer.phoneSecondaryType" class="ml-1">
            ({{ customer.phoneSecondaryType }})
          </span>
        </span>
      </div>
      <div v-if="customer.email">
        <v-icon left size="17">mdi-email-outline</v-icon>
        <a :href="'mailto:' + customer.email" class="hover-link ml-1">
          {{ customer.email }}
        </a>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
  export default {
    props: {
      customer: {
        type: Object,
      },
      tags: {
        type: Array,
      },
    },
    computed: {
      selectedTags() {
        if (!this.customer?.tags?.length) return [];
        if (!this.tags?.length) return [];
        return this.customer.tags
          .map((tag) => this.tags.find((item) => item.id === tag.tagId))
          .filter(Boolean);
      },
      avatarUrl() {
        const url = this.customer.profilePicUrl;
        if (!url) return null;
        const dynamicWidth =
          'c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        return [url.slice(0, position), dynamicWidth, url.slice(position)].join(
          ''
        );
      },
    },
  };
</script>

<style scoped lang="scss">
  .phone-number {
    text-transform: lowercase;
  }
  .tag-badge {
    display: inline-block;
    font-size: 0.82rem;
    font-weight: 400;
    border-radius: 5px;
    margin-bottom: 4px;
    margin-right: 4px;
    padding: 5px 8px 6px;
    background: #504156;
    color: #fff;
  }
</style>
