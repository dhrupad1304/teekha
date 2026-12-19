import { Link } from "react-router";
import { EmptyBottle, EmptyState } from "../components/EmptyState";

export function NotFound() {
  return (
    <div className="page">
      <EmptyState
        art={<EmptyBottle />}
        title="This shelf is empty"
        body="The page you're looking for doesn't exist, or it moved."
        action={<Link to="/" className="btn">Back to the shop</Link>}
      />
    </div>
  );
}
