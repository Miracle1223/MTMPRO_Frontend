<template>
  <v-card max-width="400">
    <!-- Item -->
    <div v-for="(notie, i) in noties" :key="i">
      <div class="pl-8 pr-6 pt-3 pb-5">
        <div class="d-flex flex-row">
          <div>
            <v-card-text class="pa-0 d-flex align-center relative">
              <div
                @click="notie.read = !notie.read"
                @mouseenter="notie.readHover = true"
                @mouseleave="notie.readHover = false"
                class="cursor-pointer absolute"
                style="left: -24px; top: 3px"
              >
                <div
                  class="d-flex align-center justify-center"
                  style="height: 20px; width: 20px"
                >
                  <v-icon
                    v-if="!notie.read && !notie.readHover"
                    size="10"
                    color="blue"
                    style="transition: none"
                    >mdi-circle</v-icon
                  >
                  <v-icon
                    v-else-if="!notie.read && notie.readHover"
                    size="16"
                    color="blue"
                    style="transition: none"
                    >mdi-check-circle-outline</v-icon
                  >
                </div>
              </div>
              <div
                @click="notie.read = !notie.read"
                @mouseenter="notie.readHover = true"
                @mouseleave="notie.readHover = false"
                class="black--text font-weight-bold ml-n5 pl-5 cursor-pointer"
                :class="{ 'font-weight-bold': notie.read }"
              >
                {{ notie.title }}
              </div>
              <div class="grey--text text-lighten-1 ml-auto">
                {{ notie.timestamp }}
              </div>
              <div></div>
            </v-card-text>
            <v-card-text class="py-0 px-0 black--text">{{
              notie.ref
            }}</v-card-text>
            <div class="d-flex flex-row">
              <v-card-text class="pa-0"
                ><span v-html="notie.message"></span
              ></v-card-text>
            </div>
          </div>
          <div class="d-flex align-start">
            <div class="mr-n3 ml-1 d-flex" style="margin-top: -2px">
              <v-btn
                v-if="!notie.promptDelete"
                icon
                small
                @click="notie.promptDelete = true"
                ><v-icon size="16" color="error"
                  >mdi-trash-can-outline</v-icon
                ></v-btn
              >
              <div class="d-flex flex-column" v-if="notie.promptDelete">
                <v-btn icon small>
                  <!-- Delete when confirmed -->
                  <v-icon size="16" color="error">mdi-check</v-icon></v-btn
                >
                <v-btn icon small @click="notie.promptDelete = false"
                  ><v-icon size="16">mdi-close</v-icon></v-btn
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <v-divider v-if="noties.length != i + 1" />
    </div>
  </v-card>
</template>

<script>
export default {
  data() {
    return {
      noties: [
        {
          title: "Ready for Review",
          timestamp: "2/27/23 3:45pm",
          ref: "Order #214",
          message:
            "Jonathan Smith has marked order 251 for Andrew Jaffke for review. <a href='#'>View Order</a>",
          read: false,
          promptDelete: false,
          readHover: false,
        },
        {
          title: "Issue",
          timestamp: "2/27/23 3:46pm",
          ref: "Garment #214",
          message:
            'YongZheng has marked a garment for Andrew Jaffke with the issue "Fabric is damaged. Need replacement."',
          read: true,
          promptDelete: false,
          readHover: false,
        },
      ],
    };
  },
  props: {
    loading: {
      default: false,
      type: Boolean,
    },
  },
  methods: {},
};
</script>

<style scoped lang="scss"></style>
