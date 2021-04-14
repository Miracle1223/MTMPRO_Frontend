<template>
  <div>
    <v-text-field
      spellcheck="false"
      autocomplete="new-password"
      autofocus
      v-model="numeric"
      v-on:keypress="isNumber($event)"
      solo
      flat
      hide-details
      class="input-border"
      inputmode="decimal"
      pattern="[0-9]*"
    />
    <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(numeric = null), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignSelectNumeric",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    showclear: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      numeric: null,
      initialVal: null
    };
  },
  mounted() {
    this.setDefault();
    // searchMobileToggle.addEventListener("click", function() {
    //   if (mobileSearchblock.classList.contains("active")) {
    //     searchField.setAttribute("autofocus", "autofocus");
    //     searchField.focus();
    //   } else {
    //     searchField.removeAttribute("autofocus");
    //   }
    // });
  },
  watch: {
    numeric() {
      this.update();
    }
  },
  methods: {
    isNumber(evt) {
      evt = evt ? evt : window.event;
      var charCode = evt.which ? evt.which : evt.keyCode;
      if (
        charCode > 31 &&
        (charCode < 48 || charCode > 57) &&
        charCode !== 46
      ) {
        evt.preventDefault();
      } else {
        return true;
      }
    },
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.numeric;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.numeric = this.item.selected;
        // this.initialVal = this.item.selected ? this.item.selected : -1;
        // const typeOfSelectedVal = typeof this.item.selected;
        // if (typeOfSelectedVal !== "number") {
        //   this.initialVal = -1;
        // } else {
        this.initialVal = this.item.selected ? this.item.selected : -1;
        // }
      }
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="css"></style>
