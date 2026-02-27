<template>
  <v-navigation-drawer
    v-model="isOpen"
    :activator="activator"
    width="500"
    class="custom-scroll"
    app
    temporary
    hide-overlay
    right
  >
    <!-- Prepend top area -->
    <template v-slot:prepend>
      <v-sheet class="d-flex pt-5 pb-4 px-6">
        <v-avatar
          v-if="fabricImage"
          tile
          size="72"
          class="swatch rounded img-optimized"
          style="margin-top: 5px"
        >
          <img :src="UpdateFabricURL(fabricImage)" />
        </v-avatar>
        <div class="d-flex flex-column">
          <v-card-text class="ml-4 mb-1 pa-0">{{ customerName }}</v-card-text>
          <v-card-title class="ml-4 pa-0">
            {{ garmentType }}
          </v-card-title>
          <v-card-text class="ml-4 pa-0" style="margin-top: -6px">
            {{ manufacturer }}
            <span v-if="garmentNumber" class="text-sep title">·</span>
            {{ garmentNumber }}
          </v-card-text>
        </div>

        <v-btn
          icon
          class="ml-auto align-self-start primary--text"
          @click="handleClickDone()"
        >
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </v-sheet>
    </template>

    <!-- Select List -->
    <!-- <v-slide-y-transition mode="in-out" leave-absolute>
      <div v-show="selectStatus">
        <v-card flat class="ml-7 mr-3">
          <v-list dense class="py-0 rounded-md">
            <template v-for="(status, i) in statuses">
              <v-list-item
                :key="i"
                style="min-height: 32px; max-height: 32px"
                class="d-flex align-center px-0"
                dark
                :color="status.color"
              >
                <v-list-item-content
                  class="d-flex align-center"
                  style="font-size: 0.9rem"
                >
                  <v-chip
                    label
                    dark
                    class="rounded-0"
                    :color="status.color"
                    @click="
                      selectUpdateStatus();
                      addCard(status.name, status.color, status.icon);
                    "
                  >
                    <v-icon
                      size="17"
                      color="white"
                      class="mr-4"
                      style="opacity: 0.6"
                      >{{ status.icon }}</v-icon
                    >

                    {{ status.name }}
                  </v-chip>
                </v-list-item-content>
              </v-list-item>
            
            </template>
          </v-list>
        </v-card>
      </div>
    </v-slide-y-transition> -->

    <!-- Timeline -->
    <div ref="timeline">
      <v-sheet v-if="workflowStatuses.length" class="pt-6">
        <v-timeline dense align-top class="mr-3">
          <!-- Status -->
          <v-timeline-item
            v-for="(workflowStatus, i) in workflowStatuses"
            :key="workflowStatus.transitionKey"
            class="mb-12"
          >
            <!-- :small="!workflowStatus.isManualAction" -->
            <template v-slot:icon>
              <v-tooltip
                top
                v-if="parseCreatedBy(workflowStatus.createdBy).name"
              >
                <template v-slot:activator="{ on: onTooltip }">
                  <v-avatar size="38" class="avatar-style" v-on="onTooltip">
                    <img
                      v-if="parseCreatedBy(workflowStatus.createdBy).image"
                      :src="parseCreatedBy(workflowStatus.createdBy).image"
                    />
                    <v-icon v-else size="22" color="#dcb63a">
                      mdi-lightning-bolt
                    </v-icon>
                  </v-avatar>
                </template>
                <span>{{ parseCreatedBy(workflowStatus.createdBy).name }}</span>
              </v-tooltip>

              <!-- Fallback avatar without tooltip -->
              <v-avatar v-else size="38" class="avatar-style">
                <img
                  v-if="workflowStatus.createdBy"
                  :src="workflowStatus.createdBy"
                />
                <v-icon v-else size="22" color="#dcb63a">
                  mdi-lightning-bolt
                </v-icon>
              </v-avatar>
            </template>

            <div class="status-overline d-flex align-center">
              <v-card-text
                class="d-flex align-center pa-0 font-weight-bold explainer"
              >
                <date-span :date="workflowStatus.createdDate" showTime />
                <span
                  class="text-sep grey--text"
                  v-if="parseCreatedBy(workflowStatus.createdBy).name"
                >
                  ·
                </span>
                <span class="grey--text">
                  {{ parseCreatedBy(workflowStatus.createdBy).name }}
                </span>
              </v-card-text>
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
            <!-- delete button -->
            <div
              v-if="
                ($auth.isGlobalAdmin ||
                  $auth.isStoreOwner ||
                  $auth.isStoreAdmin) &&
                i
              "
              class="status-action"
            >
              <v-btn
                icon
                small
                @click="onClickDelete(workflowStatus)"
                color="error"
              >
                <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
              </v-btn>
            </div>
            <!-- <div v-else class="status-action" style="right: 4px">
                <v-tooltip slot="append" top max-width="160">
                  <template v-slot:activator="{ on }">
                    <v-icon size="20" color="orange" v-on="on"
                      >mdi-lightning-bolt</v-icon
                    >
                  </template>
                  <span>System generated status</span>
                </v-tooltip>
              </div> -->
            <!-- timeline card -->
            <v-card
              :color="workflowStatus.statusColor"
              class="status-card ml-1"
            >
              <v-card-text
                class="white--text align-center d-flex"
                style="padding: 7px 16px"
              >
                <div>{{ workflowStatus.statusWorkflow | status }}</div>
                <v-spacer></v-spacer>

                <div class="d-inline" v-if="workflowStatus.daysPassed != -1">
                  {{ workflowStatus.daysPassed }} days
                </div>
                <!-- <v-icon color="white" class="status-icon">{{
                    workflowStatus.statusIcon
                  }}</v-icon> -->
              </v-card-text>
              <v-card-text
                v-if="workflowStatus.textFocusStatus"
                class="pa-0 white"
              >
                <tiptap-vuetify
                  :ref="'tipTap' + i"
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
                    @click="saveNote(workflowStatus)"
                  >
                    Save
                  </v-btn>
                  <v-btn
                    depressed
                    small
                    class="ml-2 mb-3"
                    @click="workflowStatus.textFocusStatus = false"
                  >
                    Cancel
                  </v-btn>
                </div>
              </v-card-text>
              <!-- Display Finished Note -->
              <v-card-text
                v-else-if="
                  !workflowStatus.textFocusStatus &&
                  !isEmptyNote(workflowStatus.note)
                "
                class="white pb-2"
                style="cursor: pointer"
                @click="focusStatusNote(workflowStatus, i)"
              >
                <div class="notes-text pb-2" v-html="workflowStatus.note"></div>
              </v-card-text>
            </v-card>
            <!-- Show if note is null -->
            <div
              v-if="
                !workflowStatus.textFocusStatus &&
                isEmptyNote(workflowStatus.note)
              "
              class="pl-0 d-inline-block"
              style="margin: 2px 0 0 4px"
            >
              <v-btn
                @click="
                  workflowStatus.noteAdded = true;
                  focusStatusNote(workflowStatus, i);
                "
                text
                plain
              >
                <v-icon size="19" left>mdi-text-box-outline</v-icon>
                Add note
              </v-btn>
            </div>
          </v-timeline-item>
        </v-timeline>
      </v-sheet>
      <dialog-delete-status
        ref="deleteModal"
        @remove="removeStatus"
      ></dialog-delete-status>
      <!-- <submit-prompt-modal
        ref="submitPromptModal"
        @lock-confirm="
          lockGarment(garmentId);
          saveCard();
        "
      ></submit-prompt-modal> -->
    </div>
  </v-navigation-drawer>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { isEmptyNote } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    orderStatuses,
    garmentStatuses,
    importantStatuses,
    convertSpecialStatus,
  } from '@/utils/statusUtils';
  import moment from 'moment';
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
  } from 'tiptap-vuetify';
  import DialogDeleteStatus from '@/components/store/DialogDeleteStatus.vue';
  // import SubmitPromptModal from "@/components/store/status/SubmitPromptModal.vue";

  export default {
    props: ['lockGarment'],
    components: {
      TiptapVuetify,
      DialogDeleteStatus,
      // SubmitPromptModal,
    },
    created() {
      //    this.fetchAllWorkflowStatuses();
    },
    filters,
    data() {
      return {
        // selectStatus: false,
        // textFocusStatus: false,
        textFocusComment: false,
        // noteAdded: false,
        isOpen: false,
        customerName: '',
        garmentType: '',
        fabricImage: '',
        manufacturer: '',
        garmentNumber: '',
        createdBy: '',
        submittedUser: '',
        workflowStatuses: [],
        lastStatusWorkflow: '',
        currentStatus: null,
        activator: false,
        extensions: [
          Link,
          Bold,
          Underline,
          ListItem,
          BulletList,
          OrderedList,
          History,
        ],
        garmentStatuses,
        orderStatuses,
        importantStatuses,
        lastHistoryId: null,
        garmentStatus: '',
      };
    },
    mounted() {
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status == 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status == 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isAltsEnabled',
        'isPOEnabled',
        'storeStatuses',
      ]),
    },
    methods: {
      parseCreatedBy(createdBy: string) {
        if (!createdBy || !createdBy.includes('|')) {
          return {
            image: createdBy || '', // fallback to using just the image if no name
            name: '', // no name available
          };
        }

        const [image, name] = createdBy.split('|');
        return {
          image,
          name: name?.trim() || '',
        };
      },
      isEmptyNote,
      focusStatusNote(workflowStatus, i) {
        workflowStatus.textFocusStatus = true;
        this.$nextTick(() => {
          const editor = this.$refs['tipTap' + i][0].editor;
          editor.focus();
        });
      },
      // selectUpdateStatus() {
      //   var scrollContainer = this.$el.querySelector(
      //     ".v-navigation-drawer__content"
      //   );
      //   this.selectStatus = !this.selectStatus;
      //   scrollContainer.scrollTop = 0;
      // },
      // addCard(statusWorkflow, statusColor, statusIcon) {
      //   setTimeout(() => {
      //     this.workflowStatuses.unshift({
      //       statusWorkflow: statusWorkflow,
      //       note: "",
      //       historyId: 0,
      //       statusColor: statusColor,
      //       createdBy: this.createdBy,
      //       submittedUser: this.submittedUser,
      //       statusIcon: statusIcon,
      //       noteAdded: false,
      //       textFocusStatus: false,
      //       createdDate: moment(String(new Date())).format("M/D/YY h:mma"),
      //       daysPassed: diffDate(new Date()),
      //       originalDate: new Date(),
      //       isManualAction: true,
      //       transitionKey:
      //         moment(String(new Date())).format("M/D/YY h:mma") +
      //         `-${this.workflowStatuses.length + 1}`,
      //     });
      //   }, 300);
      // },
      handleClickDone() {
        this.isOpen = false;
      },
      async saveNote(workflowStatus) {
        const vm = this;
        workflowStatus.textFocusStatus = false;
        try {
          await vm.$http.put(
            `/garment/garmentworkflowhistory/note/${workflowStatus.historyId}`,
            {
              note: workflowStatus.note,
            }
          );

          const obj = {
            message: 'Note saved',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.$emit('fetch-data', this.garmentId);
      },
      async fetchAllWorkflowStatuses(garmentId) {
        const vm = this;
        vm.workflowStatuses = [];
        vm.garmentId = garmentId;
        try {
          const resp = await vm.$http.get(
            '/garment/garmentworkflowhistory/' + parseInt(garmentId)
          );

          for (const workflowStatus of resp.data) {
            let status = vm.garmentStatuses.find(
              (o) =>
                o.name.toUpperCase() ===
                workflowStatus.statusWorkflow.toUpperCase()
            );
            if (!status) {
              const orderStatus = vm.orderStatuses.find(
                (o) =>
                  o.name.toUpperCase() ===
                  workflowStatus.statusWorkflow.toUpperCase()
              );
              if (orderStatus) {
                status = { ...orderStatus };
                workflowStatus.statusWorkflow = convertSpecialStatus(
                  workflowStatus.statusWorkflow
                );
              }
            }

            let storeStatus = null;
            if (workflowStatus.statusId) {
              storeStatus = this.storeStatuses.find(
                (x) =>
                  x.id == workflowStatus.statusId ||
                  x.name.toLowerCase() ==
                    workflowStatus.statusWorkflow.toLowerCase()
              );
            } else {
              storeStatus = this.storeStatuses.find(
                (x) =>
                  x.name.toLowerCase() ==
                  workflowStatus.statusWorkflow.toLowerCase()
              );
            }
            if (storeStatus) {
              workflowStatus.statusWorkflow = storeStatus.name;
              workflowStatus.statusColor = storeStatus.color;
              status = storeStatus;
            }

            let daysPassed = 0;
            if (vm.workflowStatuses.length) {
              const lastStatus = resp.data[vm.workflowStatuses.length - 1];
              daysPassed = diffDate(
                new Date(workflowStatus.createdDate),
                new Date(lastStatus.createdDate)
              );
            } else {
              daysPassed = diffDate(new Date(workflowStatus.createdDate));
              vm.lastHistoryId = workflowStatus.id;
            }

            if (
              workflowStatus.statusWorkflow.toUpperCase() ==
              'Delivered to Client'.toUpperCase()
            ) {
              daysPassed = -1;
            }

            vm.workflowStatuses.push({
              statusWorkflow: workflowStatus.statusWorkflow,
              note: workflowStatus.note,
              createdBy: workflowStatus.createdBy,
              submittedUser: workflowStatus.submittedUser,
              historyId: workflowStatus.id,
              statusColor: status && status.color,
              statusIcon: status && status.icon,
              noteAdded: workflowStatus.note ? true : false,
              textFocusStatus: false,
              createdDate: new Date(workflowStatus.createdDate),
              daysPassed: daysPassed,
              originalDate: new Date(workflowStatus.createdDate),
              isManualAction: workflowStatus.isManualAction,
              isManufacturer: workflowStatus.isManufacturer,
              transitionKey:
                moment(String(new Date(workflowStatus.createdDate))).format(
                  'M/D/YY h:mma'
                ) +
                '-' +
                workflowStatus.id,
            });
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
        customerName,
        garmentType,
        fabricImage,
        garmentNumber,
        manufacturer,
        garmentStatus
      ) {
        this.isOpen = true;
        this.lastHistoryId = null;
        this.submittedUser = this.$auth.user.sub;
        this.createdBy = this.$auth.user.picture;
        this.customerName = customerName;
        this.garmentType = garmentType;
        this.fabricImage = fabricImage;
        this.garmentNumber = garmentNumber;
        this.manufacturer = manufacturer;
        this.lastStatusWorkflow = '';
        this.garmentStatus = garmentStatus;
        this.fetchAllWorkflowStatuses(garmentId);
      },
      closeModal() {},
      // addNote(note) {
      //   this.noteAdded = true;
      //   this.textFocusStatus = true;
      // },
      UpdateFabricURL(url) {
        const dynamicWidth = 'w_200,f_auto,q_auto:eco,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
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
            '/garment/garmentworkflowhistory/' +
              parseInt(this.garmentId) +
              '/' +
              historyId
          );
          const obj = {
            message: 'Workflow status removed',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
    },
  };
  function diffDate(arg0: Date, arg1: Date = null) {
    const secondDate = arg1 ? arg1 : new Date();
    return Math.round(Math.abs(+arg0 - +secondDate) / 8.64e7);
  }
</script>
<style scoped lang="scss">
  .avatar-style {
    outline: 10px white solid;
    background: white;
    margin-top: -2px;
  }
  .status-action {
    position: absolute;
    right: 0;
    top: -4px;
  }
  .v-timeline::v-deep {
    &:before {
      height: calc(100% - 50px);
      top: auto;
      width: 1px;
    }
  }
  .v-timeline-item::v-deep {
    .v-timeline-item__dot {
      -webkit-box-shadow: none;
      box-shadow: none;
      // height: 34px !important;
      // width: 34px !important;
      // margin: 0 !important;
      .v-timeline-item__inner-dot {
        // height: auto;
        // width: auto;
        // margin: 0;
      }

      &.v-timeline-item__dot--small .v-timeline-item__inner-dot {
        height: 12px;
        margin: 12px;
        width: 12px;
        background: #ccc !important;
      }
    }
    .v-timeline-item__divider {
      min-width: 80px;
    }
    .v-timeline-item__body {
      margin-top: 4px;
      max-width: calc(100% - 88px);

      .status-card {
        width: calc(100% - 40px);
        border-radius: $border-radius-root;

        &::before {
          display: none;
        }
        &::after {
          left: -6px !important;
          top: 10px !important;
        }
      }
    }
  }
  .status-icon {
    position: absolute;
    right: 76px;
    opacity: 0.3;
    font-size: 34px;
  }
  .active {
    background: rgba(129, 169, 216, 0.12);
  }
  .tiptap-vuetify-editor::v-deep {
    border: none;
    .tiptap-vuetify-editor__toolbar .v-toolbar {
      padding: 0 5px;
    }
    .v-btn--icon.v-size--small .v-icon {
      height: 20px;
      font-size: 20px;
      width: 20px;
    }
    .v-card {
      box-shadow: none;
      outline: none;
    }
    .ProseMirror {
      min-height: 34px;
      margin-top: 10px !important;
    }
  }
  .status-overline {
    margin: -30px 0 4px 14px !important;
    // color: #909090;
    // font-size: 0.85rem;
  }
  .v-progress-circular::v-deep {
    .v-progress-circular__info {
      font-size: 0.7rem;
      font-weight: 400;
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
  .v-expansion-panels:not(.v-expansion-panels--accordion):not(
      .v-expansion-panels--tile
    )
    > .v-expansion-panel--active {
    -webkit-box-shadow:
      0px 3px 1px -2px rgb(0 0 0 / 20%),
      0px 2px 2px 0px rgb(0 0 0 / 14%),
      0px 1px 5px 0px rgb(0 0 0 / 12%);
    box-shadow:
      0px 3px 1px -2px rgb(0 0 0 / 20%),
      0px 2px 2px 0px rgb(0 0 0 / 14%),
      0px 1px 5px 0px rgb(0 0 0 / 12%);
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
  .v-expansion-panels:not(.v-expansion-panels--accordion):not(
      .v-expansion-panels--tile
    )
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
  .text-sep {
    margin-top: -2px;
    &.title {
      margin: 0px 2px;
    }
  }
</style>
