<template>
  <div>
    <v-card ref="options" flat>
      <v-row class="pt-5 pb-7">
        <v-col class="col-md-5 pt-0">
          <v-card-title class="pt-0 pb-2">Archive</v-card-title>
          <v-card-text class="pt-0">
            Choose when garments are automatically moved out of processing and
            into the archive.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-0 pb-10">
            <div>
              Move shipped garments to archive after

              <div class="mt-3 d-flex align-top">
                <v-text-field
                  outlined
                  hint="0-30 Days"
                  persistent-hint
                  :value="20"
                  style="max-width: 120px"
                  suffix="days"
                  type="number"
                ></v-text-field>
                <!-- Vlad make the button disabled unless the number is changed. Disable again when user saves. -->
                <v-btn
                  color="primary"
                  elevation="0"
                  class="ml-2"
                  style="margin-top: 5px"
                >
                  Save
                </v-btn>
              </div>
            </div>
            <!-- Vlad we will do this next part at a later time -->
            <!-- <div class="mt-8">
              Move shipments to archive after

              <div class="mt-3 d-flex align-top">
                <v-text-field
                  outlined
                  hint="0-30 Days"
                  persistent-hint
                  :value="20"
                  style="max-width: 120px"
                  suffix="days"
                  type="number"
                ></v-text-field>
                <v-btn
                  color="primary"
                  elevation="0"
                  class="ml-2"
                  style="margin-top: 5px"
                >
                  Save
                </v-btn>
              </div>
            </div> -->
          </v-card-text>
        </v-col>
      </v-row>
      <!-- <v-divider class="ml-6"></v-divider> -->
      <!-- <v-row class="pt-5 pb-7">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Archive</v-card-title>
          <v-card-text class="pt-0">
            Choose when garments and shipments are automatically moved out of
            the process workflow and moved into the archive section.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pb-10">
            hi
            <div class="mt-8">
              <v-btn depressed> Save </v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row> -->
    </v-card>
  </div>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  name: "ManageGeneral",
  components: {},
  data() {
    return {};
  },
  created() {},
  computed: {},
  methods: {},
};
</script>

<style lang="scss" scoped></style>
