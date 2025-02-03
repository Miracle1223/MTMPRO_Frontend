<template>
  <div
    ref="imageContainer"
    class="gallery-image-wrapper"
    :class="galleryImageClass"
  >
    <v-img
      v-if="image && isVisible"
      :src="image"
      class="gallery-img"
      contain
      height="100%"
      width="100%"
    >
      <template v-slot:placeholder>
        <v-row align="center" class="fill-height ma-0" justify="center">
          <v-progress-circular
            indeterminate
            color="grey lighten-3"
          ></v-progress-circular>
        </v-row>
      </template>
    </v-img>
    <v-icon v-else size="42" color="rgba(0,0,0,.08)">
      mdi-image-off-outline
    </v-icon>
  </div>
</template>

<script>
  export default {
    props: {
      image: { type: String, default: '' },
      gallerySize: { type: String, default: 'sm' },
    },
    data() {
      return {
        isVisible: false,
        observer: null,
      };
    },
    computed: {
      galleryImageClass() {
        let classes = '';
        if (!this.image) {
          classes += 'no-gallery-image ';
        }
        switch (this.gallerySize) {
          case 'xs':
            classes += 'xs';
            break;
          case 'sm':
            classes += this.$vuetify.breakpoint.smAndDown
              ? 'sm-breakpoint-small'
              : 'sm';
            break;
          case 'md':
            classes += 'md';
            break;
          case 'lg':
            classes += 'lg';
            break;
          default:
            break;
        }
        return classes.trim();
      },
    },
    mounted() {
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.isVisible = true;
            this.observer.disconnect();
          }
        },
        { rootMargin: '100px' }
      );

      this.observer.observe(this.$refs.imageContainer);
    },
    beforeDestroy() {
      if (this.observer) this.observer.disconnect();
    },
  };
</script>
