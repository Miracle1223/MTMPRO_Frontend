<template>
  <div class="d-flex flex-column" style="width: fit-content">
    <div :class="{ 'photos-wrapper': !isIos && !isMobile }">
      <div
        :class="{
          'mobile-wrapper custom-scroll': $vuetify.breakpoint.smAndDown,
        }"
      >
        <div class="d-flex flex-row">
          <div v-for="i in count" :key="i">
            <v-card
              height="80px"
              width="50px"
              :outlined="!measurementImages[i - 1]"
              class="img-card-empty d-flex align-center justify-center"
              :class="
                !measurementImages[i - 1]
                  ? 'hover-card-outline'
                  : 'image-displayed'
              "
              @click="handleClickUpload(i - 1)"
              :img="measurementImages[i - 1]"
              :disabled="shouldDisableCard(i - 1)"
            >
              <v-icon
                v-if="!measurementImages[i - 1]"
                size="17"
                class="plus-icon"
              >
                mdi-plus
              </v-icon>
            </v-card>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-1">
      <v-menu right transition="slide-y-transition" max-width="300px">
        <template v-slot:activator="{ on, attrs }">
          <v-btn plain x-small v-bind="attrs" v-on="on" class="mt-2">
            <v-icon
              left
              color="grey darken-1"
              :size="option === 'camera' ? 15 : option === 'file' ? 15 : 16"
              :style="option ? 'margin-top:1px' : ''"
            >
              {{
                option === 'camera'
                  ? 'mdi-camera-outline'
                  : option === 'file'
                  ? 'mdi-folder-outline'
                  : 'mdi-import'
              }}
            </v-icon>
            {{
              option === 'camera'
                ? 'Input: Camera'
                : option === 'file'
                ? 'Input: Upload File'
                : 'Select Input'
            }}
          </v-btn>
        </template>
        <v-card flat>
          <v-card-subtitle class="caps px-4 pt-2 pb-0">
            Photo Input
          </v-card-subtitle>
          <v-list class="padded" dense>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'file' ? 'selected' : ''"
              @click="handleChange('file')"
            >
              <v-list-item-icon>
                <v-icon>mdi-folder-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Upload File</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'camera' ? 'selected' : ''"
              :disabled="!hasCameraWorking"
              @click="handleChange('camera')"
            >
              <v-list-item-icon>
                <v-icon>mdi-camera-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Camera</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </div>
    <div v-if="showError" class="caption error--text mt-1 ml-1">
      Please select an input before adding a photo
    </div>
    <input
      type="file"
      class="d-none"
      ref="uploadImg"
      accept=".heic,image/*"
      @change="onFilePicked"
    />
    <!-- <customer-image-cropper-modal
      isMeasurementImage
      ref="imageCropperModal"
      @save="updateImage"
      :updating="updating"
    /> -->
    <customer-capture-image-modal
      ref="captureModal"
      @update="updateImage"
      :isFront="selectedIndex === 0"
      :updating="updating"
    />
    <customer-measurement-photos-modal
      ref="photoModal"
      @delete="handleDelete"
      :measurementImages="measurementImages"
    />
  </div>
</template>

<script>
  import checkApp from '@/utils/checkApp';
  // import CustomerImageCropperModal from "@/components/store/customer-detail/customer-photos/CustomerImageCropper.vue";
  import CustomerCaptureImageModal from '@/components/store/customer-detail/customer-photos/CustomerCaptureImageModal.vue';
  import CustomerMeasurementPhotosModal from '@/components/store/customer-detail/customer-photos/CustomerMeasurementPhotosModal.vue';
  import { mapActions, mapGetters } from 'vuex';

  export default {
    components: {
      // CustomerImageCropperModal,
      CustomerCaptureImageModal,
      CustomerMeasurementPhotosModal,
    },
    mixins: [checkApp],
    props: {
      id: {
        type: String,
        default: '',
      },
    },
    data() {
      return {
        inputType: [
          { name: 'Select File', icon: 'mdi-folder' },
          { name: 'Camera', icon: 'mdi-camera-outline' },
        ],
        image: '',
        option: null,
        count: 8,
        showError: false,
        selectedIndex: -1,
        measurementImages: [],
        measurementIds: [],
        updating: false,
        hasCameraWorking: false,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
    },
    async mounted() {
      this.checkCamera();
      await this.getUserOption();
      await this.fetchMeasurementImages();
    },
    methods: {
      ...mapActions({
        handleImgUpload: 'measurement/handleImgUpload',
        updateCustomerToStore: 'customer/SET_CUSTOMER',
      }),
      handleChange(option) {
        this.option = option;
        this.saveSourceOption();
      },
      async getUserOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          if (vm.isMobile) {
            switch (resp.data.mobileSourceOption) {
              case 0:
                vm.option = null;
                break;
              case 1:
                vm.option = 'file';
                break;
              case 2:
                vm.option = 'camera';
                break;
            }
          } else {
            switch (resp.data.desktopSourceOption) {
              case 0:
                vm.option = null;
                break;
              case 1:
                vm.option = 'file';
                break;
              case 2:
                vm.option = 'camera';
                break;
            }
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveSourceOption() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/source-option/${vm.$auth.user.sub}`, {
            isMobile: vm.isMobile,
            option: vm.option === 'file' ? 1 : 2,
          });
          vm.showError = false;
          const obj = {
            message: 'Input preference saved',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleClickUpload(index) {
        if (this.measurementImages[index]) {
          this.$refs.photoModal.open(index);
          return;
        }
        if (!this.option) {
          this.showError = true;
          return;
        }
        this.selectedIndex = index;
        if (this.option === 'camera') {
          this.$refs.captureModal.open(index);
        } else {
          this.$refs.uploadImg.click();
        }
      },
      onFilePicked(e) {
        const files = e.target.files;
        if (!files || !files.length) {
          return;
        }

        const imageFile = files[0];

        this.updateImage(imageFile);
      },
      async setCustomerImage(imageUrl) {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        const form = {};
        form.storeId = vm.storeId;
        form.id = vm.ongoingCustomer.id;
        form.firstName = vm.ongoingCustomer.firstName;
        form.lastName = vm.ongoingCustomer.lastName;
        form.profilePicUrl = imageUrl;

        try {
          const resp = await vm.$http.put(
            '/customers/' + form.id,
            form,
            options
          );
          vm.updateCustomerToStore(resp);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.$emit('updateOngoingCustomer');
      },
      async updateImage(imageFile = null) {
        const vm = this;

        try {
          vm.updating = true;
          const img = await vm.handleImgUpload(imageFile);
          await vm.handleUpdateImage(img.imgUrl);
          if (this.selectedIndex === 0) {
            await vm.setCustomerImage(img.imgUrl);
          }
          vm.$refs.captureModal.cancel();
          vm.updating = false;
          // vm.$refs.imageCropperModal.close();
        } catch (error) {
          const obj = {
            message: `${error.message}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleUpdateImage(imageUrl) {
        const vm = this;
        try {
          await vm.$http.put(`/customers/images/${vm.id}`, {
            index: vm.selectedIndex,
            imageUrl,
          });

          const obj = {
            message: 'Image uploaded.',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          await vm.fetchMeasurementImages();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchMeasurementImages() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/customers/images/${vm.id}`);

          const arr = new Array(8).fill('');
          const ids = new Array(8).fill(0);
          for (const obj of resp.data) {
            if (!obj.gtfs || !obj.field) {
              return;
            }
            const index = obj.field.name.replace(/\D/g, '');
            if (index <= 8) {
              arr[index - 1] = obj.gtfs.value;
              ids[index - 1] = obj.gtfs.id;
            }
          }
          vm.measurementImages = arr;
          vm.measurementIds = ids;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleDelete(index) {
        const vm = this;
        if (!vm.measurementIds[index]) {
          return;
        }
        try {
          await vm.$http.delete(
            `/customers/images/${vm.id}/${vm.measurementIds[index]}`
          );
          const obj = {
            message: 'Photo deleted',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          await vm.fetchMeasurementImages();
          vm.$refs.photoModal.findProperPosition();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
        }
      },
      shouldDisableCard(index) {
        // If the current card has an image, it should always be enabled
        if (this.measurementImages[index - 1]) {
          return false;
        }

        // Check if any card before this one has an image
        const anyPreviousImages = this.measurementImages
          .slice(0, index)
          .some((img) => img);

        // If there are no images at all before this card, enable the first card
        if (index === 0 && !anyPreviousImages) {
          return false;
        }

        // Enable the next card only if the previous one is filled
        return !this.measurementImages[index - 1];
      },
    },
  };
</script>
<style scoped lang="scss">
  .photos-wrapper {
    .hover-card-outline:not(.v-card--disabled) {
      border: thin solid rgba(0, 0, 0, 0.45);
      opacity: 0.34;
    }

    &:hover {
      .hover-card-outline:not(.v-card--disabled) {
        border: thin solid rgba(0, 0, 0, 0.45);
        opacity: 1;
      }
    }
  }
  .v-sheet--outlined::v-deep {
    border: thin solid rgba(0, 0, 0, 0.3);
    &.v-card--disabled {
      opacity: 0.34;
    }
  }
  .img-card,
  .img-card-empty {
    border-radius: $border-radius-root;
    margin-right: 10px;
  }
  .image-displayed {
    filter: brightness(1.04) saturate(0.8);
    &:hover {
      &::after {
        position: absolute;
        content: '';
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        background: white;
        opacity: 0.1;
      }
    }
  }
  .img-card {
    background-size: 100% 100% !important;
    cursor: pointer;
  }
  .img-card-empty {
    background: none;
    cursor: pointer;
    .plus-icon {
      color: rgba(0, 0, 0, 0.45);
      transition: none;
    }
    &:hover {
      .plus-icon {
        color: #777;
      }
    }
  }
  .select-input::v-deep {
    > .v-input__control > .v-input__slot {
      padding-left: 2px !important;
      .v-select__selection {
        color: rgba(0, 0, 0, 0.4) !important;
      }
    }
    input {
      cursor: pointer;
    }
  }

  .selected {
    background: $highlight-background-color !important;
  }
  .mobile-wrapper {
    max-width: calc(100vw - 48px);
    overflow-x: scroll;
    padding-bottom: 8px;
    -webkit-overflow-scrolling: touch;
  }
</style>
