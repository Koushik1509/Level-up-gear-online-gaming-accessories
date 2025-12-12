import type { Product } from "@/types"
import { getProducts, updateProducts } from "@/lib/product-store"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const products = getProducts()
  const product = products.find((p) => p.id === Number.parseInt(id))
  if (!product) {
    return Response.json({ error: "Product not found" }, { status: 404 })
  }
  return Response.json(product)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body: Partial<Product> = await request.json()
  const products = getProducts()
  const index = products.findIndex((p) => p.id === Number.parseInt(id))
  if (index === -1) {
    return Response.json({ error: "Product not found" }, { status: 404 })
  }
  products[index] = { ...products[index], ...body }
  updateProducts(products)
  return Response.json(products[index])
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let products = getProducts()
  products = products.filter((p) => p.id !== Number.parseInt(id))
  updateProducts(products)
  return Response.json({ success: true })
}
