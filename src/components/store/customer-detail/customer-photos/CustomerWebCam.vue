<template>
  <div
    v-if="isCameraOpen"
    v-show="!isLoading"
    class="d-flex align-center justify-center photo-container"
  >
    <!-- id="app"  -->
    <!-- <div
      v-if="isCameraOpen && isLoading"
      class="camera-loading d-flex align-center"
    >
      <v-progress-circular
        indeterminate
        color="white"
        class="circular-load"
        width="2"
      ></v-progress-circular>
    </div> -->
    <!-- White flash effect on capture -->
    <div class="camera-shutter" :class="{ flash: isShotPhoto }"></div>
    <!-- Live Camera Viw -->
    <video
      v-show="!isPhotoTaken"
      ref="camera"
      class="live-camera"
      :src="source"
      :playsinline="playsinline"
      autoplay
      muted
    ></video>
    <!-- Preview Taken Photo -->
    <canvas
      v-show="isPhotoTaken"
      id="photoTaken"
      ref="canvas"
      class="captured-photo"
    ></canvas>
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
        activeDeviceId: null,
        cameras: [],
        ratio: 1.777777778,
      };
    },
    props: {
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
    methods: {
      toggleCamera() {
        if (this.isCameraOpen) {
          this.isCameraOpen = false;
          this.isPhotoTaken = false;
          this.isShotPhoto = false;
          this.stopCameraStream();
          this.activeDeviceId = null;
        } else {
          this.isCameraOpen = true;
          this.startCamera(this.deviceId);
        }
      },
      // Open the stream first, then enumerate. Device labels only exist once
      // permission is granted, and reusing this stream instead of the old
      // probe-stop-reopen cycle avoids black video on iOS Safari. Without a
      // remembered device we ask for the rear camera; desktop browsers
      // ignore facingMode and give the default webcam.
      startCamera(deviceId) {
        this.isLoading = true;
        const video = deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: { ideal: 'environment' } };
        if (this.resolution) {
          video.height = this.resolution.height;
          video.width = this.resolution.width;
        }
        navigator.mediaDevices
          .getUserMedia({ audio: false, video })
          .then((stream) => {
            this.isLoading = false;
            this.loadSrcStream(stream);
            const [track] = stream.getVideoTracks();
            const settings =
              track && track.getSettings ? track.getSettings() : {};
            this.activeDeviceId = settings.deviceId || deviceId || null;
            // Sync the parent's picker to the device that actually opened
            // before emitting the list, so the parent's own device watcher
            // does not restart the stream.
            if (this.activeDeviceId) {
              this.$emit('camera-change', this.activeDeviceId);
            }
            this.loadCameras();
          })
          .catch((error) => {
            // A remembered device can be gone (unplugged, browser profile
            // reset). Retry once with no device preference.
            if (deviceId) {
              this.startCamera(null);
              return;
            }
            this.isLoading = false;
            console.error('media', error);
            this.$root.openSnackbar({
              message: this.cameraErrorMessage(error),
              color: 'error',
            });
            this.$emit('error', error);
          });
      },
      cameraErrorMessage(error) {
        switch (error && error.name) {
          case 'NotAllowedError':
          case 'SecurityError':
            return 'Camera access is blocked. Allow camera access for this site in your browser settings.';
          case 'NotFoundError':
          case 'OverconstrainedError':
            return 'No camera was found on this device.';
          case 'NotReadableError':
          case 'AbortError':
            return 'The camera is in use by another app. Close it and try again.';
          default:
            return 'The camera could not be started.';
        }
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
        let height = 600;
        let width = 800;
        try {
          const setting = stream.getVideoTracks()[0].getSettings();
          this.ratio = setting.aspectRatio;
          if (isNaN(this.ratio)) {
            this.ratio = setting.width / setting.height;
          }
          width = this.ratio * height;
        } catch (err) {
          width = height * this.ratio;
        }

        canvas.width = width;
        canvas.height = height;

        context.drawImage(this.$refs.camera, 0, 0, width, height);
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
      },

      /**
       * load available cameras
       */
      loadCameras() {
        navigator.mediaDevices
          .enumerateDevices()
          .then((deviceInfos) => {
            this.cameras = deviceInfos.filter(
              (deviceInfo) => deviceInfo.kind === 'videoinput'
            );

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

            this.$emit('cameras', this.cameras);
          })
          .catch((error) => {
            console.error('media', error);
          });
      },
      changeCamera(deviceId) {
        // The parent echoes camera-change back through the deviceId prop;
        // only restart the stream for an actual switch.
        if (
          !this.isCameraOpen ||
          !deviceId ||
          deviceId === this.activeDeviceId
        ) {
          return;
        }
        this.stopCameraStream();
        this.startCamera(deviceId);
      },

      loadSrcStream(stream) {
        // The video element renders on the same tick the camera opens, so
        // wait for it before attaching.
        this.$nextTick(() => {
          const video = this.$refs.camera;
          if (!video) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          if ('srcObject' in video) {
            // new browsers api
            video.srcObject = stream;
          } else {
            // old broswers
            this.source = window.HTMLMediaElement.srcObject(stream);
          }
          // Emit video start/live event
          video.onloadedmetadata = () => {
            // iOS does not autoplay reliably without an explicit play().
            const played = video.play();
            if (played && played.catch) {
              played.catch(() => {});
            }
            this.$emit('video-live', stream);
          };
          this.$emit('started', stream);
        });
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
  .photo-container {
    width: 100%;
    height: 100vh;
    background-color: black;
    video.live-camera {
      width: 100%;
      height: auto;
      max-height: 100vh;
      // max-height: calc(100vh - 286px);
    }
    canvas.captured-photo {
      width: 100%;
      max-width: calc((100vh * 4) / 3);
      height: auto;
      image-rendering: -webkit-optimize-contrast;
    }
  }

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

  .camera-loading {
    min-height: 250px;
    height: calc(100vh - 350px);
    position: relative;

    ul {
      height: 100%;
      position: absolute;
      width: 100%;
      z-index: 999999;
      margin: 0;
    }
  }
</style>
