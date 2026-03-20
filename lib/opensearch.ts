const OPENSEARCH_ENDPOINT = process.env.OPENSEARCH_ENDPOINT!;
const OPENSEARCH_USERNAME = process.env.OPENSEARCH_USERNAME!;
const OPENSEARCH_PASSWORD = process.env.OPENSEARCH_PASSWORD!;
const OPENSEARCH_INDEX = process.env.OPENSEARCH_INDEX!;

const authHeader = Buffer.from(
  `${OPENSEARCH_USERNAME}:${OPENSEARCH_PASSWORD}`
).toString('base64');

export interface Product {
  productId: string;
  name: string;
  description?: string;
  brand: {
    id: number;
    name: string;
  };
  category: {
    id: number;
    name: string;
  };
  categoryPath: string;
  images: string[];
  primaryImage: string;
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  variants: Variant[];
  gender?: string;
  material?: string;
  pattern?: string;
  variantCount: number;
  totalStock: number;
  availableSizes: string[];
  availableColors: string[];
}

export interface Variant {
  variantId: string;
  barcode?: string;
  size: string;
  color: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  images: string[];
  primaryImage: string;
  isActive: boolean;
  stock: {
    quantity: number;
    warehouseId: string;
    updatedAt: string;
  };
  attributes: Array<{
    id: number;
    name: string;
    valueId: number;
    valueName: string;
    type: string;
  }>;
}

const NEURAL_MODEL_ID = 'JcoIspwBkirV7HSP3XRE'; // all-MiniLM-L6-v2

type SearchMode = 'neural' | 'hybrid' | 'keyword';

export interface SearchFilters {
  brands?: string[];
  categories?: string[];
  colors?: string[];
  sizes?: string[];
  genders?: string[];
  minPrice?: number;
  maxPrice?: number;
}

export interface Aggregations {
  brands: Array<{ key: string; count: number }>;
  categories: Array<{ key: string; count: number }>;
  colors: Array<{ key: string; count: number }>;
  sizes: Array<{ key: string; count: number }>;
  genders: Array<{ key: string; count: number }>;
  priceRange: { min: number; max: number };
}

export async function searchProducts(
  query?: string,
  page: number = 1,
  pageSize: number = 20,
  mode: SearchMode = 'neural',
  filters?: SearchFilters
) {
  const from = (page - 1) * pageSize;

  // OpenSearch has a limit: from + size cannot exceed 10,000
  const OPENSEARCH_MAX_RESULT_WINDOW = 10000;
  if (from + pageSize > OPENSEARCH_MAX_RESULT_WINDOW) {
    // Return empty results for pages beyond the limit
    return {
      products: [],
      total: 0,
      page,
      pageSize,
      totalPages: Math.floor(OPENSEARCH_MAX_RESULT_WINDOW / pageSize),
      aggregations: {
        brands: [],
        categories: [],
        colors: [],
        sizes: [],
        genders: [],
        priceRange: { min: 0, max: 0 },
      },
      totalVariants: 0,
    };
  }

  // Build filter conditions
  const filterConditions: any[] = [];

  if (filters?.brands && filters.brands.length > 0) {
    filterConditions.push({
      terms: { 'brand.name.keyword': filters.brands },
    });
  }

  if (filters?.categories && filters.categories.length > 0) {
    filterConditions.push({
      terms: { 'category.name': filters.categories },
    });
  }

  if (filters?.colors && filters.colors.length > 0) {
    filterConditions.push({
      terms: { 'availableColors': filters.colors },
    });
  }

  if (filters?.sizes && filters.sizes.length > 0) {
    filterConditions.push({
      terms: { 'availableSizes': filters.sizes },
    });
  }

  if (filters?.genders && filters.genders.length > 0) {
    filterConditions.push({
      terms: { 'gender': filters.genders },
    });
  }

  if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) {
    filterConditions.push({
      range: {
        'priceRange.min': {
          ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
          ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
        },
      },
    });
  }

  let searchQuery;

  if (!query) {
    searchQuery = { match_all: {} };
  } else if (mode === 'neural') {
    // Pure neural/semantic search using ML embeddings
    searchQuery = {
      neural: {
        name_embedding: {
          query_text: query,
          model_id: NEURAL_MODEL_ID,
          k: 100,
        },
      },
    };
  } else if (mode === 'hybrid') {
    // Hybrid: combines neural + keyword search for best results
    searchQuery = {
      hybrid: {
        queries: [
          {
            neural: {
              name_embedding: {
                query_text: query,
                model_id: NEURAL_MODEL_ID,
                k: 100,
              },
            },
          },
          {
            multi_match: {
              query,
              fields: ['name^3', 'description', 'brand.name^2', 'category.name'],
              type: 'best_fields',
              fuzziness: 'AUTO',
            },
          },
        ],
      },
    };
  } else {
    // Fallback to keyword search
    searchQuery = {
      multi_match: {
        query,
        fields: ['name^3', 'description', 'brand.name^2', 'category.name'],
        type: 'best_fields',
        fuzziness: 'AUTO',
      },
    };
  }

  // Combine query with filters
  const finalQuery = filterConditions.length > 0
    ? {
        bool: {
          must: searchQuery,
          filter: filterConditions,
        },
      }
    : searchQuery;

  const searchBody = {
    from,
    size: pageSize,
    query: finalQuery,
    track_total_hits: true, // Get accurate total count
    aggs: {
      brands: {
        terms: { field: 'brand.name.keyword', size: 50 },
      },
      categories: {
        terms: { field: 'category.name', size: 50 },
      },
      colors: {
        terms: { field: 'availableColors', size: 30 },
      },
      sizes: {
        terms: { field: 'availableSizes', size: 30 },
      },
      genders: {
        terms: { field: 'gender', size: 10 },
      },
      price_stats: {
        stats: { field: 'priceRange.min' },
      },
      total_variants: {
        sum: { field: 'variantCount' },
      },
    },
  };

  const response = await fetch(
    `${OPENSEARCH_ENDPOINT}/${OPENSEARCH_INDEX}/_search`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify(searchBody),
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    throw new Error(`OpenSearch API error: ${response.statusText}`);
  }

  const data = await response.json();

  // Parse aggregations
  const aggregations: Aggregations = {
    brands: data.aggregations?.brands?.buckets?.map((b: any) => ({
      key: b.key,
      count: b.doc_count,
    })) || [],
    categories: data.aggregations?.categories?.buckets?.map((b: any) => ({
      key: b.key,
      count: b.doc_count,
    })) || [],
    colors: data.aggregations?.colors?.buckets?.map((b: any) => ({
      key: b.key,
      count: b.doc_count,
    })) || [],
    sizes: data.aggregations?.sizes?.buckets?.map((b: any) => ({
      key: b.key,
      count: b.doc_count,
    })) || [],
    genders: data.aggregations?.genders?.buckets?.map((b: any) => ({
      key: b.key,
      count: b.doc_count,
    })) || [],
    priceRange: {
      min: data.aggregations?.price_stats?.min || 0,
      max: data.aggregations?.price_stats?.max || 1000,
    },
  };

  return {
    products: data.hits.hits.map((hit: any) => hit._source as Product),
    total: data.hits.total.value,
    page,
    pageSize,
    totalPages: Math.min(
      Math.ceil(data.hits.total.value / pageSize),
      Math.floor(10000 / pageSize) // Cap at OpenSearch's max result window
    ),
    aggregations,
    totalVariants: data.aggregations?.total_variants?.value || 0,
  };
}

export async function getProductById(productId: string) {
  const searchBody = {
    query: {
      term: {
        productId: productId,
      },
    },
  };

  const response = await fetch(
    `${OPENSEARCH_ENDPOINT}/${OPENSEARCH_INDEX}/_search`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify(searchBody),
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    throw new Error(`OpenSearch API error: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.hits.hits.length === 0) {
    return null;
  }

  return data.hits.hits[0]._source as Product;
}
