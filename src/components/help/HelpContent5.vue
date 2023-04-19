<template>
  <div>
    <v-card-title class="headline">Order Form Logic</v-card-title>
    <v-card-text>
      <div class="my-6">
        <vueVimeoPlayer
          ref="player"
          :options="{ responsive: true }"
          :video-id="817406397"
          :autoplay="false"
          :loop="false"
        ></vueVimeoPlayer>
      </div>
      Covered in this video:
      <ul>
        <li>How to set up Review Process</li>
        <li>Marking garments for review</li>
        <li>Managing notifications</li>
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
