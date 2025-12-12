"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { authService, cartService, type User as AuthUser, type CartItem } from "@/lib/auth"
import { Trash2, ShoppingCart, ArrowLeft, Plus, Minus } from "@/lib/icons"

export default function Cart() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser) {
      router.push("/signin")
      return
    }
    if (currentUser.role !== "buyer") {
      router.push("/")
      return
    }

    setUser(currentUser)
    setCart(cartService.getCart(currentUser.id))
    setLoading(false)
  }, [router])

  const handleRemove = (productId: number) => {
    if (user) {
      cartService.removeFromCart(user.id, productId)
      setCart(cartService.getCart(user.id))
    }
  }

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (user && newQuantity > 0) {
      const carts = JSON.parse(localStorage.getItem("nexus_carts") || "{}") as Record<string, CartItem[]>
      if (carts[user.id]) {
        const item = carts[user.id].find((i: CartItem) => i.productId === productId)
        if (item) {
          item.quantity = newQuantity
          localStorage.setItem("nexus_carts", JSON.stringify(carts))
          setCart(cartService.getCart(user.id))
        }
      }
    }
  }

  const handleCheckout = () => {
    if (user && cart.length > 0) {
      router.push("/checkout")
    }
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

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
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-purple-400 hover:text-purple-300 font-bold">
              <ArrowLeft className="w-5 h-5" />
              Back to Shopping
            </Link>
          </div>

          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-8">
            Shopping Cart
          </h1>

          {cart.length === 0 ? (
            <div className="bg-gradient-to-br from-purple-900/30 to-black border border-purple-500/30 rounded-xl p-16 text-center">
              <ShoppingCart className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
              <p className="text-gray-300 text-lg mb-6">Your cart is empty</p>
              <Link
                href="/"
                className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/50 rounded-xl p-6 flex gap-6"
                  >
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                      <p className="text-cyan-400 text-sm mb-2">by {item.sellerName}</p>
                      <p className="text-gray-300 text-sm mb-4">${item.price.toFixed(2)} each</p>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                          className="w-8 h-8 bg-purple-900/50 border border-purple-500/50 rounded-lg hover:bg-purple-800 transition flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4 text-white" />
                        </button>
                        <span className="text-white font-bold w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                          className="w-8 h-8 bg-purple-900/50 border border-purple-500/50 rounded-lg hover:bg-purple-800 transition flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => handleRemove(item.productId)}
                        className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold transition"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/50 rounded-xl p-8 h-fit sticky top-20">
                <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6 pb-6 border-b border-purple-500/30">
                  <div className="flex justify-between text-gray-300">
                    <span>Subtotal ({cart.length} items)</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Shipping</span>
                    <span className="text-cyan-400">Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Tax</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>

                <div className="flex justify-between mb-8">
                  <span className="text-xl font-bold text-white">Total</span>
                  <span className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    ${total.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition mb-3"
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={() => router.push("/")}
                  className="w-full bg-purple-900/50 border border-purple-500/50 text-white py-3 rounded-lg font-bold hover:border-purple-500 transition"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
