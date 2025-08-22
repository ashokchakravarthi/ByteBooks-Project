import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import Home from './pages/Home.jsx';
import Search from './pages/Search';
import BookDetails from './pages/BookDetails';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Library from './pages/Library';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import AdminShell from './components/admin/AdminShell.jsx';
import BooksAdmin from './pages/admin/BooksAdmin.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import OrdersAdmin from './pages/admin/OrdersAdmin.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

const Page = ({children}) => (
  <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} transition={{duration:0.25}}>
    {children}
  </motion.div>
);

export default function App(){

   useEffect(() => {
    document.title = "Online Bookstore";
  }, []);
  return (
    <BrowserRouter>
      <AppShell>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Page><Home/></Page>} />
            <Route path="/search" element={<Page><Search/></Page>} />
            <Route path="/books/:id" element={<Page><BookDetails/></Page>} />
            <Route path="/cart" element={<Page><Cart/></Page>} />
            <Route path="/wishlist" element={<ProtectedRoute><Page><Wishlist/></Page></ProtectedRoute>} />
            <Route path="/library" element={<ProtectedRoute><Page><Library/></Page></ProtectedRoute>} />
            <Route path="/login" element={<Page><Login/></Page>} />
            <Route path="/register" element={<Page><Register/></Page>} />
            <Route path="/payment-success" element={<Page><PaymentSuccess/></Page>} />

            <Route path="/admin/*" element={<AdminRoute><AdminShell/></AdminRoute>}>
                 <Route index element={<AdminDashboard/>} />
                <Route path="books" element={<BooksAdmin/>} />
                <Route path="users" element={<AdminUsers/>} />
                  <Route path="orders" element={<OrdersAdmin/>} />
            </Route>

           
          </Routes>

     
        </AnimatePresence>
      </AppShell>
    </BrowserRouter>
  );
}