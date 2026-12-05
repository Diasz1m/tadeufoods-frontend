module.exports = {
  '/api': {
    target: process.env.PRINCIPAL_URL || 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
  },
};
