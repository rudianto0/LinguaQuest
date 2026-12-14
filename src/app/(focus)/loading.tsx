import { Loader2 } from "lucide-react";

export default function FocusLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
        <p className="text-sm font-black text-muted">Menyiapkan sesi...</p>
      </div>
    </div>
  );
}
