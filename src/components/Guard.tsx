import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { Role } from "../lib/types";
import { Spinner } from "./ui";

/** Shows children only to signed-in users whose role passes `allow`. */
export function Guard({ allow, children }: { allow: (role?: Role) => boolean; children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="wrap"><Spinner /></div>;
  if (!user) return <Navigate to="/account/sign-in" replace state={{ from: loc.pathname }} />;
  if (!allow(profile?.role)) {
    return (
      <div className="wrap max-w-xl py-20">
        <h1 className="text-3xl text-ink">
          {profile?.role === "pending" ? "Your account is waiting for approval" : "This page is for the ministry team"}
        </h1>
        <p className="mt-3 text-muted">
          {profile?.role === "pending"
            ? "A pastor will confirm your membership soon. Once approved you'll see Sunday School, study material and your prayer requests here."
            : "Ask a pastor to give your account the right access if you need it."}
        </p>
        <Link to="/" className="btn-blue mt-6">
          Back to home
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
