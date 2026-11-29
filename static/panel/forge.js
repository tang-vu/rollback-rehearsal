import { invoke } from '@forge/bridge';
import { start } from './app.js';

start(command => invoke('session', command));
