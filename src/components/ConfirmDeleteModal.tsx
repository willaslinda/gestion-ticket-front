import React from 'react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from './ui/alert-dialog';

interface ConfirmDeleteModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  entityLabel: string; // ex: "utilisateur", "catégorie", "SLA"
  entityName?: string; // nom ou valeur à afficher
  onConfirm: () => void;
  children: React.ReactNode; // bouton qui ouvre
  confirmText?: string;
  contentClassName?: string;
}

export function ConfirmDeleteModal({
  open,
  onOpenChange,
  entityLabel,
  entityName,
  onConfirm,
  children,
  confirmText = 'Supprimer',
  contentClassName,
}: ConfirmDeleteModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className={contentClassName}>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
          <AlertDialogDescription>
            Voulez-vous vraiment supprimer cet(te) {entityLabel}
            {entityName ? ` : " ${entityName}" ` : ''} ? Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-white hover:bg-destructive/80"
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
