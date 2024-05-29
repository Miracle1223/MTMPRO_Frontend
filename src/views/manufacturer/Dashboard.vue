<template>
  <v-container class="px-0 pb-0" style="max-width: 1600px">
    <v-card flat>
      <v-card-title class="headline pb-8"> Dashboard </v-card-title>
      <v-card-text>
        <apexchart
          type="bar"
          :options="options"
          :series="series"
          :height="500"
        ></apexchart>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from "vuex";
import { orderStatuses, convertOrderStatus } from "@/utils/statusUtils";

export default {
  data() {
    return {
      isLoading: true,
      series: [],
      options: {
        colors: [
          "#1cfcb5",
          "#b1fc77",
          "#e3ff42",
          "#ffde59",
          "#ffa200",
          "#ed5900",
          "#ac0800",
        ],
        chart: {
          type: "bar",
          height: 500,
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
                position: "bottom",
                offsetX: -10,
                offsetY: 0,
              },
            },
          },
        ],
        plotOptions: {
          bar: {
            horizontal: false,
            borderRadiusApplication: "end",
            borderRadiusWhenStacked: "last", // 'all', 'last'
            dataLabels: {
              total: {
                enabled: true,
                style: {
                  fontSize: "13px",
                  fontWeight: 900,
                },
              },
            },
          },
        },
        xaxis: {
          categories: [],
        },
        legend: {
          position: "right",
          offsetY: 40,
        },
        fill: {
          opacity: 1,
        },
      },
    };
  },
  computed: {
    ...mapGetters(["portalId"]),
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
    initializeChart(data) {
      const vm = this;
      const series = [];
      const filteredStatuses = orderStatuses
        .map((item) => item.name)
        .filter((name) => name !== "Cancelled" && name !== "Shipped");

      const dateRanges = [5, 10, 20, 25, 30, Infinity];

      vm.options = {
        ...vm.options,
        xaxis: {
          ...vm.options.xaxis,
          categories: filteredStatuses,
        },
      };
      vm.series = dateRanges.map((range) => {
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
          range === Infinity ? "30+" : `${range - 4}-${range}`
        } Days`;
        return {
          name: rangeLabel,
          data: seriesData,
        };
      });
    },
    async fetchOrdersForChart() {
      const vm = this;
      try {
        vm.isLoading = true;
        const resp = await vm.$http.get(
          `/garment/portal/${parseInt(vm.portalId)}/chart`
        );
        const data = resp.data;

        this.initializeChart(data);
      } catch (error) {
        const obj = {
          message: `${error.response?.statusText || error}`,
          color: "error",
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
