<template>
  <div>
    <div v-if="item.name == 'Photo 1 (Front)'" class="mb-5">
      <v-icon size="23" class="mr-1" style="margin-top: -3px"
        >mdi-image-auto-adjust</v-icon
      >
      This photo will automatically generate the client's profile photo if a
      face is detected
    </div>
    <!-- IMAGE CONTAINERS -->
    <div>
      <!-- empty -->
      <div
        class="container--img-empty mb-3 d-none d-sm-flex"
        v-if="!url && !showWebcam"
      ></div>
      <!-- with image -->
      <div class="container--img mb-3 text-center" v-if="url && !showWebcam">
        <!-- condition on div below -->
        <div class="crop-button">
          <v-btn
            color="white"
            @click="crop"
            class="primary--text"
            v-if="!cropped"
          >
            <v-icon left color="primary">
              {{ cropping ? "mdi-content-save" : "mdi-crop" }}
            </v-icon>
            {{ cropping ? "Save" : "Crop" }}
          </v-btn>
          <v-btn
            class="ml-1"
            color="white"
            v-if="cropping"
            @click="cropping = false"
            >Cancel</v-btn
          >
        </div>
        <cropper
          ref="cropper"
          class="uploaded-img"
          :src="url"
          :stencil-props="{
            aspectRatio: ratio,
          }"
          v-if="cropping"
        />
        <img
          ref="refImage"
          :src="url"
          class="uploaded-img"
          @load="onLoad"
          v-else
        />
      </div>
      <!-- live image -->
      <div v-if="showWebcam">
        <web-cam
          @download="webcamImage"
          :device-id="deviceId"
          @cameras="onCameras"
          @camera-change="onCameraChange"
          ref="webCamera"
        />
      </div>
    </div>

    <!-- SELECT OPTIONS -->
    <v-scroll-y-reverse-transition leave-absolute>
      <v-row class="pt-1" v-if="!showWebcam">
        <!-- 'Use Camera' if camera is working -->
        <v-col v-if="hasCameraWorking" class="col-12">
          <v-btn
            depressed
            block
            dark
            color="primary"
            large
            @click="(showWebcam = true), takePhotoToggle()"
          >
            <v-icon left>mdi-camera</v-icon>Use Camera
          </v-btn>
        </v-col>
        <!-- 'Use Camera' if mobile -->
        <v-col v-if="!hasCameraWorking" class="mobile-cam col-12 pb-0">
          <v-btn
            depressed
            large
            block
            color="primary"
            @click="$refs.CaptureUploadImg.click()"
          >
            <input
              type="file"
              class="d-none pb-0"
              ref="CaptureUploadImg"
              accept=".heic,image/*"
              capture="environment"
              @change="onFilePicked"
            />
            <v-icon left>mdi-camera</v-icon>Use Camera
          </v-btn>
        </v-col>
        <!-- alert if camera is not working -->
        <v-col
          v-if="!hasCameraWorking"
          class="alert col-12 pt-5 pb-0 mb-n3 mt-n3"
        >
          <v-alert outlined type="error" dense>
            This device does not have a camera enabled
          </v-alert>
        </v-col>
        <!-- 'Choose File' -->
        <v-col class="col-12 pt-0">
          <v-btn
            block
            depressed
            class="primary--text"
            @click="$refs.uploadImg.click()"
            large
          >
            <input
              type="file"
              class="d-none"
              ref="uploadImg"
              accept=".heic,image/*"
              @change="onFilePicked"
            />
            <v-icon color="primary" left>mdi-folder-open</v-icon>Choose File
          </v-btn>
        </v-col>
      </v-row>
    </v-scroll-y-reverse-transition>

    <!-- SHOW IF CAMERA ON -->
    <v-scroll-y-reverse-transition leave-absolute hide-on-leave>
      <v-row v-if="showWebcam" class="pt-3">
        <!-- select device input -->
        <v-col class="col-12 pb-0">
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

        <!-- capture photo button -->
        <v-col class="col-12 pt-0">
          <v-btn block dark depressed class="photo-btn" @click="capturePhoto()">
            <v-icon class="white--text" left size="20">mdi-camera-iris</v-icon
            >Capture
          </v-btn>
        </v-col>
        <!--Cancel Capture-->
        <v-col class="col-12 pt-0">
          <v-btn
            depressed
            block
            v-if="showWebcam"
            @click="cancelwebcamCapture()"
          >
            Cancel
          </v-btn>
        </v-col>
      </v-row>
    </v-scroll-y-reverse-transition>
    <div class="w-100 text-right">
      <v-btn
        class="mt-12 error--text"
        depressed
        text
        @click="clearField()"
        v-if="url"
      >
        <v-icon left size="17" color="error">mdi-trash-can-outline</v-icon>
        Delete</v-btn
      >
    </div>
  </div>
</template>
<script>
import WebCam from "@/components/store/edit-form/child-fields/WebCam.vue";
import mixin from "@/utils/mixin";
import { Cropper } from "vue-advanced-cropper";
import "vue-advanced-cropper/dist/style.css";
import heic2any from "heic2any";
import { mapGetters } from "vuex";

export default {
  name: "EditDesignUploadPhoto",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {},
    },
    isMobile: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    WebCam,
    Cropper,
  },
  data() {
    return {
      hasCameraWorking: false,
      cropping: false,
      cropped: false,
      ratio: 1.777777778,
      imageName: "",
      imageUrl: "",
      imageFile: "",
      url: "",
      showWebcam: false,
      initialVal: null,
      camera: null,
      deviceId: null,
      devices: [],
    };
  },
  mounted() {
    this.setDefault();
    this.checkCamera();
  },
  computed: {
    ...mapGetters(["defaultCamera", "defaultCameraForMobile"]),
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
      const hasDefaultCamera = (deviceId) =>
        this.devices.some((el) => el.deviceId === deviceId);
      if (this.isMobile && hasDefaultCamera(this.defaultCameraForMobile)) {
        this.camera = this.defaultCameraForMobile;
        this.deviceId = this.defaultCameraForMobile;
      } else if (!this.isMobile && hasDefaultCamera(this.defaultCamera)) {
        this.camera = this.defaultCamera;
        this.deviceId = this.defaultCamera;
      } else if (first) {
        this.camera = first.deviceId;
        this.deviceId = first.deviceId;
      }
    },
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
        navigator.mediaDevices.enumerateDevices().then((deviceInfos) => {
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
      if (!files || !files.length) {
        return;
      }
      const vm = this;

      const reader = new FileReader();
      if (files[0].name.endsWith(".heic")) {
        const blob = new Blob([files[0]], { type: files[0].type });
        heic2any({ blob })
          .then((result) => {
            let url = null;
            if (Array.isArray(result)) {
              url = URL.createObjectURL(result[0]);
            } else {
              url = URL.createObjectURL(result);
            }
            const image = new Image();

            //Set the Base64 string return from FileReader as source.
            image.src = url;

            //Validate the File Height and Width.
            image.onload = function () {
              const height = this.height;
              const width = this.width;

              const webcam = false;
              vm.ratio = width / height;
              vm.processImage(url, webcam, true);
              return true;
            };
          })
          .catch((e) => {
            console.log(e);
          });
        return;
      }
      //Read the contents of Image File.
      reader.readAsDataURL(files[0]);
      reader.onload = function (e) {
        //Initiate the JavaScript Image object.
        const image = new Image();

        //Set the Base64 string return from FileReader as source.
        image.src = e.target.result;

        //Validate the File Height and Width.
        image.onload = function () {
          const height = this.height;
          const width = this.width;

          const webcam = false;
          vm.ratio = width / height;
          vm.processImage(files[0], webcam);
          return true;
        };
      };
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
    webcamImage(val, ratio) {
      const files = val;
      const webcam = true;
      this.ratio = ratio;
      this.processImage(files, webcam);
    },
    processImage(files, webcam, isHeic = false) {
      this.cropping = false;
      if (isHeic) {
        this.url = files;
      } else {
        this.url = URL.createObjectURL(files);
      }
      if (files !== undefined) {
        this.imageName = files.name || "";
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
    cropImage() {
      const { canvas } = this.$refs.cropper.getResult();
      canvas.toBlob((blob) => {
        this.imageFile = blob;
        this.url = URL.createObjectURL(blob);
        this.cropping = false;
        this.cropped = true;
      });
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
          if (this.initialVal) {
            this.cropped = true;
          }
        } else {
          this.imageFile = this.item.selected;
          const webcam = false;
          if (this.imageFile) {
            this.processImage(this.imageFile, webcam);
            this.cropped = true;
          }
        }
      }
    },
    clearField() {
      this.imageName = "";
      this.imageFile = "";
      this.imageUrl = "";
      (this.url = ""), (this.showWebcam = false), this.update();
    },
    crop() {
      if (this.cropping) {
        this.cropImage();
      } else {
        this.cropping = true;
      }
    },
    onLoad() {
      if (this.$refs.refImage) {
        this.ratio =
          this.$refs.refImage.naturalWidth / this.$refs.refImage.naturalHeight;
      }
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
.v-input::v-deep {
  .v-label {
    left: 12px !important;
  }
  .v-select__selections {
    padding: 4px 12px !important;
  }
}
.container--img-empty,
.uploaded-img {
  width: 100%;
  height: 250px;
  background: #2f2f2f !important;
  border-radius: 5px;
  -webkit-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  -moz-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
}
.uploaded-img::v-deep {
  object-fit: contain;

  .vue-advanced-cropper__background,
  .vue-advanced-cropper__foreground {
    width: 100%;
    height: 250px;
    border-radius: 5px;
    background: #2f2f2f !important;
  }
}
.container--img {
  position: relative;
  width: 100%;
  height: 250px;
  border-radius: 5px;
  background: #2f2f2f !important;
}
.photo-btn {
  -webkit-animation: color_change 1s infinite alternate;
  -moz-animation: color_change 1s infinite alternate;
  -ms-animation: color_change 1s infinite alternate;
  -o-animation: color_change 1s infinite alternate;
  animation: color_change 1s infinite alternate;
}
.crop-button {
  position: absolute;
  top: 10px;
  left: 12px;
  z-index: 10;
}
// @media screen and (max-width: 700px) {
//   .crop-button {
//     left: 40px;
//   }
// }
@-webkit-keyframes color_change {
  from {
    background-color: #4aaa7c;
  }
  to {
    background-color: #3c8662;
  }
}
.mobile-cam {
  display: none;
}
@media (hover: none) and (pointer: coarse) {
  .alert {
    display: none;
  }
  .mobile-cam {
    display: block;
  }
}
</style>
