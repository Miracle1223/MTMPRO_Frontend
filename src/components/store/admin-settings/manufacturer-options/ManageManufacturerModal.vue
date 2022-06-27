<template>
  <v-dialog
    scrollable
    v-model="isOpen"
    :activator="activator"
    persistent
    max-width="600"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card ref="options">
      <v-card-title class="title large"
        >{{ manufacturer.name }} Options</v-card-title
      >
      <!-- <v-divider></v-divider> -->
      <div class="scrollable">
        <v-card-title class="title pb-3">Custom Display Name</v-card-title>
        <v-card-text class="pt-0">
          <div class="pb-5">
            Setting a custom display name will replace the name '{{
              manufacturer.name
            }}' everywhere in MTMPRO.
          </div>
          <v-text-field
            dense
            v-model="displayName"
            label="Display Name"
            outlined
            style="width: 50%"
          ></v-text-field>
        </v-card-text>
        <!-- Garment Numbers -->
        <v-card-title class="title pt-0 pb-3"
          >Automatic Garment Numbers</v-card-title
        >
        <v-card-text class="pt-0">
          <div class="pb-0">
            MTMPRO can automatically generate a unique garment number for each
            new {{ manufacturer.name }} garment. Garment numbers can be edited
            after they are generated.
          </div>
          <v-radio-group
            dense
            hide-details
            class="pt-0"
            v-model="manufacturer.isAutomatic"
          >
            <v-radio
              :value="false"
              label="Leave garment numbers blank and edit manually"
              color="black"
            >
            </v-radio>
            <v-radio
              :value="true"
              label="Automatically generate a garment number for each new garment"
              color="black"
            >
            </v-radio>
          </v-radio-group>
          <v-scroll-x-transition>
            <div
              v-if="manufacturer.isAutomatic"
              :style="manufacturer.isAutomatic ? '' : 'opacity: .6'"
            >
              <div class="pt-4 pb-5">
                Add a custom prefix to your garment numbers. For example, a
                prefix of ABC will create a garment number of ABC-xxxx-x
              </div>
              <v-text-field
                v-if="manufacturer.isAutomatic"
                dense
                label="Garment Number Prefix"
                outlined
                style="width: 50%"
                v-model="manufacturer.prefix"
                hide-details
              >
              </v-text-field>
              <v-text-field
                v-else
                dense
                label="Garment Number Prefix"
                outlined
                style="width: 50%"
                hide-details
                disabled
              >
              </v-text-field>
            </div>
          </v-scroll-x-transition>
        </v-card-text>

        <!-- ShowManuCode Option -->
        <v-card-title class="title pt-8 pb-3"
          >Show Manufacturer Codes</v-card-title
        >
        <div class="d-flex pr-7">
          <div class="d-inline-block">
            <v-card-text class="pt-0">
              <div class="pb-0">
                Showing manufacturer codes will display the code below each
                option when styling a garment.
              </div>
              <v-switch
                inset
                class="mt-5"
                color="black"
                dense
                v-model="manufacturer.showManuCode"
                :true-value="true"
                :false-value="false"
                label="Show manufacturer codes when selecting options"
              ></v-switch>
            </v-card-text>
          </div>
          <div class="d-inline-block mt-n10 mb-5">
            <v-card-text class="pa-0 pb-1 grey--text">Example</v-card-text>
            <v-card elevation="5" height="190" width="160">
              <img
                :src="require('../../../../assets/imgs/manfcodes_example.png')"
                height="180"
              />
            </v-card>
          </div>
        </div>
      </div>

      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn elevation="0" color="primary px-4" @click="saveDisplayName">
          Save Options
        </v-btn>
        <v-btn text @click="close()"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
export default {
  props: {
    activator: String,
  },
  data() {
    return {
      rules: formInputRules,
      isOpen: false,
      manufacturer: {
        isAutomatic: true,
        prefix: "",
        showManuCode: false,
      },
      displayName: "",
      autoNumber: false,
    };
  },
  methods: {
    open(param) {
      Object.keys(param).forEach((key) => {
        this.manufacturer[key] = param[key];
      });
      if (param.showName !== param.name) {
        this.displayName = param.showName;
      }
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
      this.displayName = "";
    },
    async saveDisplayName() {
      try {
        if (
          !this.displayName &&
          this.manufacturer.showName !== this.manufacturer.name
        ) {
          let deleteID;
          if (this.manufacturer.displayName.length) {
            this.manufacturer.displayName.forEach((el) => {
              if (el.displayName === this.manufacturer.showName) {
                deleteID = el.id;
              }
            });
          }
          await this.$http.delete(
            `/manufacturers/displayName/${this.storeId}/${deleteID}`
          );
        } else if (
          this.displayName &&
          this.displayName !== this.manufacturer.showName
        ) {
          const payload = {
            displayName: this.displayName,
            storeId: this.storeId,
            manuId: this.manufacturer.id,
          };
          await this.$http.put("/manufacturers", payload);
        }

        await this.updateManufacturer();

        const obj = {
          message: `${this.manufacturer.name} options saved`,
          color: "success",
        };
        this.$emit("updateData");
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
    },
    updateManufacturer() {
      const payload = {
        isAutomatic: this.manufacturer.isAutomatic,
        prefix: this.manufacturer.prefix,
        showManuCode: this.manufacturer.showManuCode,
        storeId: this.storeId,
      };
      return this.$http.put(
        "/manufacturers/update/" + this.manufacturer.id,
        payload
      );
    },
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>

<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
