module.exports = {
  transpileDependencies: ['vuetify'],
  pwa: {
    themeColor: '#292929',
    msTileColor: '#292929',
    manifestOptions: {
      background_color: '#ffffff',
    },
    appleMobileWebAppCapable: 'Yes',
    workboxOptions: {
      skipWaiting: true,
    },
  },
  configureWebpack: {
    optimization: {
      splitChunks: {
        minSize: 10000,
        name: false,
      },
    },
  },
  chainWebpack: (config) => {
    // Use numeric chunk IDs so async-chunk filenames never exceed OS/memfs limits.
    // The former maxSize:250000 caused webpack to split vuetify into sub-chunks
    // with auto-generated names like
    // "node_modules_vuetify_lib_components_VChip_VChip_js-node_modules_vuetify_..."
    // which the webpack-dev-server in-memory FS couldn't serve (404 → ChunkLoadError).
    config.output.chunkFilename(
      process.env.NODE_ENV === 'production'
        ? 'js/[id].[contenthash:8].js'
        : 'js/[id].js'
    );
    config.plugin('html').tap((args) => {
      args[0].template = 'public/index.html';
      return args;
    });
  },
};
