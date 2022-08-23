<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="1000">
    <v-card>
      <v-card-title>Add Measurement to Link</v-card-title>
      <v-divider></v-divider>
      <v-card-text class="pt-0">
        <v-row>
          <v-col class="col-12 col-md-4 col-sm-4 pr-0">
            <div class="pt-4">
              <div class="headline mb-3">Manufacturer</div>
              <v-list
                style="width: 100%; max-height: 450px; overflow-y: auto"
                class="select-list custom-scroll pr-1"
              >
                <v-list-item-group v-model="curManuIndex">
                  <div v-for="manu in manufacturers" :key="manu.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                      class="ml-4"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ manu.showName }}
                        </v-list-item-title>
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
              <v-list
                style="width: 100%"
                class="select-list"
                v-if="!isNullish(curManuIndex)"
              >
                <v-list-item-group v-model="curGarmentTypeIndex">
                  <div v-for="form in curForms" :key="form.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                      class="ml-4"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ form.garmentType.name }}
                        </v-list-item-title>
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
                <v-list-item-group v-model="curFieldIndex">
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
import { isNullish } from "@/utils/utils";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      curManuIndex: null,
      curGarmentTypeIndex: null,
      curFieldIndex: null,
      forms: [],
      manufacturers: [],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    curForms() {
      if (this.isNullish(this.curManuIndex)) {
        return [];
      }
      const curManu = this.manufacturers[this.curManuIndex];
      if (!curManu) {
        return [];
      }
      return this.forms.filter((form) => {
        return form.manufacturer.id == curManu.id;
      });
    },
  },
  methods: {
    isNullish,
    open() {
      this.dialog = true;
      this.init();
      this.getManufacturers();
      this.fetchForms();
    },
    init() {
      this.forms = [];
      this.manufacturers = [];
      this.curManuIndex = null;
      this.curGarmentTypeIndex = null;
      this.curFieldIndex = null;
    },
    handleClickManufacturer() {},
    async fetchForms() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
        });
        vm.manufacturers = resp.data;
        vm.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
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
