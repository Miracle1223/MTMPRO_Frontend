<template>
  <div class="d-flex flex-column">
    <div class="d-flex flex-row">
      <!-- Photo Card -->
      <v-hover>
        <v-card
          color="grey"
          height="80px"
          width="50px"
          class="mr-3 img-card hover-card-outline"
          :img="measurementImages[0]"
          @click="handleClickUpload(0)"
        ></v-card>
      </v-hover>
      <!-- Empty Card -->
      <v-hover v-for="i in count" :key="i">
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
          @click="handleClickUpload(i)"
          :img="measurementImages[i]"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
    </div>

    <div class="mt-1">
      <v-menu
        right
        transition="slide-y-transition"
        max-width="300px"
        :close-on-content-click="false"
      >
        <template v-slot:activator="{ on, attrs }">
          <v-btn v-if="!option" plain x-small v-bind="attrs" v-on="on">
            <v-icon left color="grey darken-1" size="19"> mdi-import </v-icon>
            Select Input
          </v-btn>
          <v-btn
            v-else-if="option === 'file'"
            plain
            x-small
            v-bind="attrs"
            v-on="on"
          >
            <v-icon left color="grey darken-1" size="19"> mdi-file </v-icon>
            Select File
          </v-btn>
          <v-btn
            v-else-if="option === 'camera'"
            plain
            x-small
            v-bind="attrs"
            v-on="on"
          >
            <v-icon left color="grey darken-1" size="19"> mdi-camera </v-icon>
            Select Camera
          </v-btn>
        </template>
        <v-card flat>
          <v-list class="py-1 padded" dense>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'file' ? 'selected' : ''"
              @click="handleChange('file')"
            >
              <v-list-item-content>
                <v-list-item-title>Select File</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'camera' ? 'selected' : ''"
              :disabled="!hasCameraWorking"
              @click="handleChange('camera')"
            >
              <v-list-item-content>
                <v-list-item-title>Camera</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </div>
    <div v-if="showError" class="caption error--text text--lighten-1 mt-1 ml-1">
      Please select an input before adding a photo
    </div>
    <input
      type="file"
      class="d-none"
      ref="uploadImg"
      accept=".heic,image/*"
      @change="onFilePicked"
    />
    <customer-image-cropper-modal
      isMeasurementImage
      ref="imageCropperModal"
      @save="updateImage"
      :updating="updating"
    />
    <customer-capture-image-modal
      ref="captureModal"
      @update="updateImage"
      :updating="updating"
    />
  </div>
</template>

<script>
import checkApp from "@/utils/checkApp";
import heic2any from "heic2any";
import CustomerImageCropperModal from "@/components/store/customer-detail/customer-photos/CustomerImageCropper.vue";
import CustomerCaptureImageModal from "@/components/store/customer-detail/customer-photos/CustomerCaptureImageModal.vue";
import { mapActions } from "vuex";

export default {
  components: {
    CustomerImageCropperModal,
    CustomerCaptureImageModal,
  },
  mixins: [checkApp],
  props: {
    id: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      inputType: [
        { name: "Select File", icon: "mdi-folder" },
        { name: "Camera", icon: "mdi-camera" },
      ],
      image: "",
      option: null,
      count: 5,
      showError: false,
      selectedIndex: -1,
      measurementImages: [],
      updating: false,
      hasCameraWorking: false,
    };
  },
  async mounted() {
    this.checkCamera();
    await this.getUserOption();
    await this.fetchMeasurementImages();
  },
  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload",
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
              vm.option = "file";
              break;
            case 2:
              vm.option = "camera";
              break;
          }
        } else {
          switch (resp.data.desktopSourceOption) {
            case 0:
              vm.option = null;
              break;
            case 1:
              vm.option = "file";
              break;
            case 2:
              vm.option = "camera";
              break;
          }
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveSourceOption() {
      const vm = this;
      try {
        await vm.$http.post(`/stores/source-option/${vm.$auth.user.sub}`, {
          isMobile: vm.isMobile,
          option: vm.option === "file" ? 1 : 2,
        });
        vm.showError = false;
        const obj = {
          message: "Setting updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleClickUpload(index) {
      if (!this.option) {
        this.showError = true;
        return;
      }
      this.selectedIndex = index;
      if (this.option === "camera") {
        this.$refs.captureModal.open();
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

      if (imageFile.name.endsWith(".heic")) {
        const blob = new Blob([files[0]], { type: files[0].type });
        heic2any({ blob })
          .then((result) => {
            this.$refs.imageCropperModal.open(result);
          })
          .catch((e) => {
            console.log(e);
          });
        return;
      }

      this.$refs.imageCropperModal.open(imageFile);
    },
    async updateImage(imageFile = null) {
      const vm = this;
      vm.updating = true;
      const img = await vm.handleImgUpload(imageFile);
      await vm.handleUpdateImage(img.imgUrl);
      vm.updating = false;
      vm.$refs.imageCropperModal.close();
      vm.$refs.captureModal.cancel();
    },
    async handleUpdateImage(imageUrl) {
      const vm = this;
      try {
        await vm.$http.put(`/customers/images/${vm.id}`, {
          index: vm.selectedIndex,
          imageUrl,
        });

        const obj = {
          message: "Image uploaded.",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        await vm.fetchMeasurementImages();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchMeasurementImages() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/customers/images/${vm.id}`);

        const arr = new Array(6).fill("");
        for (const obj of resp.data) {
          if (!obj.gtfs || !obj.field) {
            return;
          }
          const index = obj.field.name.replace(/\D/g, "");
          if (index <= 6) {
            arr[index - 1] = obj.gtfs.value;
          }
        }
        vm.measurementImages = arr;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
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
      }
    },
  },
};
</script>
<style scoped lang="scss">
.img-card,
.img-card-empty {
  border-radius: $border-radius-root;
}
.img-card {
  background-size: 100% 100% !important;
  cursor: pointer;
}
.img-card-empty {
  background: none;
  cursor: pointer;
  .plus-icon {
    color: #ccc;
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
</style>
