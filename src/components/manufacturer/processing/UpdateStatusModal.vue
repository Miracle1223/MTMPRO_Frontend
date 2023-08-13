<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="400">
    <v-card>
      <v-card-text>
        <div class="pb-2">
          Change the status of {{ selectedGarments.length }} garments to:
        </div>

        <v-radio-group>
          <v-radio v-for="(status, i) in statuses" :key="i">
            <template v-slot:label
              ><v-chip small :color="item.color">{{
                item.name
              }}</v-chip></template
            >
          </v-radio>
        </v-radio-group>

        <!-- <v-autocomplete
          autofocus
          outlined
          dense
          :items="statuses"
          item-text="name"
          item-value="name"
          v-model="status"
          placeholder="Status"
          ref="customerName"
          @click:clear="clearStatus()"
          clearable
          hide-details
          class="pb-5"
        >
          <v-list dense class="py-0">
            <v-list-item class="px-2">
              <v-list-item-icon class="mr-5">
                <div class="d-flex align-center justify-center">
                  <v-icon size="20" :color="item.color">{{ item.icon }}</v-icon>
                </div>
              </v-list-item-icon>
              <v-list-item-content class="d-flex align-center"
                ><v-list-item-title>{{ item.name }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-autocomplete> -->

        <!-- <tiptap-vuetify
          data-private
          placeholder="Add a note to the updated status..."
          @focus="isFocused = true"
          @blur="isFocused = false"
          :extensions="extensions"
          :class="{ 'tiptap-focus': isFocused }"
          class=""
          v-model="note"
        /> -->
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="updateStatus"> Update </v-btn>
        <v-btn text @click="cancel"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
// import {
//   TiptapVuetify,
//   Bold,
//   Underline,
//   BulletList,
//   OrderedList,
//   ListItem,
//   Link,
// } from "tiptap-vuetify";
import { garmentStatuses, importantStatuses } from "@/utils/statusUtils";
import { mapGetters } from "vuex";

export default {
  components: {
    // TiptapVuetify,
  },
  props: {
    activator: String,
    selectedGarments: Array,
  },
  data() {
    return {
      isOpen: false,
      isFocused: false,
      extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
      note: "",
      status: "",
      garmentStatuses,
      importantStatuses,
      statuses: [],
    };
  },
  computed: {
    ...mapGetters(["storeId", "isAltsEnabled", "isPOEnabled"]),
  },
  created() {
    this.importantStatuses = this.importantStatuses.filter((status) => {
      if (status == "Fabric Ordered" && !this.isPOEnabled) {
        return false;
      }
      if (status == "Alterations" && !this.isAltsEnabled) {
        return false;
      }
      return true;
    });
  },
  methods: {
    open() {
      this.isOpen = true;
      this.statuses = [];
      this.status = "";
      this.note = "";
      this.fetchStatuses();
    },
    cancel() {
      this.isOpen = false;
    },
    clearStatus() {
      this.status = "";
    },
    async updateStatus() {
      try {
        if (!this.status) {
          const obj = {
            message: "Please select a status.",
            color: "error",
          };
          this.$root.openSnackbar(obj);
          return;
        }

        const ids = this.selectedGarments.map((garment) => garment.id);

        await this.$http.put("/garment/update", {
          ids,
          note: this.note,
          status: this.status,
          createdBy: this.$auth.user.picture,
          submittedUser: this.$auth.user.sub,
        });

        const obj = {
          message: "Status updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);

        this.cancel();
        this.$emit("update-garments", ids);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        this.statuses = this.garmentStatuses
          .filter((item) => {
            if (
              this.importantStatuses.find(
                (status) => status.toUpperCase() == item.name.toUpperCase()
              )
            ) {
              return true;
            }

            let status = resp.data.find(
              (st) => st.name.toUpperCase() == item.name.toUpperCase()
            );

            if (status && !status.isVisible) {
              return false;
            }

            return true;
          })
          .map((item) => {
            const obj = { ...item };
            obj.count = 0;
            return obj;
          });
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss">
.v-list--dense::v-deep .v-list-item {
  height: 40px;
}

.tiptap-vuetify-editor::v-deep {
  .v-card {
    box-shadow: none;
    outline: 1px #999 solid;
  }
  .ProseMirror {
    min-height: 60px;
    margin-top: 10px !important;
  }
}
</style>
