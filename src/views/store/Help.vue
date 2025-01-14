<template>
  <v-container class="py-0">
    <v-card flat>
      <v-row no-gutters>
        <v-col
          cols="12"
          class="col-md-3 col-sm-5 custom-scroll pt-6"
          style="height: calc(100vh - 48px); overflow-y: auto"
        >
          <!-- Quick Start -->
          <div v-for="category in categories" :key="category.id">
            <v-card-title
              class="pb-2"
              v-if="category.name !== 'Getting Started'"
            >
              {{ category.name }}
            </v-card-title>
            <v-card-text>
              <div v-for="post in category.posts" :key="post.id">
                <v-icon class="mr-2" v-if="category.name === 'Getting Started'">
                  mdi-shimmer
                </v-icon>
                <router-link :to="`/help/${post.id}`" class="font-weight-bold">
                  {{ post.title.rendered }}
                </router-link>
                <div
                  v-if="post.excerpt.rendered"
                  class="desc"
                  v-html="post.excerpt.rendered"
                ></div>
              </div>
            </v-card-text>
          </div>
          <!-- <v-card-text class="py-0">
              <ul>
                <li class="doc">
                  <router-link to="/help/new"> What's New </router-link>
                </li>
                <li class="tour">
                  <a @click="addHashToLocation">Quick Start Tour</a>
                </li>
                 <li class="video">
                  <router-link to="/help/1">
                    Customize order forms
                  </router-link>
                  <br />
                  <div class="desc">Navigating the form builder</div>
                </li>
              </ul>
            </v-card-text> -->
        </v-col>
        <v-divider vertical></v-divider>
        <v-col cols="12" class="col-md-9 col-sm-7">
          <!-- Child Component -->
          <div class="pt-6 ml-3">
            <word-press-post
              v-if="postId !== null"
              :postId="postId"
              :key="postId"
            />

            <!-- <router-view></router-view> -->
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  import WordPressPost from '@/components/help/HelpContent.vue';
  import axios from 'axios';
  export default {
    data() {
      return {
        selected: 'landing',
        postId: null,
        categories: [],
      };
    },
    components: {
      WordPressPost,
    },
    created() {
      this.fetchPosts();
    },
    mounted() {
      this.postId = this.$route.params.postId; //ensures url passes correct prop
      this.fetchPosts();
    },
    watch: {
      '$route.params.postId'(newPostId) {
        //ensures that the child changes
        this.postId = newPostId;
      },
    },
    computed: {
      categorizedPosts() {
        const categories = [];
        this.posts.forEach((post) => {
          const categoryId = post.categories[0]; // Assuming each post has only one category
          const category = categories.find((c) => c.id === categoryId);
          if (category) {
            category.posts.push(post);
          } else {
            const newCategory = {
              id: categoryId,
              name: '', // Add the category name here
              posts: [post],
            };
            categories.push(newCategory);
          }
        });
        return categories;
      },
    },
    methods: {
      fetchPosts() {
        axios
          .get('https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts')
          .then((response) => {
            const posts = response.data;
            this.organizePostsByCategory(posts);
          })
          .catch((error) => {
            console.error(error);
          });
      },
      organizePostsByCategory(posts) {
        const categories = {};

        posts.forEach((post) => {
          post.categories.forEach((categoryId) => {
            if (!categories[categoryId]) {
              categories[categoryId] = {
                id: categoryId,
                name: '', // Set the category name property to be populated later
                posts: [],
              };
            }

            categories[categoryId].posts.push(post);
          });
        });

        this.fetchCategoriesNames(categories);
      },
      fetchCategoriesNames(categories) {
        const categoryIds = Object.keys(categories);
        const requests = categoryIds.map((categoryId) =>
          axios.get(
            `https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/categories/${categoryId}`
          )
        );

        axios
          .all(requests)
          .then((responses) => {
            responses.forEach((response, index) => {
              const categoryId = categoryIds[index];
              const category = categories[categoryId];
              category.name = response.data.name;
            });

            this.categories = Object.values(categories);
          })
          .catch((error) => {
            console.error(error);
          });
      },
    },
  };
</script>

<style scoped lang="scss">
  // .article::v-deep {
  //   .v-card__title.headline {
  //     font-size: 1.6rem !important;
  //     font-weight: 300;
  //     text-transform: none;
  //     font-family: "Montserrat" !important;
  //     letter-spacing: inherit !important;
  //   }
  // }

  a:not(:hover) {
    border-bottom: none !important;
  }
  a.router-link-active {
    // font-weight: 600 !important;
    border-bottom: 1px solid !important;
    border-bottom-color: var(--v-link-base);
  }
  li {
    padding: 0 0 0 6px;
    line-height: 1.2rem;
    position: relative;
    margin-left: -4px;
    margin-bottom: 20px;

    a {
      position: relative;
      top: -2px;
    }

    .v-card__text::v-deep .desc > p {
      line-height: 1.2rem;
      color: rgba(0, 0, 0, 0.44) !important;
    }

    &.video::marker {
      content: '\F040D';
      display: list-item;
      font: normal normal normal 24px/1 'Material Design Icons';
      font-size: 19px;
      text-rendering: auto;
      line-height: inherit;
      -webkit-font-smoothing: antialiased;
    }
    &.doc::marker {
      content: '\F09ED';
      display: list-item;
      font: normal normal normal 24px/1 'Material Design Icons';
      font-size: 19px;
      text-rendering: auto;
      line-height: inherit;
      -webkit-font-smoothing: antialiased;
    }
    &.tour::marker {
      content: '\F0984';
      display: list-item;
      font: normal normal normal 24px/1 'Material Design Icons';
      font-size: 19px;
      text-rendering: auto;
      line-height: inherit;
      -webkit-font-smoothing: antialiased;
    }
  }
</style>
