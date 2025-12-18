import api from './api';
import { SLA } from '../types';

interface SLACreateUpdateData {
  nom: string;
  description?: string;
  delai_reponse_max?: number; // heures
  delai_resolution_max?: number; // heures
  priorite_id?: string | number;
}

const PRIORITY_LABELS: Record<string, string> = {
  '1': 'basse',
  '2': 'moyenne',
  '3': 'haute',
  '4': 'critique',
};

const PRIORITY_CODES_TO_ID: Record<string, string> = {
  basse: '1',
  moyenne: '2',
  haute: '3',
  critique: '4',
};

export const slaService = {
  getAllSLAs: async (): Promise<SLA[]> => {
    const { data } = await api.get('/slas');
    if (!Array.isArray(data)) return [];
    return data.filter(Boolean).map(mapServerSlaToUi);
  },

  getSLAById: async (id: string): Promise<SLA> => {
    const { data } = await api.get(`/slas/${id}`);
    return mapServerSlaToUi(data);
  },

  createSLA: async (payload: SLACreateUpdateData): Promise<SLA> => {
    const response = await api.post('/slas', payload);
    return mapServerSlaToUi(response.data);
  },

  updateSLA: async (id: string, payload: Partial<SLACreateUpdateData>): Promise<SLA> => {
    const response = await api.put(`/slas/${id}`, payload);
    return mapServerSlaToUi(response.data);
  },

  deleteSLA: async (id: string) => {
    const response = await api.delete(`/slas/${id}`);
    return response.data;
  },
};

function mapServerSlaToUi(server: any): SLA {
  if (!server) {
    return {
      id: '',
      name: '',
      description: '',
      maxResponseTime: 0,
      maxResolutionTime: 0,
    };
  }
  const rawPriorityObj = server.priorite ?? server.priority ?? null;
  const rawPriorityId =
    server.priorite_id ??
    server.prioriteId ??
    server.priority_id ??
    server.priorityId ??
    rawPriorityObj?.id;
  const rawPriorityCode =
    rawPriorityObj?.code ??
    rawPriorityObj?.name ??
    rawPriorityObj?.nom ??
    rawPriorityObj?.label ??
    server.priorite_code;

  const priorityId = rawPriorityId
    ? String(rawPriorityId)
    : rawPriorityCode
      ? (PRIORITY_CODES_TO_ID[String(rawPriorityCode).toLowerCase()] ?? String(rawPriorityCode))
      : undefined;

  const priorityLabel =
    (priorityId && PRIORITY_LABELS[priorityId]) ||
    (typeof rawPriorityCode === 'string' ? rawPriorityCode.toLowerCase() : undefined);

  return {
    id: String(server.id),
    name: server.nom ?? server.nom_sla ?? server.name ?? '',
    description: server.description ?? server.details ?? '',
    maxResponseTime: Number(
      server.delai_reponse_max ?? server.maxResponseTime ?? server.delaiReponseMax ?? 0
    ),
    maxResolutionTime: Number(
      server.delai_resolution_max ??
        server.delaiResolution ??
        server.maxResolutionTime ??
        server.delaiResolutionMax ??
        0
    ),
    categoryId: server.categorie_id
      ? String(server.categorie_id)
      : server.categorie?.id
        ? String(server.categorie.id)
        : undefined,
    priorityId: priorityId ? String(priorityId) : undefined,
    priorityLabel: priorityLabel,
  };
}
