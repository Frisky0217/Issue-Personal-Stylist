import LocationStep from "./LocationStep";

export default function OnboardingPage() {
  return (
    <main className="flex flex-1 flex-col justify-center py-16">
      <p className="label">Before we begin</p>
      <h1 className="mt-2 font-serif text-4xl font-bold leading-tight">
        Vivienne needs to know your weather.
      </h1>
      <p className="mt-4 text-muted">
        Your location is used once to look up the daily forecast. Nothing
        else.
      </p>
      <hr className="my-8 border-rule" />
      <LocationStep />
    </main>
  );
}
