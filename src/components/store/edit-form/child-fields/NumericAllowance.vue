<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'">
      <form autocomplete="off">
        <v-row>
          <v-col cols="3" style="position: relative">
            <!-- :autofocus="$vuetify.breakpoint.smAndUp" -->
            <v-text-field
              ref="textField1"
              spellcheck="false"
              autofocus
              v-on:keydown.enter.prevent
              v-model="numeric1"
              v-on:keypress="isNumber($event)"
              solo
              flat
              hide-details
              class="input-border show-focus"
              :class="
                isIos && curInput == $refs.textField1
                  ? 'v-input--is-focused'
                  : ''
              "
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField1"
              @blur="checkLinkedMeasurement"
              virtualkeyboardpolicy="manual"
              :readonly="isIos"
            />
            <v-btn
              text
              class="link-button"
              large
              style="
                position: absolute;
                margin-top: -42px;
                right: 12px;
                min-width: 38px;
                padding: 0 8px;
              "
              @click="checkLinked"
              v-if="isLinkedField && !bTemplate"
              :disabled="!numeric1"
              :color="applied ? 'success' : ''"
            >
              <v-icon v-if="applied" size="24"
                >mdi-checkbox-multiple-marked</v-icon
              >
              <v-icon v-else size="26">mdi-link-box-variant</v-icon>
            </v-btn>
            <!-- @click="checkLinked" v-if="isLinkedField" :color="applied ? 'success' : ''" :disabled="!numeric"-->
          </v-col>
          <v-col class="d-flex justify-center align-center">
            <span style="font-size: 36px; opacity: 0.54">+</span>
          </v-col>
          <v-col cols="3">
            <v-text-field
              ref="textField2"
              spellcheck="false"
              v-on:keydown.enter.prevent
              v-model="numeric2"
              v-on:keypress="isNumber($event)"
              solo
              flat
              hide-details
              class="input-border show-focus"
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField2"
              :style="isReadonly ? 'border-bottom: none; opacity: 0.54;' : ''"
              :readonly="isReadonly || isIos"
              :class="
                isIos && curInput == $refs.textField2
                  ? 'v-input--is-focused'
                  : ''
              "
              virtualkeyboardpolicy="manual"
            />
          </v-col>
          <v-col class="d-flex justify-center align-center">
            <span style="font-size: 36px; opacity: 0.54">=</span>
          </v-col>
          <v-col cols="3">
            <!-- sum field -->
            <v-text-field
              style="border-bottom: none; opacity: 0.54; min-width: 70px"
              spellcheck="false"
              v-on:keydown.enter.prevent
              :value="sumValue"
              solo
              flat
              hide-details
              class="input-border"
              inputmode="decimal"
              pattern="[0-9]*"
              readonly
            />
          </v-col>
        </v-row>
        <!-- <v-btn
          style="position: absolute; right: 12px; margin-top: -46px"
          text
          class="link-button"
          @click="checkLinked"
          v-if="isLinkedField"
          :disabled="!curValue"
          large
          :color="applied ? 'success' : ''"
        >
          <span v-if="applied">Link Applied</span>
          <span v-else>Apply Link</span>
          <v-icon v-if="applied" size="18" right
            >mdi-checkbox-multiple-marked-outline</v-icon
          >
          <v-icon v-else size="19" right>mdi-diversify</v-icon>
        </v-btn> -->
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''">
      <Keypad ref="keypad" @key-pressed="handleKeyPad" />
    </div>
    <v-spacer></v-spacer>
    <!-- <div class="w-100 text-right pt-5">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(numeric = null), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :items="fields"
    ></overwrite-modal>
  </div>
</template>

<script>
import OverwriteModal from "@/components/store/edit-form/child-fields/DialogOverwrite.vue";
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";
import { fractions, getValues } from "@/utils/utils";
import Keypad from "@/components/store/Keypad.vue";

export default {
  name: "EditDesignSelectNumericAllowance",
  components: {
    OverwriteModal,
    Keypad,
  },
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {},
    },
    showclear: {
      type: Boolean,
      default: true,
    },
    linked: {
      type: Array,
      default: () => [],
    },
    garmentId: {
      type: Number,
      default: 0,
    },
    bAutoLink: {
      type: Boolean,
      default: false,
    },
    bTemplate: {
      type: Boolean,
      default: false,
    },
    isMobile: {
      type: Boolean,
      default: false,
    },
    isIos: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      numeric1: null,
      numeric2: null,
      initialVal: null,
      delta: 0.25,
      applied: false,
      applying: false,
      fields: [],
      curInput: null,
    };
  },
  mounted() {
    this.setDefault();
  },
  beforeDestroy() {
    // if (
    //   this.bAutoLink &&
    //   this.initialVal != this.curValue &&
    //   !this.applied &&
    //   this.curValue
    // ) {
    //   this.applyToEmpty(true);
    // }
  },
  watch: {
    curValue() {
      this.update();
    },
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer", "isLinkedEnabled"]),
    isLinkedField() {
      return this.linked.some((data) => {
        return data.fields.some((f) => f.field.id == this.item.id);
      });
    },
    isReadonly() {
      return !this.bTemplate && this.item.isEditableOnTemplate;
    },
    sumValue() {
      const v1 = +this.numeric1;
      const v2 = +this.numeric2;
      return v1 + v2;
    },
    curValue() {
      const v1 = this.numeric1 || "";
      const v2 = this.numeric2 || "";
      return `${v1}#${v2}`;
    },
  },
  methods: {
    isNumber(evt) {
      if (this._isDestroyed) {
        return;
      }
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
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.curValue;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        const [n1, n2] = getValues(this.item.selected);
        this.numeric1 = n1;
        this.numeric2 = n2;
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    },
    async checkLinked() {
      const vm = this;
      if (vm.applying) {
        return;
      }

      try {
        let linkedField = null;
        let linked = vm.linked.find((data) => {
          linkedField = data.fields.find((f) => f.field.id == vm.item.id);
          return linkedField;
        });
        if (!linked || !linkedField) {
          return;
        }
        const payload = {
          linkedId: linked.id,
          linkedFieldId: linkedField.id,
          garmentId: vm.garmentId,
          storeId: vm.storeId,
          value: vm.curValue,
          gtfsId: vm.item.gtfsId,
          customerId: vm.ongoingCustomer.id,
        };
        const resp = await vm.$http.post("/linked-measurement/check", {
          payload,
        });
        resp.data.forEach((item) => {
          const manu = item.field.parentManufacturer;
          if (manu.displayName && manu.displayName.length) {
            manu.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                item["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            item["showName"] = manu.name;
          }
          if (!item.showName) {
            item.showName = manu.name;
          }
          item.garmentType = item.field.parentGarmentType.name;
          item.fieldName = item.field.name;
        });
        vm.fields = resp.data;

        if (vm.fields.length) {
          vm.$refs.overwriteModal.open();
        } else {
          vm.applyToLinked();
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async applyToLinked() {
      const vm = this;
      if (vm.applying) {
        return;
      }
      vm.applying = true;

      try {
        let linkedField = null;
        let linked = vm.linked.find((data) => {
          linkedField = data.fields.find((f) => f.field.id == vm.item.id);
          return linkedField;
        });
        if (!linked || !linkedField) {
          vm.applying = false;
          return;
        }
        const payload = {
          linkedId: linked.id,
          linkedFieldId: linkedField.id,
          garmentId: vm.garmentId,
          storeId: vm.storeId,
          value: vm.curValue,
          customerId: vm.ongoingCustomer.id,
        };
        await vm.$http.post("/linked-measurement/apply", { payload });
        vm.$emit("linked-applied");
        const obj = {
          message: "Link successfully applied",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.applied = true;
        vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.applying = false;
    },
    async applyToEmpty(bAutoLink = false) {
      const vm = this;
      if (vm.applying) {
        return;
      }
      vm.applying = true;

      try {
        let linkedField = null;
        let linked = vm.linked.find((data) => {
          linkedField = data.fields.find((f) => f.field.id == vm.item.id);
          return linkedField;
        });
        if (!linked || !linkedField) {
          vm.applying = false;
          return;
        }
        const payload = {
          linkedId: linked.id,
          linkedFieldId: linkedField.id,
          garmentId: vm.garmentId,
          storeId: vm.storeId,
          value: vm.curValue,
          customerId: vm.ongoingCustomer.id,
          bAutoLink,
        };
        await vm.$http.post("/linked-measurement/apply-to-empty", { payload });
        if (vm._isDestroyed) {
          vm.$listeners["linked-applied"]();
        } else {
          vm.$emit("linked-applied");
        }
        const obj = {
          message: "Link successfully applied",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.applied = true;
        vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.applying = false;
    },
    handleKeyPad(key) {
      let numeric = "";
      if (this.curInput == this.$refs.textField1) {
        numeric = this.numeric1;
      } else if (this.curInput == this.$refs.textField2) {
        numeric = this.numeric2;
      }
      if (key == "enter") {
        if (this.isReadonly) {
          this.$emit("next");
        } else if (this.next()) {
          this.$emit("next");
        }
        return;
      } else if (key == -1) {
        if (numeric) {
          numeric = numeric.slice(0, numeric.length - 1);
        }
      } else if (typeof key == "string") {
        if (numeric) {
          numeric += key;
        } else {
          numeric = key;
        }
      } else if (typeof key == "number") {
        numeric = this.changeFloat(numeric, key);
      }

      if (this.curInput == this.$refs.textField1) {
        this.numeric1 = numeric;
      } else if (this.curInput == this.$refs.textField2) {
        this.numeric2 = numeric;
      }
    },
    next() {
      if (this.curInput == this.$refs.textField2) {
        return true;
      }
      if (this.curInput == this.$refs.textField1) {
        if (
          this.bAutoLink &&
          this.initialVal != this.curValue &&
          !this.applied &&
          this.curValue
        ) {
          this.applyToEmpty(true);
        }
        if (this.isReadonly) {
          return true;
        }
        this.$nextTick(() => {
          this.$refs.textField2.$refs.input.focus();
        });
      }
      return false;
    },
    prev() {
      if (this.curInput == this.$refs.textField1) {
        return true;
      }
      if (this.curInput == this.$refs.textField2) {
        this.$nextTick(() => {
          this.$refs.textField1.$refs.input.focus();
        });
      }
      return false;
    },
    changeFloat(numeric, key) {
      if (numeric) {
        let pos = `${numeric}`.indexOf(".");
        if (pos != -1) {
          numeric = `${numeric}`.slice(0, pos) + `${fractions[key]}`.slice(1);
        } else {
          numeric += `${fractions[key]}`.slice(1);
        }
      } else {
        numeric = fractions[key];
      }
      return numeric;
    },
    checkLinkedMeasurement() {
      if (
        this.bAutoLink &&
        this.initialVal != this.curValue &&
        !this.applied &&
        this.curValue
      ) {
        this.applyToEmpty(true);
      }
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
