import { parse } from "path";

export default {
  methods: {
    preventDocScroll() {
      document.documentElement.style.overflow = "hidden";
    },
    resetDocScroll() {
      document.documentElement.style.overflow = "scroll";
    },
    setValueMultiselect(item) {
      // let selectedArray = [];
      // const { options } = item.field;
      const { value } = item.gtfs;
      const splitedValue = value.split(",").map(el => parseInt(el));
      // options.forEach((optionsel, i) => {
      //   const valFound = splitedValue.find(str => str === optionsel.value);
      //   if (valFound) {
      //     selectedArray.push(i);
      //   }
      // });
      return splitedValue;
    },
    setValueSingleselect(item) {
      // let selectedArray = [];
      // const { options } = item.field;
      const { value } = item.gtfs;
      const splitedValue = value.split().map(el => parseInt(el));
      // options.forEach((optionsel, i) => {
      //   const valFound = splitedValue.find(str => str === optionsel.value);
      //   if (valFound) {
      //     selectedArray.push(i);
      //   }
      // });
      return splitedValue[0];
    }
  }
};
