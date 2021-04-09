<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>Add Fabric Image </v-card-title>
      <v-card-text class="pt-0 pb-5">
        <div class="container--img-empty mb-3" v-if="!url && !showWebcam"></div>
        <div class="container--img mb-3 text-center" v-if="url && !showWebcam">
          <img :src="url" class="uploaded-img" />
        </div>
        <div v-if="showWebcam">
          <web-cam
            @download="webcamImage"
            :device-id="deviceId"
            @cameras="onCameras"
            @camera-change="onCameraChange"
            ref="webCamera"
          />
        </div>

        <!-- buttons -->
        <v-row class="pt-2">
          <v-col cols="12" v-if="showWebcam">
            <v-select
              :items="devices"
              item-text="label"
              item-value="deviceId"
              label="Select Camera"
              v-model="camera"
              outlined
              dense
            >
            </v-select>
          </v-col>
          <v-col md="6" sm="12" v-if="hasCameraWorking">
            <!--Take Photo-->
            <v-btn
              block
              large
              depressed
              dark
              color="primary"
              v-if="!showWebcam"
              @click="(showWebcam = true), takePhotoToggle()"
            >
              <v-icon class="mr-2" size="22">mdi-camera</v-icon>Use Camera
            </v-btn>
            <!--Capture Photo-->
            <v-btn
              depressed
              block
              large
              dark
              class="photo-btn"
              v-if="showWebcam"
              @click="capturePhoto()"
            >
              <v-icon class="white--text mr-2" size="22">mdi-camera-iris</v-icon
              >Capture
            </v-btn>
          </v-col>
          <v-col v-if="!hasCameraWorking" md="6" sm="12">
            <v-btn
              block
              large
              depressed
              @click="$refs.CaptureUploadImg.click()"
            >
              <input
                type="file"
                class="d-none pb-0"
                ref="CaptureUploadImg"
                accept="image/*"
                capture="environment"
                @change="onFilePicked"
              />
              <v-icon class="mr-2">mdi-camera</v-icon>Use Camera
            </v-btn>
          </v-col>
          <v-col md="6" sm="12">
            <!--Upload Image-->
            <v-btn
              block
              large
              depressed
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
              <v-icon class="mr-2">mdi-image</v-icon>Choose File
            </v-btn>
            <!--Cancel Capture-->
            <v-btn
              large
              depressed
              block
              outlined
              dark
              class="primary--text"
              v-if="showWebcam"
              @click="cancelwebcamCapture()"
            >
              <v-icon color="primary" class="mr-3">mdi-close</v-icon>Cancel
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text large @click="cancel()" class="px-12">
          Cancel
        </v-btn>
        <v-btn
          large
          depressed
          color="primary"
          class="px-12"
          :disabled="disableBtn"
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script lang="ts">
import WebCam from "@/components/store/edit-design/WebCam.vue";
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignUploadPhoto",
  mixins: [mixin],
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
      isOpen: false,
      hasCameraWorking: false,
      imageName: "",
      imageUrl: "",
      imageFile: "",
      url: "",
      showWebcam: false,
      initialVal: null,
      camera: null,
      deviceId: null,
      devices: []
    };
  },
  mounted() {
    this.setDefault();
    this.checkCamera();
  },
  watch: {
    imageFile() {
      this.update();
    },
    camera(id) {
      this.deviceId = id;
    },
    devices() {
      // Once we have a list select the first one`
      const [first, ...tail] = this.devices;
      if (first) {
        this.camera = first.deviceId;
        this.deviceId = first.deviceId;
      }
    }
  },
  methods: {
    checkCamera() {
      let canEnumerate = false;
      if (
        typeof MediaStreamTrack !== "undefined" &&
        "getSources" in MediaStreamTrack &&
        this.$vssWidth > 380
      ) {
        canEnumerate = true;
      } else if (
        navigator.mediaDevices &&
        !!navigator.mediaDevices.enumerateDevices &&
        this.$vssWidth > 380
      ) {
        canEnumerate = true;
      }
      if (canEnumerate) {
        navigator.mediaDevices.enumerateDevices().then(deviceInfos => {
          for (let i = 0; i !== deviceInfos.length; i++) {
            let deviceInfo = deviceInfos[i];
            if (deviceInfo.kind === "videoinput") {
              this.hasCameraWorking = true;
              return;
            }
          }
        });
      } else {
        this.hasCameraWorking = false;
        return;
      }
    },
    onCameras(cameras) {
      this.devices = cameras;
    },
    onCameraChange(deviceId) {
      this.deviceId = deviceId;
      this.camera = deviceId;
    },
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
          this.initialVal = this.item.selected ? this.item.selected : "";
        } else {
          this.imageFile = this.item.selected;
          const webcam = false;
          if (this.imageFile) {
            this.processImage(this.imageFile, webcam);
          }
        }
      }
    },
    open() {
      this.isOpen = true;
    },
    cancel() {
      //   this.imageName = "";
      //   this.imageFile = "";
      //   this.imageUrl = "";
      //   (this.url = ""), (this.showWebcam = false), this.update();
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss">
// <style lang="scss" scoped src="../../scss/formmodal.scss">
</style>
<style lang="scss" scoped>
.container--img-empty,
.uploaded-img {
  width: 100%;
  height: 250px;
  background: #2f2f2f;
  border-radius: 5px;
  -webkit-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  -moz-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
}
.uploaded-img {
  object-fit: contain;
}
.container--img {
  width: 100%;
  height: 250px;
}
.photo-btn {
  -webkit-animation: color_change 1s infinite alternate;
  -moz-animation: color_change 1s infinite alternate;
  -ms-animation: color_change 1s infinite alternate;
  -o-animation: color_change 1s infinite alternate;
  animation: color_change 1s infinite alternate;
}
@-webkit-keyframes color_change {
  from {
    background-color: #4aaa7c;
  }
  to {
    background-color: #3c8662;
  }
}
</style>
