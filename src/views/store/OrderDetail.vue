<template>
  <v-container>
    <v-card outlined flat class="mb-6 py-1">
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-sm-6 col-md-4">
            <v-card-title class="pa-0 headline">Order</v-card-title>
            <div class="mb-10" v-if="customer && customer.id">
              <!--Customer Back Button-->
              <router-link
                :to="'../customers/' + customer.id + '?tab=orders'"
                >{{ customer | name }}</router-link
              >
            </div>

            <v-avatar
              size="54"
              class="mr-4 mt-n6 elevation-3"
              style="border:2px #ddd"
              :class="{ primary: !order.storeUserNickName }"
              ><img
                v-if="order.storeUserPicture"
                :src="order.storeUserPicture"
              />
              <v-icon dark v-else>mdi mdi-account</v-icon>
            </v-avatar>
            <div class="d-inline-block">
              {{ order.storeUserFirstName }} {{ order.storeUserLastName }}
              <br />
              <span v-if="order && order.createdDate">
                {{ order.createdDate | filteredDate }}
              </span>
            </div>
          </v-col>
          <v-col
            class="col-12 col-sm-6 col-md-8 d-flex align-end flex-column flex-wrap"
          >
            <!--Delete Button-->
            <v-btn
              v-if="!garmentCards.length"
              large
              text
              class="mb-3 ml-4 error--text responsive-button above"
              @click="removeItem()"
            >
              Delete Empty Order
            </v-btn>

            <!--Main Buttons-->
            <div class="flex-row flex-wrap mt-auto" style="text-align:right;">
              <!--switch-->
              <v-switch
                class="align-self-end switch-manf responsive-button"
                color="primary"
                label="Hide manf."
                @click="hideManf = !hideManf"
              ></v-switch>
              <v-btn
                dark
                large
                depressed
                class="primary align-self-end above responsive-button button-spacer"
                @click="$refs.addGarmentModal.open()"
              >
                <v-icon dark class="mr-3">mdi-plus-circle</v-icon>
                Add Garments
              </v-btn>
              <v-btn
                large
                outlined
                class="primary--text align-self-end responsive-button"
                @click="$refs.addOrderMeasurements.open()"
                :disabled="!garForMeasurement.length"
              >
                <v-icon dark class="mr-3">mdi-human-male-height</v-icon>
                Add Measurements
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <div class="card-container my-3">
      <div v-if="garmentCards.length && hardreload">
        <!-- tag="v-layout" -->
        <draggable
          v-model="garmentCards"
          ghost-class="ghost"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
          class="row wrap"
          :options="{ animation: 200, scroll: true }"
          @change="changedOrder"
        >
          <v-col
            class="col-md-4 col-sm-6 col-xs-12"
            v-for="(garment, index) in garmentCards"
            :key="index"
          >
            <order-card
              :visible="hideManf"
              :garment="garment"
              :order="order"
              @delete="deleteCard"
              @closeEditDesign="fetchAllDetails"
              @updateCard="updateCard"
              @reviewed="handleReviewed"
              @updateOngoingCustomer="handleUpdateOngoingCustomer"
              @softreset="softreset"
            /> </v-col
        ></draggable>
      </div>
      <v-row v-else>
        <v-col sm="6" md="4" v-if="!loadCards">
          <div class="empty-card"></div>
        </v-col>
        <v-col class="d-flex justify-center" v-else>
          <v-progress-circular
            :size="50"
            color="primary"
            indeterminate
          ></v-progress-circular>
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
      @beforeExit="saveIndividual"
      :linearLoading="linearLoading"
      ref="addMeasurementsModal"
    />
  </v-container>
</template>

<script>
import draggable from "vuedraggable";
import OrderCard from "@/components/store/OrderCard.vue";
import AddGarmentModal from "@/components/store/AddGarmentsModal.vue";
import AddOrderMeasurementsModal from "@/components/store/AddOrderMeasurementsModal.vue";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import { mapActions, mapGetters } from "vuex";
import { filters } from "../../utils/utils";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import mixin from "@/utils/mixin";
export default {
  name: "OrderDetail",
  mixins: [mixin],
  components: {
    OrderCard,
    AddGarmentModal,
    AddOrderMeasurementsModal,
    EditMeasurementModal,
    draggable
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
      order: {},
      garmentCards: [],
      garForMeasurement: [],
      childFields: [],
      loadingEMModal: false,
      hardreload: true,
      linearLoading: 0,
      hideManf: true,
      loadCards: false
    };
  },
  computed: {
    ...mapGetters({
      ongoingCustomer: "ongoingCustomer",
      storeId: "storeId"
    })
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer",
      fetchGarmentType: "customer/fetchGarmentType",
      handleImgUpload: "measurement/handleImgUpload"
    }),
    async changedOrder(param) {
      const vm = this;
      let movingStatus;
      if (param.moved.oldIndex < param.moved.newIndex) {
        movingStatus = "DOWN";
      } else {
        movingStatus = "UP";
      }
      try {
        const payload = {
          garmentId: param.moved.element.id,
          movingStatus: movingStatus,
          cardOrder: param.moved.newIndex
        };
        const resp = await vm.$http.post("/garment/change/order", payload);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchOrders() {
      const vm = this;
      vm.loadCards = true;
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
      vm.loadCards = false;
    },
    async fetchGarmentCards() {
      const vm = this;
      vm.loadCards = true;
      try {
        const resp = await vm.$http.get(`/garment/details/${vm.order.id}`);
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
      vm.loadCards = false;
    },
    async getFieldsData(param) {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/garment/form/${this.storeId}/${param.garmentId}/${param.form.manufacturer.id}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async deleteCard(id) {
      if (id) {
        this.loadCards = true;
        await this.fetchGarmentCards();
      }
      this.loadCards = false;
    },
    async addToGarments(items) {
      if (items) {
        this.loadCards = true;
        await this.fetchGarmentCards();
      }
      this.loadCards = false;
    },
    async updateCard() {
      this.loadCards = true;
      await this.fetchGarmentCards();
      this.loadCards = false;
    },
    async fetchAllDetails() {
      this.setLoading(true);
      await this.fetchOrders();
      await this.fetchGarmentCards();
      this.setLoading(false);
    },
    async setAvailableMM() {
      const vm = this;
      vm.hardreload = false;
      let availableMMBookend = [];
      if (!vm.ongoingCustomer) {
        vm.$router.replace(`/customers/${vm.customer.id}?tab=orders`);
        return;
      }
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        if (vm.garmentCards && vm.garmentCards.length) {
          vm.garmentCards.forEach(gCardEl => {
            if (gCardEl.form.garmentType) {
              resp.data.forEach(ogCustEl => {
                if (
                  ogCustEl.parentGarmentType !== null &&
                  ogCustEl.manufacturer !== null &&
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
                  resp.data.forEach(ogCustEl => {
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
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      setTimeout(() => {
        vm.hardreload = true;
      }, 100);
    },
    async setGarForMeasurements() {
      if (this.garmentCards && this.garmentCards.length) {
        const res = this.garmentCards
          .filter(el => el.garmentStatus === "unlocked")
          .reduce((a, c, i, array) => {
            if (c.form && c.form.garmentType) {
              let te = a.findIndex(
                el =>
                  el.form.manufacturer.name === c.form.manufacturer.name &&
                  el.form.garmentType.name === c.form.garmentType.name
              );
              if (te >= 0) {
                return a;
              } else {
                let obj = {};
                const { name } = c.form.manufacturer || {};
                obj.value = [name];
                array[i].value = [name];
                obj.name = c.form.garmentType.name;
                obj.form = {};
                obj["form"]["garmentType"] = { ...c.form.garmentType };
                obj["form"]["manufacturer"] = { ...c.form.manufacturer };
                obj["form"]["id"] = c.form.id;
                (obj.manufacturer = { ...c.form.manufacturer }),
                  (obj.garmentId = c.id),
                  (obj.garmentType = { ...c.form.garmentType });
                a.push(obj);
                return a;
              }
            } else {
              c.form.compositeGarmentType.garmentTypeData.forEach(element => {
                let obj = {};
                const { name } = c.form.manufacturer || {};
                obj.value = [name];
                obj.name = element.name;
                element.value = [name];
                obj.form = {};
                obj["form"]["garmentType"] = { ...element };
                obj["form"]["manufacturer"] = { ...c.form.manufacturer };
                obj["form"]["id"] = c.form.id;
                (obj.manufacturer = { ...c.form.manufacturer }),
                  (obj.garmentId = c.id),
                  (obj.garmentType = { ...element });
                a.push(obj);
                return a;
              });
              return a;
            }
          }, []);
        const finalres = res.reduce((a, c) => {
          let te = a.findIndex(
            el =>
              el.form.manufacturer.name === c.form.manufacturer.name &&
              el.form.garmentType.name === c.form.garmentType.name
          );
          if (te >= 0) {
            return a;
          } else {
            a.push(c);
            return a;
          }
        }, []);
        return (this.garForMeasurement = finalres);
      } else {
        return (this.garForMeasurement = []);
      }
    },
    async openEMModal(item) {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        if (item.length) {
          let childfieldsData = await vm.$http.get(
            `/forms?storeId=${vm.storeId}`
          );
          childfieldsData.data.forEach(el => {
            for (let val of item) {
              if (el.garmentType && el.manufacturer && val.form.garmentType) {
                if (
                  el.garmentType.id == val.form.garmentType.id &&
                  val.manufacturer.id == el.manufacturer.id
                ) {
                  val.form = el.garmentType.childFields;
                  val["garmentType"] = { id: el.garmentType.id };
                }
              }
            }
          });
        }
        const mastermeasurement = resp.data;
        if (item && item.length) {
          item.forEach(element => {
            element.form = element.form
              .filter(el => el.type === "MEASUREMENT")
              .map(ele => {
                const item = mastermeasurement.find(
                  elem =>
                    elem.gtfs.fieldId === ele.id &&
                    elem.manufacturer.name === element.manufacturer.name
                );
                if (item) {
                  const { inputType } = item.field;
                  if (inputType === "MULTI_SELECT") {
                    ele.selected = vm.setValueMultiselect(item);
                    const checkSelectedExist = isNaN(ele.selected[0]);
                    if (checkSelectedExist) {
                      ele.selected = [];
                      item.field.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected.push(el.displayOrder);
                        }
                      });
                    }
                    ele.gtfsId = item.gtfs.id;
                  } else if (inputType === "SINGLE_SELECT") {
                    ele.selected = vm.setValueSingleselect(item);
                    const checkSelectedExist = isNaN(ele.selected);
                    if (checkSelectedExist) {
                      item.field.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected = el.displayOrder;
                        }
                      });
                    }
                    ele.gtfsId = item.gtfs.id;
                  } else {
                    ele.selected = item.gtfs.value;
                    ele.gtfsId = item.gtfs.id;
                  }
                }
                return ele;
              });
          });
          vm.childFields = item.filter(el => el); // removes any empty value
          mBookendTop.forEach(el => {
            el.form.map(mapel => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          mBookendBottom.forEach(el => {
            el.form.map(mapel => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          vm.$refs.addMeasurementsModal.open();
        }
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    // async openEMModal(item) {
    //   // const { mastermeasurement } = this.ongoingCustomer || {};
    //   const vm = this;
    //   const data = await this.getFieldsData(item[0]);
    //   try {
    //     const resp = await vm.$http.get(
    //       `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
    //     );
    //     const mastermeasurement = resp.data;
    //     if (item && item.length) {
    //       if (data.garmentType) {
    //         item.map(el => {
    //           el["form"] = data.garmentType.childFields
    //             .filter(el => el.type === "MEASUREMENT")
    //             .map(ele => {
    //               const item = mastermeasurement.find(
    //                 elem =>
    //                   elem.gtfs.fieldId === ele.id &&
    //                   elem.manufacturer.name === el.manufacturer.name
    //               );
    //               if (item) {
    //                 const { inputType } = item.field;
    //                 if (inputType === "MULTI_SELECT") {
    //                   ele.selected = vm.setValueMultiselect(item);
    //                 } else if (inputType === "SINGLE_SELECT") {
    //                   ele.selected = vm.setValueSingleselect(item);
    //                   ele.selected);
    //                 } else {
    //                   ele.selected = item.gtfs.value;
    //                 }
    //                 ele.gtfsId = item.gtfs.id;
    //               }
    //               return ele;
    //             });
    //           el.manufacturer;
    //           el.name;
    //           el.garmentId;
    //           el.garmentType;
    //         });
    //       } else {
    //         //For composite garment
    //         item.map(el => {
    //           el["form"] = data.compositeGarmentType.garmentTypeData
    //             .filter(el => el.type === "MEASUREMENT")
    //             .map(ele => {
    //               const item = mastermeasurement.find(
    //                 elem =>
    //                   elem.gtfs.fieldId === ele.id &&
    //                   elem.manufacturer.name === el.manufacturer.name
    //               );
    //               if (item) {
    //                 const { inputType } = item.field;
    //                 if (inputType === "MULTI_SELECT") {
    //                   ele.selected = vm.setValueMultiselect(item);
    //                 } else if (inputType === "SINGLE_SELECT") {
    //                   ele.selected = vm.setValueSingleselect(item);
    //                 } else {
    //                   ele.selected = item.gtfs.value;
    //                 }
    //                 ele.gtfsId = item.gtfs.id;
    //               }
    //               return ele;
    //             });
    //           el.manufacturer;
    //           el.name;
    //           el.garmentId;
    //           el.garmentType;
    //         });
    //       }
    //       vm.childFields = item.filter(el => el); // removes any empty value
    //       vm.childFields = item;
    //       mBookendTop.forEach(el => {
    //         el.form.map(mapel => {
    //           const { bookendType, inputType, name } = mapel;
    //           const item = mastermeasurement.find(
    //             elem =>
    //               elem.field.type === bookendType &&
    //               elem.field.inputType === inputType &&
    //               elem.field.name === name
    //           );
    //           if (item) {
    //             mapel.selected = item.gtfs.value;
    //             mapel["gtfsId"] = item.gtfs.id;
    //           }
    //           return mapel;
    //         });
    //       });
    //       mBookendBottom.forEach(el => {
    //         el.form.map(mapel => {
    //           const { bookendType, inputType, name } = mapel;
    //           const item = mastermeasurement.find(
    //             elem =>
    //               elem.field.type === bookendType &&
    //               elem.field.inputType === inputType &&
    //               elem.field.name === name
    //           );
    //           if (item) {
    //             mapel.selected = item.gtfs.value;
    //             mapel["gtfsId"] = item.gtfs.id;
    //           }
    //           return mapel;
    //         });
    //         ``;
    //       });
    //       vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
    //       setTimeout(() => {
    //         vm.$refs.addMeasurementsModal.open();
    //       }, 0);
    //     }
    //   } catch (error) {
    //     const obj = {
    //       message: `${error.response.status}: ${error.response.statusText}`,
    //       color: "error"
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // },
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
    softreset() {
      const customerId = this.ongoingCustomer.id;
      this.fetchCustomer({ customerId });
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
    async saveIndividual(item) {
      const vm = this;
      const formEl = item.val;
      const itemEl = item.res;
      vm.linearLoading++;
      let payload = [];
      const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
      const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
      const customerId = this.ongoingCustomer.id;
      const typeOF = typeof formEl.selected;
      let obj = {};
      if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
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
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (Object.keys(obj).length) {
        const pair = {
          customerId: customerId,
          manufactureId: manufactureId ? manufactureId : null,
          garmentTypeId: garmentTypeId ? garmentTypeId : null,
          gtfsId: gtfsId ? gtfsId : null
        };
        payload.push({ ...pair, ...obj });
      }
      if (payload && payload.length) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: []
        };
        if (payload[0].gtfsId) {
          param.update[0] = {
            gtfsId: payload[0].gtfsId,
            value: payload[0].value
          };
        } else {
          param.create[0] = {
            manufactureId: payload[0].manufactureId,
            garmentTypeId: payload[0].garmentTypeId,
            fieldId: payload[0].fieldId,
            value: payload[0].value
          };
        }
        try {
          const resp = await vm.$http.post("measurement/master/solo", param);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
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
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
            if (formEl.inputType === "MULTI_SELECT") {
              let selectedItem = formEl.selected;
              // for (let i of formEl.selected) {
              //   selectedItem.push(formEl.options[i].value);
              // }
              if (formEl.gtfsId) {
                obj["gtfsId"] = formEl.gtfsId;
              }
              obj["fieldId"] = formEl.id;
              obj["value"] = selectedItem.toString();
            }
            //  else if (formEl.inputType === "SINGLE_SELECT") {
            //   obj["value"] = formEl.options[formEl.selected].value.toString();
            // }
            else {
              if (formEl.gtfsId) {
                obj["gtfsId"] = formEl.gtfsId;
              }
              obj["fieldId"] = formEl.id;
              obj["value"] = formEl.selected.toString();
            }
          } else if (typeOF !== "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            // obj["value"] = formEl.options[formEl.selected].value.toString();
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["value"] = "";
            obj["fieldId"] = formEl.id;
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["value"] = "";
            obj["fieldId"] = formEl.id;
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
      if (payload && payload.length) {
        const param = {
          status: "AVAILABLE",
          customerId: payload[0].customerId,
          update: [],
          create: []
        };
        param.create = payload.filter(
          el => el.gtfsId == null && el.gtfsId == undefined
        );
        param.update = payload.filter(el => el.gtfsId || el.gtfsId === "");
        try {
          const resp = await vm.$http.post("measurement/master", param);
          const obj = {
            message: "Measurements updated",
            color: "info"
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
          message: "Form is empty",
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.handleUpdateOngoingCustomer();
        vm.loadingEMModal = false;
        vm.closeEMModal();
      }
      this.loadCards = true;
      await this.fetchGarmentCards();
      this.loadCards = false;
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
          color: "info"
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
.ghost {
  opacity: 1 !important;
}
.empty-card {
  height: 300px;
  border: 2px dashed hsla(0, 0%, 84%, 0.7);
  border-radius: 5px;
}
.button-spacer {
  margin-right: 12px;
}
.switch-manf::v-deep {
  margin: 0 28px -20px 0;
  display: inline-block;
  .v-label {
    font-size: 0.9rem;
  }
  .v-input__control {
    bottom: -5px;
    position: relative;
  }
}
@media only screen and (max-width: 1260px) {
  .responsive-button {
    width: 260px;
  }
  .button-spacer {
    margin-right: 10px;
  }
  .switch-manf::v-deep {
    display: block;
    margin: 0;
  }
}
@media only screen and (max-width: 960px) {
  .switch-manf::v-deep {
    display: inline-block;
  }
  .responsive-button.above {
    margin-bottom: 10px;
  }
  .button-spacer {
    margin-right: 0;
  }
}
@media only screen and (max-width: 600px) {
  .responsive-button {
    width: 100%;
  }
}
</style>
