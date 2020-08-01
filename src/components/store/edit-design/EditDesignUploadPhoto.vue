<template>
  <v-col class="px-5">
      <div class="container--img-empty mt-5 mb-3" v-if="!url && !showWebcam"></div>
      <div class="container--img mt-5 mb-3 text-center" v-if="url && !showWebcam">
        <img :src="url" class="uploaded-img" />
      </div>
      <div v-if="showWebcam">
        <web-cam @download="webcamImage" ref="webCamera" />
      </div>
			
			<v-row>
				<v-col md="6" sm="12">
					<!--Take Photo-->
					<v-btn
						block
						large
						color="primary"
						class="white--text"
						v-if="!showWebcam"
						@click="(showWebcam = true), takePhotoToggle()"
					>
						<v-icon class="white--text mr-2" size="22">mdi-camera</v-icon>Take Photo
					</v-btn>
					<!--Capture Photo-->
					<v-btn 						
						block
						large
						color="success"
						class="white--text"
						v-if="showWebcam" @click="capturePhoto()">
						<v-icon class="white--text mr-2" size="22">mdi-crop-free</v-icon>Capture Photo
					</v-btn>
				</v-col>
				
				<v-col md="6" sm="12">	
					<!--Upload Image-->
					<v-btn
						block
						large
						outlined
						class="primary--text"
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
						<v-icon class="primary--text mr-2" size="22">mdi-image</v-icon>Upload Photo
					</v-btn>
					<!--Cancel Capture-->
					<v-btn
						large
						block
						outlined
						class="primary--text"
						v-if="showWebcam"
						@click="cancelwebcamCapture()"
					>
						<v-icon class="primary--text mr-2" size="22">mdi-close</v-icon>Cancel
					</v-btn>
			</v-col>
			
      <v-btn class="float-right mt-4" text @click="clearField()"
        >Clear Field</v-btn
      >
  </v-col>
</template>

<script>
import WebCam from "@/components/store/edit-design/WebCam.vue";
export default {
  name: "EditDesignUploadPhoto",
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
      imageName: "",
      imageUrl: "",
      imageFile: "",
      url: "",
      showWebcam: false
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    imageFile() {
      this.update();
    }
  },
  methods: {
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
        } else {
          this.imageFile = this.item.selected;
          const webcam = false;
          if (this.imageFile) {
            this.processImage(this.imageFile, webcam);
          }
        }
      }
    },
    clearField() {
      this.imageName = "";
      this.imageFile = "";
      this.imageUrl = "";
      (this.url = ""), (this.showWebcam = false), this.update();
    }
  }
};
</script>

<style lang="scss" scoped>
.uploaded-img {
  width: 100%;
  max-height: 300px;
	border-radius: 5px;
	object-fit: contain;
}
.container--img-empty {
  width: 100%;
  height: 300px;
  background: #2f2f2f;
  border-radius: 5px;
	-webkit-box-shadow: inset 0px 0px 20px 0px rgba(0,0,0,.6);
  -moz-box-shadow: inset 0px 0px 20px 0px rgba(0,0,0,.6);
  box-shadow: inset 0px 0px 20px 0px rgba(0,0,0,.6);
}
.container--img {
  width: 100%;
  height: 300px;
}
</style>
