<template>
  <v-card flat>
    <v-card-title class="pb-2">Account Billing</v-card-title>
    <v-card-text>
      <v-card>
        <v-card-title>Plan Details</v-card-title>
        <v-card-text>
          <v-list class="list-table" width="400">
            <v-list-item>
              <v-list-item-content>
                <b>Plan</b>
              </v-list-item-content>
              <v-list-item-content>Business</v-list-item-content>
            </v-list-item>
            <v-list-item>
              <v-list-item-content>
                <b>Paid Seats</b>
              </v-list-item-content>
              <v-list-item-content>{{ permittedUsers }}</v-list-item-content>
            </v-list-item>
            <v-list-item>
              <v-list-item-content>
                <b>Multi-Location</b>
              </v-list-item-content>
              <v-list-item-content>
                {{ isMultiStoreEnabled }}
              </v-list-item-content>
            </v-list-item>
            <v-list-item>
              <v-list-item-content>
                <div><b>Paid Locations</b></div>
                <div>If multi-location enabled</div>
              </v-list-item-content>
              <v-list-item-content>
                {{ permittedLocations }}
              </v-list-item-content>
            </v-list-item>
            <v-list-item>
              <v-list-item-content>
                <b>Fabric Add-On</b>
              </v-list-item-content>
              <v-list-item-content>
                Included with plan / Enabled
              </v-list-item-content>
            </v-list-item>
            <v-list-item>
              <v-list-item-content>
                <b>Active Customers</b>
              </v-list-item-content>
              <v-list-item-content>
                {{ activeUsersCount }}/{{ totalUsersCount }}
              </v-list-item-content>
            </v-list-item>
          </v-list>

          <v-card flat color="#f9f9f9" width="400">
            <v-card-text>
              <h3>Total: $375</h3>
              <div>Next billing date on [date formatted]</div>
            </v-card-text>
          </v-card>
        </v-card-text>
        <v-card-actions>
          <v-btn class="primary">Update Subscription</v-btn>
        </v-card-actions>
      </v-card>
      <v-card>
        <v-card-title>Billing Contact</v-card-title>
        <v-card-text>
          <div>Billing Contact</div>
          <div>Email Address</div>
        </v-card-text>
        <v-card-actions>
          <v-btn class="primary">Update Subscription</v-btn>
        </v-card-actions>
      </v-card>
      <v-card>
        <v-card-title>Payment Methods</v-card-title>
        <v-card-text>
          <div>secured by stripe</div>
          <v-row>
            <v-col cols="12" md="4">
              <v-card flat style="height: 100px; background-color: black">
                Add card
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <v-card flat style="height: 100px; border: 2px dashed grey">
                Add card
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
      <v-card>
        <v-card-title>Billing History</v-card-title>
        <v-card-text>
          <v-list>
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title>Invoice #001</v-list-item-title>
                <v-list-item-subtitle>Date: 01/01/2024</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-content class="text-right">
                <v-list-item-title>$125.00</v-list-item-title>
                <v-list-item-subtitle>Status: Paid</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-action>
                <v-btn text small>Download</v-btn>
              </v-list-action>
            </v-list-item>
          </v-list>
        </v-card-text>
      </v-card>
    </v-card-text>
    <!-- <v-card-text>
      <div class="text-body-2 mb-1">
        Total number of seats. {{ permittedUsers }}
      </div>
      <div class="text-body-2 mb-1">
        Total number of available seats. {{ remainUsers }}
      </div>
      <div class="text-body-2 mb-1">
        Total number of active users. {{ users.length }}
      </div>
      <div class="text-body-2">
        Total number of locations.
        <span v-if="isMultiStoreEnabled">
          {{ permittedLocations }}
        </span>
        <span v-else class="grey--text">Not enabled</span>
      </div>
    </v-card-text> -->
    <v-card-text>
      <!-- Header -->
      <div class="d-flex justify-space-between body-2 mb-1 mt-6">
        <span>Usage Distribution</span>
        <span>{{ totalUsersCount }} / {{ billingTier }}</span>
      </div>

      <!-- Apex Chart -->
      <apexchart
        type="bar"
        height="100"
        :options="chartOptions"
        :series="series"
      />

      <!-- Legend -->
      <div class="mt-4">
        <div class="d-flex align-center mb-2">
          <div class="legend active mr-2"></div>
          <div>Active Customers {{ activeUsersCount }}</div>
          <div>Total Customers {{ totalUsersCount }}</div>
        </div>
        <div class="d-flex align-center mb-2">
          <div class="legend inactive mr-2"></div>
          Inactive Customers ({{ inActiveUsersCount }})
        </div>
        <div class="d-flex align-center">
          <div class="legend free mr-2"></div>
          Left ({{ freeCount }})
        </div>
      </div>
    </v-card-text>
    <v-card-text class="pt-0">
      <p>
        Please contact support to make changes to your subscription plan and
        billing.
      </p>
      <p>
        Email us at
        <a href="mailto:info@mtmpro.com">info@mtmpro.com</a>
        or call +1 571-500-2764.
      </p>
      <!-- <div>
        <v-btn
          elevation="1"
          @click="
            launchPortal(
              'https://billing.mtmpro.com/p/login/14keYce073Y8de8cMM'
            )
          "
        >
          Continue
          <v-icon right dark size="16">mdi-open-in-new</v-icon>
        </v-btn>
      </div> -->
    </v-card-text>
  </v-card>
</template>

<script>
  import { mapGetters } from 'vuex';

  export default {
    data() {
      return {
        users: [],
        activeUsersCount: 0,
        inActiveUsersCount: 0,
        totalUsersCount: 0,
      };
    },
    mounted() {
      this.getStoreUsers();
      this.getBarData();
    },
    computed: {
      ...mapGetters(['storeId', 'store', 'isMultiStoreEnabled']),
      permittedUsers() {
        return this.store?.permittedUsers || 0;
      },
      permittedLocations() {
        return this.store?.permittedLocations || 0;
      },
      billingTier() {
        const total = this.totalUsersCount || 0;
        return total === 0 ? 1000 : Math.ceil(total / 1000) * 1000;
      },

      freeCount() {
        return this.billingTier - this.totalUsersCount;
      },

      series() {
        return [
          {
            name: 'Active',
            data: [this.activeUsersCount],
          },
          {
            name: 'Inactive',
            data: [this.inActiveUsersCount],
          },
          {
            name: 'Left',
            data: [this.freeCount],
          },
        ];
      },

      chartOptions() {
        return {
          chart: {
            stacked: true,
            stackType: 'normal',
            toolbar: { show: true },
          },

          plotOptions: {
            bar: {
              horizontal: true,
              barHeight: '70%',
              dataLabels: {
                position: 'center',
              },
            },
          },

          xaxis: {
            max: this.billingTier,
            labels: { show: false },
            axisBorder: { show: false },
            axisTicks: { show: false },
          },

          yaxis: { show: false },

          grid: { show: false },

          legend: { show: false },

          tooltip: {
            x: {
              show: false,
            },
            y: {
              formatter: (val) => `${val} customers`,
            },
          },

          colors: ['#1bd902', '#a14040', '#a69797'],

          fill: {
            type: 'solid',
          },

          stroke: {
            width: 1,
            colors: ['#333'],
          },

          dataLabels: {
            enabled: true,
            formatter: (val) => (val > 0 ? val : ''),
            style: {
              colors: ['#fff'],
              fontSize: '12px',
              fontWeight: 600,
            },
          },
        };
      },
    },
    methods: {
      launchPortal(url) {
        window.open(url, '_blank', 'noreferrer');
        this.close();
      },
      async getBarData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/customers/users/${vm.storeId}`);
          vm.activeUsersCount = resp.data.active;
          vm.inActiveUsersCount = resp.data.inactive;
          vm.totalUsersCount = resp.data.total;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/users/${vm.storeId}?includeDisabledUsers=true`
          );
          let filteredData = [];

          resp.data.forEach((el) => {
            let obj = {};
            obj['name'] =
              el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
            obj['firstName'] = el.user_metadata.firstName;
            obj['lastName'] = el.user_metadata.lastName;
            obj['email'] = el.email;
            obj['id'] = el.user_id;
            obj['avatar'] = el.picture;
            obj['noAvatar'] = el.user_metadata.firstName
              .substring(0, 2)
              .toUpperCase();
            obj['type'] = '';
            if (
              el.app_metadata.roles &&
              (el.app_metadata.roles[0] === 'mtmproStoreAdmin' ||
                el.app_metadata.roles[0] === 'mtmproGlobalAdmin')
            ) {
              obj.type = 'Admin';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreOwner'
            ) {
              obj.type = 'Owner';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreUser'
            ) {
              obj.type = 'Associate';
            } else {
              obj.type = 'Other';
            }
            obj['isActive'] =
              obj.type !== 'Associate' ? true : el.isActive ? true : false;
            obj.isOrderSubmission = el.isOrderSubmission;
            obj.hasFullAccess = el.hasFullAccess;
            obj.blocked = el.blocked ? true : false;
            filteredData.push(obj);
          });

          vm.users = filteredData.filter((el) => !el.blocked);
          vm.diabledUsers = filteredData.filter((el) => el.blocked);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped>
  /* Main Bar Container */
  .legend {
    width: 22px;
    height: 14px;
    border: 1px solid #333;
  }

  .legend.active {
    background: #1bd902;
  }

  .legend.inactive {
    background: #a14040;
  }

  .legend.free {
    background: #a69797;
  }
</style>
