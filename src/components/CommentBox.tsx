import { useState, useEffect } from 'react';
import { Send, Edit2, Trash2, X, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { UserAvatar } from './UserAvatar';
import { Comment, User } from '../types';
import { formatRelativeTime } from '../utils/helpers';
import { commentService } from '../services/commentService';
import { useAuth } from '../context/AuthContext';

interface CommentBoxProps {
  ticketId: string;
  onCommentAdded?: () => void;
}

export function CommentBox({ ticketId, onCommentAdded }: CommentBoxProps) {
  const { user: currentUser } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    fetchComments();
  }, [ticketId]);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      const commentsData = await commentService.getTicketComments(ticketId);
      setComments(commentsData);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des commentaires');
      console.error('Failed to fetch comments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      try {
        setError(null);
        await commentService.createComment({
          contenu: newComment.trim(),
          ticketId,
        });
        setNewComment('');
        await fetchComments();
        onCommentAdded?.();
      } catch (err: any) {
        const errorMessage = err?.response?.data?.message || err?.message || 'Erreur lors de l\'ajout du commentaire';
        setError(errorMessage);
        console.error('Failed to add comment:', err);
      }
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editContent.trim()) return;
    
    try {
      setError(null);
      await commentService.updateComment(commentId, editContent.trim());
      setEditingId(null);
      setEditContent('');
      await fetchComments();
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Erreur lors de la mise à jour du commentaire';
      setError(errorMessage);
      console.error('Failed to update comment:', err);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      return;
    }
    
    try {
      setError(null);
      await commentService.deleteComment(commentId);
      await fetchComments();
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Erreur lors de la suppression du commentaire';
      setError(errorMessage);
      console.error('Failed to delete comment:', err);
    }
  };

  const canEditOrDelete = (comment: Comment) => {
    const authorId = comment.author ? String(comment.author.id) : comment.userId;
    return currentUser && String(currentUser.id) === authorId;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-gray-900">Commentaires</h3>

      {isLoading ? (
        <div className="text-center py-4">
          <p>Chargement des commentaires...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4 text-red-600">
          <p>{error}</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-4 text-gray-600">
          <p>Aucun commentaire pour le moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map(comment => {
            const authorUser: User =
              comment.author
                ? {
                    id: comment.author.id,
                    email: comment.author.email,
                    nom: comment.author.nom ?? comment.author.name ?? 'Utilisateur',
                    name: comment.author.name ?? comment.author.nom,
                    role: comment.author.role,
                    date_creation: comment.author.date_creation ?? new Date().toISOString(),
                  }
                : {
                    id: Number(comment.userId),
                    email: '',
                    nom: 'Utilisateur',
                    name: 'Utilisateur',
                    role: currentUser?.role ?? 'client',
                    date_creation: new Date().toISOString(),
                  };
            const isEditing = editingId === comment.id;
            const canEdit = canEditOrDelete(comment);

            return (
              <div key={comment.id} className="flex gap-3">
                <UserAvatar user={authorUser} size="sm" />
                <div className="flex-1 bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900 font-medium">
                        {authorUser.name ?? authorUser.nom}
                      </span>
                      <span className="text-gray-500 text-sm">{formatRelativeTime(comment.createdAt)}</span>
                    </div>
                    {canEdit && !isEditing && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(comment)}
                          className="h-7 w-7 p-0"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(comment.id)}
                          className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-20"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCancelEdit}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Annuler
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(comment.id)}
                          disabled={!editContent.trim()}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Enregistrer
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          placeholder="Ajouter un commentaire..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="min-h-24"
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={!newComment.trim() || isLoading}>
            <Send className="h-4 w-4 mr-2" />
            Envoyer
          </Button>
        </div>
      </form>
    </div>
  );
}
