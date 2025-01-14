<template>
  <div style="z-index: 2" class="ml-1">
    <v-checkbox
      id="checkbox"
      ref="checkbox"
      v-model="switchToggle"
      color="primary"
      @change="update()"
      :label="item.selected ? 'Yes' : 'No'"
      :ripple="false"
      :class="switchToggle && pulseReady ? 'pulse' : ''"
      :off-icon="'mdi-close-box-outline'"
    ></v-checkbox>
  </div>
</template>
<script>
  import mixin from '@/utils/mixin';
  export default {
    name: 'EditDesignBoolean',
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      bAutoNext: {
        type: Boolean,
        default: true,
      },
    },
    mounted() {
      this.setDefault();
      //TIMER
      this.timer = setInterval(() => {
        if (!this.bAutoNext) {
          return;
        }
        if (this.startTimer) {
          this.progress += 15; //2.5
        }
        if (this.progress > 100) {
          this.$emit('next');
        }
      }, 50); //3.8actual timer
      document.addEventListener('keydown', this.keyToggle);
    },
    beforeDestroy() {
      clearInterval(this.timer);
      document.removeEventListener('keydown', this.keyToggle);
    },
    data() {
      return {
        switchToggle: false,
        initialVal: null,
        pulseReady: false,
        timer: null,
        progress: 0,
        startTimer: false,
      };
    },
    methods: {
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.switchToggle;
        this.$emit('update', updatedVal);
        this.pulseReady = true;
        if (!this.switchToggle) {
          this.settings = undefined;
          this.startTimer = false;
          this.progress = 0;
        } else {
          if (this.bAutoNext) {
            this.startTimer = true;
          }
          this.progress = 0;
        }
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.switchToggle = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      keyToggle(e) {
        if (this._isDestroyed) {
          return;
        }
        if (e.key == ' ' || e.code == 'Space' || e.keyCode == 32) {
          e.preventDefault();
          this.switchToggle = !this.switchToggle;
          this.update();
        } else return;
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  $checkSize: 40px !important;
  .v-input::v-deep {
    width: fit-content;
    .mdi-checkbox-marked::before {
      content: '\F0C52';
      font-size: $checkSize;
      z-index: 2;
    }
    .mdi-close-box-outline::before {
      color: lightgray;
      font-size: $checkSize;
      z-index: 2;
    }
    &:hover .v-input--selection-controls__input::after {
      content: '';
      height: 43px;
      width: 96px;
      position: absolute;
      border-radius: 5px;
      background: rgba(0, 0, 0, 0.03);
      margin-top: -10px;
      margin-left: -10px;
      z-index: 0;
    }
    .v-input--selection-controls__input {
      &::before {
        content: '';
        height: 26px;
        width: 28px;
        position: absolute;
        border-radius: 3px;
        background: white;
        margin-top: -1px;
        margin-left: -2px;
        z-index: 1;
      }
    }
  }
  .pulse:after {
    content: '';
    height: 30px;
    width: 30px;
    position: absolute;
    border-radius: 50%;
    animation: pulse 2s;
    animation-iteration-count: 1;
    z-index: 0;
    margin-top: 0px;
    margin-left: -3px;
  }

  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(148, 146, 143, 0.7);
    }

    70% {
      box-shadow: 0 0 0 26px rgba(255, 82, 82, 0);
    }

    100% {
      box-shadow: 0 0 0 0 rgba(255, 82, 82, 0);
    }
  }
</style>
