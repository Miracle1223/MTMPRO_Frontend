<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Add Note</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-textarea
              autofocus
              hide-details
              auto-grow
              placeholder="Add Note ..."
              v-model="note"
              rows="3"
            ></v-textarea>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateNote()"
          :loading="updatingNote"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        valid: false,
        updatingNote: false,
        fabricPO: null,
        fabricPOId: 0,
        note: '',
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(fabricPO) {
        this.resetForm();
        this.dialog = true;
        this.fabricPO = fabricPO;
        this.note = fabricPO.note;
        this.fabricPOId = fabricPO.id;
      },
      resetForm() {
        this.updatingNote = false;
        this.note = '';
        this.fabricPOId = 0;
        this.fabricPO = null;
      },
      async updateNote() {
        const vm = this;
        try {
          this.updatingNote = true;
          const resp = await vm.$http.put(
            `/fabric-po/update-note/${this.fabricPOId}`,
            {
              note: this.note,
            }
          );
          if (resp.data == 'failed') {
            const obj = {
              message: 'Cannot update note.',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          const obj = {
            message: 'Note updated!',
            color: 'success',
          };
          vm.updatingNote = false;
          vm.$root.openSnackbar(obj);
          vm.dialog = false;
          this.fabricPO.note = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
