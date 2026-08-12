<template>
  <v-dialog v-model="isOpen" persistent max-width="400">
    <v-card class="pa-1">
      <v-card-title>Duplicate Garment</v-card-title>
      <v-card-text class="pt-0">
        <v-row no-gutters>
          <v-col v-if="garment.form.compositeGarmentType" cols="12" sm="6">
            <v-radio-group
              v-model="garmentTypeId"
              dense
              hide-details
              class="mt-0 ml-n1"
            >
              <v-radio
                v-for="garmentType in garmentTypes"
                :key="garmentType.gId"
                :label="garmentType.name + (garmentType.gId > 1 ? ' Only' : '')"
                :value="garmentType.gId"
              ></v-radio>
            </v-radio-group>
          </v-col>
          <v-col cols="12" sm="6">
            <v-radio-group
              v-model="isDifferentFabric"
              dense
              hide-details
              class="mt-0 ml-n1"
            >
              <v-radio
                tabindex="1"
                label="Different Fabric"
                :value="true"
              ></v-radio>
              <v-radio
                tabindex="2"
                label="Same Fabric"
                :value="false"
              ></v-radio>
            </v-radio-group>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text class="mt-2 py-0">
        <div class="mb-1">Quantity</div>
        <div class="d-flex align-center justify-center border py-3">
          <v-btn
            icon
            @click="selectedItems > 0 ? selectedItems-- : null"
            :disabled="disableMinusButton"
          >
            <v-icon>mdi-minus</v-icon>
          </v-btn>
          <v-btn
            icon
            class="ml-2"
            @click="selectedItems++"
            :disabled="isFreeTier && selectedItems === addLimit"
          >
            <v-icon>mdi-plus</v-icon>
          </v-btn>

          <input
            class="custom-text-field ml-4 text-center grey--text text--darken-4"
            v-model="selectedItems"
            type="text"
          />
        </div>
      </v-card-text>
      <v-card-actions
        :class="
          $vuetify.breakpoint.xs ? 'd-flex' : 'd-flex justify-end pr-6 mt-2'
        "
      >
        <v-spacer></v-spacer>

        <v-btn
          color="primary"
          @click="confirmDuplicate"
          :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : 'px-4'"
          elevation="0"
        >
          Duplicate
        </v-btn>
        <v-btn
          text
          @click="close()"
          :class="$vuetify.breakpoint.xs ? 'px-4 mr-l d-flex' : ''"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  export default {
    props: {
      garment: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        selectedItems: 1,
        isOpen: false,
        infoForDuplicate: null,
        isDifferentFabric: true,
        garmentTypeId: null,
        garmentTypes: [],
      };
    },
    computed: {
      ...mapGetters(['garmentsCount', 'isFreeTier']),
      addLimit() {
        return 10 - this.garmentsCount;
      },
      disableMinusButton() {
        if (this.selectedItems === 1) {
          return true;
        } else {
          return false;
        }
      },
    },
    methods: {
      open(data) {
        this.isOpen = true;
        this.infoForDuplicate = data;
        this.garmentTypes = [];
        if (this.garment.form.compositeGarmentType) {
          this.garmentTypeId = 1;
          this.garmentTypes.push({
            gId: 1,
            garmentTypeId: this.garment.form.compositeGarmentType.id,
            name: this.garment.form.compositeGarmentType.name,
            value: true,
          });
          this.garment.form.compositeGarmentType.garmentTypeData.forEach(
            (gt, index) => {
              this.garmentTypes.push({
                gId: index + 2,
                garmentTypeId: gt.id,
                name: gt.name,
                value: false,
              });
            }
          );
        }
      },
      close() {
        this.infoForDuplicate = null;
        this.selectedItems = 1;
        this.isOpen = false;
      },
      confirmDuplicate() {
        const payload = {
          data: this.infoForDuplicate,
          noOfItems: this.selectedItems,
          isDifferentFabric: this.isDifferentFabric,
        };
        if (
          this.garment.form.compositeGarmentType &&
          this.garmentTypeId !== 1
        ) {
          payload.garmentTypeId =
            this.garmentTypes[this.garmentTypeId - 1].garmentTypeId;
        }
        this.$emit('duplicateGarments', payload);
        this.close();
      },
    },
  };
</script>

<style scoped lang="scss">
  .custom-text-field {
    width: 40px;
    min-height: 39px;
    background: #d3d3d33d;
    border-radius: 3px;
    border: 1px solid #d3d3d33d;
    &:focus {
      outline: none;
    }
  }
  .border {
    border: 1px solid lightgray;
    border-radius: 6px;
  }
</style>
