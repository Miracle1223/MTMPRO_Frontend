<template>
  <div>
    <v-card
      flat
      class="d-flex flex-column pa-2"
      color="background"
      :style="
        $vuetify.breakpoint.smAndDown ? 'width: 100%' : 'width: fit-content'
      "
    >
      <div class="d-flex flex-row">
        <div class="d-flex flex-wrap" style="width: 204px">
          <v-card
            @click="emitEvent('7')"
            @touchstart="emitEvent('7')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >7</v-card
          >
          <v-card
            @click="emitEvent('8')"
            @touchstart="emitEvent('8')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >8</v-card
          >
          <v-card
            @click="emitEvent('9')"
            @touchstart="emitEvent('9')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >9</v-card
          >
          <v-card
            @click="emitEvent('4')"
            @touchstart="emitEvent('4')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >4</v-card
          >
          <v-card
            @click="emitEvent('5')"
            @touchstart="emitEvent('5')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >5</v-card
          >
          <v-card
            @click="emitEvent('6')"
            @touchstart="emitEvent('6')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >6</v-card
          >
          <v-card
            @click="emitEvent('1')"
            @touchstart="emitEvent('1')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >1</v-card
          >
          <v-card
            @click="emitEvent('2')"
            @touchstart="emitEvent('2')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >2</v-card
          >
          <v-card
            @click="emitEvent('3')"
            @touchstart="emitEvent('3')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >3</v-card
          >
          <v-card
            v-if="showDecimal"
            @click="emitEvent('.')"
            @touchstart="emitEvent('.')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            ><span style="font-size: 1.5rem !important; margin-top: -2px"
              >.</span
            ></v-card
          >
          <v-card
            @click="emitEvent('0')"
            @touchstart="emitEvent('0')"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button"
            >0</v-card
          >
          <v-card
            @click="emitEvent(-1)"
            @touchstart="emitEvent(-1)"
            v-ripple="{ center: true, class: 'error--text' }"
            class="number-button"
          >
            <v-icon size="19" color="error">mdi-backspace-outline</v-icon>
          </v-card>
        </div>
        <div
          v-if="showFraction"
          class="d-flex flex-wrap flex-column"
          :class="$vuetify.breakpoint.xsOnly ? 'ml-auto' : 'ml-7'"
          style="width: 66px"
        >
          <v-card
            @click="emitEvent(2)"
            @touchstart="emitEvent(2)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >¼</v-card
          >
          <v-card
            @click="emitEvent(4)"
            @touchstart="emitEvent(4)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >½</v-card
          >
          <v-card
            @click="emitEvent(6)"
            @touchstart="emitEvent(6)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >¾</v-card
          >
        </div>
        <div
          v-if="showFraction"
          class="flex-wrap flex-column d-flex"
          style="width: 66px"
        >
          <v-card
            @click="emitEvent(1)"
            @touchstart="emitEvent(1)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >⅛</v-card
          >
          <v-card
            @click="emitEvent(3)"
            @touchstart="emitEvent(3)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >⅜</v-card
          >
          <v-card
            @click="emitEvent(5)"
            @touchstart="emitEvent(5)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >⅝</v-card
          >
          <v-card
            @click="emitEvent(7)"
            @touchstart="emitEvent(7)"
            v-ripple="{ center: true, class: 'black--text' }"
            class="number-button fraction"
            >⅞</v-card
          >
        </div>
      </div>
      <div style="max-width: 359px">
        <v-card
          @click="emitEvent('enter')"
          @touchstart="emitEvent('enter')"
          v-ripple="{ center: true, class: 'black--text' }"
          class="align-center justify-center"
          :class="$vuetify.breakpoint.xsOnly ? 'd-none' : 'd-flex'"
          style="
            height: 54px;
            width: 100%;
            margin: 30px 3px 3px 3px;
            overflow: hidden;
          "
        >
          Next<v-icon class="ml-2">mdi-arrow-right-bottom</v-icon></v-card
        >
      </div>
    </v-card>
  </div>
</template>

<script lang="ts">
export default {
  name: "keypad",
  props: {
    measurementUnit: {
      type: Number,
      default: 0,
    },
    showDecimal: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      showFraction: true,
    };
  },
  mounted() {
    this.showFraction = !this.measurementUnit;
    // window.addEventListener("keydown", this.keyPressed);
  },
  beforeDestroy() {
    // window.removeEventListener("keydown", this.keyPressed);
  },
  methods: {
    emitEvent(key) {
      this.$emit("key-pressed", key);
    },
    keyPressed(event) {
      const keyCode = event.keyCode;

      if (keyCode >= 48 && keyCode <= 57) {
        this.$emit("key-pressed", String.fromCharCode(keyCode));
      } else if (keyCode == 46) {
        this.$emit("key-pressed", String.fromCharCode(keyCode));
      } else if (keyCode == 8) {
        this.$emit("key-pressed", -1);
      }
    },
  },
};
</script>
<style scoped lang="scss">
.v-card::v-deep {
  touch-action: manipulation;
}
.number-button {
  position: relative;
  width: 62px !important;
  height: 58px;
  margin: 3px;
  display: flex;
  -webkit-box-align: center !important;
  -ms-flex-align: center !important;
  align-items: center !important;
  -webkit-box-pack: center !important;
  -ms-flex-pack: center !important;
  justify-content: center !important;
  font-size: 1.1rem !important;

  // transition: all 100ms ease;
  // &:active {
  //   margin-top: 6px !important;
  //   margin-bottom: -6px !important;
  //   webkit-box-shadow: none !important;
  //   box-shadow: none !important
  // }
  // &.backspace {
  //   outline: 3px solid #f1d6d6;
  //   outline-offset: -3px;
  // }

  &.fraction {
    font-size: 1.36rem !important;
    font-family: "Roboto", sans-serif;
    // color: rgba(0,0,0,.6);
  }
  &:before {
    opacity: 0 !important;
  }
  &:after {
    content: "";
    position: absolute;
    top: -3px;
    left: -3px;
    width: 68px;
    height: 64px;
  }
}

@media only screen and (max-width: 600px) {
  .number-button {
    height: 50px;
  }
}
</style>
