import { useParams } from 'react-router-dom'

export default function OrderSuccess() {
  const { orderNo } = useParams<{ orderNo: string }>()
  return (
    <main className="p-8">
      <h1>Order placed</h1>
      <p>Order number: {orderNo}</p>
    </main>
  )
}
