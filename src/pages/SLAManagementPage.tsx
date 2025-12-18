import React, { FormEvent, useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { DataTable } from '../components/DataTable';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { SLA, Ticket } from '../types';
import { toast } from 'sonner';
import { slaService } from '../services/slaService';
import { ticketService } from '../services/ticketService';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';

export function SLAManagementPage() {
  const [slas, setSlas] = useState<SLA[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSLA, setEditingSLA] = useState<SLA | null>(null);
  const [openedSlaId, setOpenedSlaId] = useState<string | null>(null);

  const loadSlas = async () => {
    try {
      setLoading(true);
      const [slasData, ticketsData] = await Promise.all([
        slaService.getAllSLAs(),
        ticketService.getAllTickets(),
      ]);
      setSlas(Array.isArray(slasData) ? slasData : []);
      setTickets(Array.isArray(ticketsData) ? ticketsData : []);
    } catch (e) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlas();
  }, []);

  const handleEdit = (sla: SLA) => {
    if (openedSlaId !== null) return;
    setEditingSLA(sla);
    setIsDialogOpen(true);
  };

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const priorityValue = String(formData.get('priority') || '').trim();
    const payload: {
      nom: string;
      delai_reponse_max: number;
      delai_resolution_max: number;
      priorite_id?: string;
      description?: string;
    } = {
      nom: String(formData.get('name') || ''),
      delai_reponse_max: Number(formData.get('maxResponseTime') || 0),
      delai_resolution_max: Number(formData.get('maxResolutionTime') || 0),
      description: String(formData.get('description') || ''),
    };
    if (priorityValue) {
      payload.priorite_id = priorityValue;
    }
    setSubmitting(true);
    const request = editingSLA
      ? slaService.updateSLA(editingSLA.id, payload)
      : slaService.createSLA(payload);
    request
      .then((saved) => {
        setSlas((prev) => {
          if (editingSLA) {
            return prev.map((s) => (s.id === editingSLA.id ? saved : s));
          }
          return [saved, ...prev];
        });
        toast.success('SLA sauvegardé');
        setIsDialogOpen(false);
        setEditingSLA(null);
        form.reset();
      })
      .catch(() => toast.error('Sauvegarde impossible'))
      .finally(() => setSubmitting(false));
  };

  const totalTickets = tickets.length;
  const slaViolated = tickets.filter((t) => {
    if (!t.slaDeadline) return false;
    return new Date(t.slaDeadline) < new Date() && t.status !== 'resolu';
  }).length;
  const slaCompliance =
    totalTickets > 0 ? (((totalTickets - slaViolated) / totalTickets) * 100).toFixed(1) : '0';

  const priorityLabels: Record<string, string> = {
    '1': 'basse',
    '2': 'moyenne',
    '3': 'haute',
    '4': 'critique',
  };

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (sla: SLA) => sla.name,
    },
    {
      key: 'description',
      label: 'Description',
      render: (sla: SLA) =>
        sla.description ? (
          <span className="text-sm text-gray-700">{sla.description}</span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
    {
      key: 'maxResponseTime',
      label: 'Temps de réponse max',
      render: (sla: SLA) => `${sla.maxResponseTime}h`,
    },
    {
      key: 'maxResolutionTime',
      label: 'Temps de résolution max',
      render: (sla: SLA) => `${sla.maxResolutionTime}h`,
    },
    {
      key: 'priorityId',
      label: 'Priorité',
      render: (sla: SLA) => {
        const label =
          sla.priorityLabel ?? (sla.priorityId ? priorityLabels[sla.priorityId] : undefined);
        return label ? (
          <span className="capitalize">{label}</span>
        ) : (
          <span className="text-gray-400">Toutes</span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (sla: SLA) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteConfirm(sla)}
            disabled={openedSlaId !== null}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <ConfirmDeleteModal
            // open={openedSlaId === sla.id}
            onOpenChange={(open) => {
              setOpenedSlaId(open ? sla.id : null);
              if (open) setIsDialogOpen(false);
            }}
            entityLabel="SLA"
            entityName={sla.name}
            onConfirm={async () => {
              await slaService.deleteSLA(sla.id);
              setSlas(slas.filter((s) => s.id !== sla.id));
              toast.success('SLA supprimé');
              setOpenedSlaId(null);
            }}
            contentClassName="glass-card border-2 border-gray-300"
          >
            <Button variant="ghost" size="sm">
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
          </ConfirmDeleteModal>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Gestion des SLA</h2>
        <p className="text-gray-600">Service Level Agreements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">SLA configurés</p>
              <p className="text-gray-900">{slas.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">Conformité SLA</p>
              <p className="text-gray-900">{slaCompliance}%</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">SLA violés</p>
              <p className="text-gray-900">{slaViolated}</p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-gray-900">Configuration SLA</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <div className="flex items-center gap-2">
            {/* <Button variant="outline" onClick={loadSlas} disabled={loading}>
              Rafraîchir
            </Button> */}
            <DialogTrigger asChild>
              <Button
                onClick={() => setEditingSLA(null)}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un SLA
              </Button>
            </DialogTrigger>
          </div>
          <DialogContent className="glass-card border-2 border-gray-300">
            <DialogHeader>
              <DialogTitle>{editingSLA ? 'Modifier le SLA' : 'Nouveau SLA'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input name="name" id="name" defaultValue={editingSLA?.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  name="description"
                  id="description"
                  defaultValue={editingSLA?.description ?? ''}
                  placeholder="Description du SLA"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxResponseTime">Temps de réponse max (heures)</Label>
                  <Input
                    name="maxResponseTime"
                    id="maxResponseTime"
                    type="number"
                    defaultValue={editingSLA?.maxResponseTime}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxResolutionTime">Temps de résolution max (heures)</Label>
                  <Input
                    name="maxResolutionTime"
                    id="maxResolutionTime"
                    type="number"
                    defaultValue={editingSLA?.maxResolutionTime}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priorité ciblée</Label>
                <select
                  name="priority"
                  id="priority"
                  defaultValue={editingSLA?.priorityId ?? ''}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Toutes les priorités</option>
                  <option value="1">Basse</option>
                  <option value="2">Moyenne</option>
                  <option value="3">Haute</option>
                  <option value="4">Critique</option>
                </select>
              </div>
              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  disabled={submitting}
                >
                  {submitting ? 'Enregistrement...' : 'Sauvegarder'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingSLA(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="border rounded-lg p-6 text-center text-gray-500">Chargement des SLA...</div>
      ) : (
        <DataTable
          data={slas}
          columns={columns}
          searchKey="name"
          onRowClick={(sla) => handleEdit(sla)}
        />
      )}
    </div>
  );
}
