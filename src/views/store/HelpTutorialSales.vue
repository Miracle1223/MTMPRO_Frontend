<template>
  <v-container class="pt-2">
    <v-card flat>
      <v-card-text>
        <div class="pt-0 pb-1">
          <router-link to="/help" class="back-link"
            ><v-icon>mdi-chevron-left</v-icon
            ><span>Tutorials</span></router-link
          >
        </div>
        <v-card-title class="headline px-0 pb-6"
          >Accelerate Your Productivity</v-card-title
        >

        <v-row>
          <v-col cols="12" md="4" sm="12">
            <v-card outlined>
              <v-list>
                <v-list-item
                  class="d-flex flex-row align-center"
                  v-for="(step, i) in steps"
                  :key="i"
                  @click="selectItem(i)"
                  :class="{ 'selected-item': i === selectedItem }"
                >
                  <div class="step-number d-flex align-center justify-center">
                    {{ i + 1 }}
                  </div>
                  <v-card-text class="d-flex flex-column">
                    <div class="font-weight-bold">{{ step.title }}</div>
                    <div>
                      <v-chip x-small color="grey lighten-4">{{
                        step.dur
                      }}</v-chip>
                    </div>
                    <div>{{ step.desc }}</div>
                  </v-card-text>
                  <v-divider></v-divider>
                </v-list-item>
              </v-list>
            </v-card>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-card flat>
              <v-card-text v-if="selectedItem === 0"
                >video 1
                <helpItem :postId="111"></helpItem>
              </v-card-text>
              <v-card-text v-else-if="selectedItem === 1">video 2 </v-card-text>
              <v-card-text v-else-if="selectedItem === 2">video 3 </v-card-text>
            </v-card>
          </v-col></v-row
        ></v-card-text
      >
    </v-card>
  </v-container>
</template>

<script lang="ts">
import helpItem from "@/components/help/HelpItem.vue";
import axios from "axios";
export default {
  data() {
    return {
      postId: null,
      selectedItem: 0,
      steps: [
        {
          title: "Navigation Essentials",
          dur: "3:30",
          desc: "Overview of main navigation, and critical functions on the customer and order screens.",
        },
        {
          title: "Meet the Garment Card",
          dur: "3:30",
          desc: "Utilize the full capabilities of the garment card layout.",
        },
        {
          title: "Order Form Mastery",
          desc: "Generate orders with minium effort and maximum accuracy.",
        },
        {
          title: "Taking Measurements",
          desc: "Explore different work flows and shortcuts when taking and updating customer measurements.  ",
        },
        {
          title: "Processing Orders and Fabrics",
          desc: "Taking the next steps after your order is ready to submit.",
        },

        {
          title: "YHere Is The Title",
          desc: "here is the desc",
        },
      ],
    };
  },
  components: {
    // WordPressPost,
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
  // watch: {
  //   "$route.params.postId"(newPostId) {
  //     //ensures that the child changes
  //     this.postId = newPostId;
  //   },
  // },
  // computed: {
  // },
  methods: {
    selectItem(index) {
      this.selectedItem = index;
    },
    fetchPosts() {
      axios
        .get("https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts")
        .then((response) => {
          const posts = response.data;
          this.organizePostsByCategory(posts);
        })
        .catch((error) => {
          console.error(error);
        });
    },
  },
};
</script>

<style scoped lang="scss">
.step-number {
  height: 50px;
  min-height: 50px;
  width: 50px;
  min-width: 50px;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 50%;
}
</style>
