import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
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
import { Textarea } from '../components/ui/textarea';
import { Category } from '../types';
import { toast } from 'sonner@2.0.3';
import { categoryService } from '../services/categoryService';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';

export function CategoriesManagementPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Ajouter state pour openedCatId
  const [openedCatId, setOpenedCatId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const data = await categoryService.getAllCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des catégories');
      toast.error('Impossible de charger les catégories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    if (openedCatId !== null) return;
    setEditingCategory(category);
    setIsDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const categoryData = {
      nom: formData.get('name') as string,
      description: formData.get('description') as string,
    };

    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, categoryData);
        toast.success('Catégorie mise à jour');
      } else {
        await categoryService.createCategory(categoryData);
        toast.success('Catégorie créée');
      }
      await fetchCategories(); // Recharger la liste
      setIsDialogOpen(false);
      setEditingCategory(null);
    } catch (err) {
      toast.error('Erreur lors de la sauvegarde de la catégorie');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (category: Category) => category.name,
    },
    {
      key: 'description',
      label: 'Description',
      render: (category: Category) => category.description,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (category: Category) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handledeleteConfirm(category)}
            disabled={openedCatId !== null}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <ConfirmDeleteModal
            // open={openedCatId === category.id}
            onOpenChange={(open) => {
              setOpenedCatId(open ? category.id : null);
              if (open) setIsDialogOpen(false);
            }}
            entityLabel="catégorie"
            entityName={category.name}
            onConfirm={async () => {
              await categoryService.deleteCategory(category.id);
              setCategories(categories.filter((c) => c.id !== category.id));
              toast.success('Catégorie supprimée');
              setOpenedCatId(null);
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 mb-2">Gestion des catégories</h2>
          <p className="text-gray-600">
            {categories.length} catégorie{categories.length > 1 ? 's' : ''}
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => setEditingCategory(null)}
              className=" bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une catégorie
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-2 border-gray-300">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom</Label>
                <Input id="name" name="name" defaultValue={editingCategory?.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingCategory?.description}
                  required
                />
              </div>
              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Sauvegarder
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-4">
          <p>Chargement des catégories...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4 text-red-600">
          <p>{error}</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-4 text-gray-600">
          <p>Aucune catégorie trouvée</p>
        </div>
      ) : (
        <DataTable
          data={categories}
          columns={columns}
          searchKey="name"
          onRowClick={(category) => handleEdit(category)}
        />
      )}
    </div>
  );
}
