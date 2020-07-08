<template>
  <div class="container--upload-photo">
    <div>
      <div class="container--img-empty ma-2" v-if="!url && !showWebcam"></div>
      <div class="container--img ma-2 text-center" v-if="url && !showWebcam">
        <img :src="url" class="uploaded-img" />
      </div>
      <div v-if="showWebcam">
        <web-cam @download="webcamImage" ref="webCamera" />
      </div>
      <v-btn
        block
        class="ma-2"
        v-if="!showWebcam"
        @click="(showWebcam = true), takePhotoToggle()"
      >
        <v-icon left>mdi-camera</v-icon>take photo
      </v-btn>
      <v-btn block class="ma-2" v-if="showWebcam" @click="capturePhoto()">
        <v-icon left>mdi-camera</v-icon>capture photo
      </v-btn>
      <v-btn
        block
        class="ma-2"
        v-if="!showWebcam"
        @click="$refs.uploadImg.click()"
      >
        <input
          type="file"
          class="d-none"
          ref="uploadImg"
          accept="image/*"
          @change="onFilePicked"
        />
        <v-icon left>mdi-image</v-icon>upload photo
      </v-btn>
      <v-btn
        block
        class="ma-2"
        v-if="showWebcam"
        @click="cancelwebcamCapture()"
      >
        <v-icon left>mdi-close</v-icon>cancel
      </v-btn>
      <v-btn class="float-right mt-2" text @click="clearField()"
        >Clear Field</v-btn
      >
    </div>
  </div>
</template>

<script>
import WebCam from "@/components/store/edit-design/WebCam.vue";
export default {
  name: "EditDesignUploadPhoto",
  props: {
    item: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    WebCam
  },
  data() {
    return {
      imageName: "",
      imageUrl: "",
      imageFile: "",
      url: "",
      showWebcam: false
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    imageFile() {
      this.update();
    }
  },
  methods: {
    onFilePicked(e) {
      const files = e.target.files;
      const webcam = false;
      this.processImage(files[0], webcam);
    },
    async setImgUrlndFile(fr, files) {
      this.imageUrl = fr.result;
      this.imageFile = files; // this is an image file that can be sent to server...
      return true;
    },
    takePhotoToggle() {
      setTimeout(() => {
        this.$refs.webCamera.toggleCamera();
      }, 100);
    },
    capturePhoto() {
      setTimeout(() => {
        this.$refs.webCamera.takePhoto();
      }, 100);
      setTimeout(() => {
        this.$refs.webCamera.downloadImage();
      }, 100);
    },
    webcamImage(val) {
      const files = val;
      const webcam = true;
      this.processImage(files, webcam);
    },
    processImage(files, webcam) {
      this.url = URL.createObjectURL(files);
      if (files !== undefined) {
        this.imageName = files.name;
        if (this.imageName.lastIndexOf(".") <= 0) {
          return;
        }
        const fr = new FileReader();
        fr.readAsDataURL(files);
        fr.addEventListener(
          "load",
          () => this.setImgUrlndFile(fr, files),
          false
        );
        if (webcam) this.showWebcam = false;
      } else {
        this.imageName = "";
        this.imageFile = "";
        this.imageUrl = "";
        (this.url = ""), (this.showWebcam = false);
      }
    },
    cancelwebcamCapture() {
      this.takePhotoToggle(),
        setTimeout(() => {
          this.showWebcam = false;
        }, 100);
    },
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.imageFile;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        if (typeof this.item.selected === "string") {
          this.url = this.item.selected;
        } else {
          this.imageFile = this.item.selected;
          const webcam = false;
          if (this.imageFile) {
            this.processImage(this.imageFile, webcam);
          }
        }
      }
    },
    clearField() {
      this.imageName = "";
      this.imageFile = "";
      this.imageUrl = "";
      (this.url = ""), (this.showWebcam = false), this.update();
    }
  }
};
</script>

<style lang="scss" scoped>
.container--upload-photo {
  margin: 0 auto;
  width: 90%;
}
.uploaded-img {
  width: 90%;
  max-height: 250px;
}
.container--img-empty {
  width: 100%;
  height: 250px;
  background: #a7a7a7;
}
.container--img {
  width: 100%;
  height: 250px;
}
</style>
