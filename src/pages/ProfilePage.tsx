import { useState } from 'react';
import { User, Mail, Shield } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { UserAvatar } from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner@2.0.3';

export function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  const { updateProfile } = useAuth();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const form = e.currentTarget as HTMLFormElement;
      const fd = new FormData(form);
      const nom = fd.get('nom')?.toString() || undefined;
      const email = fd.get('email')?.toString() || undefined;
      const mot_de_passe = fd.get('mot_de_passe')?.toString() || undefined;
      const payload: any = {};
      if (nom) payload.nom = nom;
      if (email) payload.email = email;
      if (mot_de_passe) payload.mot_de_passe = mot_de_passe;
      if (updateProfile) {
        await updateProfile(payload);
      }
      setIsEditing(false);
      toast.success('Profil mis à jour');
    } catch (err) {
      console.error('Erreur sauvegarde profil', err);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const displayName = user.name || (user as any).nom || '';
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">Mon profil</h2>
        <p className="text-gray-600">Gérer vos informations personnelles</p>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-6 mb-6">
          <UserAvatar user={user} size="lg" />
          <div className="flex-1">
            <h3 className="text-gray-900 mb-1">{displayName}</h3>
            <p className="text-gray-600 capitalize">{user.role}</p>
          </div>
          {!isEditing && <Button onClick={() => setIsEditing(true)}>Modifier</Button>}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input id="name" name="nom" defaultValue={displayName} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={user.email} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Nouveau mot de passe</Label>
              <Input
                id="password"
                name="mot_de_passe"
                type="password"
                placeholder="Laisser vide pour ne pas changer"
              />
            </div>
            <div className="flex gap-4">
              <Button type="submit">Sauvegarder</Button>
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Annuler
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Nom</p>
                <p className="text-gray-900">{displayName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Email</p>
                <p className="text-gray-900">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Shield className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Rôle</p>
                <p className="text-gray-900 capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
