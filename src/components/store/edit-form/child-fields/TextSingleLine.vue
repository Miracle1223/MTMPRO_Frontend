<template>
  <div class="pt-3">
    <form autocomplete="off">
      <v-text-field
        :autofocus="$vuetify.breakpoint.smAndUp"
        @keydown.enter.prevent
        @keydown.tab.prevent
        spellcheck="false"
        v-model="singleLine"
        :readonly="isApplying"
        solo
        flat
        hide-details
        class="input-border show-focus"
        clearable
        ref="singleLine"
        @input="handleInput"
      ></v-text-field>
      <div v-if="isCapsLockOn" class="mt-2 grey--text">
        <v-icon color="grey" class="mr-1">mdi-keyboard-caps</v-icon>
        Caps lock is on
      </div>
    </form>
    <v-spacer></v-spacer>
    <!-- <div class="w-100 text-right" style="margin-top: -40px">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(singleLine = ''), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';
  import { mapGetters } from 'vuex';
  export default {
    name: 'EditDesignSingleLineTextField',
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      showclear: {
        type: Boolean,
        default: true,
      },
    },
    data() {
      return {
        singleLine: '',
        initialVal: null,
      };
    },
    computed: {
      ...mapGetters(['isApplying']),
      isCapsLockOn() {
        return this.item.name === 'fabric number';
      },
    },
    mounted() {
      this.setDefault();
    },
    watch: {
      singleLine() {
        this.update();
      },
    },
    methods: {
      handleInput(value) {
        if (!this.isCapsLockOn) {
          return;
        }
        const el = this.$refs.singleLine.$refs.input;
        const sel = el.selectionStart;
        const upperValue = value.toUpperCase();

        this.singleLine = upperValue;
        this.$nextTick(() => {
          el.setSelectionRange(sel, sel);
        });
      },
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.singleLine;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.singleLine = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped></style>
