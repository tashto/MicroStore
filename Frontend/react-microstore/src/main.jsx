// --- Standard React Imports (Restored) ---
import React, { useState, useEffect, createContext, useContext } from 'react';
import ReactDOM from 'react-dom/client';

/*
NOTE: To connect to your C# backend:
1. Run your C# API project (dotnet run).
2. Find its URL (e.g., http://localhost:5200).
3. Change the API_URL variable below to match.
4. Uncomment the 'fetchProductsFromAPI' / 'fetchProductFromAPI' functions.
5. Comment out the 'fetchMockProducts' / 'fetchMockProduct' functions.
*/
const API_URL = "http://localhost:5200"; // <-- CHANGE THIS

// --- Mock Data (Remove this when connected) ---
const MOCK_PRODUCTS = [
  { id: 1, name: 'Vintage Vinyl Record', description: 'A classic 12-inch vinyl record featuring timeless hits. Perfect for collectors.', price: 24.99, imageUrl: 'https://placehold.co/600x600/333333/FFFFFF?text=Vinyl' },
  { id: 2, name: 'Artisan Coffee Beans', description: 'Single-origin, medium-roast coffee beans. Sourced ethically. 1lb bag.', price: 18.99, imageUrl: 'https://placehold.co/600x600/8B4513/FFFFFF?text=Coffee' },
  { id: 3, name: 'Handmade Leather Journal', description: 'A beautiful, handcrafted leather journal with 200 unlined pages.', price: 45.00, imageUrl: 'https://placehold.co/600x600/5D4037/FFFFFF?text=Journal' },
  { id: 4, name: 'Modern Desk Lamp', description: 'A sleek, minimalist LED desk lamp with adjustable brightness. USB-C powered.', price: 59.99, imageUrl: 'https://placehold.co/600x600/78909C/FFFFFF?text=Lamp' },
  { id: 5, name: 'Bonsai Tree Kit', description: 'Everything you need to grow your own Japanese Juniper bonsai tree.', price: 34.50, imageUrl: 'https://placehold.co/600x600/2E7D32/FFFFFF?text=Bonsai' },
  { id: 6, name: 'Gourmet Chocolate Box', description: 'A box of 12 assorted dark and milk chocolate truffles.', price: 29.99, imageUrl: 'https://placehold.co/600x600/4E342E/FFFFFF?text=Chocolate' },
];

// --- Cart State Management (using Context) ---
const CartContext = createContext();

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        // Increase quantity
        return prevItems.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      // Add new item
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === productId);
      if (existingItem.quantity === 1) {
        // Remove item completely
        return prevItems.filter(item => item.id !== productId);
      }
      // Decrease quantity
      return prevItems.map(item =>
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
}

const useCart = () => useContext(CartContext);

// --- Main App Component (Routing) ---
function App() {
  const [page, setPage] = useState('products');
  const [selectedProductId, setSelectedProductId] = useState(null);

  const navigateTo = (pageName, productId = null) => {
    setSelectedProductId(productId);
    setPage(pageName);
    window.scrollTo(0, 0); // Scroll to top on page change
  };

  return (
    <CartProvider>
      <div className="bg-gray-100 min-h-screen text-gray-800">
        <Header navigateTo={navigateTo} />
        <main className="container mx-auto p-4 md:p-8">
          {page === 'products' && <ProductList navigateTo={navigateTo} />}
          {page === 'productDetail' && <ProductDetailPage productId={selectedProductId} navigateTo={navigateTo} />}
          {page === 'cart' && <CartPage navigateTo={navigateTo} />}
          {page === 'checkout' && <CheckoutPage navigateTo={navigateTo} />}
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}

// --- Components ---

function Header({ navigateTo }) {
  const { cartCount } = useCart();
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
        <div
          className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors"
          onClick={() => navigateTo('products')}
        >
          MicroStore
        </div>
        <button
          onClick={() => navigateTo('cart')}
          className="relative px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 ease-in-out transform hover:scale-105"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Cart
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
              {cartCount}
            </span>
          )}
        </button>
      </nav>
    </header>
  );
}

function ProductList({ navigateTo }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // --- Mock Data Fetch ---
    fetchMockProducts();

    // --- Real API Fetch (uncomment this) ---
    // fetchProductsFromAPI();
  }, []);

  const fetchMockProducts = () => {
    setLoading(true);
    setTimeout(() => { // Simulate network delay
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
    }, 500);
  };

  const fetchProductsFromAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/products`);
      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Our Products</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map(product => (
          <ProductCard key={product.id} product={product} navigateTo={navigateTo} />
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product, navigateTo }) {
  const { addToCart } = useCart();

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-1">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="w-full h-64 object-cover cursor-pointer"
        onClick={() => navigateTo('productDetail', product.id)}
        onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x600/CCCCCC/FFFFFF?text=Image+Not+Found`; }}
      />
      <div className="p-6">
        <h2
          className="text-2xl font-bold mb-2 cursor-pointer hover:text-indigo-600"
          onClick={() => navigateTo('productDetail', product.id)}
        >
          {product.name}
        </h2>
        <p className="text-gray-600 mb-4 h-20 overflow-hidden">{product.description}</p>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
          <button
            onClick={() => addToCart(product)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductDetailPage({ productId, navigateTo }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    // --- Mock Data Fetch ---
    fetchMockProduct(productId);

    // --- Real API Fetch (uncomment this) ---
    // fetchProductFromAPI(productId);
  }, [productId]);

  const fetchMockProduct = (id) => {
    setLoading(true);
    setTimeout(() => {
      const foundProduct = MOCK_PRODUCTS.find(p => p.id === id);
      if (foundProduct) {
        setProduct(foundProduct);
      } else {
        setError("Product not found.");
      }
      setLoading(false);
    }, 500);
  };

  const fetchProductFromAPI = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/products/${id}`);
      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }
      const data = await response.json();
      setProduct(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching product:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!product) return null;

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
      <button
        onClick={() => navigateTo('products')}
        className="mb-6 text-indigo-600 font-semibold hover:underline"
      >
        &larr; Back to Products
      </button>
      <div className="md:flex md:space-x-8">
        <div className="md:w-1/2">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-auto object-cover rounded-lg shadow-md"
            onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x600/CCCCCC/FFFFFF?text=Image+Not+Found`; }}
          />
        </div>
        <div className="md:w-1/2 mt-6 md:mt-0">
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <span className="text-4xl font-bold text-gray-900 mb-6 block">${product.price.toFixed(2)}</span>
          <p className="text-gray-700 text-lg mb-8">{product.description}</p>
          <button
            onClick={() => addToCart(product)}
            className="w-full px-6 py-3 bg-indigo-600 text-white text-lg rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

function CartPage({ navigateTo }) {
  const { cartItems, addToCart, removeFromCart, cartTotal } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-xl p-8 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <button
          onClick={() => navigateTo('products')}
          className="px-6 py-3 bg-indigo-600 text-white text-lg rounded-lg font-semibold hover:bg-indigo-700 transition-all"
        >
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Your Cart</h1>
      <div className="space-y-6">
        {cartItems.map(item => (
          <div key={item.id} className="flex items-center space-x-4 border-b pb-4">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-24 h-24 object-cover rounded-lg"
              onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/100x100/CCCCCC/FFFFFF?text=Image`; }}
            />
            <div className="flex-grow">
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <span className="text-lg text-gray-800">${item.price.toFixed(2)}</span>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold">-</button>
              <span className="text-xl w-8 text-center">{item.quantity}</span>
              <button onClick={() => addToCart(item)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold">+</button>
            </div>
            <span className="text-xl font-semibold w-24 text-right">
              ${(item.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-end items-center">
        <span className="text-2xl font-bold">Total:</span>
        <span className="text-3xl font-bold text-gray-900 ml-4">${cartTotal.toFixed(2)}</span>
      </div>
      <div className="mt-8 flex justify-between">
        <button
          onClick={() => navigateTo('products')}
          className="text-indigo-600 font-semibold hover:underline"
        >
          &larr; Continue Shopping
        </button>
        <button
          onClick={() => navigateTo('checkout')}
          className="px-8 py-3 bg-green-600 text-white text-lg rounded-lg font-semibold hover:bg-green-700 transition-all"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

function CheckoutPage({ navigateTo }) {
  // This is a dummy checkout page.
  // In a real app, you'd have a form and POST to /api/orders

  const { cartTotal, cartItems } = useCart();

  const handleCheckout = (e) => {
    e.preventDefault();
    // In a real app, you would:
    // 1. Collect form data (name, address, credit card)
    // 2. Send `cartItems` and form data to `POST /api/orders`
    // 3. On success, clear the cart and navigate to a "Thank You" page
    // 4. For now, we'll just simulate it.
    console.log("Submitting Order:", cartItems);
    alert("Thank you for your order! (This is a simulation)");
    // In a real app, you'd clear the cart here.
    navigateTo('products');
  };

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleCheckout} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
          <input type="text" id="name" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
          <input type="email" id="email" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
          <input type="text" id="address" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        </div>

        <div className="border-t pt-6">
          <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>
          <div className="space-y-2">
            {cartItems.map(item => (
              <div key={item.id} className="flex justify-between">
                <span>{item.name} x {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-2xl font-bold mt-4 border-t pt-4">
            <span>Total</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full px-8 py-3 bg-green-600 text-white text-lg rounded-lg font-semibold hover:bg-green-700 transition-all"
        >
          Place Order (Simulated)
        </button>
      </form>
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 mt-16 py-8">
      <div className="container mx-auto px-8 text-center">
        <p>&copy; {new Date().getFullYear()} MicroStore. All rights reserved.</p>
        <p className="text-sm text-gray-400 mt-1">You are welcome </p>
      </div>
    </footer>
  );
}

// --- Utility Components ---

function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
    </div>
  );
}

function ErrorMessage({ message }) {
  return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg max-w-2xl mx-auto text-center">
      <strong className="font-bold">Error:</strong>
      <span className="block sm:inline ml-2">{message}</span>
    </div>
  );
}


// --- This is the entry point that starts the app ---
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

