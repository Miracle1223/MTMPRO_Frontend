<template>
  <v-container>
    <v-row>
      <v-expansion-panels accordion multiple>
        <template v-for="cust in customers">
          <v-expansion-panel :key="cust.id">
            <v-expansion-panel-header v-slot="{ open }">
              <v-row no-gutters>
                <v-col cols="4"
                  >{{ cust.firstName }} {{ cust.middleName }}
                  {{ cust.lastName }}</v-col
                >
                <v-col cols="8" class="text--secondary">
                  <v-fade-transition leave-absolute>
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
              <v-row justify="space-around" no-gutters>
                content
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
    this.setLoading(true);
    const resp = await this.$http.get(`/customers?storeId=${this.storeId}`);
    if (resp.status === 200) {
      this.customers = resp.data;
    }
    this.setLoading(false);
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
