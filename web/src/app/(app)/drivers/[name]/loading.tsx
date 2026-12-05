export default function DriverDetailLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading driver">
      <div className="skeleton h-5 w-36" />
      <div className="skeleton h-9 w-56" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="skeleton h-24" />
        <div className="skeleton h-24" />
        <div className="skeleton h-24" />
        <div className="skeleton h-24" />
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}
