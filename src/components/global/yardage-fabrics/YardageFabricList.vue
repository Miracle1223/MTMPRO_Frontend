<template>
  <v-card flat>
    <v-card-title class="headline">
      <v-row>
        <v-col>Dashboard</v-col>
      </v-row>
    </v-card-title>
    <v-card-text>
      <v-row class="mt-3">
        <!-- CMT fabric chart -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="4" sm="4">
                <v-card-title
                  >CMT Fabric
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span>CMT Fabric</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="8" sm="8" class="d-flex justify-center align-center">
                <div v-if="condition1 !== 'custom'" style="width: 50%"></div>
                <v-select
                  solo
                  flat
                  dense
                  v-model="condition1"
                  item-text="text"
                  item-value="value"
                  :items="conditions1"
                  @change="handleChangeCondition1"
                  class="pad-selector pr-3 pl-6"
                  hide-details
                ></v-select>
                <v-menu
                  v-if="condition1 === 'custom'"
                  ref="menu"
                  v-model="showMenu"
                  :close-on-content-click="false"
                  :return-value.sync="dates"
                  transition="slide-y-transition"
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      class="pad-selector pr-3"
                      clearable
                      dense
                      v-model="dateRangeText"
                      label="Date Range"
                      readonly
                      hide-details
                      @click:clear="clearInput()"
                      v-on="on"
                      append-icon="mdi-menu-down"
                    >
                    </v-text-field>
                  </template>
                  <v-date-picker range color="accent" v-model="dates" no-title>
                    <v-card-actions class="text-right">
                      <v-btn
                        depressed
                        small
                        color="primary"
                        @click="getDateRange(dates)"
                        >OK</v-btn
                      >
                      <v-btn
                        text
                        color="primary"
                        @click="cancelDateRange()"
                        small
                      >
                        Cancel
                      </v-btn>
                    </v-card-actions>
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row no-gutters>
              <v-col md="12" sm="12">
                <apexchart
                  ref="chart"
                  type="bar"
                  :options="options"
                  :series="series"
                  :height="800"
                ></apexchart>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
        <!-- Mfr ordered fabric chart -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title
                  >Mfr Order fabric
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span>Mfr Order Fabric</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="4" sm="4">
                <v-select
                  solo
                  flat
                  dense
                  v-model="condition2"
                  item-text="text"
                  item-value="value"
                  :items="conditions2"
                  @change="handleChangeCondition2"
                  class="pad-selector pr-3 pl-6"
                  hide-details
                ></v-select>
              </v-col>
            </v-row>
            <v-row no-gutters>
              <v-col md="12" sm="12">
                <apexchart
                  ref="chart1"
                  type="bar"
                  :options="options1"
                  :series="series1"
                ></apexchart>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
        <!-- Submitted garment chart -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="6" sm="6">
                <v-card-title
                  >Submitted Garment
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span>Submitted Garment</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="6" sm="6" class="d-flex justify-center align-center">
                <div v-if="condition3 !== 'custom'" style="width: 50%"></div>
                <v-select
                  solo
                  flat
                  dense
                  v-model="condition3"
                  item-text="text"
                  item-value="value"
                  :items="conditions3"
                  @change="handleChangeCondition3"
                  class="pad-selector pr-3 pl-6"
                  hide-details
                ></v-select>
                <v-menu
                  v-if="condition3 === 'custom'"
                  ref="menu2"
                  v-model="showMenu2"
                  :close-on-content-click="false"
                  :return-value.sync="dates2"
                  transition="slide-y-transition"
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      class="pad-selector pr-3"
                      clearable
                      dense
                      v-model="dateRangeText2"
                      label="Date Range"
                      readonly
                      hide-details
                      @click:clear="clearInput2()"
                      v-on="on"
                      append-icon="mdi-menu-down"
                    >
                    </v-text-field>
                  </template>
                  <v-date-picker range color="accent" v-model="dates2" no-title>
                    <v-card-actions class="text-right">
                      <v-btn
                        depressed
                        small
                        color="primary"
                        @click="getDateRange2(dates2)"
                        >OK</v-btn
                      >
                      <v-btn
                        text
                        color="primary"
                        @click="cancelDateRange2()"
                        small
                      >
                        Cancel
                      </v-btn>
                    </v-card-actions>
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row no-gutters>
              <v-col md="12" sm="12">
                <apexchart
                  ref="chart2"
                  type="bar"
                  :options="options2"
                  :series="series2"
                  :height="800"
                ></apexchart>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
export default {
  data() {
    return {
      fabricSources: null,
      headers: [
        { text: "Name", value: "name" },
        { text: "", value: "action", align: "right" },
      ],
      search: "",
      editedIndex: -1,
      allStores: null,
      cmtHeaders: [
        // { text: "Date", value: "created" },
        { text: "Fabric Supplier", value: "fabricSourceName" },
        { text: "Total Yardage", value: "total" },
      ],
      mfrOrderHeaders: [
        // { text: "Date", value: "created" },
        { text: "Fabric Supplier", value: "fabricSourceName" },
        { text: "Total Yardage", value: "total" },
      ],
      condition1: "last",
      condition2: "last",
      condition3: "last",
      cmtFabricOrders: [],
      mfrFabricOrders: [],
      cmtFabricOrdersForChart: [],
      mfrFabricOrdersForChart: [],
      submittedGarmentsForChart: [],
      dates: [],
      dates2: [],
      showMenu: false,
      showMenu2: false,
      dateRangeText: "",
      dateRangeText2: "",
      conditions1: [
        { text: "Last 30 days", value: "last" },
        { text: "Last month", value: "lastm" },
        { text: "This month", value: "thism" },
        { text: "Custom range", value: "custom" },
      ],
      conditions2: [
        { text: "Last 30 days", value: "last" },
        { text: "Last month", value: "lastm" },
        { text: "This month", value: "thism" },
      ],
      conditions3: [
        { text: "Last 30 days", value: "last" },
        { text: "Last month", value: "lastm" },
        { text: "This month", value: "thism" },
        { text: "Custom range", value: "custom" },
      ],
      series: [],
      options: {
        chart: {
          type: "bar",
          // height: 800,
          stacked: true,
        },
        plotOptions: {
          bar: {
            horizontal: true,
            dataLabels: {
              total: {
                enabled: true,
                offsetX: 0,
                style: {
                  fontSize: "13px",
                  fontWeight: 900,
                },
              },
            },
          },
        },
        stroke: {
          width: 1,
          colors: ["#fff"],
        },
        xaxis: {
          categories: [],
        },
        yaxis: {
          title: {
            text: undefined,
          },
        },
        tooltip: {
          // y: {
          //   formatter: function (val) {
          //     return val + "K";
          //   },
          // },
        },
        fill: {
          opacity: 1,
        },
        legend: {
          position: "top",
          horizontalAlign: "left",
          offsetX: 40,
        },
        colors: [
          "#E57373",
          "#FFD54F",
          "#81C784",
          "#64B5F6",
          "#FF8A65",
          "#FFB74D",
          "#A1887F",
          "#90A4AE",
          "#FFB6C1",
          "#C5E1A5",
          "#FFC107",
          "#4DD0E1",
          "#F48FB1",
          "#81D4FA",
          "#FF80AB",
          "#AED581",
          "#FFD180",
          "#9575CD",
          "#4DB6AC",
          "#FFCC80",
        ],
      },
      series1: [],
      options1: {
        chart: {
          type: "bar",
          // height: 800,
          stacked: true,
        },
        plotOptions: {
          bar: {
            horizontal: true,
            dataLabels: {
              total: {
                enabled: true,
                offsetX: 0,
                style: {
                  fontSize: "13px",
                  fontWeight: 900,
                },
              },
            },
          },
        },
        stroke: {
          width: 1,
          colors: ["#fff"],
        },
        xaxis: {
          categories: [],
        },
        yaxis: {
          title: {
            text: undefined,
          },
        },
        tooltip: {
          // y: {
          //   formatter: function (val) {
          //     return val + "K";
          //   },
          // },
        },
        fill: {
          opacity: 1,
        },
        legend: {
          position: "top",
          horizontalAlign: "left",
          offsetX: 40,
        },
      },
      series2: [],
      options2: {
        chart: {
          type: "bar",
          // height: 800,
          stacked: true,
        },
        plotOptions: {
          bar: {
            horizontal: true,
            dataLabels: {
              total: {
                enabled: true,
                offsetX: 0,
                style: {
                  fontSize: "13px",
                  fontWeight: 900,
                },
              },
            },
          },
        },
        stroke: {
          width: 1,
          colors: ["#fff"],
        },
        xaxis: {
          categories: [],
        },
        yaxis: {
          title: {
            text: undefined,
          },
        },
        tooltip: {
          // y: {
          //   formatter: function (val) {
          //     return val + "K";
          //   },
          // },
        },
        fill: {
          opacity: 1,
        },
        legend: {
          position: "top",
          horizontalAlign: "left",
          offsetX: 40,
        },
        colors: [
          "#E57373",
          "#FFD54F",
          "#81C784",
          "#64B5F6",
          "#FF8A65",
          "#FFB74D",
          "#A1887F",
          "#90A4AE",
          "#FFB6C1",
          "#C5E1A5",
          "#FFC107",
          "#4DD0E1",
          "#F48FB1",
          "#81D4FA",
          "#FF80AB",
          "#AED581",
          "#FFD180",
          "#9575CD",
          "#4DB6AC",
          "#FFCC80",
        ],
      },
    };
  },
  mounted() {
    // this.getCMTFabricInfo();
    this.getCMTFabricInfoForChart();
    // this.getMfrOrderedFabricInfo();
    this.getMfrOrderedFabricInfoForChart();
    this.getSubmittedGarmentInfoForChart();
  },
  methods: {
    async getData() {
      this.fabricSources = null;
      const vm = this;
      try {
        const resp = await vm.$http.get("/fabric-sources?fromGlobal=1");
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    newFabricSourceCreated(fabricSource) {
      this.fabricSources.push(fabricSource);
    },
    fabricSourceUpdated(fabricSource) {
      const fabricSourceObj = {
        id: fabricSource.id,
        name: fabricSource.name,
        isGlobal: fabricSource.isGlobal,
      };
      Object.assign(this.fabricSources[this.editedIndex], fabricSourceObj);
      this.getData();
    },
    async editFabricSource(fabricSource) {
      this.editedIndex = this.fabricSources.indexOf(fabricSource);
      const editingFabricSource = Object.assign({}, fabricSource);
      await this.getAllStores(fabricSource.id);
      this.$refs.modal.open(editingFabricSource);
    },
    async getAllStores(fabricSourceId) {
      try {
        const resp = await this.$http.get(
          `fabric-sources/stores/${fabricSourceId}`
        );
        this.allStores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    handleChangeCondition1() {
      if (this.condition1 !== "custom") {
        this.getCMTFabricInfoForChart();
      }
    },
    handleChangeCondition2() {
      this.getMfrOrderedFabricInfoForChart();
    },
    handleChangeCondition3() {
      if (this.condition3 !== "custom") {
        this.getSubmittedGarmentInfoForChart();
      }
    },
    // async getCMTFabricInfo() {
    //   const vm = this;
    //   try {
    //     if (vm.condition1 === "custom") {
    //       const from = vm.dates[0] ? vm.dates[0] : "";
    //       const to = vm.dates[1] ? vm.dates[1] : "";
    //       const resp = await vm.$http.get(
    //         `/fabric-sources/total/cmt?condition=${vm.condition1}&from=${from}&to=${to}`
    //       );
    //       vm.cmtFabricOrders = resp.data;
    //     } else {
    //       const resp = await vm.$http.get(
    //         `/fabric-sources/total/cmt?condition=${vm.condition1}`
    //       );
    //       vm.cmtFabricOrders = resp.data;
    //     }
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error",
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // },
    async getCMTFabricInfoForChart() {
      const vm = this;
      try {
        if (vm.condition1 === "custom") {
          const from = vm.dates[0] ? vm.dates[0] : "";
          const to = vm.dates[1] ? vm.dates[1] : "";
          const resp = await vm.$http.get(
            `/fabric-sources/total/cmt/chart?condition=${vm.condition1}&from=${from}&to=${to}`
          );
          vm.cmtFabricOrdersForChart = resp.data;
        } else {
          const resp = await vm.$http.get(
            `/fabric-sources/total/cmt/chart?condition=${vm.condition1}`
          );
          vm.cmtFabricOrdersForChart = resp.data;
        }
        let storeIds = [],
          storeMap = {};
        vm.cmtFabricOrdersForChart.forEach((el) => {
          el.list.forEach((data) => {
            storeIds.push(data.storeId);
            storeMap[data.storeId] = data.storeName;
          });
        });
        storeIds = [...new Set(storeIds)];
        vm.options.xaxis.categories = vm.cmtFabricOrdersForChart.map(
          (el) => el.fabricSourceName
        );
        vm.series = storeIds.map((storeId) => {
          const row = {
            name: storeMap[storeId],
            data: [],
          };
          const arr = vm.cmtFabricOrdersForChart.map((data) => {
            const quantity = data.list
              .filter((el) => el.storeId === storeId)
              .reduce((sum, el) => sum + el.quantity, 0);
            return quantity.toFixed(0);
          });
          row.data = arr;
          return row;
        });
        vm.$refs.chart.refresh();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    // async getMfrOrderedFabricInfo() {
    //   const vm = this;
    //   try {
    //     const resp = await vm.$http.get(
    //       `/fabric-sources/total/ordered?condition=${vm.condition2}`
    //     );
    //     vm.mfrFabricOrders = resp.data;
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error",
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // },
    async getMfrOrderedFabricInfoForChart() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/fabric-sources/total/ordered/chart?condition=${vm.condition2}`
        );
        vm.mfrFabricOrdersForChart = resp.data;
        let storeIds = [],
          storeMap = {};
        vm.mfrFabricOrdersForChart.forEach((el) => {
          el.list.forEach((data) => {
            storeIds.push(data.storeId);
            storeMap[data.storeId] = data.storeName;
          });
        });
        storeIds = [...new Set(storeIds)];
        vm.options1.xaxis.categories = vm.mfrFabricOrdersForChart.map(
          (el) => el.fabricSourceName
        );
        vm.series1 = storeIds.map((storeId) => {
          const row = {
            name: storeMap[storeId],
            data: [],
          };
          const arr = vm.mfrFabricOrdersForChart.map((data) => {
            const quantity = data.list
              .filter((el) => el.storeId === storeId)
              .reduce((sum, el) => sum + el.quantity, 0);
            return quantity.toFixed(0);
          });
          row.data = arr;
          return row;
        });
        vm.$refs.chart1.refresh();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    //   const vm = this;
    //   try {
    //     if (vm.condition1 === "custom") {
    //       const from = vm.dates[0] ? vm.dates[0] : "";
    //       const to = vm.dates[1] ? vm.dates[1] : "";
    //       const resp = await vm.$http.get(
    //         `/fabric-sources/total/cmt?condition=${vm.condition1}&from=${from}&to=${to}`
    //       );
    //       vm.cmtFabricOrders = resp.data;
    //     } else {
    //       const resp = await vm.$http.get(
    //         `/fabric-sources/total/cmt?condition=${vm.condition1}`
    //       );
    //       vm.cmtFabricOrders = resp.data;
    //     }
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.statusText}`,
    //       color: "error",
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // },
    async getSubmittedGarmentInfoForChart() {
      const vm = this;
      try {
        if (vm.condition3 === "custom") {
          const from = vm.dates2[0] ? vm.dates2[0] : "";
          const to = vm.dates2[1] ? vm.dates2[1] : "";
          const resp = await vm.$http.get(
            `/garment/submitted/chart?condition=${vm.condition3}&from=${from}&to=${to}`
          );
          vm.submittedGarmentsForChart = resp.data;
        } else {
          const resp = await vm.$http.get(
            `/garment/submitted/chart?condition=${vm.condition3}`
          );
          vm.submittedGarmentsForChart = resp.data;
        }
        let manuIds = [],
          manuMap = {};
        vm.submittedGarmentsForChart.forEach((el) => {
          manuIds.push(el.manufacturerId);
          manuMap[el.manufacturerId] = el.manufacturerName;
        });
        manuIds = [...new Set(manuIds)];
        const result = [];
        for (const manuId of manuIds) {
          const data = {
            manuId,
            total: 0,
          };
          data.total = vm.submittedGarmentsForChart
            .filter((el) => el.manufacturerId === manuId)
            .reduce((sum, el) => sum + Number(el.count), 0);
          result.push(data);
        }
        result.sort((a, b) => b.total - a.total);
        vm.options2.xaxis.categories = result.map((el) => manuMap[el.manuId]);
        let storeIds = [],
          storeMap = {};
        vm.submittedGarmentsForChart.forEach((el) => {
          storeIds.push(el.storeId);
          storeMap[el.storeId] = el.storeName;
        });
        storeIds = [...new Set(storeIds)];
        vm.series2 = storeIds.map((storeId) => {
          const row = {
            name: storeMap[storeId],
            data: [],
          };
          const arr = result.map((el) => {
            const data = vm.submittedGarmentsForChart.find(
              (item) =>
                item.storeId === storeId && item.manufacturerId === el.manuId
            );
            if (data) {
              return Number(data.count);
            }
            return 0;
          });
          row.data = arr;
          return row;
        });
        vm.$refs.chart2.refresh();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    clearInput() {
      this.dateRangeText = "";
      this.dates = [];
    },
    cancelDateRange() {
      this.showMenu = false;
    },
    clearInput2() {
      this.dateRangeText2 = "";
      this.dates2 = [];
    },
    cancelDateRange2() {
      this.showMenu2 = false;
    },
    getDateRange() {
      if (this.dates.length != 2) {
        return;
      }
      this.$refs.menu.save(this.dates);

      const newValues = this.dates.map((date) => {
        const [year, month, day] = date.split("-");
        const formattedYear = year.substr(-2);
        return `${month}/${day}/${formattedYear}`;
      });

      this.dateRangeText = newValues.join(" - ");
      // this.getCMTFabricInfo();
      this.getCMTFabricInfoForChart();
    },
    getDateRange2() {
      if (this.dates2.length != 2) {
        return;
      }
      this.$refs.menu2.save(this.dates2);

      const newValues = this.dates2.map((date) => {
        const [year, month, day] = date.split("-");
        const formattedYear = year.substr(-2);
        return `${month}/${day}/${formattedYear}`;
      });

      this.dateRangeText2 = newValues.join(" - ");
      // this.getCMTFabricInfo();
      this.getSubmittedGarmentInfoForChart();
    },
  },
};
</script>

<style scoped lang="scss">
.pad-selector {
  padding-top: 14px !important;
}
.notice {
  border-left: #333 solid 8px;
}
.v-application .blue--text {
  color: #248bdc !important;
}

.v-data-table::v-deep {
  .v-data-footer {
    justify-content: flex-end;
  }
  .v-data-footer__select {
    display: none !important;
  }
  .v-data-table__wrapper {
    min-height: 248px;

    .highlightRow {
      color: var(--v-error-base);
      background: #fff6f6;
    }
    .highlightRow:hover {
      background: #fcefef !important;
    }
  }

  .note-text p {
    margin: 0;
  }
}
.v-input::v-deep .v-select__selection--comma {
  overflow: visible;
}
</style>
