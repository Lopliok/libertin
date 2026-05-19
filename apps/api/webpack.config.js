// webpack-node-externals is bundled with @nestjs/cli
const nodeExternals = require('webpack-node-externals');

module.exports = (options) => ({
  ...options,
  externals: [
    nodeExternals({
      // Bundle workspace packages into dist/main.js so the runner image
      // doesn't need the packages/ symlinks from node_modules at runtime.
      allowlist: [/^@libertin\//],
    }),
  ],
});
