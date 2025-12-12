"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { authService, orderService, type User as AuthUser, type Order } from "@/lib/auth"
import { Package, ArrowRight, Calendar, DollarSign } from "@/lib/icons"

export default function MyOrders() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser || currentUser.role !== "buyer") {
      router.push("/signin")
      return
    }

    setUser(currentUser)
    const userOrders = orderService.getOrders(currentUser.id)
    setOrders(userOrders.reverse()) // Show latest orders first
    setLoading(false)
  }, [router])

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

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-8">
            My Orders
          </h1>

          {orders.length === 0 ? (
            <div className="bg-gradient-to-br from-purple-900/30 to-black border border-purple-500/30 rounded-xl p-16 text-center">
              <Package className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
              <p className="text-gray-300 text-lg mb-6">No orders yet</p>
              <Link
                href="/"
                className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-6 hover:border-cyan-500/50 transition block group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Order ID</p>
                      <p className="text-white font-bold font-mono">{order.id}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          order.status === "completed"
                            ? "bg-green-500/20 text-green-300"
                            : order.status === "pending"
                              ? "bg-yellow-500/20 text-yellow-300"
                              : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-purple-500/30">
                    <div>
                      <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                        <Package className="w-4 h-4" />
                        Items
                      </p>
                      <p className="text-cyan-400 font-bold">{order.items.length} products</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Amount
                      </p>
                      <p className="text-purple-400 font-bold">${order.total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date
                      </p>
                      <p className="text-white font-bold">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-end justify-end group-hover:translate-x-1 transition">
                      <ArrowRight className="w-5 h-5 text-cyan-400" />
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="flex flex-wrap gap-2">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <img
                        key={idx}
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-lg border border-purple-500/30"
                        title={item.name}
                      />
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-12 h-12 rounded-lg bg-purple-900/50 border border-purple-500/30 flex items-center justify-center text-xs font-bold text-gray-400">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
