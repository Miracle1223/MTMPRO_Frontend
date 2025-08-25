export default {
  watch: {
    isOpen(value) {
      if (value) {
        document.body.style.overflow = 'hidden';
        if (this.preventDocScroll) this.preventDocScroll();
      } else {
        document.body.style.overflow = '';
        if (this.resetDocScroll) this.resetDocScroll();
      }
    },
  },
  mounted() {
    document.addEventListener('keydown', this.focusSearch);
    document.addEventListener('keydown', this.keyNav);
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.focusSearch);
    document.removeEventListener('keydown', this.keyNav);
    if (this.resetDocScroll) this.resetDocScroll();
  },
  methods: {
    keyNav(event) {
      const vm = this;
      if (
        this.$refs.dialogapplytemplate &&
        this.$refs.dialogapplytemplate.isOpen
      ) {
        return;
      }
      if (event.keyCode === 40 && !vm.istaf) {
        vm.nextItem();
      } else if (event.keyCode === 38 && !vm.istaf) {
        vm.previousItem();
      } else if (event.key === 'Enter' && !vm.istaf) {
        vm.nextItem();
      } else if (event.key === 'Tab' && !vm.istaf) {
        if (vm.isOpen) {
          event.preventDefault();
        } else if (event.key === 'Tab') {
          return true;
        }
        if (event.shiftKey) {
          vm.previousItem();
        } else {
          vm.nextItem();
        }
      }
    },
  },
};
