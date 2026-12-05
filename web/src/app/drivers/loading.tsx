export default function DriversLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading drivers">
      <div className="skeleton h-9 w-48" />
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
