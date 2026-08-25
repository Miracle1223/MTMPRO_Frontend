<template>
  <v-navigation-drawer
    v-model="open"
    fixed
    right
    temporary
    width="440"
    class="garment-fabric-drawer"
  >
    <v-card>
      <!-- Names the garment being edited, matching the Edit Info drawer. -->
      <div class="drawer-heading">
        <div class="drawer-heading__mfr">
          <span v-if="garment.form && garment.form.manufacturer">
            {{ garment.form.manufacturer.showName }}
          </span>
          <span v-else-if="garment.lockedData">
            {{
              garment.lockedData.manufacturerDisplayName
                ? garment.lockedData.manufacturerDisplayName
                : garment.lockedData.manufacturerName
            }}
          </span>
        </div>
        <div class="drawer-heading__name">
          <span v-if="garment.form && garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-else-if="garment.form && garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else>{{ garment.garmentTypeName }}</span>
        </div>
      </div>
      <div
        @keyup.enter="updateFabricInfo"
        tabindex="0"
        id="updateFabricInfo"
        ref="updateFabricDiv"
      >
        <!-- Fabric 1 -->
        <div class="fabric-card">
          <div class="d-flex align-center">
            <v-card-subtitle class="caps">Fabric 1</v-card-subtitle>
            <!-- Nothing to report until the fabric has a supplier, so the
                 chip arrives with the rest of the fabric's detail rather
                 than sitting there as Draft over an empty card. -->
            <v-slide-y-reverse-transition>
              <fabric-status-chip
                v-if="fabricPoStatus(0)"
                :status="fabricPoStatus(0)"
                class="fabric-card__status"
              />
            </v-slide-y-reverse-transition>
          </div>
          <v-card-text>
            <form autocomplete="off">
              <fabric-photo-field
                ref="photoField1"
                :value="garmentImage"
                :source.sync="photoSource"
                :disabled="fabricLocked(0)"
                class="mb-4"
                @input="saveGarmentImage"
              />
              <!-- Fabric Supplier List -->
              <v-autocomplete
                v-if="hasSupplier"
                outlined
                :label="supplierLabel"
                :items="fabricSourceMenuItems"
                item-text="name"
                item-value="id"
                v-model="fabric.fabric_source"
                clearable
                :disabled="fabricLocked(0)"
                hide-details
                ref="fabricSourceInput"
                @change="handleFabricSourceChange"
                tabindex="1"
              >
                <template v-slot:no-data>
                  <v-list-item>
                    <v-list-item-title>Supplier not found</v-list-item-title>
                  </v-list-item>
                </template>
                <template v-slot:item="{ item, on, attrs }">
                  <!-- fabric section title -->
                  <v-list-item class="flex-wra mt-1 mb-n1" v-if="item.id < 0">
                    <v-card-subtitle class="caps px-0 pt-3 pb-1">
                      {{ item.name }}
                    </v-card-subtitle>
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    style="display: block; padding: 0"
                    v-else-if="endOfManufacturerFabric(item)"
                  >
                    <v-list-item-title style="padding: 10px 16px">
                      {{ item.name }}
                    </v-list-item-title>
                    <v-divider class="mt-1" />
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    v-else
                  >
                    <v-list-item-title>{{ item.name }}</v-list-item-title>
                  </v-list-item>
                </template>
              </v-autocomplete>
              <v-text-field
                v-if="hasCollectionField"
                outlined
                :label="collectionLabel"
                hide-details
                tabindex="2"
                v-model="fabric.fabric_collection"
                clearable
                :disabled="fabricLocked(0)"
              ></v-text-field>
              <v-text-field
                outlined
                :label="fabNumberLabel"
                hide-details
                tabindex="3"
                v-model="fabric.fabric_number"
                clearable
                :disabled="fabricLocked(0)"
                ref="fabric1Number"
                @input="(value) => handleFabricNumberInput(value, 1)"
              ></v-text-field>
              <v-text-field
                v-if="hasDescriptionField"
                outlined
                :label="fabDescLabel"
                hide-details
                tabindex="4"
                v-model="fabric.fabric_description"
                clearable
                :disabled="fabricLocked(0)"
              ></v-text-field>
              <v-text-field
                v-if="hasCompositionField"
                outlined
                :label="fabCompositionLabel"
                hide-details
                tabindex="5"
                v-model="fabric.fabric_composition"
                clearable
                :disabled="fabricLocked(0)"
              ></v-text-field>
              <div
                v-if="hasLengthField && hasLengthField1"
                class="d-flex align-center"
              >
                <v-text-field
                  outlined
                  :label="fabLengthLabel1"
                  hide-details
                  tabindex="6"
                  v-model="fabric.fabric_length"
                  clearable
                  :disabled="fabricLocked(0)"
                  v-on:keypress="isNumber($event)"
                  inputmode="decimal"
                  pattern="[0-9]*"
                  :suffix="fabric.fabric_unit ? 'meters' : 'yards'"
                  style="max-width: 158px"
                ></v-text-field>
                <v-btn
                  x-small
                  icon
                  depressed
                  class="ml-4"
                  :disabled="fabricLocked(0)"
                  @click="handleClickMinus"
                  tabindex="7"
                  outlined
                >
                  <v-icon>mdi-minus</v-icon>
                </v-btn>
                <v-btn
                  x-small
                  icon
                  depressed
                  class="ml-2"
                  :disabled="fabricLocked(0)"
                  @click="handleClickPlus"
                  tabindex="8"
                  outlined
                >
                  <v-icon>mdi-plus</v-icon>
                </v-btn>
              </div>
            </form>
          </v-card-text>
        </div>
        <v-btn
          v-if="!isLocked && !secondFabric && garment.fabricCount >= 2"
          @click="secondFabric = true"
          outlined
          color="primary"
          class="fabric-drawer-add"
          tabindex="9"
        >
          <v-icon size="16" left>mdi-plus</v-icon>
          Add another fabric
        </v-btn>
        <!-- Fabric 2 -->
        <div
          v-if="secondFabric && garment.fabricCount >= 2"
          class="fabric-card"
        >
          <div class="d-flex align-center">
            <v-card-subtitle class="caps">Fabric 2</v-card-subtitle>
            <v-slide-y-reverse-transition>
              <fabric-status-chip
                v-if="fabricPoStatus(1)"
                :status="fabricPoStatus(1)"
                class="fabric-card__status"
              />
            </v-slide-y-reverse-transition>
            <v-btn
              v-show="!thirdFabric"
              icon
              small
              v-if="!isLocked"
              @click="secondFabric = false"
              class="fabric-card__remove"
            >
              <v-icon size="17">mdi-close</v-icon>
            </v-btn>
          </div>
          <v-card-text>
            <form autocomplete="off">
              <fabric-photo-field
                :value="fabric2.fabric_image || ''"
                :source.sync="photoSource"
                :disabled="fabricLocked(1)"
                class="mb-4"
                @input="(url) => (fabric2.fabric_image = url)"
              />
              <v-autocomplete
                v-if="hasSupplier"
                outlined
                :label="supplierLabel"
                :items="fabricSourceMenuItems"
                item-text="name"
                item-value="id"
                v-model="fabric2.fabric_source"
                clearable
                :disabled="fabricLocked(1)"
                hide-details
                ref="fabricSourceInput2"
                @change="handleFabricSourceChange2"
                tabindex="10"
              >
                <template v-slot:no-data>
                  <v-list-item>
                    <v-list-item-title>Supplier not found</v-list-item-title>
                  </v-list-item>
                </template>
                <template v-slot:item="{ item, on, attrs }">
                  <v-list-item class="flex-wra mt-1 mb-n1" v-if="item.id < 0">
                    <v-card-subtitle class="caps px-0 pt-3 pb-1">
                      {{ item.name }}
                    </v-card-subtitle>
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    style="display: block; padding: 0"
                    v-else-if="endOfManufacturerFabric(item)"
                  >
                    <v-list-item-title style="padding: 10px 16px">
                      {{ item.name }}
                    </v-list-item-title>
                    <v-divider class="mt-1" />
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    v-else
                  >
                    <v-list-item-title>{{ item.name }}</v-list-item-title>
                  </v-list-item>
                </template>
              </v-autocomplete>
              <v-text-field
                v-if="hasCollectionField"
                outlined
                :label="collectionLabel"
                hide-details
                tabindex="11"
                v-model="fabric2.fabric_collection"
                clearable
                :disabled="fabricLocked(1)"
              ></v-text-field>
              <v-text-field
                outlined
                :label="fabNumberLabel"
                hide-details
                tabindex="12"
                v-model="fabric2.fabric_number"
                clearable
                :disabled="fabricLocked(1)"
                ref="fabric2Number"
                @input="(value) => handleFabricNumberInput(value, 2)"
              ></v-text-field>
              <v-text-field
                v-if="hasDescriptionField"
                outlined
                :label="fabDescLabel"
                hide-details
                tabindex="13"
                v-model="fabric2.fabric_description"
                clearable
                :disabled="fabricLocked(1)"
              ></v-text-field>
              <v-text-field
                v-if="hasCompositionField"
                outlined
                :label="fabCompositionLabel"
                hide-details
                tabindex="14"
                v-model="fabric2.fabric_composition"
                clearable
                :disabled="fabricLocked(1)"
              ></v-text-field>
              <div
                v-if="hasLengthField && hasLengthField2"
                class="d-flex align-center"
              >
                <v-text-field
                  outlined
                  :label="fabLengthLabel2"
                  hide-details
                  tabindex="15"
                  v-model="fabric2.fabric_length"
                  clearable
                  :disabled="fabricLocked(1)"
                  v-on:keypress="isNumber($event)"
                  inputmode="decimal"
                  pattern="[0-9]*"
                  :suffix="fabric2.fabric_unit ? 'meters' : 'yards'"
                  style="max-width: 158px"
                ></v-text-field>
                <v-btn
                  x-small
                  icon
                  depressed
                  outlined
                  class="ml-4"
                  :disabled="fabricLocked(1)"
                  @click="handleClickMinus2"
                  tabindex="16"
                >
                  <v-icon>mdi-minus</v-icon>
                </v-btn>
                <v-btn
                  x-small
                  icon
                  depressed
                  outlined
                  class="ml-2"
                  :disabled="fabricLocked(1)"
                  @click="handleClickPlus2"
                  tabindex="17"
                >
                  <v-icon>mdi-plus</v-icon>
                </v-btn>
              </div>
            </form>
          </v-card-text>
        </div>
        <v-btn
          v-if="
            !isLocked &&
            secondFabric &&
            !thirdFabric &&
            garment.fabricCount === 3
          "
          @click="thirdFabric = true"
          outlined
          color="primary"
          class="fabric-drawer-add"
          tabindex="18"
        >
          <v-icon size="16" left>mdi-plus</v-icon>
          Add another fabric
        </v-btn>
        <!-- Fabric 3 -->
        <div
          v-if="thirdFabric && garment.fabricCount === 3"
          class="fabric-card"
        >
          <div class="d-flex align-center">
            <v-card-subtitle class="caps">Fabric 3</v-card-subtitle>
            <v-slide-y-reverse-transition>
              <fabric-status-chip
                v-if="fabricPoStatus(2)"
                :status="fabricPoStatus(2)"
                class="fabric-card__status"
              />
            </v-slide-y-reverse-transition>
            <v-btn
              icon
              small
              v-if="!isLocked"
              @click="thirdFabric = false"
              class="fabric-card__remove"
            >
              <v-icon size="17">mdi-close</v-icon>
            </v-btn>
          </div>
          <v-card-text>
            <form autocomplete="off">
              <fabric-photo-field
                :value="fabric3.fabric_image || ''"
                :source.sync="photoSource"
                :disabled="fabricLocked(2)"
                class="mb-4"
                @input="(url) => (fabric3.fabric_image = url)"
              />
              <v-autocomplete
                v-if="hasSupplier"
                outlined
                :label="supplierLabel"
                :items="fabricSourceMenuItems"
                item-text="name"
                item-value="id"
                v-model="fabric3.fabric_source"
                clearable
                :disabled="fabricLocked(2)"
                hide-details
                ref="fabricSourceInput3"
                @change="handleFabricSourceChange3"
                tabindex="20"
              >
                <template v-slot:no-data>
                  <v-list-item>
                    <v-list-item-title>Supplier not found</v-list-item-title>
                  </v-list-item>
                </template>
                <template v-slot:item="{ item, on, attrs }">
                  <v-list-item class="flex-wra mt-1 mb-n1" v-if="item.id < 0">
                    <v-card-subtitle class="caps px-0 pt-3 pb-1">
                      {{ item.name }}
                    </v-card-subtitle>
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    style="display: block; padding: 0"
                    v-else-if="endOfManufacturerFabric(item)"
                  >
                    <v-list-item-title style="padding: 10px 16px">
                      {{ item.name }}
                    </v-list-item-title>
                    <v-divider class="mt-1" />
                  </v-list-item>
                  <v-list-item
                    v-bind="attrs"
                    v-on="on"
                    class="flex-wrap"
                    v-else
                  >
                    <v-list-item-title>{{ item.name }}</v-list-item-title>
                  </v-list-item>
                </template>
              </v-autocomplete>
              <v-text-field
                v-if="hasCollectionField"
                outlined
                :label="collectionLabel"
                hide-details
                tabindex="21"
                v-model="fabric3.fabric_collection"
                clearable
                :disabled="fabricLocked(2)"
              ></v-text-field>
              <v-text-field
                outlined
                :label="fabNumberLabel"
                hide-details
                tabindex="22"
                v-model="fabric3.fabric_number"
                clearable
                :disabled="fabricLocked(2)"
                ref="fabric3Number"
                @input="(value) => handleFabricNumberInput(value, 3)"
              ></v-text-field>
              <v-text-field
                v-if="hasDescriptionField"
                outlined
                :label="fabDescLabel"
                hide-details
                tabindex="23"
                v-model="fabric3.fabric_description"
                clearable
                :disabled="fabricLocked(2)"
              ></v-text-field>
              <v-text-field
                v-if="hasCompositionField"
                outlined
                :label="fabCompositionLabel"
                hide-details
                tabindex="24"
                v-model="fabric3.fabric_composition"
                clearable
                :disabled="fabricLocked(2)"
              ></v-text-field>
              <div
                v-if="hasLengthField && hasLengthField3"
                class="d-flex align-center"
              >
                <v-text-field
                  outlined
                  :label="fabLengthLabel3"
                  hide-details
                  tabindex="25"
                  v-model="fabric3.fabric_length"
                  clearable
                  :disabled="fabricLocked(2)"
                  v-on:keypress="isNumber($event)"
                  inputmode="decimal"
                  pattern="[0-9]*"
                  :suffix="fabric3.fabric_unit ? 'meters' : 'yards'"
                  style="max-width: 158px"
                ></v-text-field>
                <v-btn
                  x-small
                  icon
                  depressed
                  outlined
                  class="ml-4"
                  :disabled="fabricLocked(2)"
                  @click="handleClickMinus3"
                  tabindex="26"
                >
                  <v-icon>mdi-minus</v-icon>
                </v-btn>
                <v-btn
                  x-small
                  icon
                  depressed
                  outlined
                  class="ml-2"
                  :disabled="fabricLocked(2)"
                  @click="handleClickPlus3"
                  tabindex="27"
                >
                  <v-icon>mdi-plus</v-icon>
                </v-btn>
              </div>
            </form>
          </v-card-text>
        </div>
      </div>
    </v-card>
    <!-- Pinned: the fabric cards above scroll in the drawer's own content
         area, so Save stays reachable however long the list gets. Same
         append-slot treatment as the Edit Info drawer. -->
    <template v-slot:append>
      <div class="drawer-footer">
        <!-- Keyed off the fabrics, not the garment: a locked garment can still
             have a fabric that is editable because its purchase order has not
             gone out. With nothing editable there is nothing to save, so the
             footer is just a way out and the dismiss button says so. -->
        <v-card-actions class="pt-5 px-6 pb-4">
          <v-btn
            v-if="anyFabricEditable"
            @click="updateFabricInfo"
            color="primary"
            depressed
            :loading="saving"
            :disabled="saving"
          >
            Save
            <span v-if="secondFabric">&nbsp;All</span>
          </v-btn>
          <v-btn @click="close" text>
            {{ anyFabricEditable ? 'Cancel' : 'Close' }}
          </v-btn>
        </v-card-actions>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { formatFabricLength, globalErrorShow } from '@/utils/utils';
  import { resolveFabricImageFieldId } from '@/utils/fabricImage';
  import FabricPhotoField from '@/components/store/order/FabricPhotoField.vue';
  import FabricStatusChip from '@/components/utility/FabricStatusChip.vue';

  export default {
    name: 'GarmentFabricDrawer',
    components: {
      FabricPhotoField,
      FabricStatusChip,
    },
    props: {
      garment: {
        type: Object,
        required: true,
      },
      // The fabric objects belong to the parent card: ReviewAndLock and the
      // fabric image modals read the same objects, so this drawer edits them
      // in place rather than keeping copies.
      fabric: {
        type: Object,
        required: true,
      },
      fabric2: {
        type: Object,
        required: true,
      },
      fabric3: {
        type: Object,
        required: true,
      },
      fabricSources: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        open: false,
        secondFabric: false,
        thirdFabric: false,
        // 'camera' or 'file'. Seeded from the last choice this user made on
        // this device, falling back to what the device is good at.
        photoSource: 'camera',
        saving: false,
      };
    },
    computed: {
      // Submitted garments open read-only: the drawer is the only way to read
      // their fabric and photos, but nothing in it may be changed.
      isLocked() {
        return Boolean(this.garment && this.garment.garmentStatus === 'locked');
      },
      // Drives the footer. Only counts the cards actually on screen, so a
      // hidden second or third fabric cannot keep Save alive on its own.
      anyFabricEditable() {
        return [true, this.secondFabric, this.thirdFabric].some(
          (shown, index) => shown && !this.fabricLocked(index)
        );
      },
      ...mapGetters(['storeId', 'isPOEnabled']),
      photoSourceKey() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        return sub ? `fabricPhotoSource:${sub}` : '';
      },
      // Bad rows carry plain text in the fabric-image field (lengths, fabric
      // names, '[object File]'), and the photo field treats any non-empty
      // value as an attached photo - showing "Attached" beside a broken
      // thumbnail. Anything that is not a URL counts as no photo, so the
      // field offers capture and saving a real photo overwrites the junk.
      // Fabric 1's photo is the garment image - the order page reads the same
      // field for the card thumbnail.
      garmentImage() {
        const value = (this.garment && this.garment.garmentImage) || '';
        return /^https?:\/\//.test(value) ? value : '';
      },
      hasCollectionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      hasLengthField1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasLengthField2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric2.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric2.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasLengthField3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric3.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric3.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !fs.isStockFabric;
        }
        return true;
      },
      hasFabSupplierRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabSupplierRequired;
      },
      supplierLabel() {
        return `Supplier ${this.hasFabSupplierRequired ? '*' : ''}`;
      },
      hasFabCollectionRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollectionRequired;
      },
      collectionLabel() {
        return `Collection ${this.hasFabCollectionRequired ? '*' : ''}`;
      },
      hasFabNumberRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabNumberRequired;
      },
      fabNumberLabel() {
        return `Fabric # ${this.hasFabNumberRequired ? '*' : ''}`;
      },
      hasFabDescRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabDescRequired;
      },
      fabDescLabel() {
        return `Description ${this.hasFabDescRequired ? '*' : ''}`;
      },
      hasFabCompositionRequired() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCompositionRequired;
      },
      fabCompositionLabel() {
        return `Composition ${this.hasFabCompositionRequired ? '*' : ''}`;
      },
      hasFabLengthRequired1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType === 0
        ) {
          const fs = this.fabricSources.find(
            (el) => el.id === this.fabric.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel1() {
        return `Length ${this.hasFabLengthRequired1 ? '*' : ''}`;
      },
      hasFabLengthRequired2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric2.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType == 0
        ) {
          const fs = this.fabricSources.find(
            (el) => el.id === this.fabric2.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel2() {
        return `Length ${this.hasFabLengthRequired2 ? '*' : ''}`;
      },
      hasFabLengthRequired3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        if (!this.fabric3.fabric_source) {
          return false;
        }
        if (!fabricFieldOption.fabLengthRequired) {
          return false;
        }
        const fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        if (
          this.garment.hasCMTFabrics &&
          (this.garment.hasManufacturerFabrics ||
            this.garment.hasManufacturerOrderedFabrics) &&
          fabLengthRequiredType == 0
        ) {
          const fs = this.fabricSources.find(
            (el) => el.id === this.fabric3.fabric_source
          );
          if (fs && fs.isStockFabric) {
            return false;
          }
        }
        return true;
      },
      fabLengthLabel3() {
        return `Length ${this.hasFabLengthRequired3 ? '*' : ''}`;
      },
      hasSupplier() {
        return (
          this.garment.hasCMTFabrics ||
          this.garment.hasManufacturerOrderedFabrics
        );
      },
      stockFabricSources() {
        return this.fabricSources.filter((el) => el.isStockFabric === true);
      },
      manuFabricSources() {
        return this.fabricSources.filter((el) => el.isStockFabric === 2);
      },
      nonStockFabricSources() {
        return this.fabricSources.filter((el) => !el.isStockFabric);
      },
      fabricSourceMenuItems() {
        const stockFs = [...this.stockFabricSources];
        const manuFs = [...this.manuFabricSources];
        const nonStockFs = [...this.nonStockFabricSources];
        if (stockFs.length) {
          stockFs.unshift({ id: -1, name: 'Mfr Supplied' });
        }
        if (manuFs.length) {
          manuFs.unshift({ id: -2, name: 'Mfr Ordered' });
        }
        if (nonStockFs.length) {
          nonStockFs.unshift({ id: -3, name: 'CMT Order Required' });
        }
        return [...stockFs, ...manuFs, ...nonStockFs];
      },
    },
    watch: {
      open(val) {
        // v-navigation-drawer has no overlay scroll lock of its own, so the
        // page scrollbar has to be hidden here.
        document.documentElement.classList.toggle('drawer-open', !!val);
      },
      // Switching source in any card remembers it for next time.
      photoSource(val) {
        const key = this.photoSourceKey;
        if (key) {
          localStorage.setItem(key, val);
        }
      },
    },
    methods: {
      /**
       * Purchase-order state for one fabric, or null when there is nothing to
       * show: the store has no purchase orders, or this fabric has no
       * supplier yet. Returning null is what drives the chip's transition -
       * picking a supplier is what gives the fabric something to report.
       *
       * Mirrors fabricPoStatus on the garment row, but returns the bare
       * status: the chip carries the label, and the tooltip that needs the
       * send date belongs to the row, not here.
       */
      /**
       * Whether one fabric's fields are read-only.
       *
       * A fabric that is on its way to a purchase order answers to the
       * purchase order, not the garment: once it has been Submitted or
       * Confirmed the supplier has it and it is fixed, but while it is still
       * Draft or Pending it can be corrected even though the garment itself
       * is locked. Hold sits with Draft and Pending: the order has not gone
       * out, so there is still something to fix.
       *
       * Anything with no chip has no purchase order to answer to, so it falls
       * back to the garment's own lock.
       */
      fabricLocked(index) {
        const status = this.fabricPoStatus(index);
        if (status) {
          return status === 'Sent' || status === 'Confirmed';
        }
        return this.isLocked;
      },
      fabricPoStatus(index) {
        if (!this.isPOEnabled) {
          return null;
        }
        const source = [this.fabric, this.fabric2, this.fabric3][index];
        if (!source || !source.fabric_source) {
          return null;
        }
        // Read off the supplier that is selected right now, not the garment's
        // saved flag, so the chip answers to the dropdown before a save.
        // isStockFabric is tri-state and drives the same grouping the list
        // shows: true is Mfr Supplied, 2 is Mfr Ordered, and only a falsy
        // value is CMT Order Required. The first two never reach a purchase
        // order, so a chip on them would promise an order nobody raises.
        const selected = (this.fabricSources || []).find(
          (fs) => fs.id === source.fabric_source
        );
        if (!selected || selected.isStockFabric) {
          return null;
        }
        const g = this.garment || {};
        return (
          [g.firstFabricStatus, g.secondFabricStatus, g.thirdFabricStatus][
            index
          ] || 'Draft'
        );
      },
      // startPhoto comes from the garment row's swatch: that click means "take
      // the fabric photo", so the remembered source is opened straight away
      // rather than making the user click the slot again. Nothing is awaited
      // first - the file picker needs the click's activation to still be live.
      openDrawer({ startPhoto = false } = {}) {
        this.loadPhotoSource();
        this.fetchFabricSourceInfo();
        this.open = true;
        if (startPhoto) {
          this.$nextTick(() => {
            if (this.$refs.photoField1) {
              this.$refs.photoField1.startCapture();
            }
          });
        }
      },
      // Remembered per user, per device (localStorage is already the store's
      // pattern for per-user UI state). No stored choice means fall back to
      // what the device is good at: phones shoot, desktops browse.
      loadPhotoSource() {
        const key = this.photoSourceKey;
        const saved = key ? localStorage.getItem(key) : null;
        if (saved === 'camera' || saved === 'file') {
          this.photoSource = saved;
          return;
        }
        const touch =
          /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent
          ) ||
          (navigator.userAgent.includes('Mac') && 'ontouchend' in document);
        this.photoSource = touch ? 'camera' : 'file';
      },
      // Fabric 1's photo is a garment design field, not part of the fabric
      // payload, so it saves on capture the way the old modal did.
      async saveGarmentImage(url) {
        const vm = this;
        const obj = { value: url, fieldId: null };
        if (!vm.garment.garmentImageId) {
          try {
            const { data } = await vm.$http.get(
              `/garment/form/${vm.storeId}/${vm.garment.id}/${vm.garment.form.manufacturer.id}`
            );
            obj.fieldId = resolveFabricImageFieldId(data);
          } catch (error) {
            globalErrorShow(vm, error);
            return;
          }
        } else {
          obj.fieldId = vm.garment.garmentImageId;
        }
        // No fabric-image field: tell the user instead of dropping the photo.
        if (!obj.fieldId) {
          vm.$root.openSnackbar({
            message:
              'Could not find the fabric image field for this garment, so the photo was not saved.',
            color: 'error',
          });
          return;
        }
        try {
          await vm.$http.put('/garment/solo/editValue', {
            status: 'DRAFT',
            gstatus: 'DRAFT',
            garmentId: vm.garment.id,
            create: [obj],
            update: [],
          });
          vm.garment.garmentImage = url;
          // Remember the field so a repeat save updates this row.
          vm.garment.garmentImageId = obj.fieldId;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      close() {
        this.open = false;
      },
      async fetchFabricSourceInfo() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${vm.garment.id}`
          );

          const { first, second, third } = resp.data;

          if (first) {
            if (first.isStockFabric) {
              this.fabric.fabric_source = first.id + '#stock';
            } else {
              this.fabric.fabric_source = first.id;
            }
            this.fabric.fabric_unit = first.fabric_unit;
            this.fabric.fabric_image = first.fabric_image;
            this.fabric.fabric_collection = first.fabric_collection;
            this.fabric.fabric_number = first.fabric_number;
            this.fabric.fabric_description = first.fabric_description;
            this.fabric.fabric_composition = first.fabric_composition;
            this.fabric.fabric_length = first.fabric_length;
            this.fabric.fabric_target_unit = first.fabric_target_unit;
            this.fabric.isStockFabric = first.isStockFabric;
          } else {
            this.fabric.fabric_source = 0;
            this.fabric.isStockFabric = false;
          }

          if (second) {
            if (second.isStockFabric) {
              this.fabric2.fabric_source = second.id + '#stock';
            } else {
              this.fabric2.fabric_source = second.id;
            }
            this.fabric2.fabric_unit = second.fabric_unit;
            this.fabric2.fabric_image = second.fabric_image;
            this.fabric2.fabric_collection = second.fabric_collection;
            this.fabric2.fabric_number = second.fabric_number;
            this.fabric2.fabric_description = second.fabric_description;
            this.fabric2.fabric_composition = second.fabric_composition;
            this.fabric2.fabric_length = second.fabric_length;
            this.fabric2.fabric_target_unit = second.fabric_target_unit;
            this.fabric2.isStockFabric = second.isStockFabric;
            this.secondFabric = true;
          } else {
            this.fabric2.fabric_source = 0;
            this.fabric2.fabric_unit = 0;
            this.fabric2.fabric_target_unit = 0;
            this.fabric2.fabric_image = '';
            this.fabric2.fabric_collection = '';
            this.fabric2.fabric_number = '';
            this.fabric2.fabric_description = '';
            this.fabric2.fabric_composition = '';
            this.fabric2.fabric_length = '';
            this.fabric2.isStockFabric = false;
            this.secondFabric = false;
          }

          if (third) {
            if (third.isStockFabric) {
              this.fabric3.fabric_source = third.id + '#stock';
            } else {
              this.fabric3.fabric_source = third.id;
            }
            this.fabric3.fabric_unit = third.fabric_unit;
            this.fabric3.fabric_image = third.fabric_image;
            this.fabric3.fabric_collection = third.fabric_collection;
            this.fabric3.fabric_number = third.fabric_number;
            this.fabric3.fabric_description = third.fabric_description;
            this.fabric3.fabric_composition = third.fabric_composition;
            this.fabric3.fabric_length = third.fabric_length;
            this.fabric3.fabric_target_unit = third.fabric_target_unit;
            this.fabric3.isStockFabric = third.isStockFabric;
            this.thirdFabric = true;
          } else {
            this.fabric3.fabric_source = 0;
            this.fabric3.fabric_unit = 0;
            this.fabric3.fabric_target_unit = 0;
            this.fabric3.fabric_image = '';
            this.fabric3.fabric_collection = '';
            this.fabric3.fabric_number = '';
            this.fabric3.fabric_description = '';
            this.fabric3.fabric_composition = '';
            this.fabric3.fabric_length = '';
            this.fabric3.isStockFabric = false;
            this.thirdFabric = false;
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateFabricInfo() {
        // Belt and braces for the Enter-key handler on the content wrapper,
        // which fires regardless of which controls are disabled. Keyed off
        // the fabrics rather than the garment, or Enter would be dead on a
        // locked garment whose fabric is still editable.
        if (!this.anyFabricEditable) {
          return;
        }
        // The save can take a moment, and both the button and the wrapper's
        // Enter handler point here, so the click has to be swallowed while one
        // is in flight rather than posting the fabric twice.
        if (this.saving) {
          return;
        }
        let isStockFabric = false;
        if (typeof this.fabric.fabric_source === 'string') {
          isStockFabric = (this.fabric.fabric_source || '').includes('#stock');
        }
        const payload = {
          first: {
            status: this.garment.garmentStatus,
            isStockFabric,
            data: [
              {
                garmentId: this.garment.id,
                name: 'source',
                value: isStockFabric
                  ? +this.fabric.fabric_source.split('#')[0]
                  : this.fabric.fabric_source,
              },
              {
                garmentId: this.garment.id,
                name: 'collection',
                value: this.fabric.fabric_collection,
              },
              {
                garmentId: this.garment.id,
                name: 'fabric number',
                value: this.fabric.fabric_number,
              },
              {
                garmentId: this.garment.id,
                name: 'description',
                value: this.fabric.fabric_description,
              },
              {
                garmentId: this.garment.id,
                name: 'composition',
                value: this.fabric.fabric_composition,
              },
              {
                garmentId: this.garment.id,
                name: 'fabric length',
                value: this.fabric.fabric_length,
              },
            ],
          },
          second: null,
          third: null,
        };

        if (this.secondFabric && this.fabric2.fabric_source) {
          payload.second = { ...this.fabric2 };
          if (typeof this.fabric2.fabric_source === 'string') {
            payload.second.isStockFabric = (
              this.fabric2.fabric_source || ''
            ).includes('#stock');
            if (payload.second.isStockFabric) {
              payload.second.fabric_source =
                +this.fabric2.fabric_source.split('#')[0];
            }
          } else {
            payload.second.isStockFabric = false;
          }
        }
        if (this.thirdFabric && this.fabric3.fabric_source) {
          payload.third = { ...this.fabric3 };
          if (typeof this.fabric3.fabric_source === 'string') {
            payload.third.isStockFabric = (
              this.fabric3.fabric_source || ''
            ).includes('#stock');
            if (payload.third.isStockFabric) {
              payload.third.fabric_source =
                +this.fabric3.fabric_source.split('#')[0];
            }
          } else {
            payload.third.isStockFabric = false;
          }
        }
        this.saving = true;
        try {
          await this.$http.post(
            'garment/designFields/fabric/' + this.garment.id,
            payload
          );
          const obj = {
            message: 'Fabric info updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
          this.close();
          this.$emit('saved');
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response?.statusText ?? 'Something went wrong'}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.saving = false;
        }
      },
      /**
       * Picking a supplier is never the last thing anyone does, so hand the
       * caret to that fabric's number field. The autocomplete is blurred first
       * or it keeps its focused styling and both fields look active; the focus
       * is then deferred a tick, because the closing menu returns focus to the
       * autocomplete and would undo it.
       */
      handoffToFabricNumber(sourceRef, numberRef) {
        const source = this.$refs[sourceRef];
        if (source && typeof source.blur === 'function') {
          source.blur();
        }
        this.$nextTick(() => {
          const field = this.$refs[numberRef];
          if (field && typeof field.focus === 'function') {
            field.focus();
          }
        });
      },
      handleFabricSourceChange() {
        let fabricSource = this.fabricSources.find(
          (fs) => fs.id == this.fabric.fabric_source
        );
        if (fabricSource) {
          this.fabric.fabric_unit = fabricSource.unit;
          if (
            this.garment.form.default_quantity != '-1' &&
            !fabricSource.isStockFabric
          ) {
            this.fabric.fabric_length = this.garment.form.default_quantity;
          }
        } else {
          this.fabric.fabric_length = '';
        }
        this.handoffToFabricNumber('fabricSourceInput', 'fabric1Number');
      },
      handleFabricSourceChange2() {
        let fabricSource = this.fabricSources.find(
          (fs) => fs.id == this.fabric2.fabric_source
        );
        if (fabricSource) {
          this.fabric2.fabric_unit = fabricSource.unit;
        } else {
          this.fabric2.fabric_length = '';
        }
        this.handoffToFabricNumber('fabricSourceInput2', 'fabric2Number');
      },
      handleFabricSourceChange3() {
        let fabricSource = this.fabricSources.find(
          (fs) => fs.id == this.fabric3.fabric_source
        );
        if (fabricSource) {
          this.fabric3.fabric_unit = fabricSource.unit;
        } else {
          this.fabric3.fabric_length = '';
        }
        this.handoffToFabricNumber('fabricSourceInput3', 'fabric3Number');
      },
      handleClickPlus() {
        this.fabric.fabric_length = formatFabricLength(
          this.fabric.fabric_length,
          this.fabric.fabric_unit,
          false
        );
      },
      handleClickMinus() {
        this.fabric.fabric_length = formatFabricLength(
          this.fabric.fabric_length,
          this.fabric.fabric_unit,
          true
        );
      },
      handleClickPlus2() {
        this.fabric2.fabric_length = formatFabricLength(
          this.fabric2.fabric_length,
          this.fabric2.fabric_unit,
          false
        );
      },
      handleClickMinus2() {
        this.fabric2.fabric_length = formatFabricLength(
          this.fabric2.fabric_length,
          this.fabric2.fabric_unit,
          true
        );
      },
      handleClickPlus3() {
        this.fabric3.fabric_length = formatFabricLength(
          this.fabric3.fabric_length,
          this.fabric3.fabric_unit,
          false
        );
      },
      handleClickMinus3() {
        this.fabric3.fabric_length = formatFabricLength(
          this.fabric3.fabric_length,
          this.fabric3.fabric_unit,
          true
        );
      },
      handleFabricNumberInput(value, index) {
        const el = this.$refs[`fabric${index}Number`].$refs.input;
        const sel = el.selectionStart;
        // The clear button emits null, not an empty string.
        const upperValue = (value || '').toUpperCase();

        if (index === 1) {
          this.fabric.fabric_number = upperValue;
        } else if (index === 2) {
          this.fabric2.fabric_number = upperValue;
        } else if (index === 3) {
          this.fabric3.fabric_number = upperValue;
        }
        this.$nextTick(() => {
          el.setSelectionRange(sel, sel);
        });
      },
      endOfManufacturerFabric(item) {
        if (!item.isStockFabric) {
          return false;
        }
        const index = this.fabricSources.indexOf(item);
        if (index == -1) {
          return false;
        }
        const fs = this.fabricSources[index + 1];
        return fs && fs.isStockFabric != item.isStockFabric;
      },
      isNumber(evt) {
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  /* Edit Fabric drawer, matching the Edit Info drawer's card language. */
  .garment-fabric-drawer ::v-deep .v-card {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    box-shadow: none !important;
    background: var(--v-background-base) !important;
  }
  .garment-fabric-drawer ::v-deep .drawer-heading {
    padding: 22px 24px 18px;
  }
  .garment-fabric-drawer ::v-deep .drawer-heading__mfr {
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.48);
  }
  .garment-fabric-drawer ::v-deep .drawer-heading__name {
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.15;
    color: rgba(0, 0, 0, 0.9);
    margin-top: 2px;
  }
  /* Each fabric is its own card on the page background. */
  .garment-fabric-drawer ::v-deep .fabric-card {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 12px;
    margin: 0 20px 16px;
    padding: 0 0 10px;
  }
  .garment-fabric-drawer ::v-deep .fabric-card .v-card__subtitle {
    padding: 20px 24px 12px !important;
  }
  /* Upper right of the card, level with its title. margin-left auto pushes it
     off the title; the remove button that follows on fabrics 2 and 3 sits
     outside it and keeps its own spacing. */
  .garment-fabric-drawer ::v-deep .fabric-card__status {
    margin-left: auto;
    margin-right: 20px;
    margin-top: 8px;
  }
  .garment-fabric-drawer ::v-deep .fabric-card__remove + .fabric-card__status,
  .garment-fabric-drawer ::v-deep .fabric-card__status + .fabric-card__remove {
    margin-left: 0;
  }
  .garment-fabric-drawer ::v-deep .fabric-card__remove {
    margin-left: auto;
    margin-right: 16px;
    margin-top: 8px;
    color: rgba(0, 0, 0, 0.34);
  }
  .garment-fabric-drawer ::v-deep .fabric-card__remove:hover {
    color: var(--v-error-base);
  }
  /* Direct child only: the photo field nests its own v-card-text for the
     slot label, and this padding is meant for the card's own text block. */
  .garment-fabric-drawer ::v-deep .fabric-card > .v-card__text {
    padding: 0 24px 4px !important;
  }
  .garment-fabric-drawer ::v-deep .v-input.v-text-field {
    margin-bottom: 14px;
  }
  .garment-fabric-drawer ::v-deep .fabric-drawer-add {
    display: flex;
    margin: 0 20px 16px;
  }
  /* Sits in the drawer's append slot, so it stays put while the fabric cards
     above scroll - same treatment as the Edit Info drawer. */
  .drawer-footer {
    background: var(--v-background-base);
  }
  .garment-fabric-drawer ::v-deep .v-card__actions {
    padding: 16px 24px !important;
    border-top: 1px solid rgba(0, 0, 0, 0.08);
    background: #fff;
  }
  /* Enter-to-save focus target; no focus ring. */
  #updateFabricInfo:focus {
    outline: none;
  }
</style>
