import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "convex/_generated/api";
import CreateOptions from "#/components/dashboard/Createptions";
import Previous from "#/components/dashboard/Previous";

export const Route = createFileRoute("/_app/")({
  component: AppHome,
});

function AppHome() {
  const { data } = useSuspenseQuery(convexQuery(api.tasks.get, {}));

  return (
    <div className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {/* <section className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm"> */}
        {/*   <div className="flex items-center justify-between gap-3"> */}
        {/*     <div> */}
        {/*       <p className="text-sm text-muted-foreground">Welcome back</p> */}
        {/*       <h2 className="text-2xl font-semibold text-card-foreground"> */}
        {/*         Your interview workspace */}
        {/*       </h2> */}
        {/*     </div> */}
        {/*     <ChevronRight className="size-5 text-muted-foreground" /> */}
        {/*   </div> */}
        {/* </section> */}

        <div className="flex flex-col gap-6">
          <div className="space-y-6">
            <CreateOptions />
          </div>
          <div id="previous">
            <Previous />
          </div>
          {/* <div className="mt-6 space-y-3"> */}
          {/*   {data.map(({ _id, sessionName, prompt }) => ( */}
          {/*     <div */}
          {/*       key={_id} */}
          {/*       className="rounded-xl border border-border bg-background/80 p-4" */}
          {/*     > */}
          {/*       <p className="text-sm font-medium text-card-foreground"> */}
          {/*         {sessionName} */}
          {/*       </p> */}
          {/*       <p className="mt-1 text-sm text-muted-foreground"> */}
          {/*         {prompt} */}
          {/*       </p> */}
          {/*     </div> */}
          {/*   ))} */}
          {/* </div> */}
        </div>
      </div>
    </div>
  );
}
