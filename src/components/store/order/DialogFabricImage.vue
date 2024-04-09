<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card>
      <v-card-title>Add Fabric Image </v-card-title>
      <v-card-text class="pt-0 pb-5">
        <!-- IMAGE CONTAINERS -->
        <div>
          <!-- empty -->
          <div
            class="container--img-empty mb-3 d-none d-sm-flex"
            v-if="!url && !showWebcam"
          ></div>
          <!-- with image -->
          <div
            class="container--img mb-3 text-center"
            v-if="url && !showWebcam"
          >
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

        <div style="height: 125px">
          <!-- SELECT OPTIONS -->
          <v-scroll-y-reverse-transition leave-absolute>
            <v-row class="pt-2" v-if="!showWebcam">
              <!-- 'Use Camera' if camera is working -->
              <v-col v-if="hasCameraWorking" class="col-md-12 col-sm-12 pb-0">
                <v-btn
                  large
                  block
                  color="primary"
                  @click="(showWebcam = true), takePhotoToggle()"
                  class="elevation-0"
                >
                  <v-icon left>mdi-camera</v-icon>Use Camera
                </v-btn>
              </v-col>
              <!-- 'Use Camera' if mobile -->
              <v-col
                v-if="!hasCameraWorking"
                class="mobile-cam col-md-12 col-sm-12 pb-0"
              >
                <v-btn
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
                  <v-icon left size="22">mdi-camera</v-icon>Use Camera
                </v-btn>
              </v-col>
              <!-- alert if camera is not working -->
              <v-col
                v-if="!hasCameraWorking"
                class="alert col-sm-12 col-md-12 pt-5 pb-0 mb-n3 mt-n3"
              >
                <v-alert outlined type="error" dense>
                  This device does not have a camera enabled
                </v-alert>
              </v-col>
              <!-- 'Choose File' -->
              <v-col
                class="col-sm-12"
                :class="hasCameraWorking ? 'col-md-12' : 'col-md-12'"
              >
                <v-btn
                  large
                  block
                  depressed
                  class="primary--text"
                  @click="$refs.uploadImg.click()"
                >
                  <input
                    type="file"
                    class="d-none"
                    ref="uploadImg"
                    accept=".heic,image/*"
                    @change="onFilePicked"
                  />
                  <v-icon left>mdi-folder-open</v-icon>Choose File
                </v-btn>
              </v-col>
            </v-row>
          </v-scroll-y-reverse-transition>

          <!-- SHOW IF CAMERA ON -->
          <v-scroll-y-reverse-transition leave-absolute hide-on-leave>
            <v-row v-if="showWebcam" class="pt-3">
              <!-- select device input -->
              <v-col class="col-md-12 pb-0">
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
              <v-col class="col-md-12 col-sm-12 pt-0 mt-n2">
                <v-btn
                  block
                  depressed
                  dark
                  class="photo-btn"
                  @click="capturePhoto()"
                >
                  <v-icon class="white--text" left size="20"
                    >mdi-camera-iris</v-icon
                  >Capture
                </v-btn>
              </v-col>
              <!--Cancel Capture-->
              <!-- <v-col class="col-md-6 col-sm-12 pt-0">
        <v-btn
          large
          depressed
          block
          v-if="showWebcam"
          @click="cancelwebcamCapture()"
        >
          Cancel
        </v-btn>
      </v-col> -->
            </v-row>
          </v-scroll-y-reverse-transition>
        </div>
        <!-- <div class="w-100 text-right">
      <v-btn
      class="mt-12"
        depressed
        text
        @click="clearField()"
        v-if="url"
      >
        <v-icon left>mdi-delete</v-icon>
        Delete</v-btn
      >
    </div> -->
      </v-card-text>
      <!-- <v-divider></v-divider> -->
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          @click="saveFabricImage"
          :loading="loading"
          :disabled="!url"
          elevation="0"
        >
          Save
        </v-btn>
        <v-btn text @click="cancel()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script>
import WebCam from "@/components/store/edit-form/child-fields/WebCam.vue";
import mixin from "@/utils/mixin";
import { mapGetters } from "vuex";
import heic2any from "heic2any";
import checkApp from "@/utils/checkApp";

export default {
  name: "FabricImageModal",
  mixins: [mixin, checkApp],
  props: {
    garment: {
      type: Object,
      default: () => {},
    },
  },
  components: {
    WebCam,
  },
  data() {
    return {
      isOpen: false,
      cropping: false,
      cropped: false,
      ratio: 1.777777778,
      hasCameraWorking: false,
      imageName: "",
      imageUrl: "",
      imageFile: "",
      url: "",
      showWebcam: false,
      initialVal: null,
      camera: null,
      deviceId: null,
      devices: [],
      loading: false,
    };
  },
  mounted() {
    this.checkCamera();
  },
  watch: {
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
    cancelwebcamCapture() {
      this.takePhotoToggle(),
        setTimeout(() => {
          this.showWebcam = false;
        }, 100);
    },
    open() {
      this.isOpen = true;
      this.cropping = false;
      if (this.garment.garmentImage) {
        this.url = this.garment.garmentImage;
        this.cropped = true;
      } else {
        this.cropped = false;
      }
    },
    cancel() {
      this.imageName = "";
      this.imageFile = "";
      this.imageUrl = "";
      (this.url = ""), (this.showWebcam = false);
      this.isOpen = false;
    },
    async saveFabricImage() {
      const vm = this;
      vm.loading = true;
      const resp = await vm.handleImgUpload(this.imageFile);
      let obj = { value: null, fieldId: null };
      if (resp && resp.imgUrl) {
        obj.value = resp.imgUrl;
      } else {
        vm.loading = false;
        return;
      }
      if (!this.garment.garmentImageId) {
        const { data } = await vm.$http.get(
          `/garment/form/${this.storeId}/${vm.garment.id}/${vm.garment.form.manufacturer.id}`
        );
        if (data.garmentType) {
          data.garmentType.childFields.forEach((el) => {
            if (
              el.name === "fabric image" &&
              el.type === "BOOKEND_DESIGN_TOP"
            ) {
              obj.fieldId = el.id;
            }
          });
        } else if (data.compositeGarmentType) {
          data.compositeGarmentType.garmentTypeData[0].childFields.forEach(
            (el) => {
              if (
                el.name === "fabric image" &&
                el.type === "BOOKEND_DESIGN_TOP"
              ) {
                obj.fieldId = el.id;
              }
            }
          );
        }
      } else {
        obj.fieldId = this.garment.garmentImageId;
      }
      const payload = {
        status: "DRAFT",
        gstatus: "DRAFT",
        garmentId: this.garment.id,
        create: [],
        update: [],
      };
      payload.create.push(obj);
      try {
        await vm.$http.put("/garment/solo/editValue", payload);
        this.garment.garmentImage = obj.value;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loading = false;
      vm.cancel();
    },
    async handleImgUpload(imagetobeuploaded) {
      if (imagetobeuploaded) {
        const vm = this;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        };
        try {
          const formData = new FormData();
          formData.append("image", imagetobeuploaded);
          const resp = await vm.$http.post(
            "/garment/upload-image",
            formData,
            options
          );
          if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
            const obj = {
              message: "Image has been uploaded",
              color: "info",
            };
            vm.$root.openSnackbar(obj);
            return resp.data;
          } else {
            const obj = {
              message: "Error uploading image",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return false;
          }
        } catch (error) {
          const obj = {
            message:
              "Error: Image exceeds the maximum file size of 7 megabytes",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      } else {
        return false;
      }
    },
    crop() {
      if (this.cropping) {
        this.cropImage();
      } else {
        this.cropping = true;
      }
    },
    onLoad() {
      this.ratio =
        this.$refs.refImage.naturalWidth / this.$refs.refImage.naturalHeight;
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
  },
  computed: {
    ...mapGetters(["storeId", "defaultCamera", "defaultCameraForMobile"]),
  },
};
</script>
<style lang="scss" scoped>
.container--img-empty,
.uploaded-img::v-deep {
  width: 100%;
  height: 250px;
  background: #2f2f2f;
  border-radius: 5px;
  -webkit-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  -moz-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
  .vue-advanced-cropper__foreground {
    background: #2f2f2f !important;
    border-radius: 5px;
  }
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
