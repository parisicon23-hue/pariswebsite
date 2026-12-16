export default function ShopLoading() {
  return (
    <div className="container-px py-12">
      <div className="skeleton mb-6 h-8 w-64" />
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-32 w-full" />)}</div>
        <div className="grid grid-cols-2 gap-6 xl:grid-cols-3">
          {Array.from({ length: 9 }, (_, i) => <div key={i} className="skeleton aspect-[4/5] w-full" />)}
        </div>
      </div>
    </div>
  );
}
