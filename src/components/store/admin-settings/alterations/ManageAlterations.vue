<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Alterations</v-card-title>
      <v-card-text>
        Set up how you want to capture alterations and print alteration tags.
      </v-card-text>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.addInstruction.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Instruction
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :items="instructions"
          :loading="false"
          no-data-text="There are currently no instructions. Click 'Add Instruction' to get started."
          :items-per-page="-1"
          hide-default-footer
          :sort-by="instructions"
          :sort-desc="false"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td class="font-weight-bold">{{ group }}</td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Edit Style
            </v-btn>
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              id="manage-Template-Name"
              @click="RenameTemplate(item)"
            >
              <!-- <v-icon size="20" class="mr-2" color="grey darken-3"
                >mdi-form-textbox</v-icon
              > -->
              Rename
            </v-btn>
            <v-btn
              small
              v-if="item.garmentType"
              @click="deleteTemplate(item)"
              color="error"
              icon
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
        <AddTemplateModal
          @continue="AddTemplate"
          :itemsforTemplate="itemsforTemplate"
          ref="addTemplateModal"
        />
      </v-card-text>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.addInstruction.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Instruction
        </v-btn>
        <v-text-field
          placeholder="Search Templates"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no templates. Click 'Add Template' to get started."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td class="font-weight-bold">{{ group }}</td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Edit Style
            </v-btn>
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              id="manage-Template-Name"
              @click="RenameTemplate(item)"
            >
              <!-- <v-icon size="20" class="mr-2" color="grey darken-3"
                >mdi-form-textbox</v-icon
              > -->
              Rename
            </v-btn>
            <v-btn
              small
              v-if="item.garmentType"
              @click="deleteTemplate(item)"
              color="error"
              icon
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
        <AddTemplateModal
          @continue="AddTemplate"
          :itemsforTemplate="itemsforTemplate"
          ref="addTemplateModal"
        />
      </v-card-text>
      <edit-template-name
        activator="#manage-Template-Name"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></edit-template-name>
      <dialog-edit-design
        :fields="fields"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        @close="close"
        ref="editManageTemplates"
      />
      <dialog-delete-item
        :item="'template'"
        :isLoading="loadingRemove"
        @remove="removeTemplate()"
        ref="removeModal"
      />
    </v-card>
    <v-overlay :value="loadingModal">
      <v-progress-circular
        indeterminate
        color="white"
        size="50"
        width="3"
      ></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script>
import AddTemplateModal from "@/components/store/admin-settings/design-templates/AddTemplateModal.vue";
import EditTemplateName from "@/components/store/admin-settings/design-templates/EditTemplateNameModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import DialogEditDesign from "@/components/store/edit-form/DialogEditDesign.vue";
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "manageTemplates",
  mixins: [mixin],
  components: {
    AddTemplateModal,
    EditTemplateName,
    DialogEditDesign,
    DialogDeleteItem,
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Instructions", value: "garmentName", width: "50%" },
        { text: "Template Name", value: "name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
      loadingModal: false,
      forms: [],
      items: [],
      search: "",
      fields: null,
      btnloader: false,
      loadingRemove: false,
    };
  },
  created() {
    this.fetchForms();
    this.fetchTemplates();
  },
  computed: {
    ...mapGetters(["storeId"]),
    itemsforTemplate() {
      this.forms.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms;
    },
    dataforTable() {
      this.items.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.items;
    },
  },
  methods: {},
};
</script>

<style lang="scss" scoped></style>
