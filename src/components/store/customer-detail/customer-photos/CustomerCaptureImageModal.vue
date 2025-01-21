<template>
  <v-dialog v-model="isOpen" fullscreen persistent>
    <v-card flat tile color="black">
      <div class="relative">
        <!-- live image -->
        <customer-web-cam
          @download="webcamImage"
          :device-id="deviceId"
          @cameras="onCameras"
          @camera-change="onCameraChange"
          ref="webCamera"
        />

        <!-- first-photo-headshot-notice -->
        <v-card flat class="first-photo-notice" v-if="isFront">
          <v-card-text class="d-flex align-center px-4 pt-3">
            <div class="mr-5">
              <v-icon size="22">mdi-account-circle</v-icon>
              <v-icon
                size="14"
                style="position: absolute; margin-left: -4px; margin-top: -2px"
              >
                mdi-creation
              </v-icon>
            </div>
            <div class="black--text explainer">
              Please take a front-facing photo of the customer. MTMPRO will
              automatically detect the customer's face and generate a profile
              photo for their record.
            </div>
          </v-card-text>
        </v-card>

        <v-fade-transition mode="out-in">
          <!-- capture photo button -->
          <v-btn
            v-if="captureButton"
            key="1"
            dark
            elevation="6"
            class="capture-btn"
            @click="capturePhoto()"
            x-large
            fab
          ></v-btn>
          <!-- retake button -->
          <v-btn
            v-else
            key="2"
            class="retake-photo-btn"
            plain
            dark
            @click="capturePhoto()"
            large
            v-ripple="false"
          >
            <v-icon size="22" left>mdi-refresh</v-icon>
            Retake Photo
          </v-btn>
        </v-fade-transition>
      </div>

      <!-- no webcam present notice -->
      <div v-if="!showWebcam && !hasCameraWorking">
        <v-alert outlined type="error" dense>
          This device does not have a camera enabled
        </v-alert>
      </div>

      <!-- card actions -->
      <v-card-actions
        class="py-2 action-button-area"
        :class="$vuetify.breakpoint.SmAndUp ? '' : 'px-2'"
      >
        <v-select
          :items="devices"
          item-text="label"
          item-value="deviceId"
          label="Select Camera"
          v-model="camera"
          solo
          flat
          dense
          hide-details
          class="camera-select-field"
        ></v-select>
        <v-spacer></v-spacer>
        <!-- <v-btn depressed text @click="clearField()" v-if="url">
          <v-icon left size="18">mdi-trash-can-outline</v-icon>
          Delete</v-btn
        > -->
        <v-btn
          color="primary lighten-1"
          @click="save()"
          :loading="updating"
          :disabled="!url"
          dark
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="cancel()"
          color="white"
          style="background-color: white !important"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script lang="ts">
  import CustomerWebCam from '@/components/store/customer-detail/customer-photos/CustomerWebCam.vue';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import { mapGetters } from 'vuex';

  export default {
    name: 'CustomerCaptureImageModal',
    mixins: [mixin, checkApp],
    props: {
      isFront: {
        type: Boolean,
        default: false,
      },
      updating: {
        type: Boolean,
        default: false,
      },
    },
    components: {
      CustomerWebCam,
    },
    data() {
      return {
        isOpen: false,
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
        captureButton: true,
      };
    },
    mounted() {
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
        this.$nextTick(() => {
          if (this.hasCameraWorking) {
            this.showWebcam = true;
            this.$nextTick(() => {
              this.takePhotoToggle(); //turns camera on
            });
          }
        });
      },
      cancel() {
        // close camera
        this.takePhotoToggle();
        setTimeout(() => {
          this.showWebcam = false;
          this.captureButton = true;
        }, 100);
        // close modal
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
      async setImgUrlndFile(fr, files) {
        this.imageUrl = fr.result;
        this.imageFile = files; // this is an image file that can be sent to server...
        return true;
      },
      takePhotoToggle() {
        setTimeout(() => {
          this.$refs.webCamera && this.$refs.webCamera.toggleCamera();
        }, 100);
      },
      capturePhoto() {
        setTimeout(() => {
          this.$refs.webCamera && this.$refs.webCamera.takePhoto();
        }, 100);
        setTimeout(() => {
          this.$refs.webCamera.downloadImage();
        }, 100);
        this.captureButton = !this.captureButton;
      },
      // handleCaptureAgain() {
      //   this.showWebcam = true;
      //   this.$nextTick(() => {
      //     this.takePhotoToggle();
      //   });
      // },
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
          this.url = '';
          this.showWebcam = false;
        }
      },
      save() {
        this.$emit('update', this.imageFile, this.index);
        setTimeout(() => {
          this.captureButton = true;
        }, 1000);
      },
    },
  };
</script>

<style lang="scss" scoped>
  .action-button-area {
    position: absolute;
    bottom: 0px;
    left: 0px;
    right: 0px;
    z-index: 2;
    background: rgba(255, 255, 255, 0.4);
    backdrop-filter: blur(12px);
  }
  .camera-select-field::v-deep {
    max-width: 260px;
    width: calc(50vw - 120px);
  }
  .first-photo-notice {
    position: absolute;
    background: rgba(255, 255, 255, 0.7);
    bottom: 200px;
    left: 0;
    right: 0;
    margin-left: auto;
    margin-right: auto;
    width: 90%;
    max-width: 380px;
  }
  .capture-btn {
    position: absolute;
    background-color: white !important;
    bottom: 100px;
    outline: white 5px solid;
    outline-offset: 2px;
    left: 0;
    right: 0;
    margin-left: auto;
    margin-right: auto;
    width: 60px;
    height: 60px;
  }
  .retake-photo-btn::v-deep {
    position: absolute;
    bottom: 110px;
    left: 0;
    right: 0;
    margin-left: auto;
    margin-right: auto;
    z-index: 2;
    width: 160px;
    > .v-btn__content {
      opacity: 1 !important;
    }
  }

  .webcam-container {
    height: 100%; /* Adjust based on the parent div's height */
    /* Width calculated to maintain 4:3 aspect ratio */
    width: calc((100% * 3) / 4);
  }
  @media (hover: none) and (pointer: coarse) {
    .alert {
      display: none;
    }
  }
</style>
