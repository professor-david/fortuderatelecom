const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig, { env }) => {
      if (env === 'production') {
        // Use the existing terser plugin from react-scripts instead of adding a new one
        const existingTerser = webpackConfig.optimization.minimizer.find(
          minimizer => minimizer.constructor.name === 'TerserPlugin'
        );
        
        if (existingTerser) {
          // Ensure terserOptions exists
          existingTerser.options.terserOptions = existingTerser.options.terserOptions || {};
          existingTerser.options.terserOptions.compress = existingTerser.options.terserOptions.compress || {};
          
          // Update the existing terser options to remove console logs
          existingTerser.options.terserOptions.compress = {
            ...existingTerser.options.terserOptions.compress,
            drop_console: true,
            drop_debugger: true,
            pure_funcs: [
              'console.log',
              'console.info',
              'console.debug',
              'console.warn',
              'console.error',
              'console.trace',
              'console.table',
              'console.group',
              'console.groupEnd',
              'console.time',
              'console.timeEnd',
              'console.count',
              'console.clear'
            ]
          };
        }
      }
      return webpackConfig;
    }
  },
  babel: {
    plugins: [
      // Remove console.logs at the babel level
      ...(process.env.NODE_ENV === 'production' 
        ? [
            ['transform-remove-console', { exclude: [] }]
          ] 
        : [])
    ]
  }
};
