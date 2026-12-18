import { loadEnvFile } from './load-env.js';
import { loadConfig } from './config.js';
import { createApp } from './server.js';

loadEnvFile();
const app = createApp(loadConfig());
export default app;
