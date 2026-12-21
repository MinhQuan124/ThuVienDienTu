export default function BookCardSkeleton() {
  return (
    <div className="w-full animate-pulse">
      {/* COVER */}
      <div className="relative rounded-2xl overflow-hidden bg-white shadow-lg">
        <div className="aspect-[2/3] w-full bg-gray-200" />
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gray-300" />
      </div>

      {/* INFO */}
      <div className="mt-4 text-center px-1">
        <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto" />
      </div>
    </div>
  );
}
