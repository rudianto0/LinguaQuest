export default function AppLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-2">
      <div className="skeleton h-36 w-full rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-3">
          <div className="skeleton h-8 w-52" />
          <div className="skeleton h-56 w-full rounded-3xl" />
          <div className="skeleton h-56 w-full rounded-3xl" />
        </div>
        <div className="space-y-3">
          <div className="skeleton h-32 w-full rounded-2xl" />
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
