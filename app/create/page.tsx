"use client"

import { useRouter } from "next/navigation"
import { productAPI } from "@/lib/api"
import ProductForm from "@/components/product-form"
import type { Product } from "@/types"
import Navigation from "@/components/navigation"

export default function CreateProduct() {
  const router = useRouter()

  const handleSubmit = async (formData: Product) => {
    try {
      const newProduct = {
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      }
      await productAPI.create(newProduct)
      alert("Product created successfully")
      router.push("/")
    } catch (error) {
      alert("Failed to create product")
    }
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Add New Product</h1>
          <ProductForm onSubmit={handleSubmit} />
        </div>
      </div>
    </>
  )
}
