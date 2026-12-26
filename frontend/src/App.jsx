
import { Routes, Route } from "react-router-dom";

import Home from "./Home";
import ProductDetails from "./ProductDetails";
import Cart from "./Cart";
import Login from "./Login";
import Signup from "./Signup";
import Account from "./Account";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/account" element={<Account />} />
    </Routes>
  );
}

export default App;
