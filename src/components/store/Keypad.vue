<template>
  <div>
    <v-card flat class="d-flex flex-row">
      <div class="d-flex flex-wrap" style="width: 210px">
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >7</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >8</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >9</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >4</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >5</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >6</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >1</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >2</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >3</v-card
        >
        <v-card
          flat
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >.</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button"
          >0</v-card
        >
        <v-card
          flat
          @click="item()"
          v-ripple="{ center: true, class: 'error--text' }"
          class="number-button"
        >
          <v-icon size="18">mdi-backspace-outline</v-icon>
        </v-card>
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="d-flex align-center justify-center"
          style="height: 54px; width: 100%; margin: 30px 3px 3px 3px"
        >
          Next<v-icon class="ml-2">mdi-arrow-right-bottom</v-icon></v-card
        >
      </div>
      <div class="d-flex flex-wrap flex-column ml-7" style="width: 64px">
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >¼</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >½</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >¾</v-card
        >
      </div>
      <div class="d-flex flex-wrap flex-column ml-2" style="width: 64px">
        <v-card
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          outlined
          class="number-button fraction"
          >⅛</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >⅜</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >⅝</v-card
        >
        <v-card
          outlined
          @click="item()"
          v-ripple="{ center: true, class: 'black--text' }"
          class="number-button fraction"
          >⅞</v-card
        >
      </div>
    </v-card>
  </div>
</template>

<script lang="ts">
export default {
  name: "keypad",
  data() {
    return {};
  },
  methods: {},
};
</script>
<style scoped lang="scss">
.number-button {
  width: 64px !important;
  height: 56px;
  margin: 3px;
  display: flex;
  -webkit-box-align: center !important;
  -ms-flex-align: center !important;
  align-items: center !important;
  -webkit-box-pack: center !important;
  -ms-flex-pack: center !important;
  justify-content: center !important;
  font-size: 1rem;
  &.fraction {
    font-size: 1.2rem !important;
    // color: rgba(0,0,0,.6);
  }
  &:before {
    opacity: 0 !important;
  }
}
</style>
