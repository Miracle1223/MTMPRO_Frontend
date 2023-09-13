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
          >Sales Essentials Tutorials</v-card-title
        >

        <v-row>
          <v-col cols="12" md="4" sm="12">
            <v-card outlined tile>
              <v-list class="py-0">
                <div v-for="(step, i) in steps" :key="i">
                  <v-list-item
                    class="d-flex flex-row align-center relative"
                    @click="selectItem(i)"
                    :class="{ 'selected-item': i === selectedItem }"
                    style="overflow-x: hidden"
                  >
                    <v-slide-x-transition>
                      <div
                        v-if="i === selectedItem"
                        class="absolute selected-bar primary"
                      ></div>
                    </v-slide-x-transition>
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
                  </v-list-item>
                  <v-divider></v-divider>
                </div>
              </v-list>
            </v-card>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-card flat>
              <v-fade-transition mode="out-in">
                <v-card-text v-if="selectedItem == null" key="0">
                  <div class="d-flex flex-row align-center">
                    <img
                      src="/rocket.webp"
                      width="330"
                      style="width: 330px; height: auto"
                    />
                    <div>
                      <v-card-title class="headline pb-6"
                        >Accelerate Your Productivity</v-card-title
                      >
                      <v-card-text
                        ><p>
                          Welcome to our tutorial series! We've crafted a
                          collection of informative videos which illustrate how
                          to navigate efficiently, reveal time-saving tricks,
                          and provide ideas on how to leverage the full power of
                          the system in your daily process.
                        </p>
                        <p>
                          By watching, you'll accelerate your path to success,
                          and quickly gain a basic mastery of the most important
                          features of the system.
                        </p></v-card-text
                      >
                    </div>
                  </div>
                </v-card-text>
                <v-card-text v-else-if="selectedItem === 0" key="1"
                  >video 1
                  <helpItem :postId="111"></helpItem>
                </v-card-text>
                <v-card-text v-else-if="selectedItem === 1" key="2"
                  >video 2
                </v-card-text>
                <v-card-text v-else-if="selectedItem === 2" key="3"
                  >video 3
                </v-card-text>
              </v-fade-transition>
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
      selectedItem: null,
      steps: [
        {
          title: "Navigation Essentials",
          dur: "3:30",
          desc: "Overview of main navigation, and critical functions on the customer and order screens.",
        },
        {
          title: "Creating Garments",
          dur: "3:30",
          desc: "Create new garments and reorders. Utilize the full capabilities of the garment card layout.",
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
.selected-bar {
  width: 8px;
  left: 0;
  top: 0;
  bottom: 0;
}
.step-number {
  height: 50px;
  min-height: 50px;
  width: 50px;
  min-width: 50px;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 50%;
}
</style>
