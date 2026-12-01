import { app, getStorePath } from './app';
import { readStore } from './store';

const PORT = Number(process.env.PORT) || 3001;

// Ensure seed data is initialized on boot.
readStore();

app.listen(PORT, () => {
  console.log(`VintaPort API listening on port ${PORT} (store: ${getStorePath()})`);
});
