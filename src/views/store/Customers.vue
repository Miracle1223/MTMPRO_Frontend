<template>
  <v-container>
    <v-row>
      <v-expansion-panels accordion multiple hover>
        <template v-for="cust in customers">
          <v-expansion-panel :key="cust.id">
            <v-expansion-panel-header v-slot="{ open }">
              <v-row no-gutters>
                <v-col cols="4" class="d-flex align-center title"
                  >{{ cust.firstName }}
                  {{ cust.middleName }}
                  {{ cust.lastName }}</v-col
                >
                <v-col cols="8" class="text--secondary">
                  <v-fade-transition leave-absolute>
                    <v-row no-gutters>
                      <v-btn
                        :to="'/customers/' + cust.id"
                        small
                        depressed
                        color="primary"
                        >View</v-btn
                      >
                    </v-row>
                    <span v-if="open"></span>
                    <!-- <v-row
                      v-else
                      no-gutters
                      style="width: 100%"
                    >
                      <v-col cols="6">Num Orders 0</v-col>
                    </v-row> -->
                  </v-fade-transition>
                </v-col>
              </v-row>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-row>
                <v-col cols="4">
                  <v-card flat outlined>
                    <div class="d-flex">
                      <v-icon size="50" dark color="grey" class="ml-3"
                        >mdi-account-box-outline</v-icon
                      >
                      <div>
                        <v-card-title>Customer Info</v-card-title>
                        <v-card-subtitle>
                          Phone: {{ cust.phonePrimary }}
                        </v-card-subtitle>
                      </div>
                    </div>
                  </v-card>
                </v-col>
              </v-row>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </template>
      </v-expansion-panels>
    </v-row>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
export default {
  async created() {
    const vm = this;
    vm.setLoading(true);
    const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
    if (resp.status === 200) {
      vm.customers = resp.data;
    }

    vm.setLoading(false);
  },
  data() {
    return {
      customers: []
    };
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    ...mapActions(["setLoading"]),
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
    }
  }
};
</script>

<style scoped lang="scss"></style>
