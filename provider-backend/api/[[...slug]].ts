import { loadEnvFile } from '../src/load-env.js';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/server.js';

loadEnvFile();
export default createApp(loadConfig());
