<template>
  <div style="height: 100%" class="editCellWrapper">
    <div v-if="item[activeKeyName]" class="editCellActive">
      <!-- textfield save on 1) icon click 2) enter key or 3) field blur -->
      <v-text-field
        dense
        solo
        flat
        hide-details
        autofocus
        v-model="value"
        @keydown.enter="toggleEditInput"
        @blur="toggleEditInput"
      >
        <template v-slot:append>
          <v-icon color="success" @click="toggleEditInput" size="17">
            mdi-check
          </v-icon>
        </template>
      </v-text-field>
    </div>
    <div
      v-else
      @click="toggleEditInput"
      class="d-flex flex-row align-center editCellInactive"
    >
      <div>{{ item[keyName] }}</div>
      <v-icon size="15" class="ml-auto editPencilIcon" color="grey lighten-1">
        mdi-pencil
      </v-icon>
    </div>
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';

  export default {
    name: 'EditDesignSingleLineTextField',
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      keyName: {
        type: String,
        default: '',
      },
      activeKeyName: {
        type: String,
        default: '',
      },
    },
    data() {
      return {
        value: '',
      };
    },
    mounted() {},
    methods: {
      toggleEditInput() {
        this.item[this.activeKeyName] = !this.item[this.activeKeyName];
        if (!this.item[this.activeKeyName]) {
          if (this.item[this.keyName] != this.value) {
            this.item[this.keyName] = this.value;
            this.$emit('updated', this.item, this.value);
          }
        } else {
          this.value = this.item[this.keyName];
        }
      },
    },
  };
</script>

<style lang="scss" scoped></style>
