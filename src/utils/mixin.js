export default {
  methods: {
    preventDocScroll() {
      document.documentElement.style.overflow = 'hidden';
    },
    resetDocScroll() {
      document.documentElement.style.overflow = 'scroll';
    },
    setValueMultiselect(item) {
      const { value } = item.gtfs;
      let splitedValue = [];
      if (value && isNaN(value[0])) {
        const splitedValueByComma = value.split(',');
        splitedValueByComma.forEach((element) => {
          if (element) {
            let val = element.split('->');
            const FindItem = item.field.options.filter(
              (el) => val[0] === el.value
            );
            if (FindItem?.length > 0) {
              splitedValue.push(FindItem[0].displayOrder);
            }
          }
        });
      } else if (value === '') {
        return splitedValue;
      } else if (value || value == 0) {
        splitedValue = value.split(',').map((el) => parseInt(el));
      }
      return splitedValue;
    },
    setValueSingleselect(item) {
      const { value } = item.gtfs;
      const { options } = item.field;
      let val = value.split('->');
      let index = null;
      if (options.length) {
        options.forEach((el) => {
          if (el.value === val[0]) {
            index = el.displayOrder;
          }
        });
      }
      if (index === 0 || index) {
        return index;
      } else {
        const splitedValue = value.split();
        return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
      }
    },
    setValueTrimmingLibrary(item) {
      const { value } = item.gtfs;
      const { libraryOptions } = item.field;
      let val = value.split('->');
      let index = null;
      if (libraryOptions.length) {
        libraryOptions.forEach((el) => {
          if (el.value === val[0]) {
            index = el.displayOrder;
          }
        });
      }
      if (index === 0 || index) {
        return index;
      } else {
        const splitedValue = value.split();
        return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
      }
    },
    setValueMultiselectID(item) {
      const { value } = item.gtfs;
      let splitedValue = [];
      if (value && isNaN(value[0])) {
        const splitedValueByComma = value.split(',');
        splitedValueByComma.forEach((element) => {
          if (element) {
            let val = element.split('->');
            const FindItem = item.field.options.filter(
              (el) => val[0] === el.value
            );
            if (FindItem?.length > 0) {
              splitedValue.push(FindItem[0].id);
            }
          }
        });
      } else if (value === '') {
        return splitedValue;
      } else if (value || value == 0) {
        splitedValue = value.split(',').map((el) => parseInt(el));
      }
      return splitedValue;
    },
    setValueSingleselectID(item) {
      const { value } = item.gtfs;
      const { options } = item.field;
      let val = value.split('->');
      let index = null;
      if (options.length) {
        options.forEach((el) => {
          if (el.value === val[0]) {
            index = el.id;
          }
        });
      }
      if (index === 0 || index) {
        return index;
      } else {
        const splitedValue = value.split();
        return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
      }
    },
    setValueTrimmingLibrarySelectID(item) {
      const { value } = item.gtfs;
      const { libraryOptions } = item.field;
      let val = value.split('->');
      let index = null;
      // libraryOptions is not populated on this response path, guard against undefined.
      if ((libraryOptions || []).length) {
        libraryOptions.forEach((el) => {
          if (el.id === val[0]) {
            index = el.id;
          }
        });
      }
      if (index === 0 || index) {
        return index;
      } else {
        const splitedValue = value.split();
        return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
      }
    },
    arraysEqual(a, b) {
      if (a == null || b == null) return false;
      for (var i = 0; i < a.length; ++i) {
        if (a[i] !== b[i]) return false;
      }
      return true;
    },
    setStoreNameGlobalAdmin(item) {
      if (item && item.length) {
        const storeId = this.$auth.user['https://api.mtmpro.com/storeId'];
        const store = item.find((el) => el.id === storeId);
        localStorage.setItem('storeName', store.name);
        window.dispatchEvent(
          new CustomEvent('storeName-ls', {
            detail: {
              storage: localStorage.getItem('storeName'),
            },
          })
        );
      }
    },
    checkValueChanged() {
      const item = this.item ? this.item : null;
      const typeOfInitialVal = typeof this.initialVal;
      if (
        item &&
        item.inputType === 'SINGLE_SELECT' &&
        (this.item.selected !== this.initialVal || this.dataChanged)
      ) {
        return true;
      }

      if (this.dataChanged) {
        return true;
      }

      if (item && this.item.selected !== undefined) {
        if (
          typeOfInitialVal === 'string' &&
          this.item.selected !== this.initialVal
        ) {
          return true;
        } else if (
          typeOfInitialVal === 'number' &&
          this.item.selected !== this.initialVal &&
          this.item.selected >= 0 &&
          this.item.selected !== ''
        ) {
          return true;
        } else if (
          typeOfInitialVal === 'object' &&
          this.item.inputType !== 'IMAGE'
        ) {
          if (this.initialVal.length > this.item.selected.length) {
            const areEqual = this.arraysEqual(
              this.initialVal,
              this.item.selected
            );
            if (!areEqual) {
              return true;
            }
          } else {
            const areEqual = this.arraysEqual(
              this.item.selected,
              this.initialVal
            );
            if (!areEqual) {
              return true;
            }
          }
        } else if (
          typeOfInitialVal === 'object' &&
          this.item.inputType === 'IMAGE'
        ) {
          // do nothing
        }
      }
      return false;
    },
  },
  beforeDestroy() {
    const item = this.item ? this.item : null;
    const typeOfInitialVal = typeof this.initialVal;
    if (this.hasOwnProperty('fabricSourceId')) {
      if (this.item.selected !== this.initialVal) {
        this.$emit('beforeExit', this.item);
      }
      return;
    }
    if (this.dataChanged) {
      this.$emit('beforeExit', this.item);
      return;
    }
    if (item && this.item.selected !== undefined) {
      if (
        typeOfInitialVal === 'string' &&
        this.item.selected !== this.initialVal &&
        this.item.inputType !== 'IMAGE'
      ) {
        this.$emit('beforeExit', this.item);
      } else if (
        typeOfInitialVal === 'number' &&
        (this.item.selected !== this.initialVal || this.dataChanged) &&
        this.item.selected >= 0 &&
        this.item.selected !== ''
      ) {
        this.$emit('beforeExit', this.item);
      } else if (
        typeOfInitialVal === 'object' &&
        this.item.inputType !== 'IMAGE'
      ) {
        if (this.initialVal.length > this.item.selected.length) {
          const areEqual = this.arraysEqual(
            this.initialVal,
            this.item.selected
          );
          if (!areEqual) {
            this.$emit('beforeExit', this.item);
          }
        } else {
          const areEqual = this.arraysEqual(
            this.item.selected,
            this.initialVal
          );
          if (!areEqual) {
            this.$emit('beforeExit', this.item);
          }
        }
      } else if (
        typeOfInitialVal === 'object' &&
        this.item.inputType === 'IMAGE'
      ) {
        // do nothing
      }
    }
  },
};
