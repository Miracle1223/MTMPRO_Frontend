<template>
  <div>
    <!-- Select List -->
    <v-list dense class="py-0">
      <template v-for="(status, i) in nextFiveStatuses">
        <v-list-item
          :key="i"
          @click="handleClickStatus(status)"
          style="min-height: 30px; max-height: 30px; margin-bottom: 3px"
          class="px-0 py-0"
          dark
          :color="status.color"
          :disabled="isManufacturer && status.name == 'New'"
          :class="status.name == 'Issue' ? 'mt-4' : ''"
        >
          <v-list-item-content>
            <v-chip label dark :color="status.color" class="pointer px-3">
              <!-- <v-icon
                size="17"
                color="white"
                class="mr-4"
                style="opacity: 0.6"
                >{{ status.icon }}</v-icon
              > -->
              {{ status.name | status }}
            </v-chip>
          </v-list-item-content>
        </v-list-item>
        <!-- <v-divider
          v-if="status.name == 'Delivered to Client'"
          :key="`${i}-divider`"
          class="my-2"
        ></v-divider> -->
      </template>
    </v-list>
    <v-btn v-if="!showAll" block class="mt-4" @click="handleClickShowAll">
      Show All
    </v-btn>
  </div>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { filters, garmentStatuses, isEmptyNote } from "@/utils/utils";

export default {
  props: {
    garmentId: {
      type: Number,
      default: 0,
    },
    statuses: {
      type: Array,
      default: () => [],
    },
    isManufacturer: {
      type: Boolean,
      default: false,
    },
    curGarmentStatus: {
      type: String,
      default: "",
    },
  },
  created() {},
  filters,
  data() {
    return {
      // textFocusStatus: false,
      textFocusComment: false,
      // noteAdded: false,
      isOpen: false,
      garmentType: "",
      fabricImage: "",
      manufacturer: "",
      garmentNumber: "",
      workflowStatuses: [],
      lastStatusWorkflow: "",
      currentStatus: null,
      activator: false,
      garmentStatuses,
      // statuses: [],
      status: null,
      showAll: false,
    };
  },
  mounted() {},
  computed: {
    ...mapGetters(["storeId", "isAltsEnabled", "isPOEnabled"]),
    nextFiveStatuses() {
      const curStatus = (this.curGarmentStatus || "").toLowerCase();
      if (
        curStatus === "Issue".toLowerCase() ||
        curStatus === "Cancelled".toLowerCase() ||
        curStatus === "Hold".toLowerCase() ||
        this.showAll
      ) {
        return this.statuses;
      }
      const index = this.statuses.findIndex(
        (el) => el.name.toLowerCase() === curStatus
      );
      if (index === -1) {
        return this.statuses;
      }
      const nextStatuses = [];
      // next 5 statuses
      for (
        let i = index + 1;
        i < this.statuses.length - 3 && i < index + 6;
        i++
      ) {
        nextStatuses.push(this.statuses[i]);
      }
      // last 3 statuses
      for (let i = this.statuses.length - 3; i < this.statuses.length; i++) {
        nextStatuses.push(this.statuses[i]);
      }
      return nextStatuses;
    },
  },
  methods: {
    isEmptyNote,
    // async fetchStatuses() {
    //   try {
    //     const resp = await this.$http.get("/stores/statuses/" + this.storeId);

    //     this.statuses = this.garmentStatuses.filter((item) => {
    //       if (
    //         this.importantStatuses.find(
    //           (status) => status.toUpperCase() == item.name.toUpperCase()
    //         )
    //       ) {
    //         return true;
    //       }

    //       let status = resp.data.find(
    //         (st) => st.name.toUpperCase() == item.name.toUpperCase()
    //       );

    //       if (status && !status.isVisible) {
    //         return false;
    //       }

    //       return true;
    //     });
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error",
    //     };
    //     this.$root.openSnackbar(obj);
    //   }
    // },
    focusStatusNote(workflowStatus, i) {
      workflowStatus.textFocusStatus = true;
      this.$nextTick(() => {
        const editor = this.$refs["tipTap" + i][0].editor;
        editor.focus();
      });
    },
    handleClickStatus(status) {
      this.status = status;
      if (status.name == "Production" || status.name == "Submitted") {
        this.$emit("prompt");
        return;
      }
      this.selectUpdateStatus(status);
    },
    async selectUpdateStatus(status) {
      // var scrollContainer = this.$el.querySelector(
      //   ".v-navigation-drawer__content"
      // );
      // scrollContainer.scrollTop = 0;
      if (!status) {
        status = this.status;
      }
      try {
        const resp = await this.$http.post(
          "/garment/garmentworkflowhistory/last/" + this.garmentId,
          {
            note: "",
            createdBy: this.$auth.user.picture,
            submittedUser: this.$auth.user.sub,
            historyId: 0,
            statusWorkflow: status.name,
            isManufacturer: this.isManufacturer,
          }
        );
        this.$emit("fetch-data", this.garmentId);
        const obj = {
          message: "Status updated",
          color: "info",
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
    handleClickShowAll(e) {
      e.stopPropagation();
      this.showAll = true;
    },
    reset() {
      this.showAll = false;
    },
  },
};
</script>
<style scoped lang="scss">
.status-icon {
  position: absolute;
  right: 76px;
  opacity: 0.3;
  font-size: 34px;
}
.v-list-item__content::v-deep {
  padding: 0 !important;
}
</style>
