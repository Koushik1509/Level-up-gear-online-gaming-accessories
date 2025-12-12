"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { orderService, type Order } from "@/lib/auth"
import { CheckCircle, Package, Truck, Download } from "@/lib/icons"

export default function OrderConfirmation() {
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [trackingStage, setTrackingStage] = useState(1)

  useEffect(() => {
    const orders = orderService.getAllOrders()
    const foundOrder = orders.find((o) => o.id === params.id)
    setOrder(foundOrder || null)
    if (foundOrder) {
      const hoursSinceOrder = (Date.now() - new Date(foundOrder.createdAt).getTime()) / (1000 * 60 * 60)
      if (hoursSinceOrder > 48) setTrackingStage(4)
      else if (hoursSinceOrder > 24) setTrackingStage(3)
      else if (hoursSinceOrder > 2) setTrackingStage(2)
      else setTrackingStage(1)
    }
    setLoading(false)
  }, [params.id])

  if (loading) return <Navigation />

  if (!order) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black flex items-center justify-center">
          <div className="text-center">
            <p className="text-cyan-400 mb-4">Order not found</p>
            <Link href="/" className="text-purple-400 hover:text-purple-300">
              Back to shopping
            </Link>
          </div>
        </div>
      </>
    )
  }

  const trackingStages = [
    { stage: 1, title: "Order Placed", icon: "✓", time: "Now" },
    { stage: 2, title: "Confirmed", icon: "✓", time: "2-5 hours" },
    { stage: 3, title: "Shipped", icon: "📦", time: "24 hours" },
    { stage: 4, title: "Delivered", icon: "🚚", time: "3-5 days" },
  ]

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-b from-purple-950 via-black to-black py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Success Header */}
          <div className="bg-gradient-to-br from-green-900/50 to-black border border-green-500/50 rounded-2xl p-12 text-center mb-8">
            <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-6" />
            <h1 className="text-4xl font-black text-white mb-4">Order Confirmed!</h1>
            <p className="text-gray-300 mb-2">Thank you for your purchase</p>
            <p className="text-cyan-400 text-lg font-bold">Order ID: {order.id}</p>
          </div>

          {/* Order Tracking */}
          <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/50 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Order Tracking</h2>
            <div className="space-y-4">
              {trackingStages.map((item, idx) => (
                <div key={item.stage} className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                      item.stage <= trackingStage
                        ? "bg-gradient-to-r from-cyan-600 to-cyan-700 text-white"
                        : "bg-purple-900/50 border border-purple-500/30 text-gray-400"
                    }`}
                  >
                    {item.stage <= trackingStage ? "✓" : item.stage}
                  </div>
                  <div className="flex-1">
                    <p className={`font-bold ${item.stage <= trackingStage ? "text-white" : "text-gray-400"}`}>
                      {item.title}
                    </p>
                    <p className="text-sm text-gray-500">{item.time}</p>
                  </div>
                  {idx < trackingStages.length - 1 && (
                    <div
                      className={`w-1 h-8 -ml-8 ${item.stage < trackingStage ? "bg-cyan-600" : "bg-purple-500/30"}`}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Order Details */}
          <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/50 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Package className="w-6 h-6 text-cyan-400" />
              Order Details
            </h2>

            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="text-gray-400 text-sm">by {item.sellerName}</p>
                      <p className="text-cyan-400 text-sm">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-purple-400">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-purple-500/30 space-y-3">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span className="text-cyan-400">FREE</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Tax</span>
                <span>${(order.total * 0.1).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-purple-500/30">
                <span className="font-bold text-white">Total</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  ${(order.total * 1.1).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div className="bg-gradient-to-br from-cyan-900/50 to-black border border-cyan-500/50 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Truck className="w-6 h-6 text-cyan-400" />
              Shipping Information
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm mb-2">Estimated Delivery</p>
                <p className="text-white font-bold">3-5 Business Days</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-2">Tracking Number</p>
                <p className="text-cyan-400 font-mono font-bold">NEXUS-{order.id.substring(0, 8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-2">Order Date</p>
                <p className="text-white font-bold">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/"
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition text-center"
            >
              Continue Shopping
            </Link>
            <button
              onClick={() => window.print()}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-900/50 border border-purple-500/50 text-white py-3 rounded-lg font-bold hover:border-purple-500 transition"
            >
              <Download className="w-5 h-5" />
              Print Receipt
            </button>
          </div>

          <div className="mt-8 p-6 bg-purple-900/30 border border-purple-500/30 rounded-lg text-center">
            <p className="text-gray-400 text-sm">
              A confirmation email has been sent to your registered email address.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
