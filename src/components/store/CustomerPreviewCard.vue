<template>
  <v-card max-width="400">
    <!-- <v-btn
      small
      icon
      style="position: absolute; right: 10px; top: 10px"
      @click="$emit('close')"
    >
      <v-icon size="20">mdi-close</v-icon>
    </v-btn> -->
    <v-card-text class="px-7 py-5">
      <div class="d-flex mb-4">
        <div class="d-flex">
          <v-avatar
            size="58"
            style="filter: saturate(0.75)"
            v-if="customer.profilePicUrl"
          >
            <img :src="updateAvatarURL(customer.profilePicUrl)" />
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
          <div>
            <tags-input
              class="mt-3"
              element-id="tags"
              v-model="selectedTags"
              :existing-tags="tags"
              :typeahead="true"
              id-field="id"
              text-field="tag_name"
              placeholder=""
              disabled
            ></tags-input>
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
    data() {
      return {
        selectedTags: [],
      };
    },
    mounted() {
      this.selectedTags = [];
      this.customer.tags.forEach((tag) => {
        let tagObj = this.tags.find((item) => item.id == tag.tagId);
        if (tagObj) {
          this.selectedTags.push(tagObj);
        }
      });
    },
    methods: {
      updateAvatarURL(url) {
        const dynamicWidth =
          'c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
    },
  };
</script>
<style scoped lang="scss">
  .phone-number {
    text-transform: lowercase;
  }
  .tags-input-root::v-deep {
    .tags-input-wrapper-default {
      background: none;
      padding: 0;
      border: none;
      border-radius: inherit;
      box-shadow: none;
    }
    .tags-input-badge {
      position: relative;
      display: inline-block;
      font-size: 0.82rem;
      font-weight: 400;
      border-radius: 5px;
      margin-bottom: 4px;
    }
    .tags-input-badge-selected-default {
      padding: 5px 4px 6px 8px;
    }
    .tags-input-badge-selected-default {
      background: #504156 !important; //purple 504156
      color: #fff;
      a {
        border-bottom: none;
      }
    }
    .tags-input-remove:before,
    .tags-input-remove:after {
      width: 10px;
      background: rgba(255, 255, 255, 0.4);
      margin-top: 0;
    }
  }
</style>
