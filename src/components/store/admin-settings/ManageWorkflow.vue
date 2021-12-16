<template>
  <v-card flat>
    <v-card-text class="pb-8">
      <v-icon size="20" color="grey">mdi-information-outline</v-icon>
      Customize how garments move through your operational pipeline. Track where
      all of your garments are and move them from one status to another and
      append notes. Creates a historical record for each garment.
      <a href="https://my.mtmpro.com/support-site#/108" target="_blank"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
    </v-card-text>
    <v-card-text>
      <v-row>
        <v-col class="col-md-10">
          <v-list outlined class="py-0 rounded">
            <!-- v-for on list item -->
            <template>
              <v-list-item class="py-2">
                <v-list-item-content style="max-width: 40px">
                  <v-icon
                    size="26"
                    class="justify-start"
                    color="WorflowStatus.color"
                    >mdi-emoticon-cool</v-icon
                  >
                </v-list-item-content>
                <v-list-item-content>
                  <v-list-item-title>
                    Status name
                  </v-list-item-title>
                </v-list-item-content>
                <v-list-item-content>
                  <v-switch
                    label="Visible"
                    inset
                    dense
                    hide-details
                    v-model="visible"
                    class="ml-2 mt-0 pt-0"
                  ></v-switch>
                </v-list-item-content>
                <v-list-item-content>
                  <v-fade-transition>
                    <v-switch
                      v-show="visible"
                      label="Timer"
                      inset
                      dense
                      hide-details
                      v-model="timer"
                      class="ml-2 mt-0 pt-0"
                    ></v-switch>
                  </v-fade-transition>
                </v-list-item-content>
                <v-list-item-content class="justify-end pa-0">
                  <v-fade-transition>
                    <v-text-field
                      outlined
                      dense
                      hide-details
                      placeholder="0"
                      suffix="days"
                      style="max-width:120px"
                      v-show="visible && timer"
                    ></v-text-field>
                  </v-fade-transition>
                </v-list-item-content>
              </v-list-item>
              <!-- <v-divider 
                    v-if="index < items.length - 1"
                    :key="index"
                  ></v-divider> -->
            </template>
          </v-list>
        </v-col></v-row
      >
      <v-row
        ><v-col>
          <v-btn color="primary" dark>Save Workflow Settings</v-btn>
        </v-col></v-row
      >
    </v-card-text>
  </v-card>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  components: {},
  data() {
    return {
      visible: true,
      timer: false
    };
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {}
};
</script>
<style scoped lang="scss"></style>
