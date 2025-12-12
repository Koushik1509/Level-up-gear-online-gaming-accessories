"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { productAPI } from "@/lib/api"
import type { Product } from "@/types"
import { Heart, Share2, ShoppingCart, Truck, Shield, RotateCw, Star, Check } from "@/lib/icons"
import Navigation from "@/components/navigation"
import { authService, cartService, type User as AuthUser } from "@/lib/auth"

export default function ProductDetail() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [wishlist, setWishlist] = useState(false)
  const [rating, setRating] = useState(4.5)
  const [reviews, setReviews] = useState(128)

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    setUser(currentUser)

    const fetchProduct = async () => {
      try {
        if (id) {
          const data = await productAPI.getById(Number.parseInt(id))
          setProduct(data)
        }
      } catch (error) {
        alert("Failed to fetch product")
        router.push("/")
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id, router])

  const handleAddToCart = () => {
    if (!user) {
      alert("Please sign in to add items to cart")
      router.push("/signin")
      return
    }
    if (user.role !== "buyer") {
      alert("Only buyers can add items to cart")
      return
    }

    if (product) {
      for (let i = 0; i < quantity; i++) {
        cartService.addToCart(user.id, {
          productId: product.id || 0,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image || "/placeholder.svg",
          sellerId: product.sellerId || "",
          sellerName: product.sellerName || "Unknown Seller",
        })
      }
      alert(`Added ${quantity} item(s) to cart!`)
      window.dispatchEvent(new Event("storage"))
    }
  }

  const handleBuyNow = () => {
    handleAddToCart()
    router.push("/cart")
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-cyan-500 rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-cyan-400 text-xl font-bold animate-pulse">Loading Product...</p>
          </div>
        </div>
      </>
    )
  }

  if (!product) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black flex items-center justify-center">
          <p className="text-cyan-400 text-xl">Product not found</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-6 flex items-center gap-2 text-sm">
            <Link href="/" className="text-cyan-400 hover:text-cyan-300">
              Home
            </Link>
            <span className="text-gray-500">/</span>
            <Link href="/" className="text-cyan-400 hover:text-cyan-300">
              {product.category}
            </Link>
            <span className="text-gray-500">/</span>
            <span className="text-gray-300">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Product Image Section */}
            <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8">
              <div className="relative">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-96 object-cover rounded-lg mb-4"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                  {product.stock > 0 && (
                    <span className="bg-green-500/80 text-white px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      In Stock
                    </span>
                  )}
                  <button
                    onClick={() => setWishlist(!wishlist)}
                    className={`p-3 rounded-lg transition ${
                      wishlist
                        ? "bg-red-500 text-white"
                        : "bg-purple-900/50 border border-purple-500/50 text-white hover:bg-purple-800"
                    }`}
                  >
                    <Heart className="w-5 h-5" fill={wishlist ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <img
                    key={i}
                    src={product.image || "/placeholder.svg"}
                    alt={`View ${i}`}
                    className="w-20 h-20 object-cover rounded-lg border-2 border-purple-500/50 hover:border-cyan-500 cursor-pointer transition"
                  />
                ))}
              </div>
            </div>

            {/* Product Info Section */}
            <div className="flex flex-col">
              <div className="mb-6">
                <h1 className="text-3xl font-black text-white mb-2">{product.name}</h1>
                <p className="text-cyan-400 text-lg mb-4">{product.category}</p>

                {/* Rating */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-500"}`}
                      />
                    ))}
                  </div>
                  <span className="text-yellow-400 font-bold">{rating}</span>
                  <span className="text-gray-400">({reviews} reviews)</span>
                </div>

                {/* Price Section */}
                <div className="mb-6 pb-6 border-b border-purple-500/30">
                  <p className="text-4xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                    ${product.price.toFixed(2)}
                  </p>
                  <div className="flex gap-4">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">MRP</p>
                      <p className="text-gray-300 line-through">${(product.price * 1.2).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Discount</p>
                      <p className="text-green-400 font-bold">20% OFF</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Seller Info */}
              <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-4 mb-6">
                <p className="text-gray-400 text-sm mb-1">Sold by</p>
                <p className="text-white font-bold">{product.sellerName}</p>
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <p className="text-gray-400 text-sm mb-2">Quantity</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 bg-purple-900/50 border border-purple-500/50 rounded-lg hover:bg-purple-800 transition"
                  >
                    −
                  </button>
                  <span className="text-2xl font-bold text-white w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="w-10 h-10 bg-purple-900/50 border border-purple-500/50 rounded-lg hover:bg-purple-800 transition"
                  >
                    +
                  </button>
                  <span className="text-gray-400 ml-4">{product.stock} available</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mb-6">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white py-3 rounded-lg font-bold transition"
                >
                  Buy Now
                </button>
                <button className="px-6 bg-purple-900/50 border border-purple-500/50 hover:border-purple-500 text-white rounded-lg font-bold transition">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>

              {/* Delivery & Support Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-300">
                  <Truck className="w-5 h-5 text-cyan-400" />
                  <span>Free Delivery - Order above $50</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <Shield className="w-5 h-5 text-cyan-400" />
                  <span>1 Year Warranty & Returns</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <RotateCw className="w-5 h-5 text-cyan-400" />
                  <span>7 Days Easy Returns</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Description */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Product Description</h2>
            <p className="text-gray-300 leading-relaxed">{product.description}</p>
          </div>

          {/* Reviews Section */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Customer Reviews</h2>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border-b border-purple-500/30 pb-4 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-white">Gaming Enthusiast {i + 1}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm">Verified Purchase</p>
                  <p className="text-gray-300 mt-2">Great product! Fast delivery and excellent quality.</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
