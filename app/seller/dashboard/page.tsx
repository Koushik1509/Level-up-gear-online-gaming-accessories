"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { authService, type User as AuthUser, orderService, type Order } from "@/lib/auth"
import { productAPI } from "@/lib/api"
import type { Product } from "@/types"
import { Plus, Edit2, Trash2, DollarSign, Package, ShoppingCart, TrendingUp } from "@/lib/icons"

export default function SellerDashboard() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [sellerOrders, setSellerOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products")
  const router = useRouter()

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser) {
      router.push("/signin")
      return
    }
    if (currentUser.role !== "seller") {
      router.push("/")
      return
    }

    setUser(currentUser)
    fetchSellerData(currentUser.id)
  }, [router])

  const fetchSellerData = async (userId: string) => {
    try {
      const data = await productAPI.getAll()
      const sellerProducts = data.filter((p) => p.sellerId === userId)
      setProducts(sellerProducts)

      const allOrders = await orderService.getAllOrders()
      const ordersWithSellerProducts = allOrders.filter((order) => order.items.some((item) => item.sellerId === userId))
      setSellerOrders(ordersWithSellerProducts.reverse())
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number | undefined) => {
    if (!id) return
    if (!window.confirm("Delete this product?")) return

    try {
      await productAPI.delete(id)
      setProducts(products.filter((p) => p.id !== id))
    } catch (error) {
      alert("Failed to delete product")
    }
  }

  if (loading) return <Navigation />

  if (!user) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black flex items-center justify-center">
          <p className="text-cyan-400">Redirecting...</p>
        </div>
      </>
    )
  }

  const totalRevenue = sellerOrders.reduce((sum, order) => {
    const sellerItems = order.items.filter((item) => item.sellerId === user.id)
    return sum + sellerItems.reduce((itemSum, item) => itemSum + item.price * item.quantity, 0)
  }, 0)

  const totalOrders = sellerOrders.length
  const totalSales = sellerOrders.reduce((sum, order) => {
    const sellerItems = order.items.filter((item) => item.sellerId === user.id)
    return sum + sellerItems.reduce((itemSum, item) => itemSum + item.quantity, 0)
  }, 0)

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Seller Dashboard
            </h1>
            <Link
              href="/seller/create-product"
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition"
            >
              <Plus className="w-5 h-5" />
              Add Product
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-cyan-900/50 to-black border border-cyan-500/50 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <Package className="w-10 h-10 text-cyan-400" />
                <div>
                  <p className="text-gray-400 text-sm">Total Products</p>
                  <p className="text-3xl font-black text-cyan-400">{products.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/50 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <ShoppingCart className="w-10 h-10 text-purple-400" />
                <div>
                  <p className="text-gray-400 text-sm">Total Orders</p>
                  <p className="text-3xl font-black text-purple-400">{totalOrders}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-pink-900/50 to-black border border-pink-500/50 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <TrendingUp className="w-10 h-10 text-pink-400" />
                <div>
                  <p className="text-gray-400 text-sm">Total Sales</p>
                  <p className="text-3xl font-black text-pink-400">{totalSales}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/50 to-black border border-green-500/50 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <DollarSign className="w-10 h-10 text-green-400" />
                <div>
                  <p className="text-gray-400 text-sm">Total Revenue</p>
                  <p className="text-3xl font-black text-green-400">${totalRevenue.toFixed(0)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-4 mb-8 border-b border-purple-500/30">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-6 py-4 font-bold transition ${
                activeTab === "products"
                  ? "text-cyan-400 border-b-2 border-cyan-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              Products
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-6 py-4 font-bold transition ${
                activeTab === "orders"
                  ? "text-cyan-400 border-b-2 border-cyan-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              Orders ({totalOrders})
            </button>
          </div>

          {activeTab === "products" && (
            <div className="bg-gradient-to-br from-purple-950/40 to-purple-950/20 border border-purple-500/30 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-purple-500/30 bg-purple-950/50">
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-300">Product</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-300">Price</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-300">Stock</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-300">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b border-purple-500/20 hover:bg-purple-950/30 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image || "/placeholder.svg"}
                              alt={product.name}
                              className="w-12 h-12 object-cover rounded-lg"
                            />
                            <div>
                              <p className="font-bold text-white">{product.name}</p>
                              <p className="text-xs text-gray-400">{product.description?.substring(0, 40)}...</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-cyan-400">${product.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              product.stock > 0 ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {product.stock} items
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300">{product.category}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <Link
                              href={`/seller/edit/${product.id}`}
                              className="flex items-center gap-1 bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-1 rounded text-xs font-bold transition"
                            >
                              <Edit2 className="w-3 h-3" />
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-bold transition"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {products.length === 0 && (
                <div className="p-12 text-center">
                  <Package className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
                  <p className="text-gray-300 mb-4">No products yet</p>
                  <Link
                    href="/seller/create-product"
                    className="inline-block bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition"
                  >
                    Create Your First Product
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Seller Orders Section */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              {sellerOrders.length === 0 ? (
                <div className="bg-gradient-to-br from-purple-950/30 to-black border border-purple-500/30 rounded-xl p-16 text-center">
                  <ShoppingCart className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
                  <p className="text-gray-300 text-lg">No orders yet</p>
                </div>
              ) : (
                sellerOrders.map((order) => {
                  const sellerItems = order.items.filter((item) => item.sellerId === user.id)
                  const orderTotal = sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

                  return (
                    <div
                      key={order.id}
                      className="bg-gradient-to-br from-purple-950/40 to-purple-950/20 border border-purple-500/30 rounded-xl p-6"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-gray-400 text-sm">Order ID</p>
                          <p className="text-white font-bold font-mono">{order.id}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            ${orderTotal.toFixed(2)}
                          </p>
                          <p className="text-gray-400 text-sm">{sellerItems.length} items</p>
                        </div>
                      </div>

                      <div className="mb-4 pb-4 border-b border-purple-500/30">
                        {sellerItems.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between py-2">
                            <span className="text-gray-300">{item.name}</span>
                            <span className="text-cyan-400 font-bold">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-gray-400 text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            order.status === "completed"
                              ? "bg-green-500/20 text-green-300"
                              : "bg-yellow-500/20 text-yellow-300"
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
