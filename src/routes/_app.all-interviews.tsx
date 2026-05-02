import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/all-interviews")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_app/all-interviews"!</div>;
}
