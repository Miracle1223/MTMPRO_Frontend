<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Garment Status</v-card-title>
    <v-card-text class="pb-3">
      Manage workflow statuses on each garment
      <a
        href="https://my.mtmpro.com/support-site#/109"
        target="_blank"
        class="ml-2"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
    </v-card-text>
    <v-card-text class="pt-3">
      <v-list outlined max-width="550">
        <v-list-item v-for="(status, i) in statuses" :key="i">
          <template v-if="status.isVisible != 2">
            <v-list-item-content>
              <v-chip
                label
                dark
                :color="!status.isVisible ? 'grey lighten-2' : status.color"
                style="max-width: max-content"
              >
                <!-- <v-icon
                  size="16"
                  style="position: absolute; margin-left: 14px"
                  v-if="status.prependIcon"
                >
                  {{ status.prependIcon }}
                </v-icon> -->
                <v-icon
                  class="mr-2"
                  color="white"
                  size="17"
                  style="opacity: 0.6"
                >
                  {{ status.icon }}
                </v-icon>
                <div class="text--white">
                  {{ status.name }}
                </div>
              </v-chip>
            </v-list-item-content>
            <v-list-item-action>
              <v-switch
                dense
                inset
                color="black"
                label="Visible"
                v-model="status.isVisible"
                @change="onChangeSetting(status)"
              ></v-switch>
            </v-list-item-action>
            <!-- <v-list-item-action class="timer-toggle ml-1">
              <v-switch
                dense
                inset
                color="black"
                label="Timer"
                v-model="status.isTimer"
                @change="onChangeTimer(status)"
                v-show="status.isVisible"
              ></v-switch>
            </v-list-item-action>
            <v-list-item-action style="width: 100px">
              <v-text-field
                v-model="status.timer"
                style="width: 270px !important"
                height="20px"
                outlined
                dense
                clearable
                hide-details
                v-on:keydown.enter.prevent
                v-if="status.isTimer"
              ></v-text-field>
            </v-list-item-action> -->
          </template>
          <template v-else>
            <v-list-item-content>
              <v-chip
                label
                dark
                :color="status.color"
                style="max-width: max-content"
              >
                <!-- <v-icon
                  size="16"
                  style="position: absolute; margin-left: 14px"
                  v-if="status.prependIcon"
                >
                  {{ status.prependIcon }}
                </v-icon> -->
                <v-icon
                  class="mr-2"
                  color="white"
                  size="17"
                  style="opacity: 0.6"
                >
                  {{ status.icon }}
                </v-icon>
                <div class="text--white">
                  {{ status.name }}
                </div>
              </v-chip></v-list-item-content
            >
            <v-list-item-content
              class="justify-end theme--light v-label"
              style="font-size: 0.875rem"
            >
              Visible
            </v-list-item-content>
            <!-- <v-list-item-action class="timer-toggle ml-1">
              <v-switch
                dense
                inset
                color="black"
                label="Timer"
                v-model="status.isTimer"
                @change="onChangeTimer(status)"
                v-show="status.isVisible"
              ></v-switch>
            </v-list-item-action>
            <v-list-item-action style="width: 100px">
              <v-text-field
                v-model="status.timer"
                style="width: 270px !important"
                height="20px"
                outlined
                dense
                clearable
                hide-details
                v-on:keydown.enter.prevent
                v-if="status.isTimer"
              ></v-text-field>
            </v-list-item-action> -->
          </template>
        </v-list-item>
      </v-list>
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
