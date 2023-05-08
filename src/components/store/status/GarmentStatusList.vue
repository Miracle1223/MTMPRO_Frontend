<template>
  <div>
    <!-- Select List -->
    <v-list dense class="py-0">
      <template v-for="(status, i) in statuses">
        <v-list-item
          :key="i"
          @click="handleClickStatus(status)"
          style="min-height: 32px; max-height: 32px"
          class="d-flex align-center px-0 py-0"
          dark
          :color="status.color"
          :disabled="isManufacturer && status.name == 'New'"
        >
          <v-list-item-content class="d-flex align-center">
            <v-chip
              label
              dark
              :color="status.color"
              class="rounded-0 pointer px-4"
            >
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
  </div>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import {
  filters,
  garmentStatuses,
  isEmptyNote,
  importantStatuses,
} from "@/utils/utils";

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
  },
  created() {
    //    this.fetchAllWorkflowStatuses();
  },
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
      importantStatuses,
    };
  },
  mounted() {
    this.importantStatuses = this.importantStatuses.filter((status) => {
      if (status == "Fabric Ordered" && !this.isPOEnabled) {
        return false;
      }
      if (status == "Alterations" && !this.isAltsEnabled) {
        return false;
      }
      return true;
    });
    // this.fetchStatuses();
  },
  computed: {
    ...mapGetters(["storeId", "isAltsEnabled", "isPOEnabled"]),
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
  },
};
function diffDate(arg0: Date, arg1: Date = null) {
  const secondDate = arg1 ? arg1 : new Date();
  return Math.round(Math.abs(+arg0 - +secondDate) / 8.64e7);
}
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
