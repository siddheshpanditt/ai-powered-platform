interface BadgeProps {
  variant: 'success' | 'warning' | 'danger' | 'info' | 'gray' | 'blue';
  children: React.ReactNode;
}

const variantClasses = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-purple-100 text-purple-800',
  gray: 'bg-gray-100 text-gray-700',
  blue: 'bg-blue-100 text-blue-800',
};

export const Badge = ({ variant, children }: BadgeProps) => (
  <span className={`badge ${variantClasses[variant]}`}>{children}</span>
);

export const customerStatusBadge = (status: string) => {
  const map: Record<string, BadgeProps['variant']> = {
    ACTIVE: 'success', LEAD: 'warning', INACTIVE: 'gray',
  };
  return <Badge variant={map[status] || 'gray'}>{status}</Badge>;
};

export const challanStatusBadge = (status: string) => {
  const map: Record<string, BadgeProps['variant']> = {
    CONFIRMED: 'success', DRAFT: 'warning', CANCELLED: 'danger',
  };
  return <Badge variant={map[status] || 'gray'}>{status}</Badge>;
};

export const movementTypeBadge = (type: string) => (
  <Badge variant={type === 'IN' ? 'success' : 'danger'}>{type}</Badge>
);
