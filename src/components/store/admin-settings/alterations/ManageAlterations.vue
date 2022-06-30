<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Alterations</v-card-title>
      <v-card-text>
        Set up how you want to capture alterations and print alteration tags.
      </v-card-text>
      <v-card-subtitle style="font-size: 1.2rem">
        Alteration options
      </v-card-subtitle>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="garmentTypes ? garmentTypes : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="garmentTypes === null"
          no-data-text="Add an Order Form to view garment types here."
          :mobile-breakpoint="200"
          hide-default-footer
          hide-default-header
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              id="manage-manufacturer-displayName"
              @click="editAlteration(item)"
              class="float-right primary--text"
            >
              <v-icon size="15" class="mr-2">mdi-cog</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
              Manage
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <edit-alteration-modal ref="editAlterationModal"></edit-alteration-modal>
  </div>
</template>
<script>
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";
import EditAlterationModal from "@/components/store/admin-settings/alterations/EditAlterationModal.vue";

export default {
  name: "manageAlterations",
  components: {
    EditAlterationModal,
  },
  mixins: [mixin],
  data() {
    return {
      stores: null,
      headers: [
        { text: "Garment Name", value: "garmentType" },
        { value: "action", sortable: false, align: "right" },
      ],
      loadingModal: false,
      forms: [],
      items: [],
      search: "",
      fields: null,
      btnloader: false,
      loadingRemove: false,
      garmentTypes: null,
      manufacturers: [],
    };
  },
  created() {
    this.getGarmentTypes();
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    async getGarmentTypes() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        const respManu = await vm.$http.get("/manufacturers");

        this.manufacturers = respManu.data;
        let singleGarment = [];
        let compositeGarment = [];

        this.manufacturers.forEach((el) => {
          el["showName"] = "";
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.showName = ele.displayName;
              }
            });
          } else {
            el.showName = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
        resp.data.forEach((el) => {
          const manus = this.manufacturers.filter(
            (ele) =>
              ele.id === el.manufacturer.id && ele.name === el.manufacturer.name
          );
          el.manufacturer = manus[0];
        });
        resp.data.forEach((element) => {
          if (element.garmentType) {
            let obj = {};
            obj["garmentType"] = element.garmentType.name;
            obj["manufacturer"] = element.manufacturer.showName;
            obj["manufacturerIsGlobal"] = element.manufacturer.isGlobal;
            obj["formId"] = element.id;
            singleGarment.push(obj);
          } else {
            element.manufacturer["manufacturer"] =
              element.manufacturer.showName;
            element.manufacturer["formId"] = element.id;
            element.manufacturer["quantity"] = 0;
            let obj = {};
            obj["garmentType"] = element.compositeGarmentType.name;
            obj["manufacturer"] = [element.manufacturer];
            obj["manufacturerIsGlobal"] = element.manufacturer.isGlobal;
            obj["formId"] = element.id;
            compositeGarment.push(JSON.parse(JSON.stringify(obj)));
          }
        });
        let output = [];
        singleGarment.forEach(function (item) {
          let existing = output.filter(function (v, i) {
            return v.garmentType == item.garmentType;
          });
          if (existing.length) {
            let existingIndex = output.indexOf(existing[0]);
            if (existingIndex == -1) {
              return;
            }
            output[existingIndex].manufacturer = output[
              existingIndex
            ].manufacturer.concat({
              manufacturer: item.manufacturer,
              formId: item.formId,
              isGlobal: item.manufacturerIsGlobal,
              quantity: 0,
            });
          } else {
            if (typeof item.manufacturer == "string")
              item.manufacturer = [
                {
                  manufacturer: item.manufacturer,
                  formId: item.formId,
                  isGlobal: item.manufacturerIsGlobal,
                  quantity: 0,
                },
              ];
            delete item.formId;
            delete item.manufacturerIsGlobal;
            output.push(item);
          }
        });
        compositeGarment = compositeGarment.reduce((acc, curr) => {
          const te = acc.findIndex((el) => el.garmentType === curr.garmentType);
          if (te > -1) {
            acc[te].manufacturer.push(...curr.manufacturer);
            return acc;
          }
          acc.push(curr);
          return acc;
        }, []);
        vm.garmentTypes = output;
        vm.garmentTypes = [...vm.garmentTypes, ...compositeGarment];
        vm.garmentTypes.sort(function (a, b) {
          if (a.garmentType < b.garmentType) {
            return -1;
          }
          if (a.garmentType > b.garmentType) {
            return 1;
          }
          return 0;
        });
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    editAlteration(item) {
      this.$refs.editAlterationModal.open(item);
    },
  },
};
</script>

<style lang="scss" scoped></style>
