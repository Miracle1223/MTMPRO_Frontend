<template>
  <v-container class="pt-2">
    <v-card flat>
      <v-card-text>
        <div class="pt-0 pb-6">
          <router-link to="/help" class="back-link">
            <v-icon>mdi-chevron-left</v-icon>
            <span>Tutorials</span>
          </router-link>
        </div>
        <!-- <v-card-title class="headline px-0 pb-6"
          >Productivity Essentials</v-card-title
        > -->

        <v-row>
          <v-col cols="12" md="4" sm="12">
            <v-card
              outlined
              tile
              style="
                border-top-right-radius: 8px !important;
                border-bottom-right-radius: 8px !important;
                overflow: hidden;
              "
            >
              <v-list class="py-0">
                <div v-for="(step, i) in steps" :key="i">
                  <v-list-item
                    class="d-flex flex-row align-center relative"
                    @click="selectItem(i)"
                    :class="{
                      'selected-item grey lighten-4': i === selectedItem,
                    }"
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
                      <!-- <div>
                        <v-chip x-small color="grey lighten-4">{{
                          step.dur
                        }}</v-chip>
                      </div> -->
                      <div>{{ step.desc }}</div>
                    </v-card-text>
                  </v-list-item>
                  <v-divider v-if="i !== steps.length - 1"></v-divider>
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
                      <v-card-title class="headline pb-6">
                        Accelerate Your Productivity
                      </v-card-title>
                      <v-card-text>
                        <p>
                          Welcome to our tutorial series! We've crafted a
                          collection of informative videos which illustrate how
                          to navigate efficiently, reveal time-saving tricks,
                          and provide ideas on how to leverage the full power of
                          MTMPRO in your daily process.
                        </p>
                        <p>
                          By watching, you'll accelerate your path to success,
                          and quickly gain a basic mastery of the most important
                          features of the system.
                        </p>
                      </v-card-text>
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
                            >
                              mdi-play-circle
                            </v-icon>
                            <v-icon v-else color="grey lighten-1">
                              mdi-play-circle-outline
                            </v-icon>
                          </td>
                          <td>
                            {{ navBookmark.name }}
                          </td>
                          <td>
                            {{ formattedVideoTimes('navBookmarks')[i] }}
                          </td>
                          <td class="text-right">
                            <v-btn
                              @click.stop="copyURL(navBookmark)"
                              icon
                              small
                              depr
                            >
                              <v-icon color="grey lighten-1" size="18">
                                mdi-link
                              </v-icon>
                            </v-btn>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                  <!-- <helpItem :postId="111"></helpItem> -->
                </div>

                <!-- Creating Garments -->
                <div v-else-if="selectedItem === 1" key="2">
                  <v-card-text>
                    <VimeoPlayer
                      class="mt-n4"
                      :videoId="866604149"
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
                          v-for="(gcardBookmark, i) in gcardBookmarks"
                          :key="i"
                          @click="setVideoTime(gcardBookmark.videoTime)"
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
                            >
                              mdi-play-circle
                            </v-icon>
                            <v-icon v-else color="grey lighten-1">
                              mdi-play-circle-outline
                            </v-icon>
                          </td>
                          <td>
                            {{ gcardBookmark.name }}
                          </td>
                          <td>
                            {{ formattedVideoTimes('gcardBookmarks')[i] }}
                          </td>
                          <td class="text-right">
                            <v-btn
                              @click.stop="copyURL(gcardBookmark)"
                              icon
                              small
                              depr
                            >
                              <v-icon color="grey lighten-1" size="18">
                                mdi-link
                              </v-icon>
                            </v-btn>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                </div>
                <div v-else-if="selectedItem === 2" key="3">
                  <v-card-text>
                    <VimeoPlayer
                      class="mt-n4"
                      :videoId="871611066"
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
                          v-for="(dataEntryBookmark, i) in dataEntryBookmarks"
                          :key="i"
                          @click="setVideoTime(dataEntryBookmark.videoTime)"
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
                            >
                              mdi-play-circle
                            </v-icon>
                            <v-icon v-else color="grey lighten-1">
                              mdi-play-circle-outline
                            </v-icon>
                          </td>
                          <td>
                            {{ dataEntryBookmark.name }}
                          </td>
                          <td>
                            {{ formattedVideoTimes('dataEntryBookmarks')[i] }}
                          </td>
                          <td class="text-right">
                            <v-btn
                              @click.stop="copyURL(dataEntryBookmark)"
                              icon
                              small
                              depr
                            >
                              <v-icon color="grey lighten-1" size="18">
                                mdi-link
                              </v-icon>
                            </v-btn>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                </div>
                <div v-else-if="selectedItem === 3" key="4">
                  <v-card-text>
                    <VimeoPlayer
                      class="mt-n4"
                      :videoId="871927133"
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
                          v-for="(mFlowBookmark, i) in mFlowBookmarks"
                          :key="i"
                          @click="setVideoTime(mFlowBookmark.videoTime)"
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
                            >
                              mdi-play-circle
                            </v-icon>
                            <v-icon v-else color="grey lighten-1">
                              mdi-play-circle-outline
                            </v-icon>
                          </td>
                          <td>
                            {{ mFlowBookmark.name }}
                          </td>
                          <td>
                            {{ formattedVideoTimes('mFlowBookmarks')[i] }}
                          </td>
                          <td class="text-right">
                            <v-btn
                              @click.stop="copyURL(mFlowBookmark)"
                              icon
                              small
                              depr
                            >
                              <v-icon color="grey lighten-1" size="18">
                                mdi-link
                              </v-icon>
                            </v-btn>
                          </td>
                        </tr>
                      </tbody>
                    </v-simple-table>
                  </v-card-text>
                </div>
              </v-fade-transition>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  // import helpItem from "@/components/help/HelpItem.vue";
  import VimeoPlayer from '@/components/VimeoPlayer.vue';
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
            title: 'Navigation',
            dur: '20:00',
            desc: 'Overview of the main navigation and basic functions accross the application.',
          },
          {
            title: 'Garment Cards',
            dur: '12:00',
            desc: 'Get to know the Garment Card interface, and how to use it for common MTM tasks.',
          },
          {
            title: 'Design and Measurement Entry',
            desc: 'Generate orders with minium effort and maximum accuracy.',
          },
          {
            title: 'Measurement Workflow',
            desc: 'Explore various methods to capture and manage customer measurements.  ',
          },
          // {
          //   title: "Processing Orders and Fabrics",
          //   desc: "Taking the next steps after your order is ready to submit.",
          // },

          // {
          //   title: "YHere Is The Title",
          //   desc: "here is the desc",
          // },
        ],
        navBookmarks: [
          {
            name: 'User Profile',
            videoTime: 0.38,
          },
          {
            name: 'Home Screen',
            videoTime: 1.41,
          },
          {
            name: 'Customer List',
            videoTime: 2.3,
          },
          {
            name: 'Order List',
            videoTime: 3.46,
          },
          {
            name: 'Garment List',
            videoTime: 4.35,
          },
          {
            name: 'Calendar',
            videoTime: 5.11,
          },
          {
            name: 'Information Hierarchy',
            videoTime: 6.21,
          },
          {
            name: 'Customer Profile, Tags, Wardrobe',
            videoTime: 8.26,
          },
          {
            name: 'Order Detail Screen',
            videoTime: 10.2,
          },
          {
            name: 'Adding Garments and Reorders',
            videoTime: 12.14,
          },
          {
            name: 'Pinning Orders',
            videoTime: 14.52,
          },
          {
            name: 'Navigation Shortcuts',
            videoTime: 15.42,
          },
        ],
        gcardBookmarks: [
          {
            name: 'Interface Overview',
            videoTime: 1.12,
          },
          {
            name: 'Status and History Timeline',
            videoTime: 2.15,
          },
          {
            name: 'Style and Measurements',
            videoTime: 3.39,
          },
          {
            name: 'Edit Info',
            videoTime: 4.29,
          },
          {
            name: 'Edit Fabric',
            videoTime: 6.06,
          },
          {
            name: 'Preview Garment Order',
            videoTime: 8.27,
          },
          {
            name: 'Cloning',
            videoTime: 9.37,
          },
          {
            name: 'Deleting Garments',
            videoTime: 10.25,
          },
          {
            name: 'Garment Locking',
            videoTime: 10.37,
          },
        ],
        dataEntryBookmarks: [
          {
            name: 'Style Form Navigation',
            videoTime: 1.2,
          },
          {
            name: 'Auto Select on Next',
            videoTime: 2.22,
          },
          {
            name: 'Adding Fabrics',
            videoTime: 2.58,
          },
          {
            name: 'Applying Templates',
            videoTime: 3.32,
          },
          {
            name: 'Search',
            videoTime: 4.3,
          },
          {
            name: 'Checking for Errors',
            videoTime: 4.59,
          },
          {
            name: 'Saving',
            videoTime: 5.48,
          },
          {
            name: 'Measurement Form Navigation',
            videoTime: 6.12,
          },

          {
            name: 'Connected Measurements',
            videoTime: 6.51,
          },
          {
            name: 'Customer Photos',
            videoTime: 7.56,
          },
          {
            name: 'Try-on Sizes',
            videoTime: 8.27,
          },
        ],
        mFlowBookmarks: [
          {
            name: 'Combining Measurements on Suits',
            videoTime: 0.27,
          },
          {
            name: 'Consultation then Measure',
            videoTime: 0.55,
          },
          {
            name: 'Measure then Consult',
            videoTime: 3.18,
          },
          {
            name: 'Editing from the Custom Profile',
            videoTime: 4.59,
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
          const minutes = Math.floor(time); // Get the whole minutes
          const seconds = Math.round((time - minutes) * 60); // Calculate remaining seconds
          return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        }
        return '0:00'; // Handle invalid or NaN values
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
          `${minutes}.${seconds < 10 ? '0' : ''}${seconds}`
        );

        if (!this.bookmarkIndices) {
          // Initialize the bookmarkIndices object if not already done
          this.bookmarkIndices = {};
        }

        if (!this.bookmarkIndices.hasOwnProperty(this.selectedItem)) {
          // If the mostRecentIndex for the current selectedItem doesn't exist, initialize it
          this.bookmarkIndices[this.selectedItem] = -1;
        }

        let bookmarks = [];

        switch (this.selectedItem) {
          case 0:
            bookmarks = this.navBookmarks;
            break;
          case 1:
            bookmarks = this.gcardBookmarks;
            break;
          case 2:
            bookmarks = this.dataEntryBookmarks;
            break;
          case 3:
            bookmarks = this.mFlowBookmarks;
            break;
          default:
            break;
        }

        // Find the mostRecentIndex for the current array
        this.bookmarkIndices[this.selectedItem] = -1;

        for (let i = 0; i < bookmarks.length; i++) {
          if (
            formattedTime >= bookmarks[i].videoTime ||
            this.currentTime === bookmarks[i].videoTime
          ) {
            this.bookmarkIndices[this.selectedItem] = i;
          }
        }

        return this.bookmarkIndices[this.selectedItem];
      },
      formattedVideoTimes() {
        return (arrayName) => {
          return this[arrayName].map((bookmark) => {
            const videoTime = bookmark.videoTime.toFixed(2); // Ensure two decimal places
            const [wholePart, decimalPart] = videoTime.split('.');
            const formattedDecimalPart = decimalPart.padEnd(2, '0');
            return `${wholePart}:${formattedDecimalPart}`;
          });
        };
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
      copyURL(bookmark) {
        // Dynamically determine the current base domain
        const baseDomain = `${window.location.protocol}//${window.location.host}`;
        const route = `${baseDomain}/tutorial-sales`;

        const url = `${route}?selectedItem=${this.selectedItem}&videoTime=${bookmark.videoTime}`;
        const textArea = document.createElement('textarea');
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);

        const obj = {
          message: 'Link copied',
          color: 'success',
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
