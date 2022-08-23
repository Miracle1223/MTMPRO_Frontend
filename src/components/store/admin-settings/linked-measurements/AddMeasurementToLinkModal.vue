<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="1000">
    <v-card>
      <v-card-title>Add Measurement to Link</v-card-title>
      <v-divider></v-divider>
      <v-card-text class="pt-0">
        <v-row>
          <v-col class="col-12 col-md-4 col-sm-4">
            <div class="pt-4 pr-1">
              <div class="headline mb-3">Manufacturer</div>
              <v-list style="width: 100%" class="select-list">
                <v-list-item-group v-model="curManuIndex">
                  <div v-for="n in 5" :key="n">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                      class="ml-4"
                    >
                      <v-list-item-content>
                        <v-list-item-title>ABCD</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <v-col class="col-12 col-md-4 col-sm-4 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div class="pt-4 pl-4 pr-1" style="width: 100%">
              <div class="headline mb-3">Garment Type</div>
              <v-list style="width: 100%" class="select-list">
                <v-list-item-group v-model="curManuIndex">
                  <div v-for="n in 5" :key="n">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                      class="ml-4"
                    >
                      <v-list-item-content>
                        <v-list-item-title>ABCD</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <v-col class="col-12 col-md-4 col-sm-4 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div class="pt-4 pl-4 pr-1" style="width: 100%">
              <div class="headline mb-3">Field</div>
              <v-list style="width: 100%" class="select-list">
                <v-list-item-group v-model="curManuIndex">
                  <div v-for="n in 5" :key="n">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                      class="ml-4"
                    >
                      <v-list-item-content>
                        <v-list-item-title>ABCD</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed>Add Measurement</v-btn>
        <v-btn depressed @click="dialog = false">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      option: "measurements",
      dataforTable: [
        {
          name: "Balfour",
          garmentName: "Jacket",
          fieldName: "Sleeve",
        },
      ],
      headersForMeasurement: [
        { text: "Manufacturer", value: "name", width: "40%" },
        { text: "Garment", value: "garmentName", width: "30%" },
        { text: "Field Name", value: "fieldName", width: "30%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      headersForOption: [
        { text: "Manufacturer", value: "name", width: "40%" },
        { text: "Garment", value: "garmentName", width: "20%" },
        { text: "Field", value: "fieldName", width: "20%" },
        { text: "Option", value: "optionName", width: "20%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      linkName: "",
      curManuIndex: -1,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    headers() {
      return this.option == "options"
        ? this.headersForOption
        : this.headersForMeasurement;
    },
  },
  methods: {
    open() {
      this.dialog = true;
    },
    handleClickManufacturer() {},
  },
};
</script>
<style scoped lang="scss">
.select-list::v-deep {
  .v-list-item {
    border-radius: 3px !important;
    &::before {
      border-radius: 3px !important;
    }
  }
  i {
    color: #bdbdbd;
  }
  .selected {
    background: $highlight-background-color !important;
    // border-left: 6px solid var(--v-primary-base);
    outline: thin solid var(--v-primary-base);

    &::before {
      background: transparent !important;
      opacity: 0 !important;
    }
    i {
      opacity: 0.8 !important;
      color: #000;
    }
  }
}
</style>
