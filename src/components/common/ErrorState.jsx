import { AlertTriangle, RefreshCw } from 'lucide-react';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

export default function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="We hit a rough patch"
      description={message}
      action={
        onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        ) : null
      }
    />
  );
}
