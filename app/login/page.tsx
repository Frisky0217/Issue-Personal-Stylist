import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col justify-center py-16">
      <p className="label">The daily edit</p>
      <h1 className="mt-2 font-serif text-6xl font-bold tracking-tight">
        Issue
      </h1>
      <hr className="my-8 border-rule" />
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
