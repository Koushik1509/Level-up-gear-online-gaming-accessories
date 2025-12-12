"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navigation from "@/components/navigation"
import { authService, cartService, orderService, type User as AuthUser, type CartItem } from "@/lib/auth"
import { MapPin, CreditCard, Truck, ArrowLeft } from "@/lib/icons"

export default function Checkout() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState<"address" | "payment" | "confirm">("address")
  const router = useRouter()

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    deliveryOption: "standard",
    paymentMethod: "card",
  })

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (!currentUser || currentUser.role !== "buyer") {
      router.push("/signin")
      return
    }

    setUser(currentUser)
    const cartItems = cartService.getCart(currentUser.id)
    if (cartItems.length === 0) {
      router.push("/cart")
      return
    }

    setCart(cartItems)
    setFormData((prev) => ({
      ...prev,
      fullName: currentUser.name,
      email: currentUser.email,
    }))
    setLoading(false)
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePlaceOrder = () => {
    if (!formData.fullName || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      alert("Please fill all address fields")
      return
    }

    if (user && cart.length > 0) {
      const order = orderService.createOrder(user.id, cart)
      cartService.clearCart(user.id)
      router.push(`/orders/${order.id}`)
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = subtotal > 50 ? 0 : 5.99
  const tax = subtotal * 0.1
  const total = subtotal + deliveryFee + tax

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
        <div className="container mx-auto px-4 max-w-6xl">
          <Link href="/cart" className="flex items-center gap-2 text-purple-400 hover:text-purple-300 font-bold mb-8">
            <ArrowLeft className="w-5 h-5" />
            Back to Cart
          </Link>

          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-8">
            Checkout
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step Indicator */}
              <div className="flex gap-4 mb-8">
                <div
                  className={`flex-1 p-4 rounded-lg transition ${
                    step === "address"
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      : "bg-purple-900/30 border border-purple-500/30 text-gray-400"
                  }`}
                >
                  <p className="font-bold">1. Delivery Address</p>
                </div>
                <div
                  className={`flex-1 p-4 rounded-lg transition ${
                    step === "payment"
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      : "bg-purple-900/30 border border-purple-500/30 text-gray-400"
                  }`}
                >
                  <p className="font-bold">2. Payment</p>
                </div>
                <div
                  className={`flex-1 p-4 rounded-lg transition ${
                    step === "confirm"
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      : "bg-purple-900/30 border border-purple-500/30 text-gray-400"
                  }`}
                >
                  <p className="font-bold">3. Confirm</p>
                </div>
              </div>

              {/* Address Form */}
              {step === "address" && (
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8">
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-cyan-400" />
                    Delivery Address
                  </h2>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">Full Name</label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+1 (555) 000-0000"
                          className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm font-bold mb-2">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm font-bold mb-2">Street Address</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Enter your complete address"
                        className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">City</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">State</label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">Pincode</label>
                        <input
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 bg-purple-900/30 border border-purple-500/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    {/* Delivery Options */}
                    <div className="mt-6 pt-6 border-t border-purple-500/30">
                      <p className="text-white font-bold mb-4 flex items-center gap-2">
                        <Truck className="w-5 h-5 text-cyan-400" />
                        Delivery Options
                      </p>
                      <div className="space-y-2">
                        {[
                          { value: "standard", label: "Standard Delivery - 5-7 days - Free" },
                          { value: "express", label: "Express Delivery - 2-3 days - $9.99" },
                          { value: "overnight", label: "Overnight Delivery - Next day - $19.99" },
                        ].map((option) => (
                          <label
                            key={option.value}
                            className="flex items-center gap-3 p-3 border border-purple-500/30 rounded-lg cursor-pointer hover:bg-purple-900/30 transition"
                          >
                            <input
                              type="radio"
                              name="deliveryOption"
                              value={option.value}
                              checked={formData.deliveryOption === option.value}
                              onChange={handleInputChange}
                              className="w-4 h-4"
                            />
                            <span className="text-gray-300">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setStep("payment")}
                      className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}

              {/* Payment Method */}
              {step === "payment" && (
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8">
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <CreditCard className="w-6 h-6 text-cyan-400" />
                    Payment Method
                  </h2>

                  <div className="space-y-3 mb-6">
                    {[
                      { value: "card", label: "Debit/Credit Card", desc: "Visa, Mastercard, Amex" },
                      { value: "upi", label: "UPI", desc: "Google Pay, PhonePe, PayTM" },
                      { value: "wallet", label: "Digital Wallet", desc: "Apple Pay, Samsung Pay" },
                      { value: "netbanking", label: "Net Banking", desc: "Direct from your bank" },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-4 p-4 border-2 border-purple-500/30 rounded-lg cursor-pointer hover:border-purple-500 transition"
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.value}
                          checked={formData.paymentMethod === option.value}
                          onChange={handleInputChange}
                          className="w-5 h-5"
                        />
                        <div className="flex-1">
                          <p className="text-white font-bold">{option.label}</p>
                          <p className="text-gray-400 text-sm">{option.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep("address")}
                      className="flex-1 bg-purple-900/50 border border-purple-500/50 text-white py-3 rounded-lg font-bold hover:border-purple-500 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep("confirm")}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition"
                    >
                      Review Order
                    </button>
                  </div>
                </div>
              )}

              {/* Order Confirmation */}
              {step === "confirm" && (
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/30 rounded-xl p-8">
                  <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>

                  <div className="space-y-4 mb-6 pb-6 border-b border-purple-500/30">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Shipping to</p>
                      <p className="text-white font-bold">
                        {formData.address}, {formData.city} - {formData.pincode}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Payment Method</p>
                      <p className="text-white font-bold capitalize">{formData.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep("payment")}
                      className="flex-1 bg-purple-900/50 border border-purple-500/50 text-white py-3 rounded-lg font-bold hover:border-purple-500 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition"
                    >
                      Place Order
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/50 rounded-xl p-8 h-fit sticky top-20">
              <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6 pb-6 border-b border-purple-500/30">
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-gray-300 text-sm">{item.name}</p>
                      <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-cyan-400 font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6 pb-6 border-b border-purple-500/30">
                <div className="flex justify-between text-gray-300 text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300 text-sm">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? "Free" : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-gray-300 text-sm">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between mb-6">
                <span className="text-xl font-bold text-white">Total</span>
                <span className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  ${total.toFixed(2)}
                </span>
              </div>

              {step === "confirm" && (
                <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-green-400 text-sm">
                  Ready to place order!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
