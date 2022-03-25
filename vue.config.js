module.exports = {
  transpileDependencies: ["vuetify"],
  pwa: {
    themeColor: "#272e3b",
    msTileColor: "#272e3b",
    manifestOptions: {
      background_color: "#ffffff"
    }
    // workboxOptions: {
    //   skipWaiting: true
    // }
  },
  configureWebpack:{
    optimization: {
      splitChunks: {
        minSize: 10000,
        maxSize: 250000,
      }
    }
  }
};
