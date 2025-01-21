<template>
  <div>
    <v-dialog v-model="isOpen" persistent :activator="activator">
      <v-card color="grey lighten-3">
        <v-card-title class="headline text-capitalize" v-if="item">
          {{ item.name }}
        </v-card-title>
        <component
          class="mb-10"
          v-if="isOpen && item"
          :is="isComponent"
          :item="item"
          :showclear="false"
          @update="updateItem"
        />

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            block
            color="success"
            @click="(isOpen = false), handleSave()"
            class="px-12"
          >
            Save and Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-overlay :value="handleDoneLoading">
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script lang="ts">
  import EditDesignSelectField from '@/components/store/edit-form/EditDesignSelectField.vue';
  import EditDesignMultipleSelectField from '@/components/store/edit-form/EditDesignMultipleSelectField.vue';
  import EditDesignSingleLineTextField from '@/components/store/edit-form/EditDesignSingleLineTextField.vue';
  import EditDesignTextArea from '@/components/store/edit-form/EditDesignTextArea.vue';
  import EditDesignSelectBoolean from '@/components/store/edit-form/EditDesignSelectBoolean.vue';
  import EditDesignSelectNumeric from '@/components/store/edit-form/EditDesignSelectNumeric.vue';
  import EditDesignSelectDate from '@/components/store/edit-form/EditDesignSelectDate.vue';
  import mixin from '@/utils/mixin';
  import { filters } from '@/utils/filters';
  export default {
    name: 'EditDesignModal',
    mixins: [mixin],
    props: {
      activator: String,
    },
    components: {
      EditDesignSelectField,
      EditDesignMultipleSelectField,
      EditDesignSingleLineTextField,
      EditDesignTextArea,
      EditDesignSelectBoolean,
      EditDesignSelectNumeric,
      EditDesignSelectDate,
    },
    data() {
      return {
        isOpen: false,
        isComponent: 'EditDesignSelectField',
        handleDoneLoading: false,
        item: null,
      };
    },
    methods: {
      open(item) {
        this.isOpen = true;
        this.item = item;
        this.setComponent(item);
      },
      close() {
        this.isOpen = false;
        this.isComponent = null;
        this.item = null;
      },
      updateItem(val) {
        if (val.inputType === 'SINGLE_SELECT') {
          const type = typeof val.selected;
          if (type === 'number' && val.selected >= 0) {
            this.$set(
              this.item,
              'selectedItem',
              val.options[val.selected].value
            );
          } else {
            this.$set(this.item, 'selectedItem', null);
          }
        } else if (val.inputType === 'MULTI_SELECT') {
          let gtfselArray = null;
          if (typeof val.selected === 'string') {
            gtfselArray = val.selected.split(',');
          } else {
            gtfselArray = val.selected;
          }
          let selectedArray = [];
          if (val.header === 'Custom form') {
            if (gtfselArray) {
              const res = val.options
                .map((x, index) => {
                  if (gtfselArray.includes(index)) return x.value;
                })
                .filter((el) => el !== undefined);
              this.$set(this.item, 'selectedItem', res.toString());
            } else {
              this.$set(this.item, 'selectedItem', null);
            }
          } else {
            val.options.forEach((optionsel, i) => {
              const valFound = gtfselArray.find(
                (str) => str === optionsel.value
              );
              if (valFound) {
                selectedArray.push(i);
              }
            });
            this.$set(this.item, 'selectedItem', selectedArray);
          }
        } else {
          this.$set(this.item, 'selectedItem', val.selected);
        }
        // this.$emit("updated", val);
      },
      handleSave() {
        this.$emit('updated');
        this.$emit('close');
      },
      setComponent(item) {
        switch (item.inputType) {
          case 'BOOLEAN':
            this.isComponent = 'EditDesignSelectBoolean';
            break;
          case 'MULTI_SELECT':
            this.isComponent = 'EditDesignMultipleSelectField';
            break;
          case 'SINGLE_SELECT':
            this.isComponent = 'EditDesignSelectField';
            break;
          case 'TEXT':
            this.isComponent = 'EditDesignTextArea';
            break;
          case 'DATE':
            this.isComponent = 'EditDesignSelectDate';
            break;
          case 'ALPHA_NUM':
            this.isComponent = 'EditDesignSingleLineTextField';
            break;
          case 'IMAGE':
            this.isComponent = 'EditDesignUploadPhoto';
            break;
          case 'NUMERIC':
            this.isComponent = 'EditDesignSelectNumeric';
            break;

          default:
            this.isComponent = null;
            break;
        }
      },
    },
    filters,
  };
</script>
<style scoped lang="scss">
  .v-dialog__content::v-deep .v-dialog {
    width: 25% !important;

    @media screen and (max-width: 1200px) {
      width: 45% !important;
    }

    @media screen and (max-width: 600px) {
      width: 90% !important;
    }
  }
</style>
