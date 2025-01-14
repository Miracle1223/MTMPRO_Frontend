<template>
  <div>
    <div v-if="post.id">
      <router-link :to="`/help/${postId}`" class="font-weight-bold">
        {{ postTitle }}
      </router-link>
      <div v-if="postExcerpt" class="desc" v-html="postExcerpt"></div>
    </div>
    <div v-else>
      <v-skeleton-loader
        type="card-heading, list-item"
        class="mx-n4"
      ></v-skeleton-loader>
    </div>
  </div>
</template>

<script>
  import axios from 'axios';

  export default {
    props: {
      postId: Number,
    },
    data() {
      return {
        post: {
          title: '', // Initialize empty values for title and excerpt
          excerpt: '',
        },
      };
    },
    created() {
      axios
        .get(
          `https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts/${this.postId}`
        )
        .then((response) => {
          // Update the post data with the fetched values
          this.post = response.data;
          this.post.title = response.data.title.rendered;
          this.post.excerpt = response.data.excerpt.rendered;
        })
        .catch((error) => {
          console.error(error);
        });
    },
    computed: {
      postTitle() {
        return this.post.title;
      },
      postExcerpt() {
        return this.post.excerpt;
      },
    },
  };
</script>
<style scoped>
  ::v-deep .v-skeleton-loader__heading {
    margin-bottom: 0 !important;
  }
  ::v-deep .v-skeleton-loader__list-item {
    height: 38px;
  }
</style>
