<template>
  <v-dialog
    v-model="isOpen"
    persistent
    max-width="400"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
    content-class="add-garment-shortcut-modal"
    @keydown.esc="cancel"
  >
    <v-card>
      <v-card-title class="pb-0">Add Shortcut</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-6">
          Select the manufacturer, then the garment and style template
          (optional) you would like to add
        </div>
        <v-form ref="form" v-model="valid" lazy-validation>
          <v-select
            v-model="manufacturerId"
            :items="manufacturerOptions"
            item-text="showName"
            item-value="id"
            label="Manufacturer"
            outlined
            :rules="[rules.required]"
            :loading="loadingForms"
            :disabled="loadingForms"
            :menu-props="{ offsetY: true }"
            clearable
            @change="onManufacturerChange"
            hide-details
            class="mb-4"
          />
          <v-select
            v-model="formId"
            :items="garmentOptions"
            item-text="garmentLabel"
            item-value="id"
            label="Garment"
            outlined
            :rules="[rules.required]"
            :disabled="!manufacturerId || loadingForms"
            :menu-props="{ offsetY: true }"
            clearable
            class="mb-4"
            @change="onFormChange"
            hide-details
          />
          <!-- Always show 1 template v-select; mark options already saved -->
          <v-select
            v-if="!isCompositeWithGarmentTypeData"
            ref="templateSelect"
            v-model="templateId"
            :items="templateOptions"
            item-text="name"
            item-value="id"
            label="Style Template (Optional)"
            outlined
            :loading="loadingTemplates"
            :disabled="
              loadingTemplates || !selectedForm || templateOptions.length === 0
            "
            :menu-props="{ offsetY: true, closeOnContentClick: true }"
            clearable
            class="mt-2"
            hide-details
          >
            <!-- Marked but still selectable: a repeat is allowed, and the
                 warning below the form is what calls it out. -->
            <template v-slot:item="{ item }">
              <v-list-item @click="selectTemplate(item.id)">
                <v-list-item-content>
                  <v-list-item-title>
                    {{ item.name }}
                    <span
                      v-if="isTemplateAlreadyAdded(item.id)"
                      class="grey--text caption"
                    >
                      (already added)
                    </span>
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </template>
          </v-select>
          <!-- When composite garment: 2+ template v-selects (one per garmentTypeData) -->
          <template v-if="selectedForm && isCompositeWithGarmentTypeData">
            <v-select
              v-for="(gtd, index) in garmentTypeDataItems"
              :key="gtd.id"
              :value="templateIdsByGarmentType[index]"
              :items="getTemplateOptionsForGarmentType(gtd)"
              item-text="name"
              item-value="id"
              :label="`Style Template: ${gtd.name} (Optional)`"
              outlined
              :loading="loadingTemplates"
              :disabled="
                loadingTemplates ||
                getTemplateOptionsForGarmentType(gtd).length === 0
              "
              :menu-props="{ offsetY: true }"
              clearable
              class="mt-2"
              hide-details
              @input="(v) => $set(templateIdsByGarmentType, index, v)"
            />
          </template>
        </v-form>
        <!-- Templates are optional, so a repeat of one you already saved is
             allowed - it is called out rather than blocked, since the button
             going dead with no reason reads as a broken dialog. -->
        <div
          v-if="isShortcutDuplicate()"
          class="notice-warn d-flex align-start mt-5 pa-3"
        >
          <v-icon
            color="warning darken-2"
            class="mr-2"
            style="margin-top: 1px"
            size="18"
          >
            mdi-alert-outline
          </v-icon>
          <!-- Same colour as the icon beside it, so the line reads as one
               piece rather than an amber mark against grey text. -->
          <div class="explainer warning--text text--darken-2">
            You already have this shortcut. Adding it again will create a
            duplicate.
          </div>
        </div>
      </v-card-text>
      <v-card-actions class=" ">
        <v-spacer />
        <v-btn
          color="primary"
          depressed
          :disabled="!formId"
          @click="addShortcut"
        >
          Add Shortcut
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { formInputRules } from '@/utils/utils';

  export default {
    name: 'AddGarmentShortcutModal',
    props: {
      storeId: {
        type: [Number, String],
        required: true,
      },
      /** Existing shortcuts (formId + template), used to warn on a repeat add */
      existingShortcuts: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        isOpen: false,
        valid: false,
        rules: formInputRules,
        manufacturerId: null,
        formId: null,
        templateId: null,
        /** When composite garment: one template id per garmentTypeData index */
        templateIdsByGarmentType: [],
        forms: [],
        templates: [],
        loadingForms: false,
        loadingTemplates: false,
      };
    },
    computed: {
      manufacturerOptions() {
        const seen = new Set();
        return this.forms
          .filter((f) => {
            const id = f.manufacturer?.id;
            if (!id || seen.has(id)) return false;
            seen.add(id);
            return true;
          })
          .map((f) => f.manufacturer)
          .sort((a, b) =>
            (a.showName || a.name || '').localeCompare(
              b.showName || b.name || ''
            )
          );
      },
      garmentOptions() {
        if (!this.manufacturerId) return [];
        return this.forms
          .filter((f) => f.manufacturer?.id === this.manufacturerId)
          .map((f) => ({
            ...f,
            garmentLabel:
              f.garmentType?.name || f.compositeGarmentType?.name || 'Garment',
          }))
          .sort((a, b) => a.garmentLabel.localeCompare(b.garmentLabel));
      },
      selectedForm() {
        if (!this.formId) return null;
        return this.forms.find((f) => f.id === this.formId) || null;
      },
      /** True when selected form has compositeGarmentType with garmentTypeData array */
      isCompositeWithGarmentTypeData() {
        const data = this.selectedForm?.compositeGarmentType?.garmentTypeData;
        return Array.isArray(data) && data.length > 0;
      },
      /** Garment type items from compositeGarmentType.garmentTypeData (for template v-selects) */
      garmentTypeDataItems() {
        if (!this.isCompositeWithGarmentTypeData) return [];
        return this.selectedForm.compositeGarmentType.garmentTypeData;
      },
      /** Template options for simple garmentType (single v-select) */
      templateOptions() {
        if (!this.selectedForm || this.isCompositeWithGarmentTypeData)
          return [];
        const manuId = this.selectedForm.manufacturer?.id;
        const gtId = this.selectedForm.garmentType?.id;
        const gtName =
          this.selectedForm.garmentType?.name ||
          this.selectedForm.compositeGarmentType?.name;
        return this.templates.filter((t) => {
          if (t.manufacturer?.id !== manuId) return false;
          if (gtId && t.garmentType?.id === gtId) return true;
          if (gtName && t.garmentType?.name === gtName) return true;
          return false;
        });
      },
    },
    watch: {
      isOpen(val) {
        if (val) {
          this.loadData();
        } else {
          this.resetForm();
        }
      },
      selectedForm: {
        handler(form) {
          if (!form) {
            this.templateIdsByGarmentType = [];
            return;
          }
          const data = form.compositeGarmentType?.garmentTypeData;
          if (Array.isArray(data) && data.length > 0) {
            this.templateIdsByGarmentType = data.map(() => null);
          } else {
            this.templateIdsByGarmentType = [];
          }
        },
        immediate: true,
      },
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
      },
      resetForm() {
        this.manufacturerId = null;
        this.formId = null;
        this.templateId = null;
        this.templateIdsByGarmentType = [];
        this.$refs.form?.resetValidation();
      },
      onManufacturerChange() {
        this.formId = null;
        this.templateId = null;
        this.templateIdsByGarmentType = [];
      },
      onFormChange() {
        this.templateId = null;
        this.templateIdsByGarmentType = [];
      },
      /** Template options for one garmentTypeData item (composite case) */
      getTemplateOptionsForGarmentType(garmentTypeItem) {
        if (!this.selectedForm || !garmentTypeItem) return [];
        const manuId = this.selectedForm.manufacturer?.id;
        return this.templates.filter((t) => {
          if (t.manufacturer?.id !== manuId) return false;
          const tGt = t.garmentType;
          if (!tGt) return false;
          if (tGt.id === garmentTypeItem.id) return true;
          if (tGt.name === garmentTypeItem.name) return true;
          return false;
        });
      },
      async loadData() {
        await Promise.all([this.fetchForms(), this.fetchTemplates()]);
      },
      async fetchForms() {
        const vm = this;
        const sid = vm.$props.storeId;
        if (!sid) return;
        vm.loadingForms = true;
        try {
          const [respForms, respShows] = await Promise.all([
            vm.$http.get(`/forms?storeId=${sid}`),
            vm.$http.get(`/manufacturers/show/${sid}`),
          ]);
          const shows = respShows.data || [];
          const filtered = (respForms.data || []).filter((form) => {
            if (form.isDisabled) return false;
            const manuShow = shows.find(
              (item) => item.manu?.id == form.manufacturer?.id
            );
            if (!manuShow) return true;
            return manuShow.isShow;
          });
          filtered.forEach((el) => {
            if (
              el.manufacturer?.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === sid) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            }
            if (!el.manufacturer?.showName) {
              el.manufacturer['showName'] = el.manufacturer?.name;
            }
          });
          vm.forms = filtered;
        } catch (error) {
          vm.$root.openSnackbar({
            message: error.response?.statusText || 'Failed to load forms',
            color: 'error',
          });
          vm.forms = [];
        } finally {
          vm.loadingForms = false;
        }
      },
      async fetchTemplates() {
        const vm = this;
        const sid = vm.$props.storeId;
        if (!sid) return;
        vm.loadingTemplates = true;
        try {
          const resp = await vm.$http.get(`/template/details/${sid}`);
          const data = resp.data || [];
          data.forEach((el) => {
            if (
              el.manufacturer?.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === sid) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            }
            if (!el.manufacturer?.showName) {
              el.manufacturer['showName'] = el.manufacturer?.name;
            }
            const showObj = el.manufacturer?.shows?.find(
              (show) => show.storeId == sid
            );
            el.manufacturer['active'] = showObj ? showObj.isShow : true;
          });
          vm.templates = data.filter((el) => el.manufacturer?.active);
        } catch (error) {
          vm.$root.openSnackbar({
            message: error.response?.statusText || 'Failed to load templates',
            color: 'error',
          });
          vm.templates = [];
        } finally {
          vm.loadingTemplates = false;
        }
      },
      /** True when (formId, templateId) already exists in existingShortcuts (simple garment) */
      isTemplateAlreadyAdded(templateId) {
        const list = this.existingShortcuts || [];
        return list.some(
          (s) =>
            s.formId === this.formId &&
            (s.templateId == null
              ? templateId == null
              : s.templateId === templateId)
        );
      },
      selectTemplate(templateId) {
        this.templateId = templateId;
        this.$nextTick(() => {
          this.$refs.templateSelect?.blur();
        });
      },
      isShortcutDuplicate() {
        const list = this.existingShortcuts || [];
        if (this.isCompositeWithGarmentTypeData) {
          const ids = (this.templateIdsByGarmentType || []).filter(
            (id) => id != null
          );
          // A saved shortcut with no templates comes back with no array at all,
          // so an absent one has to count as empty - guarding on isArray instead
          // let a second copy of a template-less shortcut pass unnoticed.
          return list.some((s) => {
            if (s.formId !== this.formId) return false;
            const saved = Array.isArray(s.templateIdsByGarmentType)
              ? s.templateIdsByGarmentType.filter((id) => id != null)
              : [];
            return (
              saved.length === ids.length &&
              saved.every((id, i) => id === ids[i])
            );
          });
        }
        return list.some(
          (s) => s.formId === this.formId && s.templateId === this.templateId
        );
      },
      addShortcut() {
        if (!this.$refs.form.validate() || !this.formId) return;
        const form = this.selectedForm;
        if (!form) return;
        const manufacturer =
          form.manufacturer?.showName || form.manufacturer?.name || '';
        const garmentType =
          form.garmentType?.name || form.compositeGarmentType?.name || '';
        const item = {
          _localId: Date.now(),
          formId: form.id,
          manufacturer,
          garmentType,
        };
        if (this.isCompositeWithGarmentTypeData) {
          const templateNames = [];
          const templateIdsByGarmentType = [];
          this.garmentTypeDataItems.forEach((gtd, index) => {
            const tid = this.templateIdsByGarmentType[index];
            if (tid) {
              templateIdsByGarmentType.push(tid);
              const opts = this.getTemplateOptionsForGarmentType(gtd);
              const t = opts.find((o) => o.id === tid);
              if (t?.name) templateNames.push(t.name);
            }
          });
          if (templateNames.length) item.templateNames = templateNames;
          if (templateIdsByGarmentType.length)
            item.templateIdsByGarmentType = templateIdsByGarmentType;
        } else {
          if (this.templateId) {
            item.templateId = this.templateId;
            const t = this.templateOptions.find(
              (o) => o.id === this.templateId
            );
            if (t?.name) item.templateName = t.name;
          }
        }
        this.$root.openSnackbar({
          message: 'Shortcut added',
          color: 'success',
        });
        this.$emit('add', item);
        this.cancel();
      },
    },
  };
</script>

<style scoped lang="scss">
  .add-garment-shortcut-modal {
    max-height: 90vh;
  }
</style>
