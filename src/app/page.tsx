import { AlertCircle, KeyRound, MapPinned } from "lucide-react";
import PropertyDashboard from "@/components/dashboard/property-dashboard";
import { BooliConfigError, getBooliListings, isBooliConfigured } from "@/lib/booli";

function SetupState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-4 inline-flex rounded-2xl bg-indigo-100 p-3 text-indigo-700">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">Nästan klart</h1>
        <p className="mt-2 text-slate-600">
          Projektet är kopplat för live Booli-data, men behöver dina API-nycklar i
          <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5 text-sm">.env.local</code>
          innan det kan hämta riktiga villor.
        </p>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-medium text-slate-900">Gör så här:</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>Kopiera <code>.env.example</code> till <code>.env.local</code>.</li>
            <li>Fyll i <code>BOOLI_CALLER_ID</code> och <code>BOOLI_PRIVATE_KEY</code>.</li>
            <li>Kör <code>npm install</code> och sedan <code>npm run dev</code>.</li>
          </ol>
        </div>
      </section>
    </main>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-2xl rounded-3xl border border-rose-200 bg-white p-8 shadow-sm">
        <div className="mb-4 inline-flex rounded-2xl bg-rose-100 p-3 text-rose-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">Booli-hämtningen misslyckades</h1>
        <p className="mt-2 text-slate-600">
          Själva dashboarden är färdig, men Booli-svaret gick inte igenom. Kontrollera
          nycklarna och sökområdet i miljövariablerna.
        </p>

        <div className="mt-6 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <MapPinned className="h-4 w-4" />
            Detalj från servern
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs">
            {message}
          </pre>
        </div>
      </section>
    </main>
  );
}

export default async function Page() {
  if (!isBooliConfigured()) {
    return <SetupState />;
  }

  try {
    const listings = await getBooliListings();
    return <PropertyDashboard initialListings={listings} />;
  } catch (error) {
    const message =
      error instanceof BooliConfigError || error instanceof Error
        ? error.message
        : "Okänt fel vid hämtning från Booli.";

    return <ErrorState message={message} />;
  }
}
