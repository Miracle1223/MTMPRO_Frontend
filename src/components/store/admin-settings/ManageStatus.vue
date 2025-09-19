<template>
  <v-card flat>
    <v-card-title class="headline pb-2">Garment Statuses</v-card-title>
    <!-- <div v-if="!hasAllStatuses" class="px-6">
      Show me if retailer setting toggle is off
    </div> -->
    <v-card-text class="pb-3">
      Every garment in MTMPRO can be managed using statuses, which indicate
      where the garment is in the production cycle. Some statuses have
      automation or special functionality to help track garments more easily.
      Statuses without special functionality can be disabled, so you only use
      what you need.
      <!-- Professional tier accounts can optionally add timers, which
      display on the Calendar screen. -->
      <!-- <a
        href="https://my.mtmpro.com/support-site#/109"
        target="_blank"
        class="ml-2"
        >Learn more</a
      > -->
      <!-- <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
    </v-card-text>
    <v-card-text class="pt-8">
      <v-btn color="primary" class="mb-6">
        <v-icon>mdi-plus</v-icon>
        Add Status
      </v-btn>
      <v-card width="600">
        <v-list class="list-table">
          <v-list-item
            v-for="(status, i) in filteredStatuses"
            :key="i"
            :id="status.name"
            class="py-8 px-6"
          >
            <v-list-item-action>
              <v-icon color="grey">mdi-drag</v-icon>
            </v-list-item-action>
            <v-list-item-content style="max-width: 140px">
              <div>
                <v-chip
                  label
                  dark
                  :color="!status.isVisible ? 'grey lighten-2' : status.color"
                >
                  {{ status.name | status }}
                </v-chip>
              </div>
            </v-list-item-content>
            <v-list-item-content class="ml-5 py-0">
              <div
                class="caption"
                v-if="
                  status.name == 'New' ||
                  status.name == 'Submitted' ||
                  'Ready for Review' ||
                  (status.name == 'Fabric Ordered' && isPOEnabled) ||
                  (status.name == 'Alterations' && isAltsEnabled)
                "
              >
                <!-- Info - Draft -->
                <div v-if="status.name == 'New'" class="d-flex align-center">
                  <v-icon size="18" color="warning" class="mt-1 mr-2">
                    mdi-lightning-bolt
                  </v-icon>
                  <div>Automatically applied when a garment is created</div>
                </div>
                <!-- Info - Submitted -->
                <div
                  v-if="status.name == 'Submitted'"
                  class="d-flex align-center"
                >
                  <v-icon size="18" color="warning" class="mt-1 mr-2">
                    mdi-lightning-bolt
                  </v-icon>
                  <div>Automatically applied when a garment is submitted</div>
                </div>
                <!-- Info - Review -->
                <div
                  v-if="status.name == 'Ready for Review'"
                  class="d-flex align-center"
                >
                  <v-icon size="18" color="warning" class="mt-1 mr-2">
                    mdi-lightning-bolt
                  </v-icon>
                  <div>
                    Automatically applied when a garment is marked for review
                  </div>
                  <!-- Info - Alts -->
                  <div
                    v-if="status.name == 'Alterations' && isAltsEnabled"
                    class="d-flex align-center"
                  >
                    <v-icon size="18" color="warning" class="mt-1 mr-2">
                      mdi-lightning-bolt
                    </v-icon>
                    <div>
                      Automatically applied when an alteration ticket is
                      generated
                    </div>
                  </div>
                </div>
              </div>
            </v-list-item-content>
            <!-- <v-list-item-action>
              <v-btn icon class="mr-2"><v-icon>mdi-eye-outline</v-icon></v-btn>
              <v-btn icon><v-icon>mdi-timer-outline</v-icon></v-btn>
            </v-list-item-action> -->

            <v-list-item-action>
              <v-btn>
                <v-icon left size="16">mdi-cog</v-icon>
                Settings
              </v-btn>
              <!-- <div class="d-flex flex-column align-start">
                <v-switch
                  inset
                  dense
                  label="Visible"
                  v-model="status.isVisible"
                ></v-switch>
                <div class="timer-row" v-if="status.name != 'Alterations'">
                  <v-switch
                    :disabled="!status.isVisible"
                    v-model="status.isTimer"
                    dense
                    inset
                    color="primary darken-2"
                    label="Timer"
                    @change="onChangeIsTimer(status)"
                    hide-details
                    class="mt-0 pt-0"
                  ></v-switch>
                  <v-slide-x-transition>
                    <v-text-field
                      v-if="status.isTimer"
                      v-model.number="status.timer"
                      style="max-width: 100px"
                      dense
                      outlined
                      hide-details
                      @input="onChangeTimer(status)"
                      v-on:keydown.enter.prevent
                      suffix="days"
                      class="ml-4 my-n2"
                      type="number"
                    ></v-text-field>
                  </v-slide-x-transition>
                  <v-btn
                    v-if="status.isSave"
                    color="primary"
                    @click="saveTimer(status)"
                    depressed
                    class="ml-3"
                  >
                    Save
                  </v-btn>
                </div>
              </div> -->
            </v-list-item-action>
          </v-list-item>
        </v-list>
      </v-card>

      <v-row>
        <v-col cols="12" class="col-md-4">
          <v-card-subtitle class="caps pa-0 pb-5">
            Statuses to Display
          </v-card-subtitle>
          <div v-for="(status, i) in filteredStatuses" :key="i">
            <v-checkbox
              :label="$options.filters.status(status.name)"
              hide-details=""
              class="status-checkbox mt-2 pt-0"
              v-model="status.isVisible"
              color="primary darken-1"
              :true-value="status.isVisible != 2"
              :disabled="status.isVisible == 2"
              @change="onChangeVisible(status)"
            ></v-checkbox>
          </div>
          <!-- <template v-if="!hasAllStatuses">
            <v-card-subtitle class="caps pt-8 pa-0 pb-5"
              >Additional Statuses<v-icon color="upgrade" class="ml-3"
                >mdi-arrow-up-circle</v-icon
              ></v-card-subtitle
            >
            <div>
              <v-checkbox
                :label="$options.filters.status(status.name)"
                hide-details=""
                class="status-checkbox mt-2 pt-0"
                color="primary darken-1"
                :value="false"
                disabled
              ></v-checkbox>
            </div>
          </template> -->
        </v-col>
        <v-col cols="12" class="col-md-7">
          <v-card-subtitle class="caps pa-0 pb-7">
            Status Timers and Options
          </v-card-subtitle>
          <div v-for="(status, i) in filteredStatuses" :key="i" class="mb-7">
            <v-slide-y-reverse-transition>
              <v-card v-if="status.isVisible">
                <v-toolbar
                  :id="status.name"
                  :color="!status.isVisible ? 'grey lighten-2' : status.color"
                  dark
                  dense
                >
                  <!-- <v-icon
                    class="mr-2"
                    color="white"
                    size="17"
                    style="opacity: 0.6"
                  >
                    {{ status.icon }}
                  </v-icon> -->
                  <div class="text--white">
                    {{ status.name | status }}
                  </div>
                </v-toolbar>
                <!--  Add Timer PRODUCTION-->
                <template
                  v-if="
                    (status.name == 'Production' ||
                      status.name == 'Rush Production') &&
                    isCalendarEnabled
                  "
                >
                  <v-expansion-panels
                    accordion
                    :disabled="!status.isVisible"
                    class="prod-timers"
                    v-if="timerStatuses[status.name]"
                  >
                    <v-expansion-panel
                      v-for="(manu, index) in timerStatuses[status.name]"
                      :key="index"
                    >
                      <v-expansion-panel-header class="px-5">
                        <div>
                          {{ manu.name }}
                          <v-fade-transition>
                            <v-icon
                              v-if="manu.isTimer"
                              class="ml-1 my-n1"
                              style="font-size: 17px !important"
                              color="primary darken-2"
                            >
                              mdi-timer-outline
                            </v-icon>
                          </v-fade-transition>
                        </div>
                      </v-expansion-panel-header>
                      <v-expansion-panel-content>
                        <div class="timer-row mt-5">
                          <v-switch
                            v-model="manu.isTimer"
                            dense
                            inset
                            color="primary darken-2"
                            label="Calendar Timer"
                            @change="onChangeIsTimerForProduction(manu)"
                            hide-details
                            class="mt-0 pt-0"
                          ></v-switch>
                          <v-slide-x-transition>
                            <v-text-field
                              v-if="manu.isTimer"
                              v-model.number="manu.timer"
                              style="max-width: 100px"
                              outlined
                              dense
                              hide-details
                              @input="onChangeTimerForProduction(manu)"
                              v-on:keydown.enter.prevent
                              suffix="days"
                              class="ml-4 my-n2"
                              type="number"
                            ></v-text-field>
                          </v-slide-x-transition>
                          <div class="ml-3" v-if="manu.isSave">
                            <v-btn
                              color="primary"
                              @click="saveTimerForProduction(manu)"
                              depressed
                            >
                              Save
                            </v-btn>
                          </div>
                        </div>
                        <!-- Change Status -->
                        <!-- <div class="d-flex align-center mb-3">
                          <v-switch
                            v-model="manu.isHighlight"
                            :disabled="!manu.isTimer"
                            dense
                            inset
                            color="black"
                            label="Highlight Expired"
                            @change="onChangeHighlightForProduction(manu)"
                            hide-details
                            class="mt-0 pt-0"
                          ></v-switch>
                        </div> -->
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </template>
                <!--  Add Timer GENERAL-->
                <template
                  v-else-if="
                    status.name != 'Cancelled' &&
                    status.name != 'Delivered' &&
                    status.name != 'Shipped to Customer'
                  "
                >
                  <v-card-text
                    class="px-4 pt-4 pb-0"
                    v-if="
                      status.name == 'New' ||
                      status.name == 'Submitted' ||
                      (status.name == 'Fabric Ordered' && isPOEnabled) ||
                      (status.name == 'Alterations' && isAltsEnabled)
                    "
                  >
                    <!-- Info - New -->
                    <div
                      v-if="status.name == 'New'"
                      class="d-flex align-start pb-5"
                    >
                      <v-icon size="18" color="orange" class="mt-1 mr-2">
                        mdi-lightning-bolt
                      </v-icon>
                      <div>
                        This status is automatically applied when a garment is
                        created in MTMPRO
                      </div>
                    </div>
                    <!-- Info - Submitted -->
                    <div
                      v-if="status.name == 'Submitted'"
                      class="d-flex align-start pb-5"
                    >
                      <v-icon size="18" color="orange" class="mt-1 mr-2">
                        mdi-lightning-bolt
                      </v-icon>
                      <div>
                        This status is automatically applied when a garment
                        order is submitted through MTMPRO
                      </div>
                    </div>
                    <!-- Info - Alts -->
                    <div v-if="status.name == 'Alterations' && isAltsEnabled">
                      <div class="d-flex align-start mb-5">
                        <v-icon size="18" color="orange" class="mt-1 mr-2">
                          mdi-lightning-bolt
                        </v-icon>
                        <div>
                          This status is automatically applied when an
                          alteration ticket is generated in MTMPRO
                        </div>
                      </div>
                    </div>
                    <!-- Extra Info -->
                    <!-- <div
                      v-if="status.name == 'Alterations'"
                      class="d-flex align-start mb-3"
                    >
                      <v-icon
                        size="17"
                        class="mt-1 mr-2"
                        style="margin-left: 2px"
                        >mdi-information-outline</v-icon
                      >
                      <div>
                        The Calendar Timer for Alterations status is
                        automatically set to the Due Date on the alteration
                        ticket. It can optionally be highlighted when the Due
                        Date is expired.
                      </div>
                    </div> -->

                    <!-- Calendar Timers -->
                    <!-- <div
                      class="d-flex align-center mb-3"
                      v-if="status.name != 'Alterations'"
                    >
                      <v-switch
                        :disabled="!status.isVisible"
                        v-model="status.isTimer"
                        dense
                        inset
                        color="black"
                        label="Calendar Timer"
                        @change="onChangeIsTimer(status)"
                        hide-details
                        class="mt-0 pt-0"
                      ></v-switch>
                      <v-slide-x-transition>
                        <v-text-field
                          v-if="status.timer"
                          v-model.number="status.timer"
                          style="max-width: 100px"
                          dense
                          inset
                          color="black"
                          label="Use Due Date from the alteration ticket when available"
                          hide-details
                          class="mt-0 pt-0"
                          @change="onChangeDueDate(status)"
                        ></v-text-field>
                      </v-slide-x-transition>
                    </div> -->
                  </v-card-text>
                  <!-- Calendar Timers -->
                  <template v-if="isCalendarEnabled">
                    <v-card-text
                      class="px-4"
                      :class="
                        status.name == 'New' ||
                        status.name == 'Submitted' ||
                        (status.name == 'Fabric Ordered' && isPOEnabled)
                          ? 'pt-0 mt-4'
                          : status.name == 'Alterations' && isAltsEnabled
                          ? 'pt-0 mt-n2 mb-1'
                          : ''
                      "
                    >
                      <!-- Timer Switch -->
                      <!-- <v-switch
                        v-if="status.name === 'Fabric Ordered'"
                        v-model="isAutoUpdateFabricPOValue"
                        :disabled="!isPOEnabled"
                        dense
                        inset
                        color="primary darken-2"
                        @change="handleChangeAutoUpdateFabricPO"
                        hide-details
                        class="mt-0 pt-0 mb-6"
                      >
                        <template v-slot:label>
                          <div class="d-flex align-start">
                            <v-icon
                              size="18"
                              color="orange"
                              class="ml-n1 mt-1 mr-2"
                            >
                              mdi-lightning-bolt
                            </v-icon>
                            <div>
                              Automatically update status when all fabric
                              purchase orders for the garment have been
                              submitted
                            </div>
                          </div>
                        </template>
                      </v-switch> -->
                      <div
                        class="timer-row"
                        v-if="status.name != 'Alterations'"
                      >
                        <v-switch
                          :disabled="!status.isVisible"
                          v-model="status.isTimer"
                          dense
                          inset
                          color="primary darken-2"
                          label="Calendar Timer"
                          @change="onChangeIsTimer(status)"
                          hide-details
                          class="mt-0 pt-0"
                        ></v-switch>
                        <v-slide-x-transition>
                          <v-text-field
                            v-if="status.isTimer"
                            v-model.number="status.timer"
                            style="max-width: 100px"
                            dense
                            outlined
                            hide-details
                            @input="onChangeTimer(status)"
                            v-on:keydown.enter.prevent
                            suffix="days"
                            class="ml-4 my-n2"
                            type="number"
                          ></v-text-field>
                        </v-slide-x-transition>
                        <v-btn
                          v-if="status.isSave"
                          color="primary"
                          @click="saveTimer(status)"
                          depressed
                          class="ml-3"
                        >
                          Save
                        </v-btn>
                      </div>
                      <!-- Highlight Switch -->
                      <!-- <div class="d-flex align-center">
                        <v-switch
                          v-model="status.isHighlight"
                          :disabled="
                            !status.isTimer && status.name != 'Alterations'
                          "
                          dense
                          inset
                          color="black"
                          label="Highlight Expired"
                          @change="onChangeHighlight(status)"
                          hide-details
                          class="mt-0 pt-0"
                        ></v-switch>
                      </div> -->
                    </v-card-text>
                  </template>
                </template>
              </v-card>
            </v-slide-y-reverse-transition>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
  import { filters } from '@/utils/filters';
  import { garmentStatuses, importantStatuses } from '@/utils/statusUtils';
  import { mapGetters, mapActions } from 'vuex';

  export default {
    components: {},
    data() {
      return {
        statuses: [],
        saveStatuses: [],
        manufacturers: [],
        garmentStatuses,
        importantStatuses,
        // isCalendarEnabled: false,
        timerStatuses: {},
        saveTimerStatuses: {},
        isAutoUpdateFabricPOValue: false,
      };
    },
    filters,
    computed: {
      ...mapGetters([
        'storeId',
        'isAltsEnabled',
        'isPOEnabled',
        'isCalendarEnabled',
        'isUseReviewProcess',
        'isAutoUpdateFabricPO',
        'hasAllStatuses',
      ]),
      filteredStatuses() {
        if (!this.hasAllStatuses) {
          return this.statuses.filter((el) => el.isVisible === 2);
        }
        return this.statuses;
      },
    },
    watch: {
      isUseReviewProcess(v) {
        const status = this.statuses.find(
          (el) => el.name === 'Ready for Review'
        );
        if (!status) {
          return;
        }
        if (v) {
          status.isVisible = 2;
        } else {
          status.isVisible = true;
        }
      },
    },
    async created() {
      this.isAutoUpdateFabricPOValue = this.isAutoUpdateFabricPO;
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status == 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status == 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
      this.garmentStatuses.forEach((garmentStatus) => {
        let obj = { ...garmentStatus };
        obj.isVisible = true;
        obj.isTimer = false;
        // obj.isHighlight = false;
        obj.isDueDate = false;
        obj.timer = null;
        obj.isSave = false;

        if (
          this.importantStatuses.find(
            (status) => status.toUpperCase() == obj.name.toUpperCase()
          )
        ) {
          obj.isVisible = 2;
        }

        if (obj.name !== 'Fabric Ordered') {
          this.statuses.push(obj);
        }
        this.saveStatuses.push({
          isTimer: false,
          timer: null,
          name: obj.name,
        });
      });

      this.fetchStatuses();
      await this.getManufacturers();
      await this.getManufacturerTimers();
    },
    methods: {
      ...mapActions(['setAutoUpdatePO']),
      async fetchStatuses() {
        try {
          const resp = await this.$http.get('/stores/statuses/' + this.storeId);

          resp.data.forEach((item) => {
            let index = this.statuses.findIndex(
              (status) => status.name.toUpperCase() == item.name.toUpperCase()
            );
            let saveIndex = this.saveStatuses.findIndex(
              (status) => status.name.toUpperCase() == item.name.toUpperCase()
            );
            if (index != -1) {
              if (this.statuses[index].isVisible != 2) {
                this.statuses[index].isVisible = item.isVisible;
                this.statuses[index].isSave = false;
              }
              this.statuses[index].isTimer = item.isTimer;
              // this.statuses[index].isHighlight = item.isHighlight;
              this.statuses[index].timer = item.timer;
              this.statuses[index].isSave = false;
              this.statuses[index].isDueDate = item.isDueDate;
            }
            if (saveIndex != -1) {
              if (this.saveStatuses[saveIndex].isVisible != 2) {
                this.saveStatuses[saveIndex].isVisible = item.isVisible;
              }
              this.saveStatuses[saveIndex].isTimer = item.isTimer;
              // this.saveStatuses[saveIndex].isHighlight = item.isHighlight;
              this.saveStatuses[saveIndex].timer = item.timer;
              this.saveStatuses[saveIndex].isDueDate = item.isDueDate;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            '/stores/statuses/' + this.storeId,
            payload
          );
          if (status.isVisible) {
            const visible = {
              message: "'" + status.name + "' visible",
              color: 'info',
            };
            this.$root.openSnackbar(visible);
          } else {
            const hidden = {
              message: "'" + status.name + "' hidden",
              color: 'info',
            };
            this.$root.openSnackbar(hidden);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            // isHighlight: status.isHighlight,
            isDueDate: status.isDueDate,
            timer: status.timer,
            storeId: this.storeId,
          };
          const resp = await this.$http.put(
            '/stores/statuses/' + this.storeId,
            payload
          );

          status.isSave = false;
          this.updateSaveStatus(status);
          this.checkSaveStatus(status);

          const visible = {
            message: `Timer updated for '${status.name}'`,
            color: 'info',
          };
          this.$root.openSnackbar(visible);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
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
            // manu.isHighlight = false;
            manu.timer = null;
          });
          vm.manufacturers = resp.data.filter((el) => el.active);
          vm.manufacturers.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
          vm.manufacturers.sort((m1, m2) => {
            if (m1.name < m2.name) {
              return -1;
            }
            if (m1.name > m2.name) {
              return 1;
            }
            return 0;
          });
          vm.timerStatuses['Production'] = vm.manufacturers.map((manu) => {
            return {
              name: manu.name,
              manuId: manu.id,
              isTimer: false,
              // isHighlight: false,
              timer: null,
              isSave: false,
              status: 'Production',
            };
          });
          vm.saveTimerStatuses['Production'] = vm.manufacturers.map((manu) => {
            return {
              manuId: manu.id,
              isTimer: false,
              timer: null,
            };
          });
          vm.timerStatuses['Rush Production'] = vm.manufacturers.map((manu) => {
            return {
              name: manu.name,
              manuId: manu.id,
              isTimer: false,
              // isHighlight: false,
              timer: null,
              isSave: false,
              status: 'Rush Production',
            };
          });
          vm.saveTimerStatuses['Rush Production'] = vm.manufacturers.map(
            (manu) => {
              return {
                manuId: manu.id,
                isTimer: false,
                timer: null,
              };
            }
          );
          vm.$forceUpdate();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      checkSaveStatus(status) {
        let findIndex = this.saveStatuses.findIndex(
          (e) => e.name.toUpperCase() == status.name.toUpperCase()
        );
        if (findIndex > -1) {
          if (
            this.saveStatuses[findIndex].isTimer != status.isTimer ||
            this.saveStatuses[findIndex].timer != status.timer
          ) {
            status.isSave = true;
          } else {
            status.isSave = false;
          }
        } else {
          this.saveStatuses.push({
            isTimer: status.isTimer,
            timer: status.timer,
            name: status.name,
          });
        }
        this.$forceUpdate();
      },
      updateSaveStatus(status) {
        let findIndex = this.saveStatuses.findIndex(
          (e) => e.name.toUpperCase() == status.name.toUpperCase()
        );
        if (findIndex > -1) {
          this.saveStatuses[findIndex].isTimer = status.isTimer;
          this.saveStatuses[findIndex].timer = status.timer;
        } else {
          this.saveStatuses.push({
            isTimer: status.isTimer,
            timer: status.timer,
            name: status.name,
          });
        }
        this.$forceUpdate();
      },
      onChangeTimer(status) {
        if (!status.timer) {
          status.timer = 1;
        }
        if (!status.isTimer) {
          status.isTimer = true;
          // status.isHighlight = false;
        }
        // this.onChangeSetting(status);
        this.checkSaveStatus(status);
      },
      saveTimer(status) {
        this.onChangeSetting(status);
      },
      onChangeIsTimer(status) {
        if (!status.isTimer) {
          // status.isHighlight = false;
          status.timer = null;
        } else {
          status.timer = 5;
        }

        this.onChangeSetting(status);
      },
      // onChangeHighlight(status) {
      //   this.onChangeSetting(status);
      // },
      onChangeDueDate(status) {
        this.onChangeSetting(status);
      },

      checkSaveData(manu) {
        let _manu = this.saveTimerStatuses[manu.status].find(
          (el) => el.manuId == manu.manuId
        );
        if (!_manu) {
          _manu = manu;
          manu.isSave = true;
        } else {
          if (_manu.timer != manu.timer || _manu.isTimer != manu.isTimer) {
            manu.isSave = true;
          } else manu.isSave = false;
        }
      },
      updateItemData(manu) {
        let _manu_index = this.saveTimerStatuses[manu.status].findIndex(
          (el) => el.manuId == manu.manuId
        );

        if (_manu_index > -1) {
          this.saveTimerStatuses[manu.status][_manu_index].manuId = manu.manuId;
          this.saveTimerStatuses[manu.status][_manu_index].timer = manu.timer;
          this.saveTimerStatuses[manu.status][_manu_index].isTimer =
            manu.isTimer;
        } else {
          this.saveTimerStatuses[manu.status].push({
            manuId: manu.manuId,
            timer: manu.manuId,
            isTimer: manu.manuId,
          });
        }
        this.$forceUpdate();
      },

      onChangeIsTimerForProduction(manu) {
        if (!manu.isTimer) {
          // manu.isHighlight = false;
          manu.timer = null;
        } else {
          manu.timer = 5;
        }

        this.onChangeSettingForProduction(manu);
      },
      saveTimerForProduction(manu) {
        this.$forceUpdate();
        this.onChangeSettingForProduction(manu);
      },
      onChangeTimerForProduction(manu) {
        if (!manu.isTimer) {
          manu.isTimer = true;
          // manu.isHighlight = false;
        }
        manu.isSave = true;
        this.checkSaveData(manu);
        this.$forceUpdate();
        // this.onChangeSettingForProduction(manu);
      },
      onChangeHighlightForProduction(manu) {
        this.onChangeSettingForProduction(manu);
      },
      async onChangeSettingForProduction(manu) {
        const vm = this;
        try {
          const payload = {
            isTimer: manu.isTimer,
            // isHighlight: manu.isHighlight,
            timer: manu.timer,
            name: manu.name,
            storeId: vm.storeId,
            manuId: manu.manuId,
            status: manu.status,
          };
          const resp = await vm.$http.put(
            '/manufacturers/timer/' + vm.storeId,
            {
              payload,
            }
          );

          manu.isShow = false;
          this.updateItemData(manu);
          this.checkSaveData(manu);

          const visible = {
            message: `Timer updated for '${manu.name}'`,
            color: 'info',
          };
          this.$root.openSnackbar(visible);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturerTimers() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers/timer/' + vm.storeId);
          resp.data.forEach((item) => {
            const timerStatusArr = vm.timerStatuses[item.status];
            const saveTimerStatusArr = vm.saveTimerStatuses[item.status];
            if (!timerStatusArr) {
              return;
            }
            const timerStatus = timerStatusArr.find(
              (el) => el.manuId == item.manuId
            );
            const saveTimerStatus = saveTimerStatusArr.find(
              (el) => el.manuId == item.manuId
            );
            if (timerStatus) {
              timerStatus.isTimer = item.isTimer;
              // timerStatus.isHighlight = item.isHighlight;
              timerStatus.timer = item.timer;
            }
            if (saveTimerStatus) {
              saveTimerStatus.isTimer = item.isTimer;
              saveTimerStatus.timer = item.timer;
            }
          });
          vm.$forceUpdate();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      // async handleChangeAutoUpdateFabricPO() {
      //   const vm = this;
      //   try {
      //     await vm.$http.put('/stores/auto-update-po/' + vm.storeId, {
      //       isAutoUpdateFabricPO: vm.isAutoUpdateFabricPOValue,
      //     });
      //     vm.setAutoUpdatePO(vm.isAutoUpdateFabricPOValue);
      //   } catch (error) {
      //     const obj = {
      //       message: `${error.response.statusText}`,
      //       color: 'error',
      //     };
      //     vm.$root.openSnackbar(obj);
      //   }
      // },
    },
  };
</script>

<style scoped lang="scss">
  .timer-row {
    display: flex;
    align-items: center;
    margin-bottom: 1rem; /* mb-3 */
    height: 38px;
  }
  .sticky-top {
    position: sticky;
    top: 0;
  }
  .status-checkbox.v-input--is-disabled::v-deep {
    .v-input--selection-controls__input {
      opacity: 0.4 !important;
    }
    .v-label {
      opacity: 0.8;
    }
  }
  .prod-timers::v-deep {
    border-radius: 0px;
    border: none !important;
    .v-expansion-panel-header--active {
      background-color: #f3f3f3;
      color: #090909;
      .v-expansion-panel-header__icon .v-icon {
        color: rgba(0, 0, 0, 0.54) !important;
      }
    }
    .v-expansion-panel {
      &:not(.v-expansion-panel--active) {
        border-bottom: none !important;
      }
      &:before {
        -webkit-box-shadow: none !important;
        box-shadow: none !important;
      }
      &.v-expansion-panel--active .v-expansion-panel-content {
        border-bottom: 1px solid rgba(0, 0, 0, 0.12) !important;
      }
      .v-expansion-panel-content__wrap {
        padding: 0 16px 12px;
      }
    }
  }
  .v-list-item::v-deep {
    &:hover {
      background: $hover-row-background-color;
    }
  }
  .timer-toggle {
    width: 100px;
  }
</style>
