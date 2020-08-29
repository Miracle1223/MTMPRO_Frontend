<template>
  <v-container>
    <v-card outlined flat>
      <v-card-text class="px-7 py-3">
        <v-row>
          <v-col col="6">
            <v-card-title class="pa-0" style="color: #222">Order</v-card-title>
            <div class="mb-4 mt-n1">
              <!--Customer Back Button-->
              <v-btn
                v-if="customer && customer.id"
                text
                class="btn-link primary--text"
                :to="'../customers/' + customer.id + '?tab=orders'"
                :ripple="false"
                >{{ customer | name }}</v-btn
              >
            </div>

            <v-avatar size="52" class="mr-3 mt-n6" style="border:2px #ddd"
              ><img :src="$auth.user.picture"
            /></v-avatar>
            <div class="d-inline-block">
              By {{ $auth.user.nickname }}<br />{{
                order.createdDate | filteredDate
              }}
            </div>
          </v-col>
          <v-col col="6" class="d-flex align-end flex-column flex-wrap">
            <!--Delete Button-->
            <v-btn
              v-if="!garmentCards.length"
              large
              text
              class="mb-3 ml-4 error--text responsive-button above"
              @click="removeItem()"
            >
              Delete Blank Order
            </v-btn>

            <!--Main Buttons-->
            <div class="flex-row flex-wrap mt-auto" style="text-align:right;">
              <v-btn
                dark
                large
                class="primary align-self-end responsive-button above button-spacer"
                @click="$refs.addGarmentModal.open()"
              >
                <v-icon dark class="mr-2">mdi-plus-circle</v-icon>
                Add Garments
              </v-btn>
              <v-btn
                large
                outlined
                class="primary--text align-self-end responsive-button"
                @click="$refs.addOrderMeasurements.open()"
                :disabled="!garForMeasurement.length"
              >
                <v-icon dark class="mr-2">mdi-human-male-height</v-icon>
                Add Measurements
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <div class="card-container my-5">
      <v-row v-if="garmentCards.length && hardreload">
        <v-col
          sm="6"
          md="4"
          v-for="(garment, index) in garmentCards"
          :key="index"
        >
          <order-card
            :garment="garment"
            @delete="deleteCard"
            @closeEditDesign="fetchAllDetails"
            @updateCard="updateCard"
            @reviewed="handleReviewed"
            @updateOngoingCustomer="handleUpdateOngoingCustomer"
          />
        </v-col>
      </v-row>
      <v-row v-else>
        <v-col sm="6" md="4">
          <div class="empty-card"></div>
        </v-col>
      </v-row>
    </div>
    <AddGarmentModal
      @garments="addToGarments"
      ref="addGarmentModal"
      :order="order"
    />
    <!-- dialogue / modal for selecting garment-type -->
    <AddOrderMeasurementsModal
      :itemsForMeasurements="garForMeasurement"
      :preselect="true"
      @continue="openEMModal"
      ref="addOrderMeasurements"
    />
    <!-- full screen dialog for editing Master Measurements -->
    <edit-measurement-modal
      :loading="loadingEMModal"
      :garment="childFields"
      @done="editMasterMeasurements"
      ref="addMeasurementsModal"
    />
  </v-container>
</template>

<script>
import OrderCard from "@/components/store/OrderCard.vue";
import AddGarmentModal from "@/components/store/AddGarmentsModal.vue";
import AddOrderMeasurementsModal from "@/components/store/AddOrderMeasurementsModal.vue";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import { mapActions, mapGetters } from "vuex";
import { filters } from "../../utils/utils";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
export default {
  name: "OrderDetail",
  components: {
    OrderCard,
    AddGarmentModal,
    AddOrderMeasurementsModal,
    EditMeasurementModal
  },
  created() {
    this.fetchAllDetails();
  },
  mounted() {
    window.scroll(0, 0);
  },
  data() {
    return {
      customer: null,
      order: null,
      garmentCards: [],
      garForMeasurement: [],
      childFields: [],
      loadingEMModal: false,
      hardreload: true
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer"])
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer",
      fetchGarmentType: "customer/fetchGarmentType",
      handleImgUpload: "measurement/handleImgUpload"
    }),
    async fetchOrders() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          "/orders/" + vm.$router.currentRoute.params.id
        );
        vm.customer = resp.data.customer;
        vm.order = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchGarmentCards() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/${vm.order.id}`);
        vm.garmentCards = resp.data;
        vm.setAvailableMM();
        vm.setGarForMeasurements();
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    deleteCard(id) {
      this.garmentCards = this.garmentCards.filter(
        element => element.id !== id
      );
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    addToGarments(items) {
      items.forEach(element => {
        this.garmentCards.push(element);
      });
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    updateCard(item) {
      const found = this.garmentCards.find(o => o.id === item.id);
      if (found) {
        this.garmentCards = this.garmentCards.map(el => {
          if (el.id === item.id) return item; //replace previous one with new one
          return el;
        });
      }
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    async fetchAllDetails() {
      this.setLoading(true);
      await this.fetchOrders();
      await this.fetchGarmentCards();
      this.setLoading(false);
    },
    setAvailableMM() {
      const vm = this;
      vm.hardreload = false;
      let availableMMBookend = [];
      if (!vm.ongoingCustomer) {
        vm.$router.replace(`/customers/${vm.customer.id}?tab=orders`);
        return;
      }
      if (vm.garmentCards && vm.garmentCards.length) {
        vm.garmentCards.forEach(gCardEl => {
          if (gCardEl.form.garmentType) {
            vm.ongoingCustomer.mastermeasurement.forEach(ogCustEl => {
              if (
                ogCustEl.parentGarmentType &&
                ogCustEl.manufacturer &&
                ogCustEl.parentGarmentType.name.toLowerCase() ===
                  gCardEl.form.garmentType.name.toLowerCase() &&
                ogCustEl.manufacturer.name === gCardEl.form.manufacturer.name
              ) {
                gCardEl["availableMM"] = ogCustEl;
              } else if (
                !ogCustEl.parentGarmentType &&
                !ogCustEl.manufacturer
              ) {
                availableMMBookend.push(ogCustEl);
                const uniqueData = availableMMBookend.filter(
                  (elem, index, self) =>
                    self.findIndex(t => t.id == elem.id) === index
                );
                gCardEl["availableMMBookend"] = uniqueData;
              }
            });
          }
          // composite garment
          if (gCardEl.form.compositeGarmentType) {
            gCardEl.form.compositeGarmentType.garmentTypeData.forEach(
              iterator => {
                vm.ongoingCustomer.mastermeasurement.forEach(ogCustEl => {
                  if (
                    ogCustEl.parentGarmentType &&
                    ogCustEl.manufacturer &&
                    ogCustEl.parentGarmentType.name.toLowerCase() ===
                      iterator.name.toLowerCase() &&
                    ogCustEl.manufacturer.name ===
                      gCardEl.form.manufacturer.name
                  ) {
                    iterator["availableMM"] = ogCustEl;
                  } else if (
                    !ogCustEl.parentGarmentType &&
                    !ogCustEl.manufacturer
                  ) {
                    availableMMBookend.push(ogCustEl);
                    const uniqueData = availableMMBookend.filter(
                      (elem, index, self) =>
                        self.findIndex(t => t.id == elem.id) === index
                    );
                    iterator["availableMMBookend"] = uniqueData;
                  }
                });
              }
            );
          }
        });
      }
      setTimeout(() => {
        vm.hardreload = true;
      }, 100);
    },
    async setGarForMeasurements() {
      if (this.garmentCards && this.garmentCards.length) {
        let output = [];
        this.garmentCards.forEach(function(item) {
          if (item.form.garmentType) {
            let existing = output.filter(function(v, i) {
              if (v.form.garmentType) {
                return v.form.garmentType.name == item.form.garmentType.name;
              }
            });
            if (existing.length) {
              var existingIndex = output.indexOf(existing[0]);
              output[existingIndex].value = output[existingIndex].value.concat(
                item.form.garmentType.name
              );
            } else {
              if (typeof item.form.garmentType.name == "string")
                item.value = [item.form.garmentType.name];
              output.push(item);
            }
          }
          // composite garment add items for modal / popup
          if (item.form.compositeGarmentType) {
            let { garmentTypeData } = item.form.compositeGarmentType;
            garmentTypeData.forEach(el => {
              el.value = [el.name];
              el.form = {};
              el["form"]["garmentType"] = { ...el };
              el["form"]["manufacturer"] = { ...item.form.manufacturer };
              el["form"]["id"] = item.form.id;
              output.push(el);
            });
          }
        });
        let actualOp = [];
        for (const el of output) {
          let cfForCompositeGarment = {};
          let cfform = {};
          if (el.form.compositeGarmentType) {
            cfForCompositeGarment = await el.form.compositeGarmentType.garmentTypeData.find(
              fel => fel.name === el.value[0]
            );
            cfform["garmentType"] = cfForCompositeGarment;
            cfform["id"] = cfForCompositeGarment.id;
            cfform["manufacturer"] = el.form.manufacturer;
          }
          if (!el.availableMM && el.form.garmentType) {
            actualOp.push({
              name: el.value[0],
              manufacturer: el.form.manufacturer,
              form: el.form.garmentType ? el.form : cfform,
              garmentId: el.id,
              garmentType: el.form.garmentType
                ? el.form.garmentType
                : cfForCompositeGarment
            });
          }
          // push for composite garment
          if (el.form.compositeGarmentType) {
            const availableMM = el.form.compositeGarmentType.garmentTypeData.filter(
              el => !el.availableMM
            );
            if (availableMM.length) {
              actualOp.push({
                name: el.value[0],
                manufacturer: el.form.manufacturer,
                form: el.form.garmentType ? el.form : cfform,
                garmentId: el.id,
                garmentType: el.form.garmentType
                  ? el.form.garmentType
                  : cfForCompositeGarment
              });
            }
          }
        }
        actualOp = actualOp.reduce((acc, curr) => {
          let te = acc.findIndex(el => el.name === curr.name);
          if (te < 0) {
            acc.push(curr);
            return acc;
          } else {
            return acc;
          }
        }, []);
        return (this.garForMeasurement = actualOp);
      } else {
        return (this.garForMeasurement = []);
      }
    },
    openEMModal(item) {
      const vm = this;
      if (item && item.length) {
        item.map(el => {
          el["form"] = el.form.garmentType.childFields.filter(
            el => el.type === "MEASUREMENT"
          );
          el.manufacturer;
          el.name;
          el.garmentId;
          el.garmentType;
        });
        vm.childFields = item.filter(el => el); // removes any empty value
        vm.childFields = item;
        vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
        setTimeout(() => {
          vm.$refs.addMeasurementsModal.open();
        }, 0);
      }
    },
    closeEMModal() {
      const vm = this;
      vm.$refs.addMeasurementsModal.close();
    },
    async handleUpdateOngoingCustomer() {
      const customerId = this.ongoingCustomer.id;
      await this.fetchCustomer({ customerId });
      await this.fetchGarmentType();
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    async handleReviewed() {
      this.setLoading(true);
      const customerId = this.ongoingCustomer.id;
      await this.fetchCustomer({ customerId });
      await this.fetchGarmentType();
      // await this.fetchOrders();
      await this.fetchGarmentCards();
      this.setLoading(false);
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    async editMasterMeasurements(item) {
      const vm = this;
      vm.loadingEMModal = true;
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = this.ongoingCustomer.id;
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
            if (formEl.inputType === "MULTI_SELECT") {
              let selectedItem = [];
              for (let i of formEl.selected) {
                selectedItem.push(formEl.options[i].value);
              }
              obj["value"] = selectedItem.toString();
            } else if (formEl.inputType === "SINGLE_SELECT") {
              obj["value"] = formEl.options[formEl.selected].value.toString();
            } else {
              obj["value"] = formEl.selected.toString();
            }
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.options[formEl.selected].value.toString();
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
          }
          if (Object.keys(obj).length) {
            const pair = {
              customerId: customerId,
              manufactureId: manufactureId,
              garmentTypeId: garmentTypeId
            };
            payload.push({ ...pair, ...obj });
          }
        }
      }
      const data = {
        data: payload.filter(el => !el.type),
        info: payload.filter(el => el.type),
        status: "AVAILABLE"
      };
      if (data && data.data.length) {
        try {
          const resp = await vm.$http.post("measurement/master", data);
          const obj = {
            message: "Master measurement has been added",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.handleUpdateOngoingCustomer();
          vm.loadingEMModal = false;
          vm.closeEMModal();
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
        }
      } else {
        const obj = {
          message: "Nothing was saved, Form fields were empty!",
          color: "blue"
        };
        vm.$root.openSnackbar(obj);
        vm.handleUpdateOngoingCustomer();
        vm.loadingEMModal = false;
        vm.closeEMModal();
      }
    },
    async removeItem() {
      const vm = this;
      this.setLoading(true);
      try {
        const resp = await vm.$http.delete(
          `/orders/${vm.$router.currentRoute.params.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.$router.push(`/customers/${vm.customer.id}?tab=orders`);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      } finally {
        this.setLoading(false);
      }
    }
  },
  filters
};
</script>

<style scoped lang="scss">
/*.card-container {
  height: calc(100vh - 400px);
  overflow-y: scroll;
  overflow-x: hidden;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    width: 0px;
    background: transparent;
  }
}*/
.empty-card {
  height: 315px;
  border: 2px dashed hsla(0, 0%, 84%, 0.7);
  border-radius: 5px;
}
@media only screen and (max-width: 1260px) {
  .responsive-button {
    width: 260px;
  }
  .responsive-button.above {
    margin-bottom: 10px;
  }
}
@media only screen and (min-width: 1260px) {
  .button-spacer {
    margin-right: 12px;
  }
}
@media only screen and (max-width: 600px) {
  .responsive-button {
    width: 100%;
  }
}
</style>
