import { PermitDetailPage } from './PermitDetailPage';
import type { PermitType } from '../lib/types';

interface PermitViewPageProps {
  id?: string;
  type?: PermitType;
  onNavigate?: (path: string) => void;
}

export function PermitViewPage({
  id: permitId,
  type: permitType,
  onNavigate,
}: PermitViewPageProps) {
  return (
    <PermitDetailPage
      id={permitId}
      type={permitType}
      onNavigate={onNavigate}
    />
  );
}

export default PermitViewPage;
