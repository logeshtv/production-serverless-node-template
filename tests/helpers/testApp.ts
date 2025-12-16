import { buildApp } from '../../src/app/buildApp.js';
import { createFakeD1Client, createFakeVectorizeClient } from './fakes.js';

export async function buildTestApp() {
  return buildApp({
    deps: {
      d1: createFakeD1Client(),
      vectorize: createFakeVectorizeClient()
    }
  });
}
