export default {
  methods: {
    preventDocScroll() {
      document.documentElement.style.overflow = "hidden";
    },
    resetDocScroll() {
      document.documentElement.style.overflow = "scroll";
    }
  }
};
