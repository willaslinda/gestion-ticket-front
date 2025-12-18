import { User } from '../types';
import { getInitials } from '../utils/helpers';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface UserAvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  if (!user) {
    return (
      <Avatar className={sizeClasses[size]}>
        <AvatarFallback className="bg-blue-600 text-white">??</AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Avatar className={sizeClasses[size]}>
      <AvatarImage src={user.avatar} alt={user.nom} />
      <AvatarFallback className="bg-blue-600 text-white">
        {getInitials(user.nom)}
      </AvatarFallback>
    </Avatar>
  );
}
