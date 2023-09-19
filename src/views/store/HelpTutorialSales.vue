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
          >Essential Tutorials</v-card-title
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
                        >Accelerate Your Productivitzy</v-card-title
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
                <!-- Navigation -->
                <div v-else-if="selectedItem === 0" key="1">
                  <v-card-text>
                    <VimeoPlayer
                      :videoId="866068541"
                      :options="{ autoplay: false }"
                      ref="player"
                      :currentTime="currentTime"
                    ></VimeoPlayer>
                  </v-card-text>

                  <v-card-text>
                    <v-simple-table style="max-width: 600px">
                      <thead>
                        <tr>
                          <th class="text-left" style="width: 300px">Topic</th>
                          <th class="text-left">Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr @click="setVideoTime(0.42)" class="pointer">
                          <td>User Profile</td>
                          <td>0:42</td>
                        </tr>
                        <tr @click="setVideoTime(1.5)" class="pointer">
                          <td>Home Screen</td>
                          <td>1:50</td>
                        </tr>
                        <tr @click="setVideoTime(2.48)" class="pointer">
                          <td>Customers List</td>
                          <td>2:48</td>
                        </tr>
                        <tr @click="setVideoTime(4.18)" class="pointer">
                          <td>Orders List</td>
                          <td>4:18</td>
                        </tr>
                        <tr @click="setVideoTime(5.5)" class="pointer">
                          <td>Calendar</td>
                          <td>5:50</td>
                        </tr>
                        <tr @click="setVideoTime(7.08)" class="pointer">
                          <td>Information Hierarchy</td>
                          <td>7:08</td>
                        </tr>
                        <tr @click="setVideoTime(10.01)" class="pointer">
                          <td>Customer Profile, Tags, Wardrobe</td>
                          <td>10.01</td>
                        </tr>
                        <tr @click="setVideoTime(12.0)" class="pointer">
                          <td>Orders Details</td>
                          <td>12:00</td>
                        </tr>
                        <tr @click="setVideoTime(14.05)" class="pointer">
                          <td>Adding Garments and Reorders</td>
                          <td>14:05</td>
                        </tr>
                        <tr @click="setVideoTime(16.35)" class="pointer">
                          <td>Pinned Orders</td>
                          <td>16:35</td>
                        </tr>
                        <tr @click="setVideoTime(17.36)" class="pointer">
                          <td>Shortcut Navigation</td>
                          <td>17:36</td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                  <v-card-title>Related Content</v-card-title>
                  <v-card-text><helpItem :postId="111"></helpItem></v-card-text>
                </div>

                <!-- Creating Garments -->
                <v-card-text v-else-if="selectedItem === 1" key="2"
                  >video 2 Covered in this video
                  <ul>
                    <li></li>
                  </ul>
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
import VimeoPlayer from "@/components/VimeoPlayer.vue";

export default {
  data() {
    return {
      currentTime: 0,
      postId: null,
      selectedItem: null,
      steps: [
        {
          title: "Navigation",
          dur: "20:00",
          desc: "Overview of the main navigation and basic functions accross the application.",
          bookmarks: [
            {
              name: "Bookmark 1",
              videoTime: "0:30", // Represents 30 seconds into the video
            },
            {
              name: "Bookmark 2",
              videoTime: "1:00", // Represents 1 minute into the video
            },
            // Add more bookmarks for this step as needed
          ],
        },
        {
          title: "Creating Garments",
          dur: "3:30",
          desc: "Create new garments and reorders. Utilize the full capabilities of the garment card layout.",
          bookmarks: [
            {
              name: "Bookmark 1",
              videoTime: "0:30", // Represents 30 seconds into the video
            },
            {
              name: "Bookmark 2",
              videoTime: "1:00", // Represents 1 minute into the video
            },
            // Add more bookmarks for this step as needed
          ],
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
      bookmarks: [
        {
          name: "List 1",
          items: [
            {
              name: "URL 1",
              selectedItem: 0,
              videoTime: 60, // Represents 60 seconds (1 minute)
            },
            {
              name: "URL 2",
              selectedItem: 1,
              videoTime: 120, // Represents 120 seconds (2 minutes)
            },
            // Add more bookmark items as needed
          ],
        },
        {
          name: "List 2",
          items: [
            // Add items for List 2
          ],
        },
        // Add more bookmark lists as needed
      ],
      selectedList: 0,
    };
  },
  components: {
    helpItem,
    VimeoPlayer,
  },
  mounted() {
    this.postId = this.$route.params.postId; //ensures url passes correct prop
  },
  methods: {
    setVideoTime(startTime) {
      this.currentTime = startTime;
    },
    onReady() {
      this.playerReady = true;
    },
    play() {
      this.$refs.player.play();
    },
    pause() {
      this.$refs.player.pause();
    },
    selectItem(index) {
      this.selectedItem = index;
    },
    // fetchPosts() {
    //   axios
    //     .get("https://michaelbarone.com/mtmpro-support/wp-json/wp/v2/posts")
    //     .then((response) => {
    //       const posts = response.data;
    //       this.organizePostsByCategory(posts);
    //     })
    //     .catch((error) => {
    //       console.error(error);
    //     });
    // },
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
