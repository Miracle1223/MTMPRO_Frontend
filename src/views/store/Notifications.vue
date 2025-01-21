<template>
  <v-container class="pt-0">
    <v-row style="height: 100vh">
      <v-col class="col-md-4 text-right px-7 pt-10" style="background: #f9f9f9">
        <v-card outlined>
          <v-date-picker
            header-color="secondary"
            color="primary"
            full-width
            v-model="date"
            :allowed-dates="allowedDates"
            min="2022-05-11"
            max="2022-12-30"
          ></v-date-picker>
        </v-card>
      </v-col>
      <v-divider vertical></v-divider>
      <v-col class="col-md-8">
        <!-- <v-tabs class="mt-5">
  <v-tab>Due Dates</v-tab>
  <v-tab>Statuses</v-tab>
  <v-tab-item></v-tab-item>
  <v-tab-item></v-tab-item>
</v-tabs> -->

        <v-card flat>
          <!-- <v-card-title class=" headline pt-7 pb-7">
            Status Updates
          </v-card-title> -->

          <v-card-text class="pt-7">
            <div class="mb-2">
              <v-chip label small dark color="grey darken-3">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-calendar-alert
                </v-icon>
                Customer Need-By Date
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2">
                  mdi-calendar-today
                </v-icon>
                Due Today
              </v-chip>
            </div>
            <v-divider class="mb-2"></v-divider>
            <div class="mb-8">list of garments here</div>
            <div>
              <v-chip label small dark color="grey darken-3">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-airplane-clock
                </v-icon>
                Est Shipping Date
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2">
                  mdi-calendar-today
                </v-icon>
                Due Today
              </v-chip>
            </div>
            <v-divider class="mt-2 mb-2"></v-divider>
            <div class="mb-8">list of garments here</div>

            <div>
              <v-chip label small dark color="#d3a93e">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-clipboard-search-outline
                </v-icon>
                Ready for Review
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2">
                  mdi-timer-outline
                </v-icon>
                3 days
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>

            <div>
              <v-chip label small dark color="#507eab">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-content-cut
                </v-icon>
                In Production
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2">
                  mdi-timer-outline
                </v-icon>
                20 days
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>
            <div>
              <v-chip label small dark color="#723d5a">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-tag
                </v-icon>
                Alterations
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2">
                  mdi-calendar-today
                </v-icon>
                Due Today
              </v-chip>
              <v-icon class="mx-4" size="25" color="grey">
                mdi-arrow-right-thin
              </v-icon>
              <v-chip label small dark color="#99567a">
                <v-icon
                  size="16"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-tag-check
                </v-icon>
                Alterations Ready
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>
            <div>
              <v-chip label small dark color="#39417e">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-airplane
                </v-icon>
                Shipped from Mfr
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon size="16" left color="grey darken-2">
                  mdi-timer-outline
                </v-icon>
                4 days
              </v-chip>
              <v-icon class="mx-4" size="25" color="grey">
                mdi-arrow-right-thin
              </v-icon>
              <v-chip label small dark color="#705c94">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                >
                  mdi-package-variant
                </v-icon>
                Received at Store
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  export default {
    components: {},
    created() {},
    data() {
      return {
        date: '2022-09-23',
      };
    },
    computed: {},
    methods: {
      // allowedDates: (val) => parseInt(val.split("-")[2], 10) % 2 === 0,
    },
  };
</script>

<style scoped lang="scss">
  tbody tr {
    .hover-icon {
      opacity: 0;
      margin-top: 4px;
    }
    &:hover .hover-icon {
      opacity: 1;
    }
  }
</style>
