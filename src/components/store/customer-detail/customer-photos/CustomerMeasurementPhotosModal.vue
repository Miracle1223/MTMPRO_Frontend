<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card color="secondary">
      <v-toolbar color="secondary">
        <div style="left: 0; right: 0; top: 0; bottom: 0" class="absolute">
          <div style="margin: 14px auto; width: fit-content">
            <v-btn
              color="white"
              class="mr-2"
              @click="handlePrev"
              :disabled="isStart"
              :dark="isStart"
            >
              <v-icon left>mdi-chevron-left</v-icon>
              Prev
            </v-btn>
            <v-btn
              color="white"
              @click="handleNext"
              :disabled="isEnd"
              :dark="isEnd"
            >
              Next
              <v-icon right>mdi-chevron-right</v-icon>
            </v-btn>
          </div>
        </div>
        <div class="ml-auto">
          <v-menu left offset-y transition="slide-y-transition">
            <template v-slot:activator="{ on, attrs }">
              <v-btn icon dark v-bind="attrs" v-on="on" class="mr-3" small>
                <v-icon size="20">mdi-dots-vertical</v-icon>
              </v-btn>
            </template>
            <v-card>
              <v-list dense class="padded">
                <v-list-item @click="$emit('delete', index)">
                  <v-list-item-icon>
                    <v-icon color="error" size="15">
                      mdi-trash-can-outline
                    </v-icon>
                  </v-list-item-icon>
                  <v-list-item-content>
                    <v-list-item-title>Delete Photo</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-card>
          </v-menu>
          <v-btn color="white" @click="close">Done</v-btn>
        </div>
      </v-toolbar>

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
        window.addEventListener('keydown', this.handleKeydown);
      },
      close() {
        this.dialog = false;
        window.removeEventListener('keydown', this.handleKeydown);
      },
      handleKeydown(event) {
        if (event.key === 'ArrowLeft') {
          this.handlePrev();
        } else if (event.key === 'ArrowRight') {
          this.handleNext();
        }
      },
      handlePrev() {
        if (!this.isStart) {
          this.index =
            (this.index + this.measurementImages.length - 1) %
            this.measurementImages.length;
        }
      },
      handleNext() {
        if (!this.isEnd) {
          this.index =
            (this.index + this.measurementImages.length + 1) %
            this.measurementImages.length;
        }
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
