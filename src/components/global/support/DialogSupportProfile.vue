<template>
  <div>
    <v-dialog
      :value="value"
      max-width="460"
      persistent
      :fullscreen="$vuetify.breakpoint.xsOnly"
      @input="$emit('input', $event)"
    >
      <v-card>
        <v-card-title>
          <v-icon class="mr-2">mdi-account-circle</v-icon>
          My Support Profile
          <v-spacer />
          <v-btn icon @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="pt-2">
          <div class="d-flex align-center mb-5">
            <v-avatar size="72" color="grey lighten-2" class="mr-4">
              <v-img v-if="avatarUrl" :src="avatarUrl" />
              <span v-else class="text-h6">{{ initials }}</span>
            </v-avatar>
            <div>
              <v-btn small outlined :loading="uploading" @click="pickFile">
                <v-icon small left>mdi-camera</v-icon>
                {{ avatarUrl ? 'Change photo' : 'Add photo' }}
              </v-btn>
              <div class="caption grey--text mt-1">
                Shown on your chat replies.
              </div>
            </div>
          </div>

          <v-text-field
            v-model="firstName"
            label="First name"
            outlined
            hide-details
          />
        </v-card-text>

        <modal-buttons
          saveText="Save profile"
          :loading="saving"
          @save="save"
          @cancel="close"
        />
      </v-card>
    </v-dialog>

    <input
      ref="fileInput"
      type="file"
      accept="image/png,image/jpeg,image/webp"
      class="d-none"
      @change="onFileChange"
    />
    <image-cropper ref="cropper" @save="onCropSave" />
  </div>
</template>

<script lang="ts">
  import { mapActions } from 'vuex';
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import ImageCropper from '@/components/ImageCropper.vue';

  export default {
    name: 'DialogSupportProfile',
    components: { ModalButtons, ImageCropper },
    props: {
      value: { type: Boolean, default: false },
    },
    data() {
      return {
        firstName: '',
        avatarUrl: null,
        uploading: false,
        saving: false,
      };
    },
    computed: {
      initials() {
        const n = (this.firstName || '').trim();
        return n ? n[0].toUpperCase() : '?';
      },
    },
    watch: {
      value(open) {
        if (open) this.load();
      },
    },
    methods: {
      ...mapActions('supportTickets', [
        'fetchSupportProfile',
        'saveSupportProfile',
        'uploadAttachment',
      ]),
      async load() {
        this.firstName = '';
        this.avatarUrl = null;
        const profile = await this.fetchSupportProfile();
        if (profile) {
          this.firstName = profile.firstName || '';
          this.avatarUrl = profile.avatarUrl || null;
        }
      },
      pickFile() {
        this.$refs.fileInput.value = '';
        this.$refs.fileInput.click();
      },
      onFileChange(e) {
        const file = e.target.files && e.target.files[0];
        if (file) this.$refs.cropper.open(file);
      },
      // ImageCropper emits ('save-img', blob) once the user crops + confirms.
      async onCropSave(action, blob) {
        this.uploading = true;
        try {
          const res = await this.uploadAttachment(blob);
          if (res && res.url) this.avatarUrl = res.url;
        } finally {
          this.uploading = false;
        }
      },
      async save() {
        this.saving = true;
        try {
          const saved = await this.saveSupportProfile({
            firstName: this.firstName.trim() || null,
            avatarUrl: this.avatarUrl || null,
          });
          this.$emit('saved', saved);
          this.$emit('input', false);
        } catch (e) {
          // error snackbar already shown by the store action
        } finally {
          this.saving = false;
        }
      },
      close() {
        this.$emit('input', false);
      },
    },
  };
</script>
