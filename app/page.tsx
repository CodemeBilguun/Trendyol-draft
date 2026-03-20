import SearchBar from "@/components/SearchBar";
import Filters from "@/components/Filters";
import { searchProducts, SearchFilters, Product } from "@/lib/opensearch";
import Image from "next/image";
import Link from "next/link";

function buildPaginationUrl(
  params: {
    q?: string;
    brands?: string;
    categories?: string;
    colors?: string;
    sizes?: string;
    genders?: string;
  },
  page: number
): string {
  const urlParams = new URLSearchParams();

  if (params.q) urlParams.set("q", params.q);
  if (params.brands) urlParams.set("brands", params.brands);
  if (params.categories) urlParams.set("categories", params.categories);
  if (params.colors) urlParams.set("colors", params.colors);
  if (params.sizes) urlParams.set("sizes", params.sizes);
  if (params.genders) urlParams.set("genders", params.genders);
  urlParams.set("page", page.toString());

  return `/?${urlParams.toString()}`;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    q?: string;
    brands?: string;
    categories?: string;
    colors?: string;
    sizes?: string;
    genders?: string;
  }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const query = params.q;

  // Parse filters from URL
  const filters: SearchFilters = {
    brands: params.brands?.split(",").filter(Boolean),
    categories: params.categories?.split(",").filter(Boolean),
    colors: params.colors?.split(",").filter(Boolean),
    sizes: params.sizes?.split(",").filter(Boolean),
    genders: params.genders?.split(",").filter(Boolean),
  };

  const { products, total, totalPages, aggregations, totalVariants } = await searchProducts(
    query,
    page,
    24,
    'neural',
    filters
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Trendyol Products</h1>

            {/* Statistics */}
            <div className="flex gap-3">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 px-3 sm:px-4 py-2 rounded-lg border border-blue-200">
                <div className="text-xs text-blue-600 font-medium">Products</div>
                <div className="text-lg sm:text-xl font-bold text-blue-900">{total.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 px-3 sm:px-4 py-2 rounded-lg border border-green-200">
                <div className="text-xs text-green-600 font-medium">Variants</div>
                <div className="text-lg sm:text-xl font-bold text-green-900">{totalVariants.toLocaleString()}</div>
              </div>
            </div>
          </div>
          <SearchBar />
          <div className="mt-3 flex items-center justify-between">
            <div>
              {query ? (
                <p className="text-gray-600 text-sm">
                  Found {total.toLocaleString()} results for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <p className="text-gray-600 text-sm">
                  Showing {total.toLocaleString()} products with {totalVariants.toLocaleString()} variants
                </p>
              )}
            </div>
            {totalPages >= 416 && (
              <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                Showing first 10,000 results
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1 mb-8 lg:mb-0">
            <Filters aggregations={aggregations} />
          </aside>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {products.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters or search query
                </p>
                <Link
                  href="/"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Clear All Filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product: Product) => (
                <Link
                  key={product.productId}
                  href={`/product/${product.productId}`}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden group"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <Image
                      src={product.primaryImage}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm mb-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-500 mb-2">{product.brand.name}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-bold text-gray-900">
                          ${product.priceRange.min.toFixed(2)}
                        </p>
                        {product.priceRange.min !== product.priceRange.max && (
                          <p className="text-xs text-gray-500">
                            - ${product.priceRange.max.toFixed(2)}
                          </p>
                        )}
                      </div>
                      {product.variants.length > 0 &&
                        product.variants[0].discountPercentage > 0 && (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
                            -{product.variants[0].discountPercentage.toFixed(0)}%
                          </span>
                        )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {product.variantCount} variant{product.variantCount > 1 ? "s" : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                {page > 1 ? (
                  <Link
                    href={buildPaginationUrl(params, page - 1)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm font-medium"
                  >
                    ← Previous
                  </Link>
                ) : (
                  <button
                    disabled
                    className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed font-medium"
                  >
                    ← Previous
                  </button>
                )}

                <div className="flex items-center gap-1">
                  {page > 2 && (
                    <>
                      <Link
                        href={buildPaginationUrl(params, 1)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 font-medium"
                      >
                        1
                      </Link>
                      {page > 3 && <span className="px-2 text-gray-400">...</span>}
                    </>
                  )}

                  {page > 1 && (
                    <Link
                      href={buildPaginationUrl(params, page - 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 font-medium"
                    >
                      {page - 1}
                    </Link>
                  )}

                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold shadow-md">
                    {page}
                  </div>

                  {page < totalPages && (
                    <Link
                      href={buildPaginationUrl(params, page + 1)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 font-medium"
                    >
                      {page + 1}
                    </Link>
                  )}

                  {page < totalPages - 1 && (
                    <>
                      {page < totalPages - 2 && <span className="px-2 text-gray-400">...</span>}
                      <Link
                        href={buildPaginationUrl(params, totalPages)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 font-medium"
                      >
                        {totalPages}
                      </Link>
                    </>
                  )}
                </div>

                {page < totalPages ? (
                  <Link
                    href={buildPaginationUrl(params, page + 1)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm font-medium"
                  >
                    Next →
                  </Link>
                ) : (
                  <button
                    disabled
                    className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed font-medium"
                  >
                    Next →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
