import { getSingleton } from '../../utils/singleton.js';
import { createD1Client, type D1Client } from './d1Client.js';
import { createVectorizeClient, type VectorizeClient } from './vectorizeClient.js';

export function getD1Client(): D1Client {
  return getSingleton('d1Client', () => createD1Client());
}

export function getVectorizeClient(): VectorizeClient {
  return getSingleton('vectorizeClient', () => createVectorizeClient());
}
