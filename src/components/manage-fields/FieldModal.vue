<template>
  <v-row justify="center">
    <v-dialog
      v-model="isVisible"
      persistent
      scrollable
      content-class="field-dialog-container"
    >
      <v-card
        v-if="field"
        class="mh-100 oh-hidden"
        style="position:relative; "
        @keydown.enter="addOption"
      >
        <!-- Center -->
        <div
          class="mh-100 oh-hidden center-container d-flex justify-space-around "
        >
          <div class="mh-100 oh-hidden d-flex flex-grow  opt-col">
            <v-card class="mh-100 oh-hidden ma-3 w-100">
              <v-card-title color="primary" :style="cardTitle">{{
                editing ? "Edit Field" : "New Field"
              }}</v-card-title>
              <div class="oh-auto mh-100 pa-4">
                <v-radio-group v-model="radioGroup">
                  <v-radio
                    v-for="n in fieldType"
                    :key="n.value"
                    :label="n.name"
                    color="blue darken-4"
                    :value="n.value"
                  ></v-radio>
                </v-radio-group>
                <v-text-field
                  v-model="field.name"
                  label="Field Name"
                  color="primary"
                ></v-text-field>
                <v-select
                  v-model="field.inputType"
                  :items="inputTypes"
                  item-text="name"
                  item-value="type"
                  label="Field Type"
                ></v-select>
                <template
                  v-if="
                    field.inputType === 'SINGLE_SELECT' ||
                      field.inputType === 'MULTI_SELECT'
                  "
                >
                  <v-text-field
                    label="Option Name"
                    v-model="option"
                  ></v-text-field>
                  <v-btn
                    color="primary"
                    class="w-100 "
                    :disabled="option.length === 0"
                    @click="addOption"
                    >Add</v-btn
                  >
                </template>
              </div>
            </v-card>
          </div>

          <div class="mh-100 oh-hidden w-100 d-flex opt-col">
            <v-card class="mh-100 oh-hidden ma-3 w-100">
              <v-card-title color="primary" :style="cardTitle"
                >Preview</v-card-title
              >
              <v-text-field
                v-if="field.inputType === 'NUMERIC'"
                :label="field.name"
                type="number"
                class="px-4"
              ></v-text-field>
              <v-text-field
                v-else-if="field.inputType === 'ALPHA_NUM'"
                :label="field.name"
                class="px-4"
              ></v-text-field>
              <v-textarea
                v-else-if="field.inputType === 'TEXT'"
                :label="field.name"
                class="px-4 pt-4"
              ></v-textarea>
              <template v-else-if="field.inputType === 'BOOLEAN'">
                <div class="d-flex px-4 align-center">
                  <span>{{ field.name }}</span>
                  <v-switch inset color="primary" class="pl-4"></v-switch>
                </div>
              </template>
              <template v-else-if="field.inputType === 'IMAGE'">
                <div class="d-flex px-4 align-center">
                  <span>{{ field.name }}</span>
                  <v-img
                    src="@/assets/imgs/dummy.jpg"
                    class="ma-2"
                    width="20%"
                    height="200px"
                  ></v-img>
                </div>
              </template>

              <template
                v-else-if="
                  field.inputType === 'SINGLE_SELECT' ||
                    field.inputType === 'MULTI_SELECT'
                "
              >
                <v-list class="mh-100 oh-auto px-4">
                  <v-subheader>{{ field.name }}</v-subheader>
                  <v-list-item-group
                    :multiple="field.inputType === 'MULTI_SELECT'"
                  >
                    <v-list-item v-if="field.options.length === 0" disabled>
                      <v-list-item-content>
                        <v-list-item-title
                          v-text="'No Options'"
                        ></v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>

                    <draggable
                      :list="field.options"
                      ghost-class="ghost"
                      @start="drag = true"
                      @end="drag = false"
                      handle=".handle"
                    >
                      <v-list-item v-for="(opt, i) in field.options" :key="i">
                        <v-list-item-icon>
                          <v-icon class="handle move"
                            >mdi-drag-horizontal-variant</v-icon
                          >
                        </v-list-item-icon>
                        <v-list-item-content>
                          <v-list-item-title
                            v-text="opt.value"
                          ></v-list-item-title>
                        </v-list-item-content>
                        <v-list-item-action>
                          <v-icon @click="removeOption(i)" color="primary"
                            >mdi-delete</v-icon
                          >
                        </v-list-item-action>
                      </v-list-item>
                    </draggable>
                  </v-list-item-group>
                </v-list>
              </template>
            </v-card>
          </div>
        </div>
        <!-- Bottom -->
        <div>
          <div class="d-flex flex-column">
            <!-- <v-divider></v-divider> -->
            <div class="d-flex justify-space-around ma-2">
              <v-btn class="w-30" color="error" @click="cancel">Cancel</v-btn>
              <v-btn
                class="w-30"
                color="success"
                @click="save"
                :disabled="!isValid"
              >
                Save
              </v-btn>
            </div>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script lang="ts">
import draggable from "vuedraggable";
export default {
  components: {
    draggable
  },
  props: {
    editField: Object
  },
  data() {
    return {
      isVisible: false,
      field: null,
      inputTypes: [
        {
          name: "Numeric Input",
          type: "NUMERIC"
        },
        {
          name: "Text Input",
          type: "ALPHA_NUM"
        },
        {
          name: "Large Text Field",
          type: "TEXT"
        },
        {
          name: "Single Select",
          type: "SINGLE_SELECT"
        },
        {
          name: "Multi Select",
          type: "MULTI_SELECT"
        },
        {
          name: "True/False",
          type: "BOOLEAN"
        },
        {
          name: "Image",
          type: "IMAGE"
        }
      ],
      option: "",

      editing: false,

      radioGroup: "normalField",

      fieldType: [
        { name: "Normal Field", value: "normalField" },
        { name: "Bookend Top", value: "bookendTop" },
        { name: "Bookend Bottom", value: "bookendBottom" }
      ]
    };
  },
  methods: {
    open(field, isGlobalEdit) {
      if (field.id) {
        this.editing = true;
      }
      if (this.editing && !isGlobalEdit && field.isGlobal) {
        this.editingGlobal = true;
        field.globalFieldId === field.id;
        field.id = null;
      }
      this.field = field;
      this.isVisible = true;
    },
    addOption() {
      if (this.option === "") {
        return;
      }
      this.field.options.push({
        value: this.option
      });
      this.option = "";
    },
    removeOption(i) {
      this.field.options.splice(i, 1);
    },
    async save() {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json"
        }
      };
      if (vm.editing) {
        vm.field.options = vm.field.options
          ? vm.field.options.map((o, i) => {
              o.displayOrder = i;
              return o;
            })
          : null;

        vm.field.parentGarmentTypeId = vm.field.parentGarmentType
          ? vm.field.parentGarmentType.id
          : null;
        try {
          const resp = await vm.$http.put(
            "/field/" + vm.field.id,
            vm.field,
            options
          );
          const obj = {
            message: "Field updated!",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      } else {
        this.field.options = this.field.options.map((o, i) => {
          o.displayOrder = i;
          return o;
        });
        try {
          const resp = await vm.$http.post("/field", vm.field, options);
          const obj = {
            message: "Field created!",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.$emit("fieldCreated", resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
      this.isVisible = false;
      this.resetModal();
    },
    cancel() {
      this.isVisible = false;
      this.resetModal();
      this.field = null;
    },
    resetModal() {
      this.option = "";
      this.isVisible = false;

      this.editing = false;
    }
  },
  computed: {
    isValid() {
      return (
        this.field.inputType &&
        (this.field.inputType === "SINGLE_SELECT" ||
        this.field.inputType === "MULTI_SELECT"
          ? this.field.options.length > 0
          : true)
      );
    },
    theme() {
      return this.$vuetify.theme.themes.light;
    },
    cardTitle() {
      return {
        color: "white",
        background: this.theme.primary
      };
    }
  }
};
</script>

<style lang="scss">
.field-dialog-container {
  width: 60%;
  height: 65%;
}
</style>

<style scoped lang="scss">
.w-100 {
  width: 100%;
}
.w-50 {
  width: 50%;
}
.w-30 {
  width: 30%;
}
.mh-100 {
  max-height: 100%;
}
.oh-hidden {
  overflow: hidden;
}
.oh-auto {
  overflow: auto;
}
.center-container {
  display: flex;
  flex-grow: 1;
  .opt-col {
    width: 50%;
  }
}
.ghost {
  opacity: 0.5;
  background: #eff8ff;
}
</style>
