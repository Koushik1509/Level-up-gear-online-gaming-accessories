import type { Product } from "@/types"
import { getProducts, addProduct } from "@/lib/product-store"

export async function GET() {
  const products = getProducts()
  return Response.json(products)
}

export async function POST(request: Request) {
  try {
    const body: Omit<Product, "id"> = await request.json()
    console.log("[v0] Creating product with data:", body)

    const newProduct = addProduct(body)
    console.log("[v0] Product created successfully:", newProduct)

    return Response.json(newProduct, { status: 201 })
  } catch (error) {
    console.log("[v0] Error creating product:", error)
    return Response.json({ error: "Failed to create product" }, { status: 500 })
  }
}
