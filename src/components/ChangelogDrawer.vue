<template>
  <v-navigation-drawer
    v-model="isOpen"
    app
    right
    temporary
    fixed
    width="480"
    class="changelog-drawer"
  >
    <div class="drawer-header d-flex align-center px-4 py-3">
      <v-icon size="22" color="grey darken-2" class="mr-2">mdi-bullhorn</v-icon>
      <div class="text-h6 font-weight-medium">Changelog</div>
      <v-spacer />
      <v-btn icon small @click="close">
        <v-icon size="20">mdi-close</v-icon>
      </v-btn>
    </div>
    <v-divider />

    <div class="changelog-content custom-scroll">
      <!-- Loading -->
      <div v-if="loading" class="d-flex justify-center py-10">
        <v-progress-circular
          indeterminate
          color="grey"
          size="32"
          width="2"
        ></v-progress-circular>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center px-6 py-10">
        <v-icon size="42" color="grey lighten-1">
          mdi-alert-circle-outline
        </v-icon>
        <div class="mt-3 grey--text text--darken-1">
          Unable to load the changelog right now.
        </div>
        <v-btn text small class="mt-3" @click="fetchPosts">
          <v-icon left size="18">mdi-refresh</v-icon>
          Retry
        </v-btn>
      </div>

      <!-- Empty -->
      <div
        v-else-if="!posts.length"
        class="text-center px-6 py-10 grey--text text--darken-1"
      >
        No changelog posts yet.
      </div>

      <!-- Cards -->
      <div v-else class="pa-3">
        <v-card
          v-for="post in posts"
          :key="post.id"
          class="mb-3 changelog-card"
          outlined
        >
          <div class="px-4 pt-3 pb-1 caps grey--text text--darken-1 post-date">
            {{ formatDate(post.date) }}
          </div>
          <div
            class="px-4 pb-3 changelog-body"
            v-html="renderedContent(post)"
          ></div>
        </v-card>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script>
  import axios from 'axios';
  import moment from 'moment';
  import { http } from '@/plugins/http';

  const SUPPORT_SITE_BASE = 'https://support.mtmpro.com';

  export default {
    name: 'ChangelogDrawer',
    props: {
      value: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        posts: [],
        loading: false,
        error: false,
        loaded: false,
      };
    },
    computed: {
      isOpen: {
        get() {
          return this.value;
        },
        set(v) {
          this.$emit('input', v);
        },
      },
    },
    watch: {
      value(v) {
        if (v && !this.loaded) {
          this.fetchPosts();
        }
      },
    },
    methods: {
      close() {
        this.isOpen = false;
      },
      formatDate(date) {
        if (!date) return '';
        return moment(date).format('MMMM D, YYYY');
      },
      renderedContent(post) {
        return (post && post.content && post.content.rendered) || '';
      },
      async getSiteGateToken() {
        try {
          const resp = await http.get('/app/help-site-key');
          return resp.data;
        } catch (err) {
          console.warn('Unable to fetch help-site security token', err);
          return null;
        }
      },
      async fetchPosts() {
        this.loading = true;
        this.error = false;
        try {
          const token = await this.getSiteGateToken();
          const resp = await axios.get(
            `${SUPPORT_SITE_BASE}/wp-json/wp/v2/changelog`,
            {
              params: {
                per_page: 50,
                orderby: 'date',
                order: 'desc',
                ...(token ? { token } : {}),
              },
            }
          );
          this.posts = Array.isArray(resp.data) ? resp.data : [];
          this.loaded = true;
        } catch (err) {
          console.error('Failed to fetch changelog posts', err);
          this.error = true;
        } finally {
          this.loading = false;
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .changelog-drawer::v-deep {
    z-index: 10;
  }
  .drawer-header {
    background-color: #fafafa;
  }
  .changelog-content {
    height: calc(100% - 57px);
    overflow-y: auto;
  }
  .changelog-card {
    border-radius: 8px;
  }
  .post-date {
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    font-weight: 600;
  }
  .changelog-body::v-deep {
    font-size: 0.9rem;
    line-height: 1.5;

    p {
      margin-bottom: 0.6rem;
    }
    p:last-child {
      margin-bottom: 0;
    }
    ul,
    ol {
      padding-left: 1.2rem;
      margin-bottom: 0.6rem;
    }
    li {
      margin-bottom: 0.25rem;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
      margin: 0.5rem 0;
    }
    a {
      color: var(--v-primary-base);
    }
    h1,
    h2,
    h3,
    h4,
    h5 {
      margin: 0.6rem 0 0.35rem;
      line-height: 1.3;
    }
    h1 {
      font-size: 1.15rem;
    }
    h2 {
      font-size: 1.05rem;
    }
    h3,
    h4,
    h5 {
      font-size: 0.95rem;
    }
    blockquote {
      border-left: 3px solid #e0e0e0;
      padding: 0.15rem 0.75rem;
      margin: 0.5rem 0;
      color: rgba(0, 0, 0, 0.65);
    }
    code {
      background-color: #f5f5f5;
      padding: 0.1em 0.3em;
      border-radius: 3px;
      font-size: 0.85em;
    }
  }
</style>
