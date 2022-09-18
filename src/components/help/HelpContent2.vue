<template>
  <div>
    <v-card-title class="title headline"
      >Form Builder: Field Templates</v-card-title
    >
    <v-card-text>
      <div class="my-6">
        <vueVimeoPlayer
          ref="player"
          :options="{ responsive: true }"
          :video-id="749725368"
          :autoplay="false"
          :loop="false"
        ></vueVimeoPlayer>
      </div>
      Covered in this video:
      <ul>
        <li>
          Using Field Templates in the form builder to copy fields across order
          forms
        </li>
      </ul>
    </v-card-text>
  </div>
</template>
<script>
import { vueVimeoPlayer } from "vue-vimeo-player";
export default {
  components: { vueVimeoPlayer },
};
</script>
<style lang="scss"></style>
