<template>
  <div class="d-flex flex-column">
    <div class="d-flex flex-row">
      <!-- Photo Card -->
      <v-card
        color="grey"
        height="80px"
        width="50px"
        class="mr-3 img-card hover-card-outline"
        :img="image"
      ></v-card>
      <!-- Empty Card -->
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
      <v-hover>
        <v-card
          height="80px"
          width="50px"
          outlined
          class="mr-3 img-card-empty hover-card-outline d-flex align-center justify-center"
        >
          <v-icon size="17" class="plus-icon">mdi-plus</v-icon>
        </v-card>
      </v-hover>
    </div>

    <div class="mt-1">
      <v-menu
        right
        transition="slide-y-transition"
        max-width="300px"
        :close-on-content-click="false"
      >
        <template v-slot:activator="{ on, attrs }">
          <v-btn plain x-small v-bind="attrs" v-on="on">
            <v-icon left color="grey darken-1" size="19"> mdi-import </v-icon>
            Select Input</v-btn
          ></template
        >
        <v-card flat>
          <v-list class="py-1 padded" dense>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'file' ? 'selected' : ''"
              @click="handleChange('file')"
            >
              <v-list-item-content>
                <v-list-item-title>Select File</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item
              selectable
              class="px-2"
              :class="option === 'camera' ? 'selected' : ''"
              @click="handleChange('camera')"
            >
              <v-list-item-content>
                <v-list-item-title>Camera</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </div>
    <!-- <div class="caption error--text text--lighten-1 mt-1 ml-1">
      Please select an input before adding a photo
    </div> -->
  </div>
</template>

<script lang="ts">
import checkApp from "@/utils/checkApp";
// import { mapGetters } from "vuex";
export default {
  //   props: {},
  mixins: [checkApp],
  data() {
    return {
      inputType: [
        { name: "Select File", icon: "mdi-folder" },
        { name: "Camera", icon: "mdi-camera" },
      ],
      image: "",
      option: null,
    };
  },
  //   computed: {
  // ...mapGetters(["storeId"]),
  //   },
  mounted() {
    this.getUserOption();
  },
  methods: {
    handleChange(option) {
      this.option = option;
      this.saveSourceOption();
    },
    async getUserOption() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/stores/auto-link/${vm.$auth.user.sub}`
        );
        if (vm.isMobile) {
          switch (resp.data.mobileSourceOption) {
            case 0:
              vm.option = null;
              break;
            case 1:
              vm.option = "file";
              break;
            case 2:
              vm.option = "camera";
              break;
          }
        } else {
          switch (resp.data.desktopSourceOption) {
            case 0:
              vm.option = null;
              break;
            case 1:
              vm.option = "file";
              break;
            case 2:
              vm.option = "camera";
              break;
          }
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveSourceOption() {
      const vm = this;
      try {
        await vm.$http.post(`/stores/source-option/${vm.$auth.user.sub}`, {
          isMobile: vm.isMobile,
          option: vm.option === "file" ? 1 : 2,
        });
        const obj = {
          message: "Setting updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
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
.select-input::v-deep {
  > .v-input__control > .v-input__slot {
    padding-left: 2px !important;
    .v-select__selection {
      color: rgba(0, 0, 0, 0.4) !important;
    }
  }
  input {
    cursor: pointer;
  }
}

.selected {
  background: $highlight-background-color !important;
}
</style>
