<template>
<v-hover>
  <template v-slot="{ hover }">
  <v-card class="mx-auto transition-swing" :elevation="hover ? 6 : 2">
    <v-img class="white--text align-end" height="100px" :src="hasImage">
      <span v-if="garment.priority === 'RUSH'" class="rush-tag"
        >RUSH 6/15/2020</span
      >
    </v-img>
    <div class="d-flex justify-space-between pl-4 pr-4 pt-2">
      <v-card-subtitle class="pa-0 align-self-center">{{
        garment.form.manufacturer.name
      }}</v-card-subtitle>
      <v-menu offset-y>
        <template v-slot:activator="{ on, attrs }">
          <v-icon v-bind="attrs" v-on="on">mdi-dots-vertical</v-icon>
        </template>
        <v-list>
          <v-list-item>
            <v-list-item-title>view report</v-list-item-title>
          </v-list-item>
          <v-list-item @click="$refs.removeModal.open()">
            <v-list-item-title>remove</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <v-card-title>
      <div>{{ garment.form.garmentType.name }}</div>
    </v-card-title>
    <v-card-subtitle class="pb-0">10045</v-card-subtitle>

    <v-divider></v-divider>
    <v-card-text class="py-1">
      <v-row>
        <v-col col="6">Design</v-col>
        <v-col col="6" class="d-flex justify-space-between">
          <v-chip
            label
            small
            :color="garment.status === 'NEW' ? '#943e3e' : '#4db686'"
            class="white--text"
          >
            <span v-if="garment.status === 'NEW'"> NONE </span>
            <span v-else> DRAFT </span>
          </v-chip>
          <v-icon @click="openEditDesignModal(garment)">mdi-pencil</v-icon>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-text class="py-1">
      <v-row>
        <v-col col="6">Measurements</v-col>
        <v-col col="6" class="d-flex justify-space-between">
          <v-chip
            label
            small
            :color="
              isMasterMeasurementAvailable === 'NONE' ? '#943e3e' : '#4db686'
            "
            class="white--text"
          >
            {{ isMasterMeasurementAvailable }}
          </v-chip>
          <v-icon
            v-if="isMasterMeasurementAvailable !== 'NONE'"
            @click="$refs.editMeasurements.open()"
            >mdi-pencil</v-icon
          >
        </v-col>
      </v-row>
    </v-card-text>

    <v-divider></v-divider>
    <v-card-text class="pa-0" v-if="isReadyForLock">
      <v-row>
        <v-col col="12" class="text-center pa-0">
          <v-btn text color="primary" class="py-6 rounded-t-0 white--text lock-button">
            Review and finalize
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
    <remove-prompt-modal
      :isLoading="loading"
      @remove="removeItem()"
      ref="removeModal"
    />
    <edit-measurements-prompt-modal ref="editMeasurements" />
    <edit-design-modal :garment="editGarment" @close="close" ref="editDesign" />
  </v-card>
  </template>
</v-hover>
</template>

<script>
import RemovePromptModal from "@/components/store/RemovePromptModal";
import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
import EditDesignModal from "@/components/store/edit-design/EditDesignModal";
export default {
  components: {
    RemovePromptModal,
    EditMeasurementsPromptModal,
    EditDesignModal
  },
  props: {
    garment: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      loading: false
    };
  },
  computed: {
    editGarment() {
      if (this.garment && Object.keys(this.garment).length) {
        return this.garment;
      } else {
        return {};
      }
    },
    hasImage() {
      let img = "https://cdn.vuetifyjs.com/images/cards/docks.jpg";
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.gtfs &&
        this.garment.gtfs.length
      ) {
        this.garment.gtfs.forEach(element => {
          if (element.field.inputType === "IMAGE" && element.value) {
            img = element.value;
          }
        });
      }
      return img;
    },
    isMasterMeasurementAvailable() {
      //  NONE / AVAILABLE / MODIFIED
      let status = "NONE";
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.availableMM &&
        Object.keys(this.garment.availableMM).length
      ) {
        status = "AVAILABLE";
      }
      return status;
    },
    isReadyForLock() {
      let isready = false;
      if (
        this.isMasterMeasurementAvailable !== "NONE" &&
        this.garment.status !== "NEW"
      ) {
        isready = true;
      }
      return isready;
    }
  },
  methods: {
    async removeItem() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete(`/garment/${vm.garment.id}`);
        vm.$emit("delete", vm.garment.id);
        vm.loading = false;
        const obj = {
          message: `${resp.data}`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    openEditDesignModal(item) {
      const vm = this;
      if (item.status === "DRAFT") {
        if (vm.garment.gtfs && vm.garment.gtfs.length) {
          vm.garment.form.garmentType.childFields.map(mapel => {
            vm.garment.gtfs.forEach(gtfsel => {
              if (gtfsel.fieldId === mapel.id) {
                if (mapel.inputType === "MULTI_SELECT") {
                  const gtfselArray = gtfsel.value.split(",");
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = gtfselArray.find(
                      str => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  mapel["selected"] = selectedArray;
                } else if (mapel.inputType === "SINGLE_SELECT") {
                  const gtfselArray = gtfsel.value.split();
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = gtfselArray.find(
                      str => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  mapel["selected"] = selectedArray[0];
                } else {
                  mapel["selected"] = gtfsel.value;
                }
                return mapel;
              }
            });
          });
          setTimeout(() => {
            vm.$refs.editDesign.open();
          }, 0);
        }
      } else {
        vm.$refs.editDesign.open();
      }
    },
    close() {
      this.$emit("closeEditDesign");
    }
  }
};
</script>

<style lang="scss" scoped>
.rush-tag {
background-color: rgb(204, 60, 60);
color: white;
font-weight: 400;
top: 0px;
right: 0px;
position: absolute;
font-size: 14px;
letter-spacing: 0.08rem;
border-bottom-left-radius: 5px;
padding: 8px 24px;
}
	.lock-button {
		width: calc(100% - 24px);
    -webkit-box-shadow: inset 0px 8px 8px -9px rgba(0,0,0,0.4);
    -moz-box-shadow: inset 0px 8px 8px -9px rgba(0,0,0,0.4);
    box-shadow: inset 0px 8px 8px -9px rgba(0,0,0,0.4);
	}
	.body-1 {
		font-size: .9rem !important;
	}
</style>
