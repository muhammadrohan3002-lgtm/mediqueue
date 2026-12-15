require('dotenv').config();
const { app, ensureReady } = require('./src/app');

const port = process.env.PORT || 5000;

if (require.main === module) {
  ensureReady()
    .then(() => {
      app.listen(port, () => {
        console.log(`MediQueue server listening on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start MediQueue server:', err);
      process.exit(1);
    });
}

module.exports = app;
