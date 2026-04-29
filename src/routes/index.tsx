import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("virtulync.auth");
        if (raw && JSON.parse(raw)?.state?.user) {
          throw redirect({ to: "/dashboard" });
        }
      } catch (e) {
        if ((e as { isRedirect?: boolean }).isRedirect) throw e;
      }
      throw redirect({ to: "/login" });
    }
  },
  component: () => null,
});
