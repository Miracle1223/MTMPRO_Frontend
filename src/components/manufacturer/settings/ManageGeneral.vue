<template>
  <div>
    <v-card ref="options" flat>
      <v-row class="pt-5 pb-7">
        <v-col class="col-md-5 pt-0">
          <v-card-title class="pt-0 pb-2">Archive</v-card-title>
          <v-card-text class="pt-0">
            Choose when garments are automatically moved out of processing and
            into the archive.
            <!-- <google-translate /> -->
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-0 pb-10">
            <div>
              Move shipped garments to archive after

              <div class="mt-3 d-flex align-top">
                <v-text-field
                  outlined
                  hint="0-30 Days"
                  persistent-hint
                  v-model="archivedDays"
                  style="max-width: 120px"
                  suffix="days"
                  type="number"
                  input-class="notranslate"
                ></v-text-field>
                <!-- Vlad make the button disabled unless the number is changed. Disable again when user saves. -->
                <v-btn
                  color="primary"
                  elevation="0"
                  class="ml-2"
                  style="margin-top: 5px"
                  @click="updateArchivedDays"
                >
                  Save
                </v-btn>
              </div>
            </div>

            <!-- Vlad we will do this next part at a later time -->
            <!-- <div class="mt-8">
              Move shipments to archive after

              <div class="mt-3 d-flex align-top">
                <v-text-field
                  outlined
                  hint="0-30 Days"
                  persistent-hint
                  :value="20"
                  style="max-width: 120px"
                  suffix="days"
                  type="number"
                ></v-text-field>
                <v-btn
                  color="primary"
                  elevation="0"
                  class="ml-2"
                  style="margin-top: 5px"
                >
                  Save
                </v-btn>
              </div>
            </div> -->
          </v-card-text>
        </v-col>
      </v-row>
      <!-- <v-divider class="ml-6"></v-divider> -->
      <!-- <v-row class="pt-5 pb-7">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Archive</v-card-title>
          <v-card-text class="pt-0">
            Choose when garments and shipments are automatically moved out of
            the process workflow and moved into the archive section.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pb-10">
            hi
            <div class="mt-8">
              <v-btn depressed> Save </v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row> -->
    </v-card>
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  //import GoogleTranslate from '@/components/GoogleTranslate.vue';

  export default {
    name: 'ManageGeneral',
    // components: {
    //   GoogleTranslate,
    // },
    data() {
      return {
        archivedDays: '',
        completedGarments: [],
      };
    },
    mounted() {
      this.getArchivedDays();
    },
    computed: {
      ...mapGetters(['portalId']),
    },
    methods: {
      async getArchivedDays() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/m/portals/archived/${vm.portalId}`);
          vm.archivedDays = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async updateArchivedDays() {
        const vm = this;
        if (vm.archivedDays < 0 || vm.archivedDays > 30) {
          const obj = {
            message: 'This value should be within 0 ~ 30 days.',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
        try {
          await vm.$http.put(`/m/portals/archived/${vm.portalId}`, {
            archivedDays: vm.archivedDays,
          });
          const obj = {
            message: 'Archived timer updated',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
    },
  };
</script>

<style lang="scss" scoped></style>
