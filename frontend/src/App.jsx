
import { Routes, Route } from "react-router-dom";

import Home from "./Home";
import ProductDetails from "./ProductDetails";
import Cart from "./Cart";
import Login from "./Login";
import Signup from "./Signup";
import Account from "./Account";
import Wishlist from "./Wishlist";
import Checkout from "./Checkout";
import MyOrders from "./MyOrders";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/account" element={<Account />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/myorders" element={<MyOrders />} />
    </Routes>
  );
}

export default App;
