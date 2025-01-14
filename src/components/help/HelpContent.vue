<template>
  <v-card flat>
    <template v-if="post">
      <div class="d-flex flex-row align-center">
        <v-card-title class="headline pb-2">
          {{ post.title.rendered }}
        </v-card-title>
        <v-btn small text class="ml-auto mr-6" @click="copyLink">
          <v-icon size="18" left>mdi-link</v-icon>
          Copy link to this article
        </v-btn>
      </div>

      <v-card-subtitle class="caps pt-0">
        Updated {{ formatLastUpdated(post.modified) }}
      </v-card-subtitle>

      <v-card-text class="pt-4 wp-content-rendered">
        <div v-html="post.content.rendered"></div>
      </v-card-text>
    </template>
    <template v-else>
      <v-progress-circular
        indeterminate
        color="grey lighten-2"
        size="40"
        width="2"
        class="ml-8 mt-7"
      ></v-progress-circular>
    </template>
  </v-card>
</template>

<script lang="ts">
  import axios from 'axios';
  export default {
    props: {
      postId: {
        type: [String, Number],
        required: true,
      },
    },
    data() {
      return {
        post: null,
      };
    },
    mounted() {
      this.fetchPost();
    },
    methods: {
      fetchPost() {
        axios
          .get(
            `https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts/${this.postId}`
          )
          .then((response) => {
            this.post = response.data;
          })
          .catch((error) => {
            console.error(error);
          });
      },
      formatLastUpdated(date) {
        const formattedDate = new Date(date);
        const month = formattedDate.getMonth() + 1;
        const day = formattedDate.getDate();
        const year = formattedDate.getFullYear().toString().slice(-2);
        return `${month}/${day}/${year}`;
      },
      copyLink() {
        const el = document.createElement('textarea');
        const snack = {
          message: 'Link copied to clipboard',
          color: 'info',
        };
        el.value = window.location.href;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        const selected =
          document.getSelection().rangeCount > 0
            ? document.getSelection().getRangeAt(0)
            : false;
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        if (selected) {
          document.getSelection().removeAllRanges();
          document.getSelection().addRange(selected);
        }
        this.$root.openSnackbar(snack);
      },
    },
  };
</script>
<style lang="scss">
  .wp-content-rendered {
    h2.wp-block-heading {
      color: rgba(0, 0, 0, 0.9);
      word-break: break-word;
      font-size: 1.2rem !important;
      letter-spacing: 0;
      font-family: 'Montserrat', 'Lato', Helvetica, sans-serif !important;
      font-weight: 400;
      margin-bottom: 14px;
      margin-top: 28px;
    }
    a {
      border-bottom: 1px solid !important;
      border-color: var(--v-link-darken4);
    }
    strong {
      font-weight: bolder;
      color: rgba(0, 0, 0, 0.7) !important;
      letter-spacing: normal;
    }
    .has-tertiary-background-color {
      background: #f7f7f7;
      padding: 2px 8px;
      border-radius: 4px;
    }
    .pad > img {
      padding: 6px;
    }
    .wp-block-image.size-full > img {
      max-width: 85% !important;
      height: auto !important;
      margin-left: 24px;
    }
    img {
      -webkit-box-shadow:
        0px 3px 1px -2px rgba(0, 0, 0, 0.2),
        0px 2px 2px 0px rgba(0, 0, 0, 0.14),
        0px 1px 5px 0px rgba(0, 0, 0, 0.12) !important;
      box-shadow:
        0px 3px 1px -2px rgba(0, 0, 0, 0.2),
        0px 2px 2px 0px rgba(0, 0, 0, 0.14),
        0px 1px 5px 0px rgba(0, 0, 0, 0.12) !important;
      border-radius: 6px;
      margin-top: 28px;
      margin-bottom: 40px;
      // image-rendering: crisp-edges;
      image-rendering: -webkit-optimize-contrast;
    }
  }
</style>
