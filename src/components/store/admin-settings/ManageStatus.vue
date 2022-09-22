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
              @change="onChangeSetting(status)"
              hide-details
              class="mt-0 pt-0 ml-3"
            ></v-switch>
          </div>
        </div>

        <!-- <div v-else>
            <span class="v-label" style="font-size: 0.875rem"
            >
              Visible</span>
          </div> -->
        <!-- Add Timer -->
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
      garmentStatuses,
      importantStatuses,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  created() {
    this.garmentStatuses.forEach((garmentStatus) => {
      let obj = { ...garmentStatus };
      obj.isVisible = true;
      obj.isTimer = false;
      obj.timer = 1;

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
  },
  methods: {
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        resp.data.forEach((item) => {
          let index = this.statuses.findIndex(
            (status) => status.name.toUpperCase() == item.name.toUpperCase()
          );
          if (index != -1 && this.statuses[index].isVisible != 2) {
            this.statuses[index].isVisible = item.isVisible;
            this.statuses[index].isTimer = item.isVisible;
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
    async onChangeSetting(status) {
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
    onChangeTimer(status) {
      status.isTeam = !status.isTeam;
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
