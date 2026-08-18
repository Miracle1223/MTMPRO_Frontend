<template>
  <div class="fabric-photo">
    <div
      class="fabric-photo__header d-flex align-baseline justify-space-between mb-1"
    >
      <span class="fabric-photo__label">Photo</span>
      <!-- The one quiet switch between camera and file. Using it also makes
           that source the remembered default (handled by the parent). -->
      <button
        v-if="mode === 'idle' && !disabled"
        type="button"
        class="fabric-photo__link"
        @click="switchSource"
      >
        {{ altLabel }}
      </button>
    </div>

    <!-- Idle: a dashed slot that opens the remembered source directly. -->
    <button
      v-if="mode === 'idle'"
      type="button"
      class="fabric-photo__slot"
      :disabled="disabled || uploading"
      @click="startCapture"
    >
      <v-progress-circular
        v-if="uploading"
        indeterminate
        size="20"
        width="2"
        color="primary"
      ></v-progress-circular>
      <template v-else>
        <v-icon size="17" class="fabric-photo__slot-icon">{{ srcIcon }}</v-icon>
        <v-card-text class="fabric-photo__slot-text">{{ srcCta }}</v-card-text>
      </template>
    </button>

    <!-- Camera: viewfinder with the shutter over it, no nested modal. -->
    <div v-if="mode === 'camera'">
      <div class="fabric-photo__viewfinder">
        <web-cam
          ref="webCamera"
          :device-id="deviceId"
          @cameras="onCameras"
          @camera-change="onCameraChange"
          @download="onWebcamImage"
          @error="onCameraError"
        />
        <div class="fabric-photo__hint">
          <v-icon size="13" color="white">
            mdi-image-filter-center-focus-strong
          </v-icon>
          <span>Fill the frame with the swatch</span>
        </div>
        <button
          v-if="isTouchDevice && devices.length > 1"
          type="button"
          class="fabric-photo__flip"
          @click="flipCamera"
        >
          <v-icon size="18" color="white">mdi-camera-flip-outline</v-icon>
        </button>
        <button
          type="button"
          class="fabric-photo__shutter"
          :disabled="uploading"
          @click="capturePhoto"
        >
          <v-progress-circular
            v-if="uploading"
            indeterminate
            size="22"
            width="2"
            color="primary"
          ></v-progress-circular>
        </button>
      </div>
      <!-- Desktop picks a webcam; phone flips with the overlay button above. -->
      <div v-if="!isTouchDevice" class="fabric-photo__devices">
        <v-select
          v-model="camera"
          :items="devices"
          item-text="label"
          item-value="deviceId"
          prepend-inner-icon="mdi-webcam"
          hide-details
          dense
          outlined
          class="fabric-photo__device-select"
        ></v-select>
        <button type="button" class="fabric-photo__link" @click="cancelCapture">
          Cancel
        </button>
      </div>
      <div v-else class="fabric-photo__mobile-actions">
        <button type="button" class="fabric-photo__link" @click="cancelCapture">
          Cancel
        </button>
        <button
          type="button"
          class="fabric-photo__link ml-auto"
          @click="switchSource"
        >
          Upload a file instead
        </button>
      </div>
    </div>

    <!-- Attached. No filename: the value is a storage URL, so its basename is
         a meaningless hash - the thumbnail identifies the photo. -->
    <div v-if="mode === 'done'" class="fabric-photo__attached">
      <img :src="value" class="fabric-photo__thumb" />
      <div class="fabric-photo__attached-text">
        <div class="fabric-photo__attached-state">
          <v-icon size="14" color="#458a77">mdi-check-circle</v-icon>
          <span>Attached</span>
        </div>
      </div>
      <!-- Grouped so the three sit tighter than the row's own gap, which is
           spacing the thumbnail from the text and is too wide between icons.
           Spans carry the tooltip rather than the buttons: a disabled v-btn
           takes no pointer events, so the tooltip explaining why it is
           disabled would be the one thing you could not read. -->
      <div class="fabric-photo__actions">
        <!-- Viewing is read-only, so it stays enabled on locked garments. It
             leads because it is the only one that always works. -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <span v-on="on">
              <v-btn icon small @click="showFull = true">
                <v-icon size="17">mdi-arrow-expand</v-icon>
              </v-btn>
            </span>
          </template>
          <span>View image</span>
        </v-tooltip>
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <span v-on="on">
              <v-btn icon small :disabled="disabled" @click="startCapture">
                <v-icon size="17">mdi-refresh</v-icon>
              </v-btn>
            </span>
          </template>
          <span>Replace image</span>
        </v-tooltip>
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <span v-on="on">
              <v-btn
                icon
                small
                :disabled="disabled"
                @click="$emit('input', '')"
              >
                <!-- The app's delete glyph, and error only while it can act:
                     a red icon that does nothing reads as a warning. -->
                <v-icon size="17" :color="disabled ? '' : 'error'">
                  mdi-trash-can-outline
                </v-icon>
              </v-btn>
            </span>
          </template>
          <span>Delete</span>
        </v-tooltip>
      </div>
    </div>

    <!-- Lightbox. width auto plus a plain img so the dialog takes the photo's
         own shape: a fixed-width dialog letterboxed every portrait swatch,
         leaving a wide band of empty dialog down both sides. -->
    <v-dialog :value="showFull" width="auto" @input="showFull = false">
      <img
        v-if="showFull"
        :src="value"
        class="fabric-photo__full"
        @click="showFull = false"
      />
    </v-dialog>

    <!-- One input for both jobs: `capture` is set only when the camera source
         is wanted but getUserMedia is unavailable (most phones in the app). -->
    <input
      type="file"
      class="d-none"
      ref="fileInput"
      accept=".heic,image/*"
      :capture="nativeCapture"
      :disabled="disabled"
      @change="onFilePicked"
    />
  </div>
</template>

<script>
  import WebCam from '@/components/store/edit-form/child-fields/WebCam.vue';
  import checkApp from '@/utils/checkApp';

  export default {
    name: 'FabricPhotoField',
    mixins: [checkApp],
    components: {
      WebCam,
    },
    props: {
      // Uploaded image url; empty means nothing attached yet.
      value: {
        type: String,
        default: '',
      },
      // 'camera' or 'file' - owned by the drawer so all cards agree, and so
      // the choice can be remembered for next time.
      source: {
        type: String,
        default: 'camera',
      },
      disabled: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        mode: 'idle',
        uploading: false,
        showFull: false,
        devices: [],
        camera: null,
        deviceId: null,
        hasCameraWorking: false,
      };
    },
    computed: {
      // checkApp's isMobile misses iOS, which is most of the phones here.
      isTouchDevice() {
        return this.isMobile || this.isIos;
      },
      wantsCamera() {
        return this.source === 'camera';
      },
      srcIcon() {
        return this.wantsCamera
          ? 'mdi-camera-outline'
          : 'mdi-folder-open-outline';
      },
      srcCta() {
        return this.wantsCamera
          ? 'Take a photo of the swatch'
          : 'Choose a file';
      },
      altLabel() {
        return this.wantsCamera
          ? 'Upload a file instead'
          : 'Use camera instead';
      },
      // Only ask for the native camera when we cannot show one inline.
      nativeCapture() {
        return this.wantsCamera && !this.hasCameraWorking
          ? 'environment'
          : null;
      },
    },
    watch: {
      value: {
        immediate: true,
        handler(val) {
          // The parent owns the truth: a url means attached, cleared means idle.
          if (val) {
            this.mode = 'done';
          } else if (this.mode === 'done') {
            this.mode = 'idle';
          }
        },
      },
      camera(id) {
        this.deviceId = id;
      },
      devices() {
        const [first] = this.devices;
        if (first && !this.camera) {
          this.camera = first.deviceId;
          this.deviceId = first.deviceId;
        }
      },
    },
    mounted() {
      this.checkCamera();
    },
    methods: {
      // Enumerate video inputs; if the camera fails to start later,
      // onCameraError drops back to the native capture input.
      checkCamera() {
        const canEnumerate =
          navigator.mediaDevices && !!navigator.mediaDevices.enumerateDevices;
        if (!canEnumerate) {
          this.hasCameraWorking = false;
          return;
        }
        navigator.mediaDevices
          .enumerateDevices()
          .then((deviceInfos) => {
            this.hasCameraWorking = deviceInfos.some(
              (el) => el.kind === 'videoinput'
            );
          })
          .catch(() => {
            this.hasCameraWorking = false;
          });
      },
      startCapture() {
        if (this.disabled) {
          return;
        }
        if (this.wantsCamera && this.hasCameraWorking) {
          this.mode = 'camera';
          // WebCam only builds its video element once toggleCamera runs, and
          // it has to be mounted first.
          setTimeout(() => {
            if (this.$refs.webCamera) {
              this.$refs.webCamera.toggleCamera();
            }
          }, 100);
          return;
        }
        this.$refs.fileInput.click();
      },
      // Switches source and tells the parent to remember it.
      switchSource() {
        const next = this.wantsCamera ? 'file' : 'camera';
        this.$emit('update:source', next);
        this.mode = 'idle';
        this.$nextTick(() => this.startCapture());
      },
      cancelCapture() {
        // WebCam stops its stream in beforeDestroy, so unmounting is enough.
        this.mode = this.value ? 'done' : 'idle';
      },
      onCameras(cameras) {
        this.devices = cameras;
      },
      onCameraChange(deviceId) {
        this.deviceId = deviceId;
        this.camera = deviceId;
      },
      onCameraError() {
        // WebCam already told the user why. Back to the slot, which now
        // offers the native capture input instead of the inline camera.
        this.hasCameraWorking = false;
        this.mode = this.value ? 'done' : 'idle';
      },
      flipCamera() {
        const i = this.devices.findIndex((d) => d.deviceId === this.camera);
        const next = this.devices[(i + 1) % this.devices.length];
        if (next) {
          this.camera = next.deviceId;
        }
      },
      capturePhoto() {
        setTimeout(() => {
          this.$refs.webCamera.takePhoto();
        }, 100);
        setTimeout(() => {
          this.$refs.webCamera.downloadImage();
        }, 100);
      },
      onWebcamImage(file) {
        this.upload(file);
      },
      onFilePicked(e) {
        const files = e.target.files;
        if (!files || !files.length) {
          return;
        }
        this.upload(files[0]);
        // Let the same file be picked again after a delete.
        e.target.value = '';
      },
      async upload(file) {
        if (!file) {
          return;
        }
        this.uploading = true;
        const options = {
          headers: { 'Content-Type': 'multipart/form-data' },
        };
        try {
          const formData = new FormData();
          formData.append('image', file);
          const resp = await this.$http.post(
            '/garment/upload-image',
            formData,
            options
          );
          if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
            // Leave mode alone: the parent stores the url and the value
            // watcher flips this to 'done' once it lands. Setting it here
            // races that and flashes the empty slot in between.
            this.$emit('input', resp.data.imgUrl);
            this.uploading = false;
            return;
          }
          this.$root.openSnackbar({
            message: 'Error uploading image',
            color: 'error',
          });
        } catch (error) {
          this.$root.openSnackbar({
            message:
              'Error: Image exceeds the maximum file size of 7 megabytes',
            color: 'error',
          });
        }
        this.uploading = false;
        this.mode = this.value ? 'done' : 'idle';
      },
    },
  };
</script>

<style lang="scss" scoped>
  /* 12px text was inheriting a 25.6px line box from the body, padding the row
     with dead space above and below the labels. */
  .fabric-photo__header {
    line-height: 1.2rem;
  }
  .fabric-photo__label {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.48);
  }
  .fabric-photo__link {
    font-size: 12px;
    color: var(--v-primary-base);
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    white-space: nowrap;
  }
  .fabric-photo__slot {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    width: 100%;
    background: #fff;
    border: 1px dashed rgba(0, 0, 0, 0.22);
    border-radius: 8px;
    padding: 18px 14px;
    cursor: pointer;
  }
  /* Only v-card-text's type treatment is wanted here, not its box. The extra
     ancestors are needed to outrank the drawer's own `::v-deep .v-card__text`
     padding rule, which is !important and would otherwise indent this. The
     same rule is why the colour is set: the app renders card text at 0.87
     alpha, and this reads as a hint rather than a value. */
  .fabric-photo .fabric-photo__slot .fabric-photo__slot-text {
    padding: 0 !important;
    width: auto !important;
    flex: none !important;
    color: rgba(0, 0, 0, 0.6) !important;
  }
  .fabric-photo__slot:hover:not(:disabled) {
    border-color: rgba(0, 0, 0, 0.4);
  }
  .fabric-photo__slot:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .fabric-photo__slot-icon {
    color: rgba(0, 0, 0, 0.4);
  }
  .fabric-photo__viewfinder {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
  }
  /* WebCam ships its own 250px dark box; only the overlays are added here. */
  .fabric-photo__viewfinder ::v-deep .web-camera-container {
    margin-bottom: 0 !important;
  }
  .fabric-photo__hint {
    position: absolute;
    top: 12px;
    left: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 4px;
    padding: 4px 8px;
    color: rgba(255, 255, 255, 0.8);
    font-size: 11px;
    letter-spacing: 0.06em;
  }
  .fabric-photo__flip {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.5);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  /* Same shutter treatment as the client photo capture: a plain white disc
     with a white ring floating off it, so the video shows through the gap. */
  .fabric-photo__shutter {
    position: absolute;
    bottom: 18px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: #fff;
    border: none;
    outline: white 5px solid;
    outline-offset: 2px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .fabric-photo__devices {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 12px;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-top: none;
    border-radius: 0 0 8px 8px;
  }
  .fabric-photo__device-select {
    font-size: 13px;
    margin-top: 8px;
  }
  .fabric-photo__device-select ::v-deep .v-input__prepend-inner .v-icon {
    font-size: 18px;
    color: rgba(0, 0, 0, 0.4);
  }
  .fabric-photo__mobile-actions {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 8px;
  }
  .fabric-photo__attached {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    border-radius: 8px;
    padding: 10px;
    background: #fff;
  }
  .fabric-photo__thumb {
    width: 64px;
    height: 64px;
    flex: none;
    border-radius: 6px;
    object-fit: cover;
  }
  .fabric-photo__attached-text {
    flex: 1;
    min-width: 0;
  }
  /* Tighter than the row's 12px, which is spacing the thumbnail from the
     text: the three icons read as one control group. */
  .fabric-photo__actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  /* Sizes itself, so the dialog around it inherits the photo's aspect and
     there is nothing left over at the edges. Capped against the viewport
     rather than a fixed width, so tall and wide swatches both fit. */
  .fabric-photo__full {
    display: block;
    max-width: 90vw;
    max-height: 85vh;
    width: auto;
    height: auto;
    border-radius: 4px;
    cursor: zoom-out;
  }
  .fabric-photo__attached-state {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #458a77;
  }
</style>
