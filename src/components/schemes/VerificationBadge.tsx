import { AlertTriangle, CheckCircle2, Clock, FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { VERIFICATION_LABELS } from '@/i18n/translations';
import type { Language, VerificationStatus } from '@/types/scheme';

export function VerificationBadge({
  status,
  language,
}: {
  status: VerificationStatus;
  language: Language;
}) {
  const label = VERIFICATION_LABELS[status][language];

  if (status === 'verified') {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }
  if (status === 'sample_testing') {
    return (
      <Badge variant="saffron">
        <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }
  if (status === 'needs_review') {
    return (
      <Badge variant="saffron">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }
  return (
    <Badge variant="destructive">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
