module.exports = {
  transpileDependencies: ["vuetify"],
  pwa: {
    themeColor: "#272727",
    msTileColor: "#272727",
    manifestOptions: {
      background_color: "#ffffff",
    },
    // workboxOptions: {
    //   skipWaiting: true
    // }
  },
  configureWebpack: {
    optimization: {
      splitChunks: {
        minSize: 10000,
        maxSize: 250000,
      },
    },
  },
};
