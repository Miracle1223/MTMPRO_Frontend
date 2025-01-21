<template>
  <v-container class="pt-4 pb-8">
    <!-- <v-card-title class="headline pb-8"> Dashboard </v-card-title> -->

    <v-row>
      <v-col cols="12" md="6">
        <v-card outlined>
          <v-card-title>
            Garment Time in Status
            <v-tooltip bottom max-width="200">
              <template v-slot:activator="{ on }">
                <v-icon
                  size="15"
                  color="grey"
                  class="ml-2"
                  style="margin-top: 3px"
                  v-on="on"
                >
                  mdi-information-outline
                </v-icon>
              </template>
              <span>
                Shows how long garments have been in each status by quantity and
                color coded by duration
              </span>
            </v-tooltip>
          </v-card-title>
          <v-card-text class="pt-0 px-0">
            <apexchart
              type="bar"
              :options="mainChartOptions"
              :series="mainChartSeries"
              :height="400"
            ></apexchart>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card outlined>
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title>
                Volume by Retailer
                <v-tooltip bottom max-width="200">
                  <template v-slot:activator="{ on }">
                    <v-icon
                      size="15"
                      color="grey"
                      class="ml-2"
                      style="margin-top: 3px"
                      v-on="on"
                    >
                      mdi-information-outline
                    </v-icon>
                  </template>
                  <span>Shows total volume each month by retail account</span>
                </v-tooltip>
              </v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                solo
                flat
                dense
                v-model="retailerChartRange"
                item-text="text"
                item-value="value"
                :items="retailerChartRanges"
                hide-details
                class="pad-selector pr-3 pl-6"
              ></v-select>
            </v-col>
          </v-row>
          <v-card-text class="pt-0 px-0">
            <apexchart
              type="bar"
              :options="retailerChartOptions"
              :series="retailerChartSeries"
              :height="500"
            ></apexchart>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card outlined>
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title>
                Product Mix
                <v-tooltip bottom max-width="200">
                  <template v-slot:activator="{ on }">
                    <v-icon
                      size="15"
                      color="grey"
                      class="ml-2"
                      style="margin-top: 3px"
                      v-on="on"
                    >
                      mdi-information-outline
                    </v-icon>
                  </template>
                  <span>
                    Shows total volume for the selected time span by garment
                    type
                  </span>
                </v-tooltip>
              </v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                solo
                flat
                dense
                v-model="garmentChartRange"
                item-text="text"
                item-value="value"
                :items="garmentChartRanges"
                hide-details
                class="pad-selector pr-3 pl-6"
              ></v-select>
            </v-col>
          </v-row>
          <v-card-text class="pt-0 px-0">
            <template v-if="garmentChartSeries.length">
              <apexchart
                type="pie"
                :options="garmentChartOptions"
                :series="garmentChartSeries"
              ></apexchart>
            </template>
            <template v-else>
              <v-card-text class="text-center" style="height: 400px">
                No data available
              </v-card-text>
            </template>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { orderStatuses, convertOrderStatus } from '@/utils/statusUtils';
  import moment from 'moment';

  export default {
    data() {
      return {
        isLoading: true,
        retailerChartRange: 'last-6',
        retailerChartRanges: [
          { text: 'Last 6 Months', value: 'last-6' },
          { text: 'Current Year', value: 'this-year' },
          { text: 'Last Year', value: 'last-year' },
        ],
        garmentChartRange: 'last-30-days',
        garmentChartRanges: [
          { text: 'Last 30 Days', value: 'last-30-days' },
          { text: 'Last 6 Months', value: 'last-6-months' },
          { text: 'Current Year', value: 'this-year' },
          { text: 'Last Year', value: 'last-year' },
        ],
        mainChartSeries: [],
        mainChartOptions: {},
        retailerChartSeries: [],
        retailerChartOptions: {},
        garmentChartSeries: [],
        garmentChartOptions: {},
        data: [],
        customColors: [
          '#ac0800',
          '#ed5900',
          '#ffa200',
          '#ffde59',
          '#e3ff42',
          '#b1fc77',
          '#1cfcb5',
        ],
        commonOptions: {
          chart: {
            type: 'bar',
            height: 400,
            stacked: true,
            toolbar: {
              show: true,
            },
            zoom: {
              enabled: true,
            },
          },
          responsive: [
            {
              breakpoint: 480,
              options: {
                legend: {
                  position: 'bottom',
                  offsetX: -10,
                  offsetY: 0,
                },
              },
            },
          ],
          plotOptions: {
            bar: {
              horizontal: false,
              borderRadiusApplication: 'end',
              borderRadiusWhenStacked: 'last', // 'all', 'last'
              dataLabels: {
                total: {
                  enabled: true,
                  style: {
                    fontSize: '13px',
                    fontWeight: 900,
                  },
                },
              },
            },
          },
          xaxis: {
            categories: [],
          },
          yaxis: {
            labels: {
              formatter: function (value) {
                if (Math.ceil(value) === Number(value)) return Math.ceil(value);
                return '';
              },
            },
          },
          legend: {
            position: 'right',
            offsetY: 40,
            showForSingleSeries: true,
          },
          fill: {
            opacity: 1,
          },
        },
        pieChartOptions: {
          chart: {
            height: 400,
            type: 'pie',
          },
          labels: [],
          responsive: [
            {
              breakpoint: 480,
              options: {
                chart: {
                  width: 200,
                },
                legend: {
                  position: 'bottom',
                },
              },
            },
          ],
        },
      };
    },
    computed: {
      ...mapGetters(['portalId']),
    },
    watch: {
      retailerChartRange() {
        this.initializeRetailerChart();
      },
      garmentChartRange() {
        this.initializeGarmentChart();
      },
    },
    methods: {
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      getMonths() {
        let months = [];
        switch (this.retailerChartRange) {
          case 'last-6':
            for (let i = 5; i >= 0; i--) {
              const month = moment().subtract(i, 'months');
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
          case 'this-year':
            for (let i = 0; i <= moment().month(); i++) {
              const month = moment().month(i);
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
          case 'last-year':
            for (let i = 0; i < 12; i++) {
              const month = moment().subtract(1, 'years').month(i);
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
        }

        return months;
      },
      getGarmentChartFromDate() {
        let fromDate,
          toDate = moment();

        switch (this.garmentChartRange) {
          case 'last-30-days':
            fromDate = moment().subtract(30, 'days');
            break;
          case 'last-6-months':
            fromDate = moment().subtract(6, 'months');
            break;
          case 'this-year':
            fromDate = moment().startOf('year');
            break;
          case 'last-year':
            fromDate = moment().subtract(1, 'years').startOf('year');
            toDate = moment().subtract(1, 'years').endOf('year');
            break;
          default:
            fromDate = moment();
            break;
        }

        return { fromDate, toDate };
      },
      initializeMainChart() {
        const vm = this;
        const data = vm.data;

        const filteredStatuses = orderStatuses
          .map((item) => item.name)
          .filter((name) => name !== 'Cancelled' && name !== 'Shipped');

        const dateRanges = [Infinity, 30, 25, 20, 15, 10, 5];

        vm.mainChartOptions = {
          ...vm.commonOptions,
          colors: vm.customColors,
          xaxis: {
            ...vm.commonOptions.xaxis,
            categories: filteredStatuses,
          },
        };
        vm.mainChartSeries = dateRanges.map((range) => {
          const filteredData = data.filter((item) => {
            const diffDate = this.diffDate(item.status_time);
            const min = range === Infinity ? 30 : range === 5 ? 0 : range - 4;
            return diffDate <= range && diffDate >= min;
          });
          const seriesData = filteredStatuses.map((status) => {
            const filteredStatusData = filteredData.filter(
              (item) => item.statusWorkflow === convertOrderStatus(status)
            );
            return filteredStatusData.length;
          });
          const rangeLabel = `${
            range === Infinity ? '30+' : `${range - 4}-${range}`
          } Days`;
          return {
            name: rangeLabel,
            data: seriesData,
          };
        });
      },
      initializeRetailerChart() {
        const vm = this;
        const data = vm.data;

        const months = this.getMonths();
        const monthStart = moment(months[0].value).startOf('month');
        const monthEnd = moment(months[months.length - 1].value).endOf('month');

        const filteredData = data.filter((item) => {
          const statusTime = moment(item.dateSubmitted);
          return (
            item.statusWorkflow !== 'Cancelled' &&
            statusTime.isBetween(monthStart, monthEnd)
          );
        });
        const filteredRetailers = filteredData.map((item) => item.storeName);
        const retailers = [...new Set(filteredRetailers)];

        vm.retailerChartOptions = {
          ...vm.commonOptions,
          xaxis: {
            ...vm.commonOptions.xaxis,
            categories: months.map((itm) => itm.label),
          },
        };
        vm.retailerChartSeries = retailers.map((retailer) => {
          const seriesData = months.map((month) => {
            const monthStart = moment(month.value).startOf('month');
            const monthEnd = moment(month.value).endOf('month');

            const retailersInMonth = data.filter((item) => {
              const statusTime = moment(item.dateSubmitted);
              return (
                item.statusWorkflow !== 'Cancelled' &&
                statusTime.isBetween(monthStart, monthEnd) &&
                item.storeName === retailer
              );
            });

            return retailersInMonth.length;
          });
          return {
            name: retailer,
            data: seriesData,
          };
        });
      },
      initializeGarmentChart() {
        const vm = this;
        const data = vm.data;
        const { fromDate, toDate } = this.getGarmentChartFromDate();

        const filteredData = data.filter(
          (item) =>
            item.statusWorkflow !== 'Cancelled' &&
            moment(item.dateSubmitted).isAfter(fromDate) &&
            moment(item.dateSubmitted).isBefore(toDate)
        );
        const garmentTypes = [
          ...new Set(
            filteredData.map(
              (item) => item.garmentTypeName || item.compositeGarmentTypeName
            )
          ),
        ];

        vm.garmentChartOptions = {
          ...vm.pieChartOptions,
          labels: garmentTypes,
        };
        vm.garmentChartSeries = garmentTypes.map((type) => {
          const filteredGarments = filteredData.filter(
            (item) =>
              item.garmentTypeName === type ||
              item.compositeGarmentTypeName === type
          );
          return filteredGarments.length;
        });
      },
      async fetchOrdersForChart() {
        const vm = this;
        try {
          vm.isLoading = true;
          const resp = await vm.$http.get(
            `/garment/portal/${parseInt(vm.portalId)}/chart`
          );
          this.data = resp.data;
          this.initializeMainChart();
          this.initializeRetailerChart();
          this.initializeGarmentChart();
        } catch (error) {
          const obj = {
            message: `${error.response?.statusText || error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.isLoading = false;
      },
    },
    mounted() {
      this.fetchOrdersForChart();
    },
  };
</script>
<style lang="scss" scoped>
  .pad-selector {
    padding-top: 14px !important;
  }
</style>
