import { Suspense } from "react";
import ConfirmButton from "./ConfirmButton";

// The email links here instead of signing in directly, so link scanners
// (which open links but don't press buttons) can't use up the token.
export default function ConfirmPage() {
  return (
    <main className="flex flex-1 flex-col justify-center py-16">
      <p className="label">The daily edit</p>
      <h1 className="mt-2 font-serif text-6xl font-bold tracking-tight">
        Issue
      </h1>
      <hr className="my-8 border-rule" />
      <Suspense>
        <ConfirmButton />
      </Suspense>
    </main>
  );
}
