<template>
  <div>
    <v-row>
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>Checklist</v-card-title>
          <v-card-text>
            <ul>
              <li>Add a manufacturer</li>
              <li>Add measurement connection</li>
              <li>Add a style template</li>
              <li></li>
              <li></li>
            </ul>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col class="col-md-6"
        ><v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="24"
                                class="mr-2">mdi-factory</v-icon> -->
            Manufacturers
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">2</div>
              Active Manufacturers
            </div>
            <div class="mt-4">
              <v-btn depressed class="mr-2"
                ><v-icon size="16" left>mdi-plus</v-icon>Add Manufacturer</v-btn
              >
              <v-btn text
                >Manage
                <!-- <v-icon class="ml-1"
                                        right
                                        size="16">mdi-chevron-right</v-icon> -->
              </v-btn>
            </div>
          </v-card-text>
        </v-card></v-col
      >
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="28"
                                class="mr-2">mdi-sheep</v-icon> -->
            CMT Fabric Suppliers
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">0</div>
              Active Fabric Suppliers
            </div>
            <div class="mt-4">
              <v-btn depressed class="mr-2"
                ><v-icon size="16" left>mdi-plus</v-icon>Add Supplier</v-btn
              >
              <v-btn text>Manage</v-btn>
            </div>
          </v-card-text>
        </v-card></v-col
      >
      <v-col class="col-md-6"
        ><v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="24"
                                class="mr-2">mdi-link-variant</v-icon> -->
            Connected Measurements</v-card-title
          >
          <v-card-text>
            <div>
              <div class="counter">12</div>
              Connections
            </div>
            <div class="mt-4">
              <v-btn depressed class="mr-2"
                ><v-icon size="16" left>mdi-plus</v-icon>Add Connection</v-btn
              >
              <v-btn text>Manage</v-btn>
            </div>
          </v-card-text>
        </v-card></v-col
      >
      <v-col class="col-md-6"
        ><v-card class="light-shadow">
          <v-card-title>
            <v-icon color="grey lighten-1" size="28" class="mr-2"
              >mdi-palette-swatch-outline</v-icon
            >

            Style Templates
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">2</div>
              Templates
            </div>
            <div class="mt-4">
              <v-btn depressed class="mr-2"
                ><v-icon size="16" left>mdi-plus</v-icon>Add Template</v-btn
              >
              <v-btn text
                >Manage
                <!-- <v-icon class="ml-1"
                                        right
                                        size="16">mdi-chevron-right</v-icon> -->
              </v-btn>
            </div>
          </v-card-text>
        </v-card></v-col
      >
    </v-row>
  </div>
</template>

<script>
export default {};
</script>

<style>
.light-shadow {
  box-shadow: rgba(0, 0, 0, 0.04) 0px 3px 5px !important;
  /* box-shadow: rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 1px 2px 0px !important; */
  box-shadow: rgba(0, 0, 0, 0.1) 0px 1px 2px 0px !important;
}

.counter {
  font-size: 3rem;
  height: fit-content;
  padding: 12px 0 16px 0;
}
</style>
