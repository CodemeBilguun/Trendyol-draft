"use client";

import { Product } from "@/lib/opensearch";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import SearchBar from "@/components/SearchBar";

export default function ProductDetailClient({ product }: { product: Product }) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.find((v) => v.isActive) || product.variants?.[0]
  );

  if (!selectedVariant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              ← Back to Products
            </Link>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Product Not Available
            </h1>
            <p className="text-gray-600">
              This product has no available variants at the moment.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const uniqueSizes = Array.from(
    new Set(product.variants?.map((v) => v.size) || [])
  );
  const uniqueColors = Array.from(
    new Set(product.variants?.map((v) => v.color) || [])
  );

  const [selectedSize, setSelectedSize] = useState(selectedVariant.size);
  const [selectedColor, setSelectedColor] = useState(selectedVariant.color);

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const variant = product.variants?.find(
      (v) => v.size === size && v.color === selectedColor
    );
    if (variant) setSelectedVariant(variant);
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    const variant = product.variants?.find(
      (v) => v.size === selectedSize && v.color === color
    );
    if (variant) setSelectedVariant(variant);
  };

  const [mainImage, setMainImage] = useState(
    selectedVariant.primaryImage || selectedVariant.images?.[0] || ""
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4 mb-3">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
            >
              ← Back
            </Link>
            <SearchBar />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            {/* Images Section */}
            <div>
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
                {mainImage ? (
                  <Image
                    src={mainImage}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {selectedVariant.images?.slice(0, 8).map((img, idx) => (
                  img && (
                    <button
                      key={idx}
                      onClick={() => setMainImage(img)}
                      className={`relative aspect-square bg-gray-100 rounded overflow-hidden border-2 ${
                        mainImage === img ? "border-blue-500" : "border-transparent"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`Product image ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="100px"
                      />
                    </button>
                  )
                ))}
              </div>
            </div>

            {/* Product Info Section */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              <p className="text-xl text-gray-600 mb-4">{product.brand.name}</p>
              <p className="text-sm text-gray-500 mb-6">
                {product.categoryPath}
              </p>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-3">
                  <p className="text-4xl font-bold text-gray-900">
                    ${selectedVariant.price.toFixed(2)}
                  </p>
                  {selectedVariant.discountPercentage > 0 && (
                    <>
                      <p className="text-xl text-gray-400 line-through">
                        ${selectedVariant.originalPrice.toFixed(2)}
                      </p>
                      <span className="bg-red-500 text-white text-sm px-2 py-1 rounded">
                        -{selectedVariant.discountPercentage.toFixed(0)}% OFF
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Variant Selection */}
              {uniqueColors.length > 1 && (
                <div className="mb-6">
                  <p className="font-semibold text-gray-900 mb-2">Color</p>
                  <div className="flex flex-wrap gap-2">
                    {uniqueColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorChange(color)}
                        className={`px-4 py-2 border rounded-md capitalize ${
                          selectedColor === color
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {uniqueSizes.length > 1 && (
                <div className="mb-6">
                  <p className="font-semibold text-gray-900 mb-2">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {uniqueSizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => handleSizeChange(size)}
                        className={`px-4 py-2 border rounded-md uppercase ${
                          selectedSize === size
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock */}
              <div className="mb-6">
                <p className="text-sm text-gray-600">
                  Stock:{" "}
                  <span
                    className={
                      selectedVariant.stock.quantity > 0
                        ? "text-green-600 font-semibold"
                        : "text-red-600 font-semibold"
                    }
                  >
                    {selectedVariant.stock.quantity > 0
                      ? `${selectedVariant.stock.quantity} available`
                      : "Out of stock"}
                  </span>
                </p>
                {selectedVariant.barcode && (
                  <p className="text-xs text-gray-500 mt-1">
                    Barcode: {selectedVariant.barcode}
                  </p>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h2 className="font-semibold text-gray-900 mb-2">
                    Description
                  </h2>
                  <p className="text-gray-700 text-sm whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Product Details */}
              <div className="border-t pt-6">
                <h2 className="font-semibold text-gray-900 mb-3">
                  Product Details
                </h2>
                <div className="space-y-2 text-sm">
                  {product.gender && (
                    <div className="flex">
                      <span className="text-gray-600 w-32">Gender:</span>
                      <span className="text-gray-900">{product.gender}</span>
                    </div>
                  )}
                  {product.material && (
                    <div className="flex">
                      <span className="text-gray-600 w-32">Material:</span>
                      <span className="text-gray-900">{product.material}</span>
                    </div>
                  )}
                  {product.pattern && (
                    <div className="flex">
                      <span className="text-gray-600 w-32">Pattern:</span>
                      <span className="text-gray-900">{product.pattern}</span>
                    </div>
                  )}
                  {product.category && (
                    <div className="flex">
                      <span className="text-gray-600 w-32">Category:</span>
                      <span className="text-gray-900">{product.category.name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
