<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title style="text-align: center;">Generating PDF...</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="py-1" style="width: fit-content; margin: 0 auto;">
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check1">
              <v-icon size="25" color="success" class="mt-n1">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Garment Details</div>
          </div>
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check2">
              <v-icon size="25" color="success" class="mt-n1">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Measurements</div>
          </div>
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check3">
              <v-icon size="25" color="success" class="mt-n1">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Photos</div>
          </div>
        </div>
      </v-card-text>
      <v-card-text class="pt-0 pb-6">
        <v-progress-linear
          style="width: 100%; margin: 0 auto;"
          color="accent"
          indeterminate
          height="5"
        ></v-progress-linear>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script lang="ts">
import CustomListItem from "./review-and-lock/CustomListItem.vue";
export default {
  components: {
    CustomListItem
  },
  props: {
    activator: String
  },
  data() {
    return {
      isOpen: false,
      emptyItems: [],
      items: [
        { message: "Garment Details", done: false },
        { message: "Measurements", done: false },
        { message: "Photos", done: false }
      ],
      interval: null
    };
  },
  // mounted(){
  //   window.setInterval(()=>{
  //     this.items.done;
  //   }, 4000);
  // },
  methods: {
    created() {
      this.interval = setInterval(() => {
        if (this.items.length) {
          this.items.push(this.emptyItems.shift());
        } else {
          clearInterval(this.interval);
        }
      }, 1000);
    },

    // displayMessage(){
    //   return this.message.values();
    //   // const first = this.message.shift();
    //   // this.message = this.message.concat(first);
    //   // this.message = this.message.slice();

    // },
    open() {
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss">
#check1 {
  animation-delay: 3s;
}
#check2 {
  animation-delay: 6s;
}
#check3 {
  animation-delay: 9s;
}

.checkmark {
  opacity: 0;
  -webkit-animation: checkmark-anim 1s forwards; /* Safari 4+ */
  -moz-animation: checkmark-anim 1s forwards; /* Fx 5+ */
  -o-animation: checkmark-anim 1s forwards; /* Opera 12+ */
  animation: checkmark-anim 1s forwards; /* IE 10+, Fx 29+ */
}

@-o-keyframes checkmark-anim {
  0% {
    opacity: 0;
    transform: translateX(-10px);
  }
  100% {
    opacity: 1;
  }
}
@-webkit-keyframes checkmark-anim {
  0% {
    opacity: 0;
    transform: translateX(-10px);
  }
  100% {
    opacity: 1;
  }
}
@-moz-keyframes checkmark-anim {
  0% {
    opacity: 0;
    transform: translateX(-10px);
  }
  100% {
    opacity: 1;
  }
}
@keyframes checkmark-anim {
  0% {
    opacity: 0;
    transform: translateX(-10px);
  }
  100% {
    opacity: 1;
  }
}
</style>
