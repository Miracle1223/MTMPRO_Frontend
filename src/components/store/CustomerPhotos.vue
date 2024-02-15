<template>
  <div class="d-flex flex-column">
    <div class="d-flex flex-row">
      <!-- Photo Card -->
      <v-card
        color="grey"
        height="80px"
        width="50px"
        class="mr-4 img-card hover-card-outline"
        :img="image"
      ></v-card>
      <!-- Empty Card -->
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-4 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
    </div>
    <div class="d-flex flex-row align-center mt-1">
      <v-select
        solo
        flat
        dense
        placeholder="Select Input"
        :items="inputType"
        :persistent-hint="'Please select an input type'"
        class="select-input"
        append-icon=""
        style="max-width: 140px; color: rgba(0, 0, 0, 0.68); cursor: pointer"
      >
        <template v-slot:prepend-inner>
          <v-icon
            size="17"
            color="grey lighten-1"
            style="margin-top: 1px; margin-right: 4px"
            >mdi-folder-open</v-icon
          >
        </template>
      </v-select>
    </div>
  </div>
</template>

<script lang="ts">
// import { mapGetters } from "vuex";
export default {
  //   props: {},
  data() {
    return {
      inputType: ["Select File", "Camera"],
    };
  },
  //   computed: {
  // ...mapGetters(["storeId"]),
  //   },
  //   methods: {},
};
</script>
<style scoped lang="scss">
.img-card,
.img-card-empty {
  border-radius: $border-radius-root;
}
.img-card {
  background-size: 100% 100% !important;
}
.img-card-empty {
  background: none;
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
.select-input::v-deep > .v-input__control > .v-input__slot {
  padding-left: 2px !important;
  .v-select__selection {
    color: rgba(0, 0, 0, 0.4) !important;
  }
}
</style>
