<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Edit Image</v-card-title>
      <v-card-text class="pt-0">
        <cropper
          v-if="isMeasurementImage"
          ref="cropper"
          class="uploaded-img"
          :src="url"
        />
        <cropper
          v-else
          ref="cropper"
          class="uploaded-img"
          :src="url"
          :stencil-component="stencil"
        />
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="cropImage()"
          :loading="updatingPhoto"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { Cropper } from 'vue-advanced-cropper';
  import 'vue-advanced-cropper/dist/style.css';
  import CircleStencil from '@/components/CircleStencil.vue';

  export default {
    components: {
      Cropper,
    },
    props: {
      activator: String,
      isMeasurementImage: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        dialog: false,
        updatingPhoto: false,
        url: '',
        stencil: CircleStencil,
        ratio: 1.777777778,
        imageFile: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(file, isHeic = false) {
        this.resetForm();
        this.dialog = true;
        if (isHeic) {
          this.url = file;
        } else {
          this.url = URL.createObjectURL(file);
        }
      },
      resetForm() {
        this.updatingPhoto = false;
        this.imageFile = null;
      },
      cropImage() {
        const { canvas } = this.$refs.cropper.getResult();
        canvas.toBlob((blob) => {
          this.imageFile = blob;
          this.url = URL.createObjectURL(blob);
          this.$emit('save', 'save-img', blob);
          this.dialog = false;
        });
      },
    },
  };
</script>
<style scoped lang="scss">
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
</style>
