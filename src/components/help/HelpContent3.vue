<template>
  <div>
    <v-card-title class="title headline">Order Form Logic</v-card-title>
    <v-card-text>
      <div class="my-6">
        <vueVimeoPlayer
          ref="player"
          :options="{ responsive: true }"
          :video-id="770984804"
          :autoplay="false"
          :loop="false"
        ></vueVimeoPlayer>
      </div>
      Covered in this video:
      <ul>
        <li>Three creative ways to use logic on your order forms</li>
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
