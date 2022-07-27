<template>
  <div>
    <!-- Select List -->
    <v-list dense class="py-0">
      <template v-for="(status, i) in statuses">
        <v-list-item
          :key="i"
          @click="
            selectUpdateStatus();
            addCard(status.name, status.color, status.icon);
          "
          style="min-height: 32px; height: 32px"
          class="d-flex align-center px-0 py-0"
          dark
          :color="status.color"
        >
          <v-list-item-content class="d-flex align-center">
            <v-chip label dark :color="status.color" class="rounded-0 pointer">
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
import { filters, isEmptyNote, importantStatuses } from "@/utils/utils";
import moment from "moment";
import { garmentStatuses } from "@/utils/utils";

export default {
  created() {
    //    this.fetchAllWorkflowStatuses();
  },
  data() {
    return {
      selectStatus: false,
      // textFocusStatus: false,
      textFocusComment: false,
      // noteAdded: false,
      isOpen: false,
      garmentType: "",
      fabricImage: "",
      manufacturer: "",
      garmentNumber: "",
      createdBy: "",
      submittedUser: "",
      workflowStatuses: [],
      lastStatusWorkflow: "",
      currentStatus: null,
      activator: false,
      garmentStatuses,
      statuses: [],
      importantStatuses,
    };
  },
  mounted() {
    this.fetchStatuses();
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    isEmptyNote,
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        this.statuses = this.garmentStatuses.filter((item) => {
          if (
            this.importantStatuses.find(
              (status) => status.toUpperCase() == item.name.toUpperCase()
            )
          ) {
            return true;
          }

          let status = resp.data.find(
            (st) => st.name.toUpperCase() == item.name.toUpperCase()
          );

          if (status && !status.isVisible) {
            return false;
          }

          return true;
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    focusStatusNote(workflowStatus, i) {
      workflowStatus.textFocusStatus = true;
      this.$nextTick(() => {
        const editor = this.$refs["tipTap" + i][0].editor;
        editor.focus();
      });
    },
    async selectUpdateStatus() {
      var scrollContainer = this.$el.querySelector(
        ".v-navigation-drawer__content"
      );
      this.selectStatus = !this.selectStatus;
      scrollContainer.scrollTop = 0;

      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addCard(statusWorkflow, statusColor, statusIcon) {
      setTimeout(() => {
        this.workflowStatuses.unshift({
          statusWorkflow: statusWorkflow,
          note: "",
          historyId: 0,
          statusColor: statusColor,
          createdBy: this.createdBy,
          submittedUser: this.submittedUser,
          statusIcon: statusIcon,
          noteAdded: false,
          textFocusStatus: false,
          createdDate: moment(String(new Date())).format("M/D/YY h:mma"),
          daysPassed: diffDate(new Date()),
          originalDate: new Date(),
          transitionKey:
            moment(String(new Date())).format("M/D/YY h:mma") +
            `-${this.workflowStatuses.length + 1}`,
        });
      }, 300);
    },
    async saveCard() {
      const payload = [];

      for (let i = this.workflowStatuses.length - 1; i >= 0; i--) {
        const statusWorkflow = this.workflowStatuses[i];
        payload.push({
          note: statusWorkflow.note,
          createdBy: statusWorkflow.createdBy,
          submittedUser: statusWorkflow.submittedUser,
          historyId: statusWorkflow.historyId,
          statusWorkflow: statusWorkflow.statusWorkflow,
          originalDate: statusWorkflow.originalDate.toISOString(),
        });
      }

      try {
        if (payload.length) {
          await this.$http.post(
            "/garment/garmentworkflowhistory/" + parseInt(this.garmentId),
            { statuses: payload }
          );

          this.lastStatusWorkflow =
            this.workflowStatuses.length > 0
              ? this.workflowStatuses[0].statusWorkflow
              : "New";
          await this.$http.put(
            "/garment/garmentworkflow/" +
              this.lastStatusWorkflow +
              "/" +
              parseInt(this.garmentId)
          );
          const obj = {
            message: "Workflow history updated",
            color: "info",
          };
          this.$root.openSnackbar(obj);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }

      this.$emit("fetch-data", this.garmentId);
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
          let status = this.garmentStatuses.find(
            (o) =>
              o.name.toUpperCase() ===
              workflowStatus.statusWorkflow.toUpperCase()
          );

          let daysPassed = 0;
          if (this.workflowStatuses.length) {
            const lastStatus = resp.data[this.workflowStatuses.length - 1];
            daysPassed = diffDate(
              new Date(workflowStatus.createdDate),
              new Date(lastStatus.createdDate)
            );
          } else {
            daysPassed = diffDate(new Date(workflowStatus.createdDate));
          }

          if (
            workflowStatus.statusWorkflow.toUpperCase() ==
            "Delivered to Client".toUpperCase()
          ) {
            daysPassed = -1;
          }

          this.workflowStatuses.push({
            statusWorkflow: workflowStatus.statusWorkflow,
            note: workflowStatus.note,
            createdBy: workflowStatus.createdBy,
            submittedUser: workflowStatus.submittedUser,
            historyId: workflowStatus.id,
            statusColor: status && status.color,
            statusIcon: status && status.icon,
            noteAdded: workflowStatus.note ? true : false,
            textFocusStatus: false,
            createdDate: moment(
              String(new Date(workflowStatus.createdDate))
            ).format("MM/DD/YYYY hh:mma"),
            daysPassed: daysPassed,
            originalDate: new Date(workflowStatus.createdDate),
            isManualAction: workflowStatus.isManualAction,
            transitionKey:
              moment(String(new Date(workflowStatus.createdDate))).format(
                "MM/DD/YYYY hh:mma"
              ) +
              "-" +
              workflowStatus.id,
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
      this.submittedUser = this.$auth.user.sub;
      this.createdBy = this.$auth.user.picture;
      this.garmentType = garmentType;
      this.fabricImage = fabricImage;
      this.garmentNumber = garmentNumber;
      this.manufacturer = manufacturer;
      this.lastStatusWorkflow = "";
      this.fetchAllWorkflowStatuses(garmentId);
    },
    closeModal() {},
    // addNote(note) {
    //   this.noteAdded = true;
    //   this.textFocusStatus = true;
    // },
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
