<template>
  <v-navigation-drawer
    v-model="isOpen"
    app
    right
    temporary
    fixed
    width="550"
    class="changelog-drawer"
  >
    <v-card-title class="headline">
      <v-icon size="22" color="grey darken-2" class="mr-2">mdi-bullhorn</v-icon>
      <div class>Changelog</div>
      <v-spacer />
      <v-btn icon small @click="close">
        <v-icon size="20">mdi-close</v-icon>
      </v-btn>
    </v-card-title>

    <div class="changelog-content custom-scroll px-4">
      <!-- Loading skeletons -->
      <div v-if="loading" class="pa-3 pt-3">
        <v-card
          v-for="n in 3"
          :key="`skeleton-${n}`"
          class="mb-6 changelog-card"
          outlined
        >
          <v-skeleton-loader
            type="article"
            class="changelog-skeleton"
          ></v-skeleton-loader>
        </v-card>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center px-6 py-10">
        <v-icon size="42" color="grey lighten-1">
          mdi-alert-circle-outline
        </v-icon>
        <div class="mt-3 grey--text text--darken-1">
          Unable to load the changelog right now.
        </div>
        <v-btn text small class="mt-3" @click="retryFetch">
          <v-icon left size="18">mdi-refresh</v-icon>
          Retry
        </v-btn>
      </div>

      <!-- Empty -->
      <v-card-text
        v-else-if="!posts.length && !loading"
        class="text-center px-6 py-10 grey--text text--darken-1"
      >
        No changelog posts yet.
      </v-card-text>

      <!-- Cards -->
      <div v-else class="pa-3">
        <v-card
          v-for="post in posts"
          :key="post.id"
          class="mb-6 changelog-card"
          outlined
        >
          <div class="secondary post-meta">
            <div class="px-4 pt-2 caption">
              {{ relativeFromNow(post.date) }}
            </div>
            <v-card-subtitle class="px-4 py-0 mt-n1 pb-1 caps post-date">
              {{ formatDate(post.date) }}
            </v-card-subtitle>
          </div>

          <v-card-text>
            <div class="changelog-body" v-html="renderedContent(post)"></div>
          </v-card-text>
        </v-card>

        <!-- Infinite scroll sentinel -->
        <div
          v-if="hasMore"
          v-intersect="{
            handler: onScrollEnd,
            options: { rootMargin: '200px' },
          }"
          class="d-flex justify-center py-4"
        >
          <v-progress-circular
            v-if="loadingMore"
            indeterminate
            size="28"
            width="2"
            color="grey lighten-1"
          />
        </div>

        <!-- All loaded -->
        <div
          v-if="!hasMore && posts.length > 0"
          class="text-center py-4 grey--text text--lighten-1 caption"
        >
          You're all caught up!
        </div>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script>
  import moment from 'moment';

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
        savedScrollY: 0,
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
      posts() {
        return this.$store.getters['changelog/posts'];
      },
      loading() {
        return this.$store.getters['changelog/loading'];
      },
      loadingMore() {
        return this.$store.getters['changelog/loadingMore'];
      },
      error() {
        return this.$store.getters['changelog/error'];
      },
      hasMore() {
        return this.$store.getters['changelog/hasMore'];
      },
    },
    watch: {
      value(v) {
        if (v && this.posts.length === 0) {
          this.$store.dispatch('changelog/fetchPosts', {
            page: 1,
            perPage: 3,
          });
        }
        this.toggleBodyScrollLock(v);
      },
    },
    beforeDestroy() {
      this.toggleBodyScrollLock(false);
    },
    methods: {
      close() {
        this.isOpen = false;
      },
      toggleBodyScrollLock(lock) {
        if (typeof document === 'undefined') return;
        const html = document.documentElement;
        const body = document.body;

        if (lock) {
          if (html.classList.contains('changelog-drawer-open')) return;
          this.savedScrollY =
            window.pageYOffset || html.scrollTop || body.scrollTop || 0;
          html.classList.add('changelog-drawer-open');
          body.style.position = 'fixed';
          body.style.top = `-${this.savedScrollY}px`;
          body.style.left = '0';
          body.style.right = '0';
          body.style.width = '100%';
        } else {
          if (!html.classList.contains('changelog-drawer-open')) return;
          html.classList.remove('changelog-drawer-open');
          body.style.position = '';
          body.style.top = '';
          body.style.left = '';
          body.style.right = '';
          body.style.width = '';
          window.scrollTo(0, this.savedScrollY);
        }
      },
      formatDate(date) {
        if (!date) return '';
        return moment(date).format('MMMM D, YYYY');
      },
      relativeFromNow(date) {
        if (!date) return '';
        const now = moment();
        const then = moment(date);
        const days = now.diff(then, 'days');
        if (days < 1) return 'Today';
        if (days === 1) return 'Yesterday';
        if (days < 90) return `${days} days ago`;
        if (now.diff(then, 'years') >= 1) return 'Over a year ago';
        const months = now.diff(then, 'months');
        return `About ${months} month${months === 1 ? '' : 's'} ago`;
      },
      renderedContent(post) {
        return (post && post.content && post.content.rendered) || '';
      },
      onScrollEnd(entries) {
        if (!entries[0]?.isIntersecting) return;
        if (this.loadingMore || !this.hasMore) return;

        const nextPage = this.$store.state.changelog.currentPage + 1;
        this.$store.dispatch('changelog/fetchPosts', {
          page: nextPage,
          perPage: 3,
        });
      },
      retryFetch() {
        this.$store.dispatch('changelog/fetchPosts', {
          page: 1,
          perPage: 3,
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .changelog-drawer::v-deep {
    z-index: 10;

    .v-navigation-drawer__content {
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
  }
  .drawer-header {
    background-color: #fafafa;
  }
  .changelog-content {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
  }

  .changelog-skeleton::v-deep .v-skeleton-loader__heading {
    margin: 12px 16px 8px;
    width: 35%;
  }
  .changelog-skeleton::v-deep .v-skeleton-loader__paragraph {
    padding: 0 16px 16px;
  }
  .post-date {
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    font-weight: 600;
  }
  .post-meta::v-deep {
    .caption {
      color: rgba(255, 255, 255, 0.7) !important;
    }
    .post-date {
      color: rgba(255, 255, 255, 0.92) !important;
    }
  }
  .changelog-body::v-deep {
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
      image-rendering: -webkit-optimize-contrast;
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
      margin-top: 24px;

      &:first-of-type {
        margin-top: 0;
      }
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
  html.changelog-drawer-open {
    overflow-y: scroll !important;
  }
</style>
