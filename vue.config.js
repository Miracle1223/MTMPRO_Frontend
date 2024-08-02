module.exports = {
  transpileDependencies: ["vuetify"],
  pwa: {
    themeColor: "#292929",
    msTileColor: "#292929",
    manifestOptions: {
      background_color: "#ffffff",
    },
    appleMobileWebAppCapable: "Yes",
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
