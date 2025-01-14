<template>
  <div class="web-camera-container mb-3">
    <div
      v-if="isCameraOpen && isLoading"
      class="camera-loading d-flex align-center"
    >
      <v-progress-circular
        indeterminate
        color="white"
        class="circular-load"
        width="2"
      ></v-progress-circular>
    </div>
    <div
      v-if="isCameraOpen"
      v-show="!isLoading"
      class="camera-box"
      :class="{ flash: isShotPhoto }"
    >
      <div class="camera-shutter" :class="{ flash: isShotPhoto }"></div>

      <video
        v-show="!isPhotoTaken"
        ref="camera"
        class="video-canvas"
        :width="containerWidth"
        :height="337.5"
        :src="source"
        :playsinline="playsinline"
        autoplay
      ></video>

      <canvas
        v-show="isPhotoTaken"
        id="photoTaken"
        ref="canvas"
        class="video-canvas"
      ></canvas>
    </div>
  </div>
</template>

<script>
  export default {
    data() {
      return {
        isCameraOpen: false,
        isPhotoTaken: false,
        isShotPhoto: false,
        isLoading: false,
        source: null,
        camerasListEmitted: false,
        cameras: [],
        ratio: 1.777777778,
      };
    },
    props: {
      selectFirstDevice: {
        type: Boolean,
        default: false,
      },
      deviceId: {
        type: String,
        default: null,
      },
      playsinline: {
        type: Boolean,
        default: true,
      },
      resolution: {
        type: Object,
        default: null,
        validator: (value) => {
          return value.height && value.width;
        },
      },
    },
    mounted() {
      this.setupMedia();
    },
    watch: {
      deviceId(id) {
        this.changeCamera(id);
      },
    },
    computed: {
      containerWidth() {
        if (this.$vssWidth <= 375) {
          return 330;
        } else if (this.$vssWidth <= 425) {
          return 380;
        } else {
          return 450;
        }
      },
    },
    methods: {
      toggleCamera() {
        if (this.isCameraOpen) {
          this.isCameraOpen = false;
          this.isPhotoTaken = false;
          this.isShotPhoto = false;
          this.stopCameraStream();
        } else {
          this.isCameraOpen = true;
          if (this.deviceId) {
            this.loadCamera(this.deviceId);
          }
          // this.createCameraElement();
        }
      },
      createCameraElement() {
        this.isLoading = true;

        const constraints = (window.constraints = {
          audio: false,
          video: true,
        });

        navigator.mediaDevices
          .getUserMedia(constraints)
          .then((stream) => {
            this.isLoading = false;
            if (this.$refs.camera) {
              this.$refs.camera.srcObject = stream;
              stream.getVideoTracks()[0].applyConstraints({
                aspectRatio: 1.777777778,
              });
            }
          })
          .catch((error) => {
            this.isLoading = false;
            alert("Maybe the browser didn't support or there is some errors.");
            console.error('media', error);
          });
      },
      stopCameraStream() {
        if (
          this.$refs.camera &&
          'srcObject' in this.$refs.camera &&
          this.$refs.camera.srcObject
        ) {
          let tracks = this.$refs.camera.srcObject.getTracks();
          tracks.forEach((track) => {
            track.stop();
          });
        }
      },

      takePhoto() {
        const stream = this.$refs.camera.srcObject;
        this.$root.$emit('update-default-camera', this.deviceId);
        if (!this.isPhotoTaken) {
          this.isShotPhoto = true;

          const FLASH_TIMEOUT = 50;

          setTimeout(() => {
            this.isShotPhoto = false;
          }, FLASH_TIMEOUT);
        }

        this.isPhotoTaken = !this.isPhotoTaken;

        const canvas = this.$refs.canvas;
        const context = this.$refs.canvas.getContext('2d');
        // let ratio = 1.777777778;
        let height = 337.5;
        let width = 450;
        try {
          const setting = stream.getVideoTracks()[0].getSettings();
          this.ratio = setting.aspectRatio;
          if (isNaN(this.ratio)) {
            this.ratio = setting.width / setting.height;
          }
          width = this.ratio * height;
        } catch (err) {
          width = height * this.ratio;
          alert('error: ', width);
        }

        canvas.width = width;
        canvas.height = height;

        context.drawImage(this.$refs.camera, 0, 0, width, height);
        // if (this.$vssWidth <= 375) {
        //   context.drawImage(this.$refs.camera, 0, 0, 330, 337.5);
        // } else if (this.$vssWidth <= 425) {
        //   context.drawImage(this.$refs.camera, 0, 0, 380, 337.5);
        // } else {
        //   context.drawImage(this.$refs.camera, 0, 0, 450, 337.5);
        // }
      },
      legacyGetUserMediaSupport() {
        // Check for vendor-prefixed versions of getUserMedia
        return (
          navigator.mediaDevices.getUserMedia ||
          navigator.webkitGetUserMedia ||
          navigator.mozGetUserMedia ||
          navigator.msGetUserMedia ||
          navigator.oGetUserMedia
        );
      },
      setupMedia() {
        if (navigator.mediaDevices === undefined) {
          navigator.mediaDevices = {};
        }

        if (navigator.mediaDevices.getUserMedia === undefined) {
          navigator.mediaDevices.getUserMedia =
            this.legacyGetUserMediaSupport();
        }

        this.testMediaAccess();
      },

      /**
       * load available cameras
       */
      loadCameras() {
        navigator.mediaDevices
          .enumerateDevices()
          .then((deviceInfos) => {
            for (let i = 0; i !== deviceInfos.length; i++) {
              let deviceInfo = deviceInfos[i];
              if (deviceInfo.kind === 'videoinput') {
                this.cameras.push(deviceInfo);
              }
            }

            this.cameras.sort((a, b) => {
              const aStatus =
                a.label.search(/back/i) >= 0
                  ? -1
                  : a.label.search(/front/i) >= 0
                  ? 1
                  : 0;
              const bStatus =
                b.label.search(/back/i) >= 0
                  ? -1
                  : b.label.search(/front/i) >= 0
                  ? 1
                  : 0;
              return aStatus - bStatus;
            });

            if (this.cameras.length == 2) {
              const frontCam = this.cameras.find(
                (cam) => cam.label.search(/front/i) >= 0
              );
              const backCam = this.cameras.find(
                (cam) => cam.label.search(/back/i) >= 0
              );

              if (frontCam && backCam) {
                this.cameras = [backCam, frontCam];
              } else {
                const [cam0, cam1] = this.cameras;
                this.cameras = [cam1, cam0];
              }
            }
          })
          .then(() => {
            if (!this.camerasListEmitted) {
              if (this.selectFirstDevice && this.cameras.length > 0) {
                this.deviceId = this.cameras[0].deviceId;
              }

              this.$emit('cameras', this.cameras);
              this.camerasListEmitted = true;
            }
          })
          .catch((error) => {
            const obj = {
              message: 'notsupported',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          });
      },
      testMediaAccess() {
        let constraints = { video: true };

        if (this.resolution) {
          constraints.video = {};
          constraints.video.height = this.resolution.height;
          constraints.video.width = this.resolution.width;
        }
        navigator.mediaDevices
          .getUserMedia(constraints)
          .then((stream) => {
            //Make sure to stop this MediaStream
            if (stream) {
              let tracks = stream.getTracks();
              tracks.forEach((track) => {
                track.stop();
              });
              this.loadCameras();
            }
          })
          .catch((error) => {
            const obj = {
              message: 'error',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            console.error('media', error);
          });
      },

      /**
       * load the camera passed as index!
       */
      loadCamera(device) {
        let constraints = { video: { deviceId: { exact: device } } };

        if (this.resolution) {
          constraints.video.height = this.resolution.height;
          constraints.video.width = this.resolution.width;
        }

        navigator.mediaDevices
          .getUserMedia(constraints)
          .then((stream) => this.loadSrcStream(stream))
          .catch((error) => {
            console.error('media', error);
            const obj = {
              message: 'error',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          });
      },

      changeCamera(deviceId) {
        this.stopCameraStream();
        this.$emit('camera-change', deviceId);
        this.loadCamera(deviceId);
      },

      loadSrcStream(stream) {
        if ('srcObject' in this.$refs.camera) {
          // new browsers api
          this.$refs.camera.srcObject = stream;
        } else {
          // old broswers
          this.source = window.HTMLMediaElement.srcObject(stream);
        }
        // Emit video start/live event
        this.$refs.camera.onloadedmetadata = () => {
          this.$emit('video-live', stream);
        };
        this.$emit('started', stream);
      },

      async downloadImage() {
        const canvas = document
          .getElementById('photoTaken')
          .toDataURL('image/jpeg');
        const file = await this.dataURItoBlob(canvas);
        this.$emit('download', file, this.ratio);
      },
      dataURItoBlob(dataURI) {
        // convert base64/URLEncoded data component to raw binary data held in a string
        var byteString;
        if (dataURI.split(',')[0].indexOf('base64') >= 0)
          byteString = atob(dataURI.split(',')[1]);
        else byteString = unescape(dataURI.split(',')[1]);
        // separate out the mime component
        var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        // write the bytes of the string to a typed array
        var ia = new Uint8Array(byteString.length);
        for (var i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        return new File([ia], 'webCamImage.jpeg', { type: mimeString });
      },
    },
    beforeDestroy() {
      this.stopCameraStream();
    },
  };
</script>

<style lang="scss" scoped>
  .circular-load {
    margin: 0 auto;
  }
  .web-camera-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    height: 250px;
    background: #2f2f2f;
    border-radius: 5px;
    -webkit-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
    -moz-box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);
    box-shadow: inset 0px 0px 20px 0px rgba(0, 0, 0, 0.6);

    .video-canvas {
      width: 100%;
      height: 250px;
      margin-bottom: -6px;
    }

    .camera-box {
      .camera-shutter {
        opacity: 0;
        width: 100%;
        height: 100%;
        background-color: #fff;
        position: absolute;
        left: 0;
        top: 0;

        &.flash {
          opacity: 1;
        }
      }
    }

    .camera-loading {
      height: 250px;
      position: relative;

      ul {
        height: 100%;
        position: absolute;
        width: 100%;
        z-index: 999999;
        margin: 0;
      }
    }
  }
</style>
