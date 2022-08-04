<template>
  <v-card ref="options" flat>
    <!-- <v-divider></v-divider> -->
    <div class="scrollable">
      <v-card flat color="#F9F9F9">
        <v-card-title>Status</v-card-title>
        <v-card-text>
          Displays the manufacturer garments when placing new orders in the
          system.
        </v-card-text>
        <v-card-actions class="mx-3 py-0">
          <v-switch
            v-model="active"
            dense
            inset
            color="success"
            :label="true ? 'Active' : 'Inactive'"
            class="my-0"
          ></v-switch>
        </v-card-actions>
      </v-card>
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
        <v-scroll-x-transition>
          <div
            v-if="manufacturer.isAutomatic"
            :style="manufacturer.isAutomatic ? '' : 'opacity: .6'"
          >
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
        </v-scroll-x-transition>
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
    let { prefix, isAutomatic } = await this.getManufacturerPrefixes(
      this.manu.id
    );
    this.manufacturer.isAutomatic = isAutomatic;
    this.manufacturer.prefix = prefix;
  },
  methods: {
    async getManufacturerPrefixes(manuId) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/prefix/${this.storeId}/${manuId}`
        );

        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      return null;
    },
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
          message: `${this.manu.name} options saved`,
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
