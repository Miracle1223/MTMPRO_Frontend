<template>
  <v-card flat width="350px">
    <v-card-title class="headline pb-4">Garment Status</v-card-title>
    <v-card-text class="pb-3">
      Manage garment statuses and timers
      <!-- <a
        href="https://my.mtmpro.com/support-site#/109"
        target="_blank"
        class="ml-2"
        >Learn more</a
      > -->
      <!-- <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
    </v-card-text>
    <v-card-text class="pt-3">
      <div v-for="(status, i) in statuses" :key="i">
        <div class="py-2 d-flex align-center">
          <v-chip
            label
            dark
            :color="!status.isVisible ? 'grey lighten-2' : status.color"
            style="max-width: max-content"
          >
            <v-icon class="mr-2" color="white" size="17" style="opacity: 0.6">
              {{ status.icon }}
            </v-icon>
            <div class="text--white">
              {{ status.name }}
            </div>
          </v-chip>
          <!-- Make Visible -->
          <div v-if="status.isVisible != 2" class="mt-3 mb-1 d-flex">
            <v-switch
              dense
              inset
              color="black"
              label="Visible"
              v-model="status.isVisible"
              @change="onChangeVisible(status)"
              hide-details
              class="mt-0 pt-0 ml-3"
            ></v-switch>
          </div>
        </div>
        <!-- Make Visible -->
        <!-- <div v-if="status.isVisible != 2" class="mt-3 mb-1 d-flex">
          <v-switch
            dense
            inset
            color="black"
            label="Visible"
            v-model="status.isVisible"
            @change="onChangeVisible(status)"
            hide-details
            class="mt-0 pt-0 ml-3"
          ></v-switch>
        </div> -->

        <!-- <div v-else>
            <span class="v-label" style="font-size: 0.875rem"
            >
              Visible</span>
          </div> -->
        <!-- Add Timer -->
        <template v-if="status.name == 'Production'">
          <v-expansion-panels
            style="max-width: 700px"
            :disabled="!status.isVisible"
          >
            <v-expansion-panel v-for="manu in manufacturers" :key="manu.id">
              <v-expansion-panel-header>
                {{ manu.showName }}
              </v-expansion-panel-header>
              <v-expansion-panel-content class="pt-5">
                <div class="d-flex align-center">
                  <v-switch
                    v-model="manu.isTimer"
                    dense
                    inset
                    color="black"
                    label="Timer"
                    @change="onChangeIsTimerForProduction(manu)"
                    hide-details
                    class="mt-0 pt-0"
                  ></v-switch>
                  <v-text-field
                    v-model.number="manu.timer"
                    style="max-width: 120px"
                    outlined
                    dense
                    hide-details
                    @input="onChangeTimerForProduction(manu)"
                    v-on:keydown.enter.prevent
                    suffix="days"
                    class="ml-2"
                    type="number"
                  ></v-text-field>
                </div>
                <!-- Change Status -->
                <div class="d-flex align-center mb-3">
                  <v-switch
                    v-model="manu.isHighlight"
                    :disabled="!manu.isTimer"
                    dense
                    inset
                    color="black"
                    label="Highlight on timer expiration"
                    @change="onChangeHighlightForProduction(manu)"
                    hide-details
                    class="mt-0 pt-0"
                  ></v-switch>
                </div>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </template>
        <template
          v-else-if="status.name != 'Cancelled' && status.name != 'Delivered'"
        >
          <div class="d-flex align-center">
            <v-switch
              v-model="status.isTimer"
              dense
              inset
              color="black"
              label="Timer"
              @change="onChangeIsTimer(status)"
              hide-details
              class="mt-0 pt-0"
            ></v-switch>
            <v-text-field
              v-model.number="status.timer"
              style="max-width: 120px"
              outlined
              dense
              hide-details
              @input="onChangeTimer(status)"
              v-on:keydown.enter.prevent
              suffix="days"
              class="ml-2"
              type="number"
            ></v-text-field>
          </div>
          <!-- Change Status -->
          <div class="d-flex align-center mb-3">
            <v-switch
              v-model="status.isHighlight"
              :disabled="!status.isTimer"
              dense
              inset
              color="black"
              label="Highlight on timer expiration"
              @change="onChangeHighlight(status)"
              hide-details
              class="mt-0 pt-0"
            ></v-switch>
          </div>
          <!-- Extra Info -->
          <div
            v-if="status.name == 'Alterations'"
            class="d-flex align-center mb-3"
          >
            <v-switch
              v-model="status.isDueDate"
              dense
              inset
              color="black"
              label="Use due date for alterations as timer"
              hide-details
              class="mt-0 pt-0"
              @change="onChangeDueDate(status)"
            ></v-switch>
          </div>
        </template>
        <v-divider class="mb-5"></v-divider>
        <!-- <div class="d-flex align-center">
          <v-switch
            dense
            inset
            color="black"
            label="Timer"
            hide-details
            class="mt-0 pt-0"
          ></v-switch>
          <v-text-field
            style="max-width: 120px"
            outlined
            dense
            hide-details
            v-on:keydown.enter.prevent
            suffix="days"
            class="ml-2"
          ></v-text-field>
        </div> -->
        <!-- Change Status -->
        <!-- <div class="d-flex align-center mb-3">
          <v-switch
            dense
            inset
            color="black"
            label="Highlight on timer expiration"
            hide-details
            class="mt-0 pt-0"
          ></v-switch>
        </div> -->
        <!-- Extra Info -->
        <!-- <div
          v-if="status.name == 'In Alterations'"
          class="d-flex align-center mb-3"
        >
          <v-switch
            dense
            inset
            color="black"
            label="Use due date for alterations as timer"
            hide-details
            class="mt-0 pt-0"
          ></v-switch>
        </div> -->
        <!-- <v-divider class="mb-5"></v-divider> -->
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import { garmentStatuses, importantStatuses } from "@/utils/utils";
import { mapGetters } from "vuex";

export default {
  components: {},
  data() {
    return {
      statuses: [],
      manufacturers: [],
      garmentStatuses,
      importantStatuses,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  async created() {
    this.garmentStatuses.forEach((garmentStatus) => {
      let obj = { ...garmentStatus };
      obj.isVisible = true;
      obj.isTimer = false;
      obj.isHighlight = false;
      obj.isDueDate = false;
      obj.timer = null;

      if (
        this.importantStatuses.find(
          (status) => status.toUpperCase() == obj.name.toUpperCase()
        )
      ) {
        obj.isVisible = 2;
      }

      this.statuses.push(obj);
    });

    this.fetchStatuses();
    await this.getManufacturers();
    await this.getManufacturerTimers();
  },
  methods: {
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        resp.data.forEach((item) => {
          let index = this.statuses.findIndex(
            (status) => status.name.toUpperCase() == item.name.toUpperCase()
          );
          if (index != -1) {
            if (this.statuses[index].isVisible != 2) {
              this.statuses[index].isVisible = item.isVisible;
            }
            this.statuses[index].isTimer = item.isTimer;
            this.statuses[index].isHighlight = item.isHighlight;
            this.statuses[index].timer = item.timer;
            this.statuses[index].isDueDate = item.isDueDate;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async onChangeVisible(status) {
      try {
        const payload = {
          name: status.name,
          isVisible: status.isVisible,
          storeId: this.storeId,
        };
        const resp = await this.$http.post(
          "/stores/statuses/" + this.storeId,
          payload
        );
        if (status.isVisible) {
          const visible = {
            message: "'" + status.name + "' visible",
            color: "info",
          };
          this.$root.openSnackbar(visible);
        } else {
          const hidden = {
            message: "'" + status.name + "' hidden",
            color: "info",
          };
          this.$root.openSnackbar(hidden);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async onChangeSetting(status) {
      try {
        const payload = {
          name: status.name,
          isVisible: !!status.isVisible,
          isTimer: status.isTimer,
          isHighlight: status.isHighlight,
          isDueDate: status.isDueDate,
          timer: status.timer,
          storeId: this.storeId,
        };
        const resp = await this.$http.put(
          "/stores/statuses/" + this.storeId,
          payload
        );
        // const visible = {
        //   message: "Status info updated",
        //   color: "info",
        // };
        // this.$root.openSnackbar(visible);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
          manu.isTimer = false;
          manu.isHighlight = false;
          manu.timer = null;
        });
        vm.manufacturers = resp.data;
        vm.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    onChangeTimer(status) {
      if (!status.isTimer) {
        status.isTimer = true;
        status.isHighlight = false;
      }
      this.onChangeSetting(status);
    },
    onChangeIsTimer(status) {
      if (!status.isTimer) {
        status.isHighlight = false;
        status.timer = null;
      } else {
        status.timer = 5;
      }
      this.onChangeSetting(status);
    },
    onChangeHighlight(status) {
      this.onChangeSetting(status);
    },
    onChangeDueDate(status) {
      this.onChangeSetting(status);
    },
    onChangeIsTimerForProduction(manu) {
      if (!manu.isTimer) {
        manu.isHighlight = false;
        manu.timer = null;
      } else {
        manu.timer = 5;
      }
      this.onChangeSettingForProduction(manu);
    },
    onChangeTimerForProduction(manu) {
      if (!manu.isTimer) {
        manu.isTimer = true;
        manu.isHighlight = false;
      }
      this.onChangeSettingForProduction(manu);
    },
    onChangeHighlightForProduction(manu) {
      this.onChangeSettingForProduction(manu);
    },
    async onChangeSettingForProduction(manu) {
      const vm = this;
      try {
        const payload = {
          isTimer: manu.isTimer,
          isHighlight: manu.isHighlight,
          timer: manu.timer,
          storeId: vm.storeId,
          manuId: manu.id,
        };
        const resp = await vm.$http.put("/manufacturers/timer/" + vm.storeId, {
          payload,
        });
        // const visible = {
        //   message: "Status info updated",
        //   color: "info",
        // };
        // this.$root.openSnackbar(visible);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturerTimers() {
      const vm = this;
      try {
        const resp = await vm.$http.get("/manufacturers/timer/" + vm.storeId);
        vm.manufacturers.forEach((manu) => {
          const timer = resp.data.find((item) => item.manuId == manu.id);
          if (!timer) {
            return;
          }
          manu.isTimer = timer.isTimer;
          manu.isHighlight = timer.isHighlight;
          manu.timer = timer.timer;
        });
        // const visible = {
        //   message: "Status info updated",
        //   color: "info",
        // };
        // this.$root.openSnackbar(visible);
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
</script>

<style scoped lang="scss">
.v-list-item::v-deep {
  &:hover {
    background: $hover-row-background-color;
  }
}
.timer-toggle {
  width: 100px;
}
</style>
