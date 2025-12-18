import { useState, FormEvent, ChangeEvent } from 'react';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/card';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../services/api';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Email envoyé pour réinitialisation de mot de passe.');
      navigate('/login');
    } catch (err) {
      console.error('Forgot password error:', err);
      setError("Impossible d’envoyer l’email de récupération.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="glass w-full max-w-md p-6">
        <h2 className="text-2xl font-bold text-center mb-4">Réinitialisation de mot de passe</h2>
        <p className="text-sm text-center mb-4">
          Veuillez entrez votre email pour recevoir le lien de réinitialisation de votre mot de
          passe.
        </p>

        {error && (
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <Alert variant="destructive" className="glass mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="exemple@email.com"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
          </Button>
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              className="text-blue-600 hover:text-blue-700"
              onClick={() => navigate('/login')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la connexion
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
