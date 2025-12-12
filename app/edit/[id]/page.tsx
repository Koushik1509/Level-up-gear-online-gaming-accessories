"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { productAPI } from "@/lib/api"
import ProductForm from "@/components/product-form"
import type { Product } from "@/types"
import Navigation from "@/components/navigation"

export default function EditProduct() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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

  const handleSubmit = async (formData: Product) => {
    try {
      if (id) {
        await productAPI.update(Number.parseInt(id), formData)
        alert("Product updated successfully")
        router.push("/")
      }
    } catch (error) {
      alert("Failed to update product")
    }
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product...</p>
          </div>
        </div>
      </>
    )
  }

  if (!product) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <p className="text-gray-600">Product not found</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Edit Product</h1>
          <ProductForm onSubmit={handleSubmit} initialData={product} />
        </div>
      </div>
    </>
  )
}
