import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import ConnectionBanner from './components/ConnectionBanner'
import Home from './pages/Home'
import MenuPage from './pages/MenuPage'
import ItemDetail from './pages/ItemDetail'
import CartPage from './pages/CartPage'
import Checkout from './pages/Checkout'
import OrderStatus from './pages/OrderStatus'
import ServiceRequestPage from './pages/ServiceRequest'
import InvalidTable from './pages/InvalidTable'
import QRCodes from './pages/QRCodes'
import AdminLogin from './pages/admin/Login'
import AdminDashboard from './pages/admin/Dashboard'

export default function App() {
  return (
    <>
      <ConnectionBanner />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/item/:id" element={<ItemDetail />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:orderId" element={<OrderStatus />} />
        <Route path="/service" element={<ServiceRequestPage />} />
        <Route path="/invalid-table" element={<InvalidTable />} />
        <Route path="/qr" element={<QRCodes />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </>
  )
}
