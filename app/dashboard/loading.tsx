export default function Loading() {
  return (
    <div role="status" className="flex justify-center py-20">
      <span className="size-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
