<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title style="text-align: center;"
        >Generating PDF...
        <v-spacer></v-spacer>
        <v-btn @click="close()" plain>
          <v-icon left size="16" class="mr-1">mdi-close</v-icon>
          Hide
        </v-btn>
      </v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="py-1" style="width: fit-content; margin: 0 auto;">
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check1">
              <v-icon size="25" color="success">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Design Details</div>
          </div>
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check2">
              <v-icon size="25" color="success">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Measurements</div>
          </div>
          <div>
            <div class="d-inline-block mr-2 checkmark" id="check3">
              <v-icon size="25" color="success">mdi-check</v-icon>
            </div>
            <div class="d-inline-block subtitle-1">Photos</div>
          </div>
        </div>
      </v-card-text>
      <v-card-text class="pt-0 pb-6">
        <v-progress-linear
          style="width: 100%; margin: 0 auto;"
          color="primary"
          indeterminate
          height="3"
        ></v-progress-linear>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
<script lang="ts">
export default {
  props: {
    activator: String
  },
  data() {
    return {
      isOpen: false
    };
  },
  methods: {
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
  animation-delay: 1.5s;
}
#check2 {
  animation-delay: 5s;
}
#check3 {
  animation-delay: 9s;
}
.checkmark {
  top: -4px;
  position: relative;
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
