<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card>
      <v-card-title>Add Image</v-card-title>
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
            <img :src="url" class="uploaded-img" />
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
                elevation="0"
                block
                dark
                color="primary"
                @click="(showWebcam = true), takePhotoToggle()"
                large
              >
                <v-icon left>mdi-camera</v-icon>
                Use Camera
              </v-btn>
            </v-col>
            <!-- 'Use Camera' if mobile -->
            <v-col v-if="!hasCameraWorking" class="mobile-cam col-12 pb-0">
              <v-btn
                block
                color="primary"
                @click="$refs.CaptureUploadImg.click()"
                large
              >
                <input
                  type="file"
                  class="d-none pb-0"
                  ref="CaptureUploadImg"
                  accept="image/*"
                  capture="environment"
                  @change="onFilePicked"
                />
                <v-icon left>mdi-camera</v-icon>
                Use Camera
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
                  accept="image/*"
                  @change="onFilePicked"
                />
                <v-icon color="primary" left>mdi-folder-open</v-icon>
                Choose File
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
              ></v-select>
            </v-col>

            <!-- capture photo button -->
            <v-col class="col-12 pt-0">
              <v-btn
                block
                dark
                elevation="0"
                class="photo-btn"
                @click="capturePhoto()"
                large
              >
                <v-icon class="white--text" left size="20">
                  mdi-camera-iris
                </v-icon>
                Capture
              </v-btn>
            </v-col>
            <!--Cancel Capture-->
            <v-col class="col-12 pt-0">
              <v-btn
                elevation="0"
                depressed
                block
                v-if="showWebcam"
                @click="cancelwebcamCapture()"
                large
              >
                Cancel
              </v-btn>
            </v-col>
          </v-row>
        </v-scroll-y-reverse-transition>
        <!-- <div class="w-100 text-right">
        </div> -->
      </v-card-text>
      <!-- <v-divider></v-divider> -->
      <v-card-actions>
        <v-spacer></v-spacer>
        <!-- <v-btn depressed text @click="clearField()" v-if="url">
          <v-icon left size="18">mdi-trash-can-outline</v-icon>
          Delete</v-btn
        > -->
        <v-btn
          color="primary"
          @click="ok()"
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
<script lang="ts">
  import WebCam from '@/components/store/edit-form/child-fields/WebCam.vue';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import { mapGetters } from 'vuex';
  export default {
    name: 'DialogCaptureImage',
    mixins: [mixin, checkApp],
    props: {
      // item: {
      //   type: Object,
      //   default: () => {},
      // },
    },
    components: {
      WebCam,
    },
    data() {
      return {
        isOpen: false,
        loading: false,
        hasCameraWorking: false,
        imageName: '',
        imageUrl: '',
        imageFile: '',
        url: '',
        showWebcam: false,
        initialVal: null,
        camera: null,
        deviceId: null,
        devices: [],
        index: -1,
      };
    },
    mounted() {
      this.setDefault();
      this.checkCamera();
    },
    computed: {
      ...mapGetters(['defaultCamera', 'defaultCameraForMobile']),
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
      open(index) {
        this.imageFile = '';
        this.imageUrl = '';
        this.url = '';
        this.isOpen = true;
        this.index = index;
      },
      cancel() {
        this.isOpen = false;
      },
      checkCamera() {
        let canEnumerate = false;
        if (
          typeof MediaStreamTrack !== 'undefined' &&
          'getSources' in MediaStreamTrack &&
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
              if (deviceInfo.kind === 'videoinput') {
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
          if (this.imageName.lastIndexOf('.') <= 0) {
            return;
          }
          const fr = new FileReader();
          fr.readAsDataURL(files);
          fr.addEventListener(
            'load',
            () => this.setImgUrlndFile(fr, files),
            false
          );
          if (webcam) this.showWebcam = false;
        } else {
          this.imageName = '';
          this.imageFile = '';
          this.imageUrl = '';
          (this.url = ''), (this.showWebcam = false);
        }
      },
      cancelwebcamCapture() {
        this.takePhotoToggle(),
          setTimeout(() => {
            this.showWebcam = false;
          }, 100);
      },
      ok() {
        this.isOpen = false;
        this.$emit('update', this.imageFile, this.index);
      },
      setDefault() {
        // if (Object.keys(this.item).length) {
        //   if (typeof this.item.selected === "string") {
        //     this.url = this.item.selected;
        //     this.initialVal = this.item.selected ? this.item.selected : "";
        //   } else {
        //     this.imageFile = this.item.selected;
        //     const webcam = false;
        //     if (this.imageFile) {
        //       this.processImage(this.imageFile, webcam);
        //     }
        //   }
        // }
      },
      clearField() {
        this.imageName = '';
        this.imageFile = '';
        this.imageUrl = '';
        (this.url = ''), (this.showWebcam = false);
      },
    },
  };
</script>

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
