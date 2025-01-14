<template>
  <v-container class="pt-8">
    <v-card flat class="px-6">
      <v-row>
        <v-col cols="12" md="6" sm="12">
          <v-card outlined>
            <v-card-title class="pb-6">Sales Essentials</v-card-title>
            <v-card-text>
              <!-- -->
              <!-- Tutorials -->
              <v-card-text
                class="notice-info notice-text d-flex flex-row py-6 px-8"
              >
                <div>
                  <img
                    src="leader.png"
                    style="width: 160px; height: auto"
                    class="mt-1"
                  />
                </div>
                <div class="ml-6">
                  Explore MTMPRO's key features with a step-by-step video tour.
                  Discover how to efficiently create, review, and manage orders
                  with valuable time-saving insights.
                  <div class="mt-4">
                    <v-btn
                      to="/tutorial-sales"
                      color="blue darken-4"
                      dark
                      elevation="0"
                    >
                      <v-icon
                        left
                        color="white"
                        size="20"
                        style="margin-top: 0px"
                      >
                        mdi-play-circle-outline
                      </v-icon>
                      Explore the Tutorial
                    </v-btn>
                  </div>
                </div>
              </v-card-text>
              <!-- articles -->
              <v-row class="mt-6">
                <!-- <v-col cols="12" md="6" class="py-0"> -->
                <!-- Applying templates -->
                <!-- <helpItem :postId="227" -->
                <!-- /></v-col> -->
                <v-col cols="12" md="6" class="py-0">
                  <!-- Pin Orders -->
                  <helpItem :postId="53" />
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Keyboard Shortcuts -->
                  <helpItem :postId="222" />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="6" sm="12">
          <v-card outlined>
            <v-card-title class="pb-6">For Admins</v-card-title>
            <v-card-text>
              <!-- articles -->
              <v-row>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Manufacturer Fabric Settings -->
                  <helpItem :postId="161" />
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Processing CMT Fabric Orders -->
                  <helpItem :postId="128"></helpItem>
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Form Builder Deep Dive -->
                  <helpItem :postId="111"></helpItem>
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Field Types -->
                  <helpItem :postId="72" />
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Connected Measurements -->
                  <helpItem :postId="248" />
                </v-col>
                <v-col cols="12" md="6" class="py-0">
                  <!-- Fit Profiles -->
                  <helpItem :postId="267" />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12" md="12" sm="12">
          <v-card outlined height="100%">
            <v-card-title>Latest Updates</v-card-title>
            <div class="custom-scroll scrollable" style="max-height: 500px">
              <landing-whats-new :postId="1" />
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  // import WordPressPost from "@/components/help/HelpContent.vue";
  import helpItem from '@/components/help/HelpItem.vue';
  import axios from 'axios';
  import LandingWhatsNew from '@/components/help/LandingWhatsNew.vue';
  export default {
    data() {
      return {
        selected: 'landing',
        postId: null,
        categories: [],
      };
    },
    components: {
      // WordPressPost,
      LandingWhatsNew,
      helpItem,
    },
    // created() {
    //   this.fetchPosts();
    // },
    mounted() {
      this.postId = this.$route.params.postId; //ensures url passes correct prop
      this.fetchPosts();
      this.fetchUpdateArticle();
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
      fetchUpdateArticle() {
        axios
          .get(`https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts/1`)
          .then((response) => {
            this.post = response.data;
          })
          .catch((error) => {
            console.error(error);
          });
      },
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
