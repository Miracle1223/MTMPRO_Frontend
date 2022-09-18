<template>
  <div>
    <v-card-title class="title headline"
      >Customizing your order forms</v-card-title
    >
    <v-card-text>
      <div class="my-6">
        <vueVimeoPlayer
          ref="player"
          :options="{ responsive: true }"
          :video-id="749684914"
          :autoplay="false"
          :loop="false"
        ></vueVimeoPlayer>
      </div>
      Covered in this video:
      <ul>
        <li>Creating order forms with the form builder</li>
        <li>Adding new forms</li>
        <li>Using manufacturing codes</li>
        <li>Add, edit, and copy fields</li>
        <li>Form field types</li>
        <li>Using section dividers</li>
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
