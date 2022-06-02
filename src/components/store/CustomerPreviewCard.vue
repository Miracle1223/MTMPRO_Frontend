<template>
  <v-card max-width="400">
    <v-list>
      <v-list-item three-line>
        <v-avatar
          :size="$vuetify.breakpoint.smAndDown ? 76 : 60"
          style="filter: saturate(0.75)"
          v-if="customer.profilePicUrl"
        >
          <img :src="updateAvatarURL(customer.profilePicUrl)" />
        </v-avatar>
        <v-icon
          v-else
          size="60"
          class="mr-3 d-flex"
          color="grey lighten-2"
          style="margin-top: -10px"
        >
          mdi-account-circle
        </v-icon>

        <v-list-item-content class="ml-3">
          <v-list-item-title class="font-weight-bold">
            {{ customer.firstName + " " + customer.lastName }}
          </v-list-item-title>
          <v-list-item-subtitle class="mt-1">
            {{ customer.title }}
            <span v-if="customer.company">
              &nbsp;at&nbsp;
              {{ customer.company }}
            </span>
          </v-list-item-subtitle>
          <v-list-item-subtitle class="mt-1">
            <tags-input
              class="pt-0"
              element-id="tags"
              v-model="selectedTags"
              :existing-tags="tags"
              :typeahead="true"
              id-field="id"
              text-field="tag_name"
              placeholder=""
              disabled
            >
            </tags-input>
          </v-list-item-subtitle>
        </v-list-item-content>

        <v-list-item-action>
          <v-btn icon>
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-list-item-action>
      </v-list-item>
    </v-list>

    <!-- <v-divider></v-divider> -->

    <v-list class="px-2 preview-info">
      <v-list-item v-if="customer.phonePrimary">
        <v-icon left>mdi-phone-outline</v-icon>
        <span class="phone-number">
          {{ customer.phonePrimary }} ({{ customer.phonePrimaryType }})
        </span>
      </v-list-item>
      <v-list-item v-if="customer.phoneSecondary">
        <v-icon left>mdi-phone-outline</v-icon>
        <span class="phone-number">
          {{ customer.phoneSecondary }} ({{ customer.phoneSecondaryType }})
        </span>
      </v-list-item>
      <v-list-item v-if="customer.email">
        <v-icon left>mdi-email-outline</v-icon>
        <a :href="'mailto:' + customer.email" class="email-text">
          {{ customer.email }}
        </a>
      </v-list-item>
    </v-list>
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
        "c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
  },
};
</script>
<style scoped lang="scss">
.email-text {
  text-decoration: none;
  border-bottom: 1px dotted;
  font-size: 0.875rem;
}

.preview-info {
  .phone-number {
    font-size: 1rem;
  }
  .v-list-item {
    min-height: 36px;
  }
}

.tags-input-root::v-deep {
  .tags-input-wrapper-default {
    background: none;
    padding: 0;
    border: none;
    border-radius: inherit;
    box-shadow: none;
  }
  .typeahead-badges {
    margin-bottom: 0;
    position: absolute;
    width: max-content;
    max-width: 500px;
    overflow: hidden;
    white-space: nowrap;
    margin-top: 0;
  }
  .tags-input-badge {
    position: relative;
    display: inline-block;
    padding: 5px 8px;
    font-size: 0.875rem;
    font-weight: 400;
    border-radius: 5px;
    background: #ede7f0;
    color: #000;
    margin-bottom: 4px;
  }
  .tags-input-badge-selected-default {
    padding: 5px 20px 5px 8px;
  }
  .tags-input-badge-selected-default,
  .tags-input-typeahead-item-highlighted-default {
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
  input[type="text"] {
    font-size: 0.875rem;
    padding-left: 6px;
    &::placeholder {
      color: rgb(179, 179, 179);
      transition: color 0.3s ease;
    }
    // &:hover:not(:focus) {
    //   &::placeholder {
    //     color: black;
    //   }
    // }
  }
}
</style>
