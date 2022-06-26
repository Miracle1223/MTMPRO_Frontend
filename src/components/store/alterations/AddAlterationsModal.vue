<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="1185"
    class="mobile-expand"
  >
    <v-card>
      <v-toolbar dark color="grey darken-4" elevation="0" height="46">
        <v-toolbar-title
          class="white--text"
          :class="{ 'ml-3': $vuetify.breakpoint.smAndUp }"
          >Header here
        </v-toolbar-title>

        <!-- Toolbar Customer Info -->
        <v-sheet
          height="46"
          flat
          class="py-0 px-5"
          style="background: transparent"
        >
          <v-card-text class="pa-0 customerDetailDesign"
            ><div>Alteratuions</div>          >
        </v-sheet>
        <v-spacer></v-spacer>
       
     
      </v-toolbar>
      <v-row no-gutters>
        <!--Left Container-->
        <v-col class="col-12 col-sm-5 col-md-5 container-left design">
        
            
        </v-col>

      </v-row>
    </v-card>
  </v-dialog>
</template>

<script>

export default {
  props: {
    
  },
  components: {
    
  },
  data() {
    return {
   isOpen: true,
    };
  },
 
  mounted() {
    
  },
  
  computed: {
  },

  methods: {
open() {
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    },
  },
};
</script>
<style lang="scss" scoped>
</style>
