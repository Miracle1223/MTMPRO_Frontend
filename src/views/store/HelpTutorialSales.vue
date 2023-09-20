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
                      class="mt-n4"
                      :videoId="866068541"
                      :options="{ autoplay: true }"
                      ref="player"
                      :currentTime="currentTime"
                      @timeupdate="handleTimeUpdate"
                      :playVid="startPlay"
                    ></VimeoPlayer>
                  </v-card-text>

                  <v-card-text>
                    <v-simple-table style="max-width: 500px">
                      <thead>
                        <tr>
                          <th class="text-left" style="width: 36px"></th>
                          <th class="text-left" style="width: 350px">Topic</th>
                          <th class="text-left" style="width: 36px">
                            Location
                          </th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(navBookmark, i) in navBookmarks"
                          :key="i"
                          @click="setVideoTime(navBookmark.videoTime)"
                          class="pointer"
                          :class="
                            i === mostRecentBookmarkIndex
                              ? 'font-weight-bold grey lighten-4'
                              : ''
                          "
                        >
                          <td>
                            <v-icon
                              v-if="i === mostRecentBookmarkIndex"
                              color="primary"
                              >mdi-play-circle</v-icon
                            ><v-icon v-else color="grey lighten-1"
                              >mdi-play-circle-outline</v-icon
                            >
                          </td>
                          <td>
                            {{ navBookmark.name }}
                          </td>
                          <td>{{ navBookmark.videoTime | formatTime }}</td>
                          <td class="text-right">
                            <v-btn
                              @click.stop="copyURL(navBookmark)"
                              icon
                              small
                              depr
                            >
                              <v-icon color="grey lighten-1" size="18"
                                >mdi-link</v-icon
                              >
                            </v-btn>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                  <!-- <helpItem :postId="111"></helpItem> -->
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
// import helpItem from "@/components/help/HelpItem.vue";
import VimeoPlayer from "@/components/VimeoPlayer.vue";
// import { times } from "@/utils/utils";

export default {
  data() {
    return {
      urlNav: null,
      startPlay: false,
      timeUpdateValue: null,
      currentTime: 0,
      postId: null,
      selectedItem: null,
      steps: [
        {
          title: "Navigation",
          dur: "20:00",
          desc: "Overview of the main navigation and basic functions accross the application.",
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
      navBookmarks: [
        {
          name: "User Profile",
          videoTime: 0.42,
        },
        {
          name: "Home Screen",
          videoTime: 1.5,
        },
        {
          name: "Customer List",
          videoTime: 2.48,
        },
        {
          name: "Oders List",
          videoTime: 4.18,
        },
        {
          name: "Calendar",
          videoTime: 5.5,
        },
        {
          name: "Information Hierarchy",
          videoTime: 7.08,
        },
        {
          name: "Customer Profile, Tags, Wardrobe",
          videoTime: 10.01,
        },
        {
          name: "Order Screen",
          videoTime: 12.0,
        },
        {
          name: "Adding Garments and Reorders",
          videoTime: 14.05,
        },
        {
          name: "Pinning Orders",
          videoTime: 16.35,
        },
        {
          name: "Navigation Shortcuts",
          videoTime: 17.36,
        },
      ],
    };
  },

  components: {
    // helpItem,
    VimeoPlayer,
  },
  filters: {
    formatTime(time) {
      if (!isNaN(time)) {
        const minutes = Math.floor(time);
        const seconds = Math.round((time - minutes) * 60);
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
      }
      return "0:00"; // Handle invalid or NaN values
    },
  },
  created() {
    this.selectedItem = parseInt(this.$route.query.selectedItem, 10);
    const videoTimeQueryParam = this.$route.query.videoTime;

    if (!this.$route.query.selectedItem) {
      this.selectedItem = null;
    }

    if (/^\d+(\.\d+)?$/.test(videoTimeQueryParam)) {
      this.$nextTick(() => {
        this.setVideoTime(Number(videoTimeQueryParam));
      });
      this.urlNav = true;
    } else {
      this.setVideoTime(0);
    }
  },

  mounted() {
    this.postId = this.$route.params.postId; //ensures url passes correct prop for articles
  },
  computed: {
    mostRecentBookmarkIndex() {
      const minutes = Math.floor(this.timeUpdateValue / 60);
      const seconds = Math.floor(this.timeUpdateValue % 60);
      const formattedTime = parseFloat(
        //time that is emitted from player in decimal format
        `${minutes}.${seconds < 10 ? "0" : ""}${seconds}`
      );

      let mostRecentIndex = -1;
      for (let i = 0; i < this.navBookmarks.length; i++) {
        if (
          formattedTime >= this.navBookmarks[i].videoTime ||
          this.currentTime == this.navBookmarks[i].videoTime
        ) {
          mostRecentIndex = i;
        }
      }
      return mostRecentIndex;
    },
  },
  methods: {
    setVideoTime(startTime) {
      // Update the Vimeo player's currentTime
      this.currentTime = startTime;
      if (this.urlNav) {
        this.startPlay = false;
        this.urlNav = false;
      } else this.startPlay = true;
    },
    handleTimeUpdate({ seconds }) {
      // Update emitted time value from vid
      this.timeUpdateValue = seconds;
    },
    copyURL(navBookmark) {
      const selectedItem = 0; // Modify this value as needed
      const route = "http://127.0.0.1:8080/tutorial-sales"; // Modify this route as needed
      const url = `${route}?selectedItem=${selectedItem}&videoTime=${navBookmark.videoTime}`;
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      const obj = {
        message: "Link copied",
        color: "success",
      };
      this.$root.openSnackbar(obj);
    },
    selectItem(index) {
      this.selectedItem = index;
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
