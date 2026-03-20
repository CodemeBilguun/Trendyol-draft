"use client";

import { Aggregations } from "@/lib/opensearch";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface FiltersProps {
  aggregations: Aggregations;
}

export default function Filters({ aggregations }: FiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(true);

  const currentBrands = searchParams.get("brands")?.split(",").filter(Boolean) || [];
  const currentCategories = searchParams.get("categories")?.split(",").filter(Boolean) || [];
  const currentColors = searchParams.get("colors")?.split(",").filter(Boolean) || [];
  const currentSizes = searchParams.get("sizes")?.split(",").filter(Boolean) || [];
  const currentGenders = searchParams.get("genders")?.split(",").filter(Boolean) || [];

  const updateFilters = (filterType: string, value: string, checked: boolean) => {
    const params = new URLSearchParams(searchParams.toString());

    let currentValues = params.get(filterType)?.split(",").filter(Boolean) || [];

    if (checked) {
      if (!currentValues.includes(value)) {
        currentValues.push(value);
      }
    } else {
      currentValues = currentValues.filter(v => v !== value);
    }

    if (currentValues.length > 0) {
      params.set(filterType, currentValues.join(","));
    } else {
      params.delete(filterType);
    }

    // Reset to page 1 when filters change
    params.delete("page");

    router.push(`/?${params.toString()}`);
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("brands");
    params.delete("categories");
    params.delete("colors");
    params.delete("sizes");
    params.delete("genders");
    params.delete("page");
    router.push(`/?${params.toString()}`);
  };

  const hasActiveFilters = currentBrands.length > 0 || currentCategories.length > 0 ||
                          currentColors.length > 0 || currentSizes.length > 0 ||
                          currentGenders.length > 0;

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="text-sm text-blue-600 hover:text-blue-800 lg:hidden"
        >
          {showFilters ? "Hide" : "Show"}
        </button>
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearAllFilters}
          className="w-full mb-4 text-sm text-red-600 hover:text-red-800 font-medium"
        >
          Clear All Filters
        </button>
      )}

      <div className={showFilters ? "space-y-6" : "hidden lg:block space-y-6"}>
        {/* Gender Filter */}
        {aggregations.genders.length > 0 && (
          <FilterSection title="Gender">
            {aggregations.genders.map((gender) => (
              <FilterCheckbox
                key={gender.key}
                label={gender.key}
                count={gender.count}
                checked={currentGenders.includes(gender.key)}
                onChange={(checked) => updateFilters("genders", gender.key, checked)}
              />
            ))}
          </FilterSection>
        )}

        {/* Brand Filter */}
        {aggregations.brands.length > 0 && (
          <FilterSection title="Brands">
            {aggregations.brands.slice(0, 10).map((brand) => (
              <FilterCheckbox
                key={brand.key}
                label={brand.key}
                count={brand.count}
                checked={currentBrands.includes(brand.key)}
                onChange={(checked) => updateFilters("brands", brand.key, checked)}
              />
            ))}
          </FilterSection>
        )}

        {/* Category Filter */}
        {aggregations.categories.length > 0 && (
          <FilterSection title="Categories">
            {aggregations.categories.slice(0, 10).map((category) => (
              <FilterCheckbox
                key={category.key}
                label={category.key}
                count={category.count}
                checked={currentCategories.includes(category.key)}
                onChange={(checked) => updateFilters("categories", category.key, checked)}
              />
            ))}
          </FilterSection>
        )}

        {/* Color Filter */}
        {aggregations.colors.length > 0 && (
          <FilterSection title="Colors">
            {aggregations.colors.slice(0, 15).map((color) => (
              <FilterCheckbox
                key={color.key}
                label={color.key}
                count={color.count}
                checked={currentColors.includes(color.key)}
                onChange={(checked) => updateFilters("colors", color.key, checked)}
              />
            ))}
          </FilterSection>
        )}

        {/* Size Filter */}
        {aggregations.sizes.length > 0 && (
          <FilterSection title="Sizes">
            <div className="grid grid-cols-3 gap-2">
              {aggregations.sizes.slice(0, 12).map((size) => (
                <button
                  key={size.key}
                  onClick={() => updateFilters("sizes", size.key, !currentSizes.includes(size.key))}
                  className={`px-2 py-1.5 text-xs border rounded ${
                    currentSizes.includes(size.key)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {size.key}
                </button>
              ))}
            </div>
          </FilterSection>
        )}
      </div>
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-gray-200 pb-4 last:border-b-0">
      <h3 className="font-medium text-gray-900 mb-3 text-sm">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function FilterCheckbox({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
        />
        <span className="text-sm text-gray-700 group-hover:text-gray-900 capitalize">
          {label}
        </span>
      </div>
      <span className="text-xs text-gray-500">{count}</span>
    </label>
  );
}
