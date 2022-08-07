<template>
  <v-card ref="options" flat>
    <!-- <v-divider></v-divider> -->
    <div class="scrollable">
      <v-card-title class="title pt-7 pb-2">Status</v-card-title>
      <v-card-text class="pb-8">
        <div>
          An Active status will display the manufacturer when creating new
          orders.
        </div>
        <v-switch
          v-model="active"
          dense
          inset
          color="success"
          :label="true ? 'Active' : 'Inactive'"
          class="pt-0"
          hide-details
        ></v-switch>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-title class="title pt-8 pb-2">Custom Name</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-5">
          Setting a custom display name will replace the name '{{
            manufacturer.name
          }}' everywhere in MTMPRO.
        </div>
        <div class="d-flex align-center pt-2 pb-7">
          <v-text-field
            v-model="displayName"
            label="Display Name"
            outlined
            style="max-width: 350px"
            hide-details
          ></v-text-field>
          <v-btn depressed class="ml-3" @click="saveDisplayName()">Save</v-btn>
        </div>
      </v-card-text>
      <v-divider></v-divider>
      <!-- Garment Numbers -->
      <v-card-title class="title pt-8 pb-2"
        >Automatic Garment Numbering</v-card-title
      >
      <v-card-text class="pt-0">
        <div class="pb-0">
          MTMPRO can automatically generate a unique garment number for each new
          {{ manufacturer.name }} garment. Garment numbers can be edited after
          they are generated.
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
        <div
          v-if="manufacturer.isAutomatic"
          :style="manufacturer.isAutomatic ? '' : 'opacity: .6'"
          class="ml-9"
        >
          <v-card-subtitle class="caps">Number Prefix</v-card-subtitle>
          <div class="pt-4 pb-5">
            Add a custom prefix to your garment numbers. For example, a prefix
            of ABC will create a garment number of ABC-xxxx-x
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
      </v-card-text>
    </div>

    <v-card-actions class="pb-5">
      <v-btn
        elevation="0"
        color="primary px-4 mx-4"
        @click="updateManufacturer"
      >
        Save
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  props: {
    activator: String,
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      manufacturer: {
        isAutomatic: true,
        prefix: "",
        // showManuCode: false,
      },
      displayName: "",
      autoNumber: false,
      active: false,
    };
  },
  async mounted() {
    this.active = this.manu.active;
    this.displayName = this.manu.showName;
    this.manufacturer.isAutomatic = this.manu.isAutomatic;
    this.manufacturer.prefix = this.manu.prefix;
  },
  methods: {
    close() {
      this.displayName = "";
    },
    async saveDisplayName() {
      try {
        if (!this.displayName && this.manu.showName !== this.manu.name) {
          let deleteID;
          if (this.manu.displayName.length) {
            this.manu.displayName.forEach((el) => {
              if (el.displayName === this.manu.showName) {
                deleteID = el.id;
              }
            });
          }
          await this.$http.delete(
            `/manufacturers/displayName/${this.storeId}/${deleteID}`
          );
        } else if (
          this.displayName &&
          this.displayName !== this.manu.showName
        ) {
          const payload = {
            displayName: this.displayName,
            storeId: this.storeId,
            manuId: this.manu.id,
          };
          await this.$http.put("/manufacturers", payload);
        }

        const obj = {
          message: `${this.manu.name} settings updated`,
          color: "success",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async updateManufacturer() {
      const vm = this;
      try {
        await vm.saveDisplayName();
        await vm.updateManufacturerShow();
        const payload = {
          isAutomatic: vm.manufacturer.isAutomatic,
          prefix: vm.manufacturer.prefix,
          // showManuCode: this.manu.showManuCode,
          storeId: vm.storeId,
        };
        return vm.$http.put("/manufacturers/update/" + vm.manu.id, payload);
      } catch {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updateManufacturerShow() {
      const vm = this;

      try {
        const manuId = vm.manu.id;
        await this.$http.post(`/manufacturers/show/${vm.storeId}/${manuId}`, {
          isShow: vm.active,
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
