module.exports = {
  apps: [
    {
      name: 'hudoro-express-api',
      script: './dist/index.js',
      instances: 'max', // Use all available CPU cores
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
    },
  ],
};
