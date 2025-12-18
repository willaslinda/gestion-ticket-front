import React, { FormEvent, useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { DataTable } from '../components/DataTable';
import { UserAvatar } from '../components/UserAvatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { User, UserRole } from '../types';
import { formatDate } from '../utils/helpers';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { userService } from '../services/userService';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';

type FormValues = {
  name: string;
  email: string;
  role: UserRole;
  password: string;
};

const normalizeUser = (user: any): User => ({
  ...user,
  name: user?.name ?? user?.nom ?? '',
});

export function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<FormValues>({
    name: '',
    email: '',
    role: 'client',
    password: '',
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await userService.getAllUsers();
      const mappedUsers = (data ?? []).map(normalizeUser);
      setUsers(mappedUsers);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des utilisateurs');
      toast.error('Impossible de charger les utilisateurs');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormValues({
      name: '',
      email: '',
      role: 'client',
      password: '',
    });
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingUser(null);
      resetForm();
    }
  };

  const handleEdit = (user: User) => {
    if (openedUserId !== null) return; // Ne pas ouvrir modification si suppression ouverte !
    setEditingUser(user);
    setFormValues({
      name: user.name ?? user.nom ?? '',
      email: user.email ?? '',
      role: user.role ?? 'client',
      password: '',
    });
    setIsDialogOpen(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const basePayload = {
      nom: formValues.name.trim(),
      email: formValues.email.trim(),
      role: formValues.role,
    };
    if (!editingUser && !formValues.password.trim()) {
      toast.error('Le mot de passe est obligatoire pour un nouvel utilisateur');
      return;
    }
    if (!basePayload.nom || !basePayload.email) {
      toast.error('Nom et email sont obligatoires');
      return;
    }
    const updatePayload = {
      ...basePayload,
      ...(formValues.password ? { mot_de_passe: formValues.password } : {}),
    };

    setSubmitting(true);
    try {
      const saved = editingUser
        ? await userService.updateUser(String(editingUser.id), updatePayload)
        : await userService.createUser({ ...basePayload, mot_de_passe: formValues.password });
      const normalized = normalizeUser(saved);
      setUsers((prev) => {
        if (editingUser) {
          return prev.map((u) => (u.id === editingUser.id ? normalized : u));
        }
        return [normalized, ...prev];
      });
      toast.success('Utilisateur sauvegardé');
      handleDialogChange(false);
    } catch (err) {
      console.error(err);
      toast.error('Sauvegarde impossible');
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateDialog = () => {
    setEditingUser(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const [openedUserId, setOpenedUserId] = useState<string | null>(null);
  const handleDeleteConfirm = async (userId: string) => {
    await userService.deleteUser(userId);
    setUsers(users.filter((u) => u.id !== userId));
    toast.success('Utilisateur supprimé');
    setOpenedUserId(null);
  };

  const columns = [
    {
      key: 'avatar',
      label: '',
      render: (user: User) => <UserAvatar user={user} size="sm" />,
    },
    {
      key: 'name',
      label: 'Nom',
      render: (user: User) => user.name,
    },
    {
      key: 'email',
      label: 'Email',
      render: (user: User) => user.email,
    },
    {
      key: 'role',
      label: 'Rôle',
      render: (user: User) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800 capitalize">
          {user.role}
        </span>
      ),
    },
    {
      key: 'date_creation',
      label: 'Date création',
      render: (user: User) => formatDate(user.date_creation),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (user: User) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteConfirm(user)}
            disabled={openedUserId !== null}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <ConfirmDeleteModal
            // open={openedUserId === user.id}
            onOpenChange={(open) => {
              setOpenedUserId(open ? user.id : null);
              if (open) setIsDialogOpen(false); // Ferme édition si suppression ouverte
            }}
            entityLabel="utilisateur"
            entityName={user.name}
            onConfirm={async () => {
              await userService.deleteUser(user.id);
              setUsers(users.filter((u) => u.id !== user.id));
              toast.success('Utilisateur supprimé');
              setOpenedUserId(null);
            }}
            contentClassName="glass-card border-2 border-gray-300" // transmise au composant confirmation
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 mb-2">Gestion des utilisateurs</h2>
          <p className="text-gray-600">
            {users.length} utilisateur{users.length > 1 ? 's' : ''}
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button
              onClick={openCreateDialog}
              className=" bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un utilisateur
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-2 border-gray-300">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  name="name"
                  value={formValues.name}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formValues.email}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                <Select
                  value={formValues.role}
                  onValueChange={(value: UserRole) =>
                    setFormValues((prev) => ({ ...prev, role: value }))
                  }
                >
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Choisir un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                    <SelectItem value="admin">Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">
                  Mot de passe {editingUser ? '(laisser vide pour conserver)' : ''}
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formValues.password}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, password: e.target.value }))}
                  required={!editingUser}
                />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-4"
              >
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Sauvegarder
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
              </motion.div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-4">
          <p>Chargement des utilisateurs...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4 text-red-600">
          <p>{error}</p>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-4 text-gray-600">
          <p>Aucun utilisateur trouvé</p>
        </div>
      ) : (
        <DataTable
          data={users}
          columns={columns}
          searchKey="name"
          onRowClick={(user) => handleEdit(user)}
        />
      )}
    </div>
  );
}
