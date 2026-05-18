import client from './client.js';

export async function saveExperiment(payload) {
  const { data } = await client.post('/experiments/save', payload);
  return data;
}

export async function getExperiments() {
  const { data } = await client.get('/experiments');
  return data;
}

export async function loadExperiment(id) {
  const { data } = await client.get(`/experiments/${id}`);
  return data;
}

export async function updateExperiment(id, payload) {
  const { data } = await client.put(`/experiments/${id}`, payload);
  return data;
}

export async function duplicateExperiment(id) {
  const { data } = await client.post(`/experiments/${id}/duplicate`);
  return data;
}

export async function deleteExperiment(id) {
  const { data } = await client.delete(`/experiments/${id}`);
  return data;
}
