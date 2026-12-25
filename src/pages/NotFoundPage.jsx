import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[60dvh] place-items-center">
      <EmptyState
        icon={Compass}
        title="You're off the pitch"
        description="That page does not exist. Head back to the live action."
        action={<Link to="/"><Button>Back to home</Button></Link>}
      />
    </div>
  );
}
