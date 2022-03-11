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
      <v-card-title class="d-flex w-100">
        <v-avatar
          tile
          size="48"
          class="swatch rounded-md"
          v-if="fabricImage"
          v-on="on"
          v-bind="attrs"
        >
          <img :src="UpdateFabricURL(fabricImage)" />
        </v-avatar>
        <v-avatar
          tile
          size="48"
          color="grey lighten-2"
          class="swatch rounded-md"
          v-else
          ><img class="img-optimize"
        /></v-avatar>
        <div id="title  d-flex flex-column">
          <div class="ml-3">
            {{ garmentType }}
          </div>
          <div class="ml-3 text-subtitle-2 grey--text">
            {{ manufacturer
            }}<span v-if="garmentNumber" class="text-sep">·</span
            >{{ garmentNumber }}
          </div>
        </div>

        <v-btn
          icon
          class="ml-auto align-self-start"
          @click="
            saveCard();
            isOpen = false;
          "
          ><v-icon>mdi-close</v-icon></v-btn
        >
      </v-card-title>
      <div class="px-7">
        <template v-if="updateStatus"
          ><v-btn text @click="updateStatus = !updateStatus">
            Go Back</v-btn
          ></template
        ><template v-else>
          <v-btn outlined block @click="selectStatus = !selectStatus">
            Update Status
            <v-icon right v-if="selectStatus">mdi-menu-up </v-icon>
            <v-icon right v-else>mdi-menu-down </v-icon></v-btn
          >
        </template>
      </div>
    </template>

    <template v-if="updateStatus">
      <v-sheet class="pa-7">
        <v-row>
          <v-col md="12">
            <v-list dense>
              <v-list-item
                v-for="(status, i) in statuses"
                :key="i"
                @click="
                  updateStatus = false;
                  textFocusStatus = true;
                "
                style="min-height: 40px; height: 40px"
                class="d-flex align-center"
              >
                <v-list-item-icon class="mr-5">
                  <div class="d-flex align-center justify-center">
                    <v-icon size="25" :color="status.color">{{
                      status.icon
                    }}</v-icon>
                  </div>
                </v-list-item-icon>
                <v-list-item-content
                  style="font-size: 1.1rem"
                  class="d-flex align-center"
                  >{{ status.name }}
                </v-list-item-content>
              </v-list-item>

              <v-divider
                v-if="status.name == 'Delivered to Client'"
              ></v-divider>
            </v-list>
          </v-col>
          <v-col md="4" v-for="(status, i) in statuses" :key="i">
            <v-sheet
              class="rounded"
              :outlined="status.isActive"
              color="primary"
            >
              <v-icon
                v-if="status.isActive"
                size="26"
                color="primary"
                style="
                  position: absolute;
                  z-index: 999;
                  margin-left: 15px;
                  margin-top: 15px;
                "
                >mdi-check-circle</v-icon
              >
              <v-card
                @click="
                  updateStatus = false;
                  textFocusStatus = true;
                "
                :disabled="status.isActive"
                outlined
                style="min-height: 140px"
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
                      style="
                        height: 60px;
                        width: 60px;
                        border-radius: 50%;
                        opacity: 0.12;
                      "
                      :style="'background:' + status.color"
                    ></div>
                  </div>
                  <v-card-text
                    class="pb-0 font-weight-bold text-center"
                    style="font-size: 0.92rem"
                    >{{ status.name }}</v-card-text
                  >
                </div>
              </v-card>
            </v-sheet>
          </v-col>
        </v-row>
      </v-sheet>
    </template>

    <!-- Show Select List -->
    <v-fade-transition mode="in-out">
      <template v-if="selectStatus">
        <v-list dense>
          <template v-for="(status, i) in statuses">
            <v-list-item
              :key="i"
              @click="
                selectStatus = !selectStatus;
                updateStatus = false;
                textFocusStatus = true;
                addCard(status.name, status.color, status.icon);
              "
              style="min-height: 40px; height: 40px"
              class="d-flex align-center pl-9"
            >
              <v-list-item-icon class="mr-5">
                <div class="d-flex align-center justify-center">
                  <v-icon size="22" :color="status.color">{{
                    status.icon
                  }}</v-icon>
                </div>
              </v-list-item-icon>
              <v-list-item-content
                class="d-flex align-center"
                style="font-size: 0.9rem"
                >{{ status.name }}
              </v-list-item-content>
            </v-list-item>

            <v-divider
              v-if="status.name == 'Delivered to Client'"
              :key="`${i}-divider`"
              class="my-2"
            ></v-divider>
          </template>
        </v-list>
      </template>
      <template v-else>
        <v-sheet v-if="workflowStatuses.length" class="pt-10 pl-2 pr-7">
          <v-timeline dense align-top>
            <!-- Status -->
            <transition-group name="fade-transition" tag="div">
              <v-timeline-item
                v-for="(workflowStatus, i) in workflowStatuses"
                :key="i"
                class="mb-10"
              >
                <template v-slot:icon>
                  <v-avatar class="elevation-0" size="36">
                    <img v-bind:src="createdBy" />
                  </v-avatar>
                </template>
                <div class="status-overline d-flex align-center">
                  <div class="d-flex">{{ workflowStatus.createdDate }}</div>
                  <!-- Timer -->
                  <!-- <div class="d-flex ml-auto mt-n2">
                  <v-progress-circular
                    rotate="270"
                    size="30"
                    width="3"
                    value="daysPassed"
                    color="grey darken-1"
                  >
                    <span>{{ workflowStatus.daysPassed }}</span>
                  </v-progress-circular>
                </div> -->
                </div>
                <div class="d-flex flex-row">
                  <v-card
                    :color="workflowStatus.statusColor"
                    elevation="3"
                    style="flex: auto"
                  >
                    <v-card-text class="white--text py-2 align-center d-flex">
                      <div>{{ workflowStatus.statusWorkflow }}</div>
                      <v-spacer></v-spacer>

                      <div class="d-inline">
                        {{ workflowStatus.daysPassed }} days
                      </div>
                      <v-icon color="white" class="status-icon">{{
                        workflowStatus.statusIcon
                      }}</v-icon>
                    </v-card-text>
                    <v-card-text
                      v-if="workflowStatus.textFocusStatus"
                      class="pa-0 white"
                    >
                      <tiptap-vuetify
                        style="caret-color: #424242 !important"
                        v-model="workflowStatus.note"
                        placeholder="Add a note..."
                        :extensions="extensions"
                      />
                      <div class="pl-6">
                        <v-btn
                          color="primary"
                          depressed
                          small
                          class="mb-3"
                          @click="workflowStatus.textFocusStatus = false"
                          >Save</v-btn
                        >
                        <v-btn
                          depressed
                          small
                          class="ml-2 mb-3"
                          @click="workflowStatus.textFocusStatus = false"
                          >Cancel</v-btn
                        >
                      </div>
                    </v-card-text>
                    <v-card-text
                      v-else-if="
                        !workflowStatus.textFocusStatus &&
                        workflowStatus.noteAdded
                      "
                      class="white pb-2"
                      @click="focusStatusNote()"
                    >
                      <div class="pb-1" v-html="workflowStatus.note"></div>
                    </v-card-text>
                  </v-card>
                  <v-btn
                    icon
                    small
                    class="ml-1 d-flex align-self-center"
                    @click="onClickDelete(workflowStatus)"
                  >
                    <v-icon size="16">mdi-trash-can-outline</v-icon>
                  </v-btn>
                </div>
                <div
                  v-if="!workflowStatus.noteAdded"
                  class="pt-2 pl-5 d-inline-block"
                >
                  <v-btn
                    @click="
                      workflowStatus.noteAdded = true;
                      workflowStatus.textFocusStatus = true;
                    "
                    small
                    depressed
                    class="textprimary--text"
                    >Add Note</v-btn
                  >
                </div>
                <v-spacer></v-spacer>
              </v-timeline-item>
            </transition-group>
          </v-timeline>
        </v-sheet>
        <dialog-delete-status
          ref="deleteModal"
          @remove="removeStatus"
        ></dialog-delete-status>
      </template>
    </v-fade-transition>
  </v-navigation-drawer>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { filters } from "@/utils/utils";
import moment from "moment";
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
  History,
} from "tiptap-vuetify";
import DialogDeleteStatus from "@/components/store/DialogDeleteStatus.vue";

export default {
  components: {
    TiptapVuetify,
    DialogDeleteStatus,
  },
  created() {
    //    this.fetchAllWorkflowStatuses();
  },
  data() {
    return {
      selectStatus: false,
      updateStatus: false,
      textFocusStatus: false,
      textFocusComment: false,
      noteAdded: false,
      isOpen: false,
      garmentType: "",
      fabricImage: "",
      manufacturer: "",
      garmentNumber: "",
      workflowStatuses: [],
      lastStatusWorkflow: "",
      currentStatus: null,
      activator: false,
      // statuses: [
      //   { name: "New", color: "#1ab04c", icon: "mdi-flare" },
      //   {
      //     name: "Pending Fabric",
      //     color: "#d68100",
      //     icon: "mdi-select-inverse",
      //   }, //mdi-select-inverse
      //   {
      //     name: "Production",
      //     color: "#226eba",
      //     icon: "mdi-content-cut",
      //   },
      //   {
      //     name: "Rush Production",
      //     color: "#226eba",
      //     icon: "mdi-timer-outline",
      //   },
      //   {
      //     name: "Shipped",
      //     color: "#56a8b3",
      //     icon: "mdi-package-variant-closed",
      //     isActive: true,
      //   },
      //   { name: "Received", color: "#009c84", icon: "mdi-package-variant" },
      //   {
      //     name: "Ready for Fitting",
      //     color: "#009c84",
      //     icon: "mdi-account-check",
      //   },
      //   { name: "Alterations", color: "#c6c172", icon: "mdi-tag-text" },
      //   {
      //     name: "Alterations Complete",
      //     color: "#cca539",
      //     icon: "mdi-calendar-check",
      //   },
      //   { name: "Delivered/Shipped", color: "#555", icon: "mdi-check-all" },
      //   { name: "Hold", color: "#e68a4c", icon: "mdi-pause" },
      //   { name: "Issue", color: "#B71C1C", icon: "mdi-alert" },
      //   { name: "Cancelled", color: "#bbb", icon: "mdi-cancel" },
      // ],
      statuses: [
        { name: "New", color: "#333333", icon: "mdi-hexagram" },
        {
          name: "Garment Submitted",
          color: "#333333",
          icon: "mdi-email-check-outline",
        },
        {
          name: "Fabric Ordered",
          color: "#333333",
          icon: "mdi-clipboard-check-outline",
        },
        { name: "Fabric Shipped", color: "#333333", icon: "mdi-cube-send" },
        { name: "In Production", color: "#333333", icon: "mdi-content-cut" },
        {
          name: "In Rush Production",
          color: "#333333",
          icon: "mdi-clock-alert-outline",
        },
        { name: "Shipped from Mfr", color: "#333333", icon: "mdi-airplane" },
        {
          name: "Received at Store",
          color: "#333333",
          icon: "mdi-package-variant",
        },
        {
          name: "Fitting Scheduled",
          color: "#333333",
          icon: "mdi-calendar-star",
        },
        {
          name: "Second Fitting Shipped to Mfr",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Second Fitting in Production",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Second Fitting Shipped from Mfr",
          color: "#333333",
          icon: "mdi-package-variant-closed",
        },
        {
          name: "Second Fitting Received at Store",
          color: "#333333",
          icon: "mdi-package-variant",
        },
        { name: "In Alterations", color: "#333333", icon: "mdi-tag-text" },
        {
          name: "Alterations Complete",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Shipped to Client",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Delivered to Client",
          color: "#333333",
          icon: "mdi-check-bold",
        },
        { name: "Problem", color: "#333333", icon: "mdi-alert" },
        { name: "Question", color: "#333333", icon: "mdi-help-rhombus" },
        { name: "Hold", color: "#333333", icon: "mdi-pause" },
        { name: "Cancelled", color: "#333333", icon: "mdi-cancel" },
      ],
      extensions: [
        Link,
        Bold,
        Underline,
        ListItem,
        BulletList,
        OrderedList,
        History,
      ],
    };
  },
  mounted() {},
  computed: {},
  methods: {
    focusStatusNote() {
      this.workflowStatus.textFocusStatus = true;
      setTimeout(() => {
        const el = this.$refs.tipTap.$el.querySelector(".ProseMirror");
        // el.classList.add("ProseMirror-focused");
        el.focus();
      }, 100);
    },
    addCard(statusWorkflow, statusColor, statusIcon) {
      this.workflowStatuses.unshift({
        statusWorkflow: statusWorkflow,
        note: "",
        historyId: 0,
        statusColor: statusColor,
        statusIcon: statusIcon,
        noteAdded: false,
        textFocusStatus: false,
        createdDate: moment(String(new Date())).format("M/D/YY h:mma"),
        daysPassed: diffDate(new Date()),
        originalDate: new Date(),
      });
    },
    async saveCard() {
      if (this.workflowStatuses.length > 0) {
        for (let i = this.workflowStatuses.length - 1; i >= 0; i--) {
          const statusWorkflow = this.workflowStatuses[i];

          try {
            const resp = await this.$http.post(
              "/garment/garmentworkflowhistory/" + parseInt(this.garmentId),
              {
                note: statusWorkflow.note,
                createdBy: statusWorkflow.createdBy,
                historyId: statusWorkflow.historyId,
                statusWorkflow: statusWorkflow.statusWorkflow,
                originalDate: statusWorkflow.originalDate.toISOString(),
              }
            );
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: "error",
            };
            this.$root.openSnackbar(obj);
          }
        }
      }
      this.lastStatusWorkflow =
        this.workflowStatuses.length > 0
          ? this.workflowStatuses[0].statusWorkflow
          : "New";
      try {
        const resp = await this.$http.put(
          "/garment/garmentworkflow/" +
            this.lastStatusWorkflow +
            "/" +
            parseInt(this.garmentId)
        );
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      this.$emit("fetch-data");
    },
    async fetchAllWorkflowStatuses(garmentId) {
      const vm = this;
      this.workflowStatuses = [];
      vm.garmentId = garmentId;
      try {
        const resp = await vm.$http.get(
          "/garment/garmentworkflowhistory/" + parseInt(garmentId)
        );

        for (const workflowStatus of resp.data) {
          let status =
            this.statuses.find(
              (o) => o.name === workflowStatus.statusWorkflow
            ) || {};

          this.workflowStatuses.push({
            statusWorkflow: workflowStatus.statusWorkflow,
            note: workflowStatus.note,
            historyId: workflowStatus.id,
            statusColor: status.color,
            statusIcon: status.icon,
            noteAdded: workflowStatus.note ? true : false,
            textFocusStatus: false,
            createdDate: moment(
              String(new Date(workflowStatus.createdDate))
            ).format("MM/DD/YYYY hh:mma"),
            daysPassed: diffDate(new Date(workflowStatus.createdDate)),
            originalDate: new Date(workflowStatus.createdDate),
          });
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      } finally {
        //     vm.setLoading(false);
      }
    },
    open(
      garmentId,
      submittedUser,
      createdBy,
      garmentType,
      fabricImage,
      garmentNumber,
      manufacturer
    ) {
      this.isOpen = true;
      this.submittedUser = submittedUser;
      this.createdBy = createdBy;
      this.garmentType = garmentType;
      this.fabricImage = fabricImage;
      this.garmentNumber = garmentNumber;
      this.manufacturer = manufacturer;
      this.lastStatusWorkflow = "";
      this.fetchAllWorkflowStatuses(garmentId);
    },
    closeModal() {},
    addNote(note) {
      this.noteAdded = true;
      this.textFocusStatus = true;
    },
    UpdateFabricURL(url) {
      const dynamicWidth = "w_200,f_auto,q_auto:eco,e_sharpen/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    openPrompt() {
      this.$refs.deleteModal.open();
    },
    onClickDelete(status) {
      this.currentStatus = status;
      this.openPrompt();
    },
    removeStatus() {
      if (!this.currentStatus) {
        return;
      }

      let index = this.workflowStatuses.indexOf(this.currentStatus);
      if (index != -1) {
        let deleted = this.workflowStatuses.splice(index, 1)[0];
        if (deleted.historyId) {
          this.deleteWorkflowStatus(deleted.historyId);
        }
      }

      this.$refs.deleteModal.cancel();
    },
    async deleteWorkflowStatus(historyId) {
      try {
        const resp = await this.$http.delete(
          "/garment/garmentworkflowhistory/" +
            parseInt(this.garmentId) +
            "/" +
            historyId
        );
        const obj = {
          message: "Workflow status removed",
          color: "success",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
function diffDate(arg0: Date) {
  const secondDate = new Date();
  return Math.round(Math.abs(+arg0 - +secondDate) / 8.64e7);
}
</script>
<style scoped lang="scss">
// nav::v-deep .v-navigation-drawer__content {
//     background: var(--v-background-base);
// }
.fade-enter-active,
.fade-leave-active {
  transition-delay: all 1000ms;
}
.status-icon {
  position: absolute;
  right: 76px;
  opacity: 0.22;
  font-size: 34px;
}
.active {
  background: rgba(129, 169, 216, 0.12);
}
.status-overline {
  margin: -30px 0 4px 24px !important;
  color: #909090;
  font-size: 0.85rem;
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
