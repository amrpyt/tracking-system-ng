import { init, id } from '@instantdb/react';
import schema from '../../instant.schema';

const appId = import.meta.env.VITE_INSTANT_APP_ID as string;

if (!appId) {
  throw new Error('VITE_INSTANT_APP_ID environment variable is not set');
}

// Initialize InstantDB client with schema
const clientDb = init({ appId, schema });

export { clientDb, id };
