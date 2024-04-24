<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card color="secondary">
      <v-toolbar color="secondary"
        ><div style="margin: 0 auto">
          <v-btn
            color="white"
            class="mr-2"
            @click="handlePrev"
            :disabled="isStart"
            :dark="isStart"
          >
            <v-icon left> mdi-chevron-left</v-icon>Prev
          </v-btn>
          <v-btn
            color="white"
            @click="handleNext"
            :disabled="isEnd"
            :dark="isEnd"
            >Next<v-icon right> mdi-chevron-right</v-icon></v-btn
          >
          <v-btn
            color="white"
            @click="$emit('delete', index)"
            class="ml-2 error--text"
            ><v-icon color="error" size="15" left>mdi-trash-can-outline</v-icon
            >Delete</v-btn
          >
        </div>

        <v-btn color="white" @click="dialog = false">Done</v-btn></v-toolbar
      >
      <div class="text-center image-container">
        <img :src="measurementImages[index]" class="image" />
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    activator: String,
    measurementImages: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      index: 0,
    };
  },
  computed: {
    // ...mapGetters(["storeId"]),
    isStart() {
      return !this.measurementImages.some((el, i) => i < this.index && el);
    },
    isEnd() {
      return !this.measurementImages.some((el, i) => i > this.index && el);
    },
  },
  methods: {
    open(index) {
      this.dialog = true;
      this.index = index;
    },
    close() {
      this.dialog = false;
    },
    findProperPosition() {
      if (this.measurementImages.every((el) => !el)) {
        this.close();
        return;
      }
      for (let i = this.index - 1; i >= 0; i--) {
        if (this.measurementImages[i]) {
          this.index = i;
          return;
        }
      }
      for (let i = this.index + 1; i < this.measurementImages.length; i++) {
        if (this.measurementImages[i]) {
          this.index = i;
          return;
        }
      }
    },
    handlePrev() {
      this.index =
        (this.index + this.measurementImages.length - 1) %
        this.measurementImages.length;
    },
    handleNext() {
      this.index =
        (this.index + this.measurementImages.length + 1) %
        this.measurementImages.length;
    },
  },
};
</script>
<style scoped lang="scss">
.image-container {
  height: calc(100vh - 90px);

  .image {
    height: 100%;
    width: 100%;
    object-fit: contain;
  }
}
</style>
