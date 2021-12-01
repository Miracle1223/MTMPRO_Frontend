<template>
  <v-navigation-drawer
    v-model="isOpen"
    :activator="activator"
    width="500"
    class="elevation-10 custom-scroll"
    app
    stateless
  >
    <template v-slot:prepend>
      <v-card-title class="d-flex justify-end" style="position:relative;">
        <v-avatar tile size="48" class="rounded-lg"
          ><img src="../../../assets/imgs/dummy.jpg"
        /></v-avatar>
        <div class="mr-auto ml-3">
          2 Piece Suit
          <div class="d-block text-subtitle-2 grey--text">Trinity</div>
        </div>
        <template v-if="updateStatus"
          ><v-btn text @click="updateStatus = !updateStatus">
            Go Back</v-btn
          ></template
        ><template v-else>
          <!-- <v-btn depressed class="mr-3 primary--text"
						><v-icon>mdi-transfer-right</v-icon></v-btn
					> -->
          <v-menu left offset-y transition="slide-y-transition">
            <template v-slot:activator="{ on, attrs }">
              <v-btn outlined v-bind="attrs" v-on="on">
                Status <v-icon right>mdi-menu-down</v-icon></v-btn
              >
            </template>
            <v-list dense>
              <v-list-item
                v-for="status in statuses"
                :key="status"
                @click="
                  updateStatus = false;
                  textFocusStatus = true;
                "
                style="min-height:40px; height: 40px"
                class="d-flex align-center pl-5 pr-8"
              >
                <!-- <div style="position:absolute; width: 100%; height: 40px; opacity: .1" :style="'background:' + status.color"></div> -->
                <v-list-item-icon class="mr-4">
                  <v-icon v-if="status.isActive" size="24" color="primary"
                    >mdi-check</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-icon class="mr-3">
                  <div class="d-flex align-center justify-center">
                    <v-icon size="22" :color="status.color">
                      {{ status.icon }}
                    </v-icon>
                    <!-- <div
											class="icon-bg d-flex"
											style="height:30px; width: 30px; border-radius: 50%; opacity: .05"
											:style="'background:' + status.color"
										></div> -->
                  </div>
                </v-list-item-icon>
                <v-list-item-content style="font-size: 1.02rem"
                  >{{ status.name }}
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-menu>
          <v-btn color="primary" class="ml-3" @click="isOpen = false" depressed
            >Done</v-btn
          >
        </template>
      </v-card-title>
    </template>

    <template v-if="updateStatus">
      <v-sheet class="pa-7">
        <v-row>
          <v-col md="12">
            <v-list dense>
              <v-list-item
                v-for="status in statuses"
                :key="status"
                @click="
                  updateStatus = false;
                  textFocusStatus = true;
                "
                style="min-height:40px; height: 40px"
                class="d-flex align-center"
              >
                <!-- <div style="position:absolute; width: 100%; height: 40px; opacity: .1" :style="'background:' + status.color"></div> -->
                <v-list-item-icon class="mr-5">
                  <div class="d-flex align-center justify-center">
                    <v-icon size="25" :color="status.color">{{
                      status.icon
                    }}</v-icon>
                    <!-- <div
											class="icon-bg d-flex"
											style="height:30px; width: 30px; border-radius: 50%; opacity: .05"
											:style="'background:' + status.color"
										></div> -->
                  </div>
                </v-list-item-icon>
                <v-list-item-content
                  style="font-size: 1.1rem"
                  class="d-flex align-center"
                  >{{ status.name }}
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
          <v-col md="4" v-for="status in statuses" :key="status">
            <v-sheet
              class="rounded "
              :outlined="status.isActive"
              color="primary"
            >
              <v-icon
                v-if="status.isActive"
                size="26"
                color="primary"
                style="position: absolute; z-index: 999; margin-left: 15px; margin-top: 15px;"
                >mdi-check-circle</v-icon
              >
              <v-card
                @click="
                  updateStatus = false;
                  textFocusStatus = true;
                "
                :disabled="status.isActive"
                outlined
                style="min-height: 140px;"
                class="d-flex align-center justify-center"
              >
                <div class="d-block">
                  <div class="d-flex align-center justify-center">
                    <v-icon
                      size="34"
                      style="position: absolute"
                      :color="status.color"
                      >{{ status.icon }}</v-icon
                    >
                    <div
                      class="icon-bg d-flex"
                      style="height:60px; width: 60px; border-radius: 50%; opacity: .12"
                      :style="'background:' + status.color"
                    ></div>
                  </div>
                  <v-card-text
                    class="pb-0 font-weight-bold text-center"
                    style="font-size: .92rem"
                    >{{ status.name }}</v-card-text
                  >
                </div>
              </v-card>
            </v-sheet>
          </v-col>
        </v-row>
      </v-sheet>
    </template>
    <template v-else>
      <v-sheet class="pt-10 pl-2 pr-7">
        <v-timeline dense align-top>
          <!-- Status -->
          <v-timeline-item class="mb-12">
            <template v-slot:icon>
              <v-avatar class="elevation-2">
                <img src="https://i.pravatar.cc/71" />
              </v-avatar>
            </template>
            <div class="status-overline d-flex align-center">
              <div class="d-flex">
                08/17/21 2:25pm
              </div>
              <!-- Timer -->
              <div class="d-flex ml-auto mt-n2">
                <v-progress-circular
                  rotate="270"
                  size="30"
                  width="3"
                  value="90"
                  color="grey darken-1"
                >
                  <span>4</span>
                </v-progress-circular>
              </div>
            </div>
            <v-card color="#56a8b3">
              <v-card-text
                class="white--text py-3 font-weight-bold d-flex align-center"
              >
                <v-icon
                  size="28"
                  color="white pr-3"
                  style="position: absolute; opacity: .5"
                  >mdi-package-variant-closed</v-icon
                >
                <div class="ml-9">Shipped</div>
              </v-card-text>
              <v-card-text v-if="textFocusStatus" class="pa-0 white">
                <tiptap-vuetify
                  style="caret-color: #424242 !important;"
                  placeholder="Add a note..."
                  :extensions="extensions"
                />
                <div class="pl-6">
                  <v-btn
                    color="primary"
                    depressed
                    small
                    class="mb-3"
                    @click="textFocusStatus = false"
                    >Save</v-btn
                  >
                  <v-btn
                    depressed
                    small
                    class="ml-2 mb-3"
                    @click="textFocusStatus = false"
                    >Cancel</v-btn
                  >
                </div>
              </v-card-text>
              <v-card-text
                v-else-if="!textFocusStatus && noteAdded"
                class="white pb-2"
              >
                <div class="pb-1">
                  This is where the saved note is displayed. And here is some
                  long text that should wrap. <a href="#">test link</a>
                </div>

                <v-btn
                  icon
                  color="grey darken-1"
                  @click="textFocusStatus = true"
                  depressed
                  small
                  class="d-block"
                  ><v-icon size="18">mdi-pencil</v-icon></v-btn
                >
              </v-card-text>
            </v-card>
            <div v-if="!noteAdded" class="pt-2 pl-2">
              <v-btn text class="primary--text" @click="addNote()"
                ><v-icon left>mdi-plus</v-icon>Add Note</v-btn
              >
            </div>
          </v-timeline-item>

          <!-- Comment -->
          <!-- <v-timeline-item class="white--text mb-12">
            <template v-slot:icon>
              <v-avatar class="elevation-2">
                <img src="https://i.pravatar.cc/64" />
              </v-avatar>
            </template>
            <div class="status-overline">
              08/01/21 5:11pm
            </div>
            <v-card :color="textFocusComment ? 'grey lighten-4' : ''">
              <v-card-text v-if="textFocusComment" class="pa-0 white">
                <tiptap-vuetify
                  style="caret-color: #424242 !important;"
                  placeholder="Add a note..."
                  :extensions="extensions"
                />
                <div class="pl-6">
                  <v-btn
                    color="primary"
                    depressed
                    small
                    class="mb-3"
                    @click="textFocusComment = false"
                    >Save</v-btn
                  >
                  <v-btn
                    depressed
                    small
                    class="ml-2 mb-3"
                    @click="textFocusComment = false"
                    >Cancel</v-btn
                  >
                </div>
              </v-card-text>
              <v-card-text v-else class="pb-2">
                <div class="pb-1">
                  Called customer regarding change of fabric. Ordered new fabric
                  #445
                </div>
                <v-btn
                  icon
                  color="grey darken-1"
                  @click="textFocusComment = true"
                  depressed
                  small
                  class="d-block"
                  ><v-icon size="18">mdi-pencil</v-icon></v-btn
                >
              </v-card-text>
            </v-card>
          </v-timeline-item>-->
        </v-timeline>
      </v-sheet>
    </template>
  </v-navigation-drawer>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { filters } from "@/utils/utils";
import {
  TiptapVuetify,
  Heading,
  Bold,
  Italic,
  Strike,
  Underline,
  Code,
  Paragraph,
  BulletList,
  OrderedList,
  ListItem,
  Link,
  Blockquote,
  HardBreak,
  HorizontalRule,
  History
} from "tiptap-vuetify";

export default {
  components: {
    TiptapVuetify
  },
  data() {
    return {
      updateStatus: false,
      textFocusStatus: false,
      textFocusComment: false,
      noteAdded: false,
      isOpen: true, //edit to false to close
      statuses: [
        { name: "New", color: "#1ab04c", icon: "mdi-flare" },
        {
          name: "Pending Fabric",
          color: "#d68100",
          icon: "mdi-select-inverse"
        }, //mdi-select-inverse
        {
          name: "Production",
          color: "#226eba",
          icon: "mdi-content-cut"
        },
        // {
        // 	name: "Rush Production",
        // 	color: "#226eba",
        // 	icon: "mdi-timer-outline",
        // },
        {
          name: "Shipped",
          color: "#56a8b3",
          icon: "mdi-package-variant-closed",
          isActive: true
        },
        { name: "Received", color: "#009c84", icon: "mdi-package-variant" },
        {
          name: "Ready for Fitting",
          color: "#009c84",
          icon: "mdi-account-check"
        },
        { name: "Alterations", color: "#c6c172", icon: "mdi-tag-text" },
        {
          name: "Alterations Complete",
          color: "#cca539",
          icon: "mdi-calendar-check"
        },
        { name: "Delivered/Shipped", color: "#555", icon: "mdi-check-all" },
        { name: "Hold", color: "#e68a4c", icon: "mdi-pause" },
        { name: "Issue", color: "#B71C1C", icon: "mdi-alert" },
        { name: "Cancelled", color: "#bbb", icon: "mdi-cancel" }
      ],
      extensions: [
        Link,
        Bold,
        Underline,
        ListItem,
        BulletList,
        OrderedList,
        History
      ]
    };
  },
  mounted() {},
  computed: {},
  methods: {
    open() {
      this.isOpen = true;
    },
    closeModal() {},
    addNote() {
      this.noteAdded = true;
      this.textFocusStatus = true;
    }
  }
};
</script>
<style scoped lang="scss">
// nav::v-deep .v-navigation-drawer__content {
//     background: var(--v-background-base);
// }
.active {
  background: rgba(129, 169, 216, 0.12);
}
.status-overline {
  position: absolute;
  margin: -30px 0 0 24px !important;
  color: #aaa;
  font-size: 0.9rem;
  width: calc(100% - 48px);
}
.v-progress-circular::v-deep {
  .v-progress-circular__info {
    font-size: 0.7rem;
    font-weight: 400;
  }
}
.tiptap-vuetify-editor::v-deep {
  border: none;
  .v-card {
    box-shadow: none;
  }
  .ProseMirror {
    min-height: 50px;
  }
}
.v-tabs::v-deep .v-tabs-bar {
  height: 70px;
}
.v-tab::v-deep {
  padding-top: 8px;
}
.dup-panel::v-deep {
  .dup-row:not(:first-of-type) {
    border-top: 1px solid #eee;
  }
  .v-expansion-panel-content__wrap {
    padding: 0;
  }
}
nav::v-deep {
  .v-navigation-drawer__append {
    z-index: 1 !important;
  }
  .v-navigation-drawer__content {
    overflow-y: scroll;
  }
}
.v-expansion-panels:not(.v-expansion-panels--accordion):not(.v-expansion-panels--tile)
  > .v-expansion-panel--active {
  -webkit-box-shadow: 0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%), 0px 1px 5px 0px rgb(0 0 0 / 12%);
  box-shadow: 0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%), 0px 1px 5px 0px rgb(0 0 0 / 12%);
}
.v-expansion-panel-header--active::v-deep {
  min-height: 48px;
  transition: all 0.3s ease;
  background-color: var(--v-secondary-base);
  color: white;
  i {
    color: white !important;
  }
  &:before {
    opacity: 0 !important;
  }
}
.manf-panel::v-deep {
  .manf-row {
    border-top: 1px solid #eee;
  }
  > .v-expansion-panel-content__wrap {
    padding: 0 !important;
  }
}
.custom-text-field {
  width: 40px;
  min-height: 39px;
  background: #d3d3d33d;
  border-radius: 3px;
  border: 1px solid #d3d3d33d;
  &:focus {
    outline: none;
  }
}
.v-expansion-panels:not(.v-expansion-panels--accordion):not(.v-expansion-panels--tile)
  > .v-expansion-panel--next-active
  .v-expansion-panel-header {
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 0px;
}

//:not(.v-item--active)
.v-expansion-panel:before {
  -webkit-box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1) !important;
  box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1) !important;
}
@media only screen and (max-width: 600px) {
  .v-dialog__content::v-deep .v-dialog {
    min-height: 100vh !important;
    min-width: 100% !important;
  }
}
</style>
