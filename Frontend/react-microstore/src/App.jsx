import React, { useState, useEffect, useContext, createContext } from 'react';

// --- API Configuration ---
// This is the URL of your C# backend.
// Make sure the port matches the one in your Backend/launchSettings.json
const API_URL = "http://localhost:5200"; // Or whatever port your .NET app runs on

// --- Mock Data (for standalone testing) ---
const MOCK_PRODUCTS = [
    {
        id: 1,
        name: "Classic Leather-Bound Journal",
        description: "A beautiful, handcrafted journal with 200 lined pages. Perfect for writers and artists.",
        price: 29.99,
        imageUrl: "https://placehold.co/600x400/5a4a42/white?text=Classic+Journal"
    },
    {
        id: 2,
        name: "Artisan Fountain Pen",
        description: "A smooth-writing fountain pen with a medium nib, made from reclaimed oak.",
        price: 75.50,
        imageUrl: "https://placehold.co/600x400/333333/white?text=Fountain+Pen"
    },
    {
        id: 3,
        name: "Set of 12 Watercolor Paints",
        description: "Vibrant, professional-grade watercolor paints in a portable tin case.",
        price: 45.00,
        imageUrl: "https://placehold.co/600x400/4a5568/white?text=Watercolors"
    },
    {
        id: 4,
        name: "Canvas Artist's Apron",
        description: "A durable, comfortable canvas apron with multiple pockets for your tools.",
        price: 35.00,
        imageUrl: "https://placehold.co/600x400/8a7967/white?text=Artist+Apron"
    }
];

// --- Cart Context ---
// This will manage our shopping cart state across the entire app.
const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === product.id);
            if (existingItem) {
                // Increase quantity
                return prevCart.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            // Add new item
            return [...prevCart, { ...product, quantity: 1 }];
        });
        setIsCartOpen(true);
    };

    const removeFromCart = (productId) => {
        setCart((prevCart) =>
            prevCart.filter((item) => item.id !== productId)
        );
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            setCart((prevCart) =>
                prevCart.map((item) =>
                    item.id === productId ? { ...item, quantity: newQuantity } : item
                )
            );
        }
    };

    const cartTotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const cartItemCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                isCartOpen,
                setIsCartOpen,
                cartTotal,
                cartItemCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

// Custom hook to easily access cart context
export const useCart = () => useContext(CartContext);

// --- Main App Component (with Routing) ---
export default function App() {
    // We use simple state for routing instead of React Router for a single-file app
    const [page, setPage] = useState('home');
    const [selectedProductId, setSelectedProductId] = useState(null);

    // Function to navigate to different pages
    const navigate = (page, id = null) => {
        setPage(page);
        setSelectedProductId(id);
        window.scrollTo(0, 0); // Scroll to top on page change
    };

    // Main render logic for routing
    const renderPage = () => {
        if (page.startsWith('product/')) {
            return <ProductDetailPage id={selectedProductId} navigate={navigate} />;
        }
        if (page === 'checkout') {
            return <CheckoutPage navigate={navigate} />;
        }
        // Default to home
        return <HomePage navigate={navigate} />;
    };

    return (
        <CartProvider>
            <div className="font-sans text-slate-800 antialiased">
                <Header navigate={navigate} />
                <CartModal navigate={navigate} />
                <main className="pt-20 min-h-screen bg-slate-50">
                    {renderPage()}
                </main>
                <Footer />
            </div>
        </CartProvider>
    );
}

// --- Component: Header ---
export const Header = ({ navigate }) => {
    const { isCartOpen, setIsCartOpen, cartItemCount } = useCart();

    return (
        <header className="fixed top-0 left-0 right-0 h-20 bg-white shadow-md z-50">
            <nav className="container mx-auto px-6 h-full flex justify-between items-center">
                {/* Logo */}
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('home');
                    }}
                    className="text-2xl font-bold font-serif text-slate-900"
                >
                    Artisan's Nook
                </a>

                {/* Cart Button */}
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="relative text-slate-700 hover:text-slate-900 transition-colors"
                    aria-label="Open cart"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                    {cartItemCount > 0 && (
                        <span className="absolute -top-2 -right-3 bg-slate-800 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartItemCount}
                        </span>
                    )}
                </button>
            </nav>
        </header>
    );
};

// --- Component: CartModal ---
export const CartModal = ({ navigate }) => {
    const { isCartOpen, setIsCartOpen, cart, removeFromCart, updateQuantity, cartTotal } = useCart();

    if (!isCartOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 z-[100] flex justify-end"
            onClick={() => setIsCartOpen(false)}
        >
            <div
                className="w-full max-w-md h-full bg-white shadow-xl flex flex-col"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                {/* Modal Header */}
                <div className="p-5 flex justify-between items-center border-b">
                    <h2 className="text-xl font-semibold">Your Cart</h2>
                    <button onClick={() => setIsCartOpen(false)} className="text-slate-500 hover:text-slate-800">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-5">
                    {cart.length === 0 ? (
                        <p className="text-center text-slate-500 mt-10">Your cart is empty.</p>
                    ) : (
                        <ul className="divide-y divide-slate-200">
                            {cart.map((item) => (
                                <li key={item.id} className="py-4 flex">
                                    <img src={item.imageUrl} alt={item.name} className="w-20 h-20 object-cover rounded-md" />
                                    <div className="ml-4 flex-1">
                                        <h3 className="font-semibold text-slate-800">{item.name}</h3>
                                        <p className="text-sm text-slate-500">${item.price.toFixed(2)}</p>
                                        <div className="flex items-center justify-between mt-2">
                                            {/* Quantity Control */}
                                            <div className="flex items-center border rounded-md">
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 text-slate-600 hover:bg-slate-100">-</button>
                                                <span className="px-3 py-1 text-sm">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 text-slate-600 hover:bg-slate-100">+</button>
                                            </div>
                                            {/* Remove Button */}
                                            <button onClick={() => removeFromCart(item.id)} className="text-sm text-red-600 hover:underline">
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Modal Footer */}
                {cart.length > 0 && (
                    <div className="p-5 border-t bg-slate-50">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-lg font-semibold">Subtotal</span>
                            <span className="text-xl font-bold text-slate-900">${cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            onClick={() => {
                                setIsCartOpen(false);
                                navigate('checkout');
                            }}
                            className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-700 transition-colors"
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


// --- Page: HomePage ---
export const HomePage = ({ navigate }) => {
    return (
        <div className="container mx-auto px-6 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-serif text-slate-900 mb-4">Curated Artisan Goods</h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">Discover our collection of handcrafted items, thoughtfully selected for quality and design.</p>
            </div>
            <ProductList navigate={navigate} />
        </div>
    );
};

// --- Component: ProductList ---
export const ProductList = ({ navigate }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Function to fetch products from our C# API
    const fetchProductsFromAPI = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(`${API_URL}/api/products`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setProducts(data);
        } catch (e) {
            setError(e.message);
            console.error("Failed to fetch products:", e);
            // Fallback to mock data on error
            setProducts(MOCK_PRODUCTS);
        } finally {
            setLoading(false);
        }
    };

    // Function to load mock data
    const fetchMockProducts = () => {
        setLoading(true);
        // Simulate API delay
        setTimeout(() => {
            setProducts(MOCK_PRODUCTS);
            setLoading(false);
        }, 500);
    };

    useEffect(() => {
        // --- To use your C# Backend: ---
        // 1. Run your C# API project.
        // 2. Uncomment the line below.
        // 3. Comment out the `fetchMockProducts()` line.

        // fetchProductsFromAPI();
        fetchMockProducts(); // <-- Comment this out to use the real API

    }, []); // Empty array means this runs once on mount

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(3)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
        );
    }

    if (error) {
        return <p className="text-center text-red-500">Error loading products: {error}</p>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
                <ProductCard key={product.id} product={product} navigate={navigate} />
            ))}
        </div>
    );
};

// --- Component: ProductCard ---
export const ProductCard = ({ product, navigate }) => {
    const { addToCart } = useCart();

    return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform duration-300 hover:shadow-xl hover:-translate-y-1">
            {/* Product Image */}
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    navigate('product/', product.id);
                }}
                className="block overflow-hidden"
            >
                <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-64 object-cover"
                />
            </a>

            {/* Product Info */}
            <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-semibold font-serif mb-2">
                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate('product/', product.id);
                        }}
                        className="hover:text-slate-600"
                    >
                        {product.name}
                    </a>
                </h3>
                <p className="text-slate-600 flex-1 mb-4">{product.description.substring(0, 80)}...</p>

                {/* Price and Add to Cart */}
                <div className="flex justify-between items-center mt-auto">
                    <span className="text-2xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
                    <button
                        onClick={() => addToCart(product)}
                        className="bg-slate-900 text-white font-bold py-2 px-5 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Component: ProductCardSkeleton (for loading) ---
export const ProductCardSkeleton = () => {
    return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
            <div className="w-full h-64 bg-slate-200 animate-pulse"></div>
            <div className="p-6">
                <div className="h-6 w-3/4 bg-slate-200 rounded animate-pulse mb-3"></div>
                <div className="h-4 w-full bg-slate-200 rounded animate-pulse mb-2"></div>
                <div className="h-4 w-5/6 bg-slate-200 rounded animate-pulse mb-4"></div>
                <div className="flex justify-between items-center">
                    <div className="h-8 w-1/3 bg-slate-200 rounded animate-pulse"></div>
                    <div className="h-10 w-1/2 bg-slate-200 rounded-lg animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};


// --- Page: ProductDetailPage ---
export const ProductDetailPage = ({ id, navigate }) => {
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Function to fetch a single product from our C# API
    const fetchProductFromAPI = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(`${API_URL}/api/products/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setProduct(data);
        } catch (e) {
            setError(e.message);
            console.error("Failed to fetch product:", e);
            // Fallback to mock data on error
            setProduct(MOCK_PRODUCTS.find(p => p.id === id));
        } finally {
            setLoading(false);
        }
    };

    // Function to load mock data
    const fetchMockProduct = () => {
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

    useEffect(() => {
        // --- To use your C# Backend: ---
        // Uncomment the line below and comment out `fetchMockProduct()`.

        // fetchProductFromAPI();
        fetchMockProduct(); // <-- Comment this out to use the real API

    }, [id]);

    if (loading) {
        return (
            <div className="container mx-auto px-6 py-12">
                <p>Loading product...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="container mx-auto px-6 py-12">
                <p className="text-center text-red-500">Error: {error || "Product not found"}</p>
                <button onClick={() => navigate('home')} className="text-blue-600 hover:underline">
                    &larr; Back to shop
                </button>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-12">
            <button onClick={() => navigate('home')} className="mb-6 text-slate-700 hover:text-slate-900 flex items-center group">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                Back to all products
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                {/* Product Image */}
                <div>
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-auto object-cover rounded-lg shadow-lg border border-slate-200"
                    />
                </div>

                {/* Product Details */}
                <div className="pt-4">
                    <h1 className="text-4xl font-bold font-serif text-slate-900 mb-4">{product.name}</h1>
                    <p className="text-3xl font-bold text-slate-800 mb-6">${product.price.toFixed(2)}</p>
                    <p className="text-lg text-slate-600 leading-relaxed mb-8">{product.description}</p>

                    <button
                        onClick={() => addToCart(product)}
                        className="w-full max-w-sm bg-slate-900 text-white font-bold py-4 px-8 rounded-lg text-lg hover:bg-slate-700 transition-colors"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Page: CheckoutPage ---
export const CheckoutPage = ({ navigate }) => {
    const { cart, cartTotal } = useCart();

    return (
        <div className="container mx-auto px-6 py-12 max-w-4xl">
            <h1 className="text-3xl font-bold font-serif mb-8">Checkout</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Checkout Form */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">Contact & Shipping</h2>
                    <form className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                            <input type="email" id="email" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-slate-500 focus:border-slate-500" />
                        </div>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                            <input type="text" id="name" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-slate-500 focus:border-slate-500" />
                        </div>
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-slate-700">Address</label>
                            <input type="text" id="address" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-slate-500 focus:border-slate-500" />
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label htmlFor="city" className="block text-sm font-medium text-slate-700">City</label>
                                <input type="text" id="city" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-slate-500 focus:border-slate-500" />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="zip" className="block text-sm font-medium text-slate-700">ZIP Code</label>
                                <input type="text" id="zip" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-slate-500 focus:border-slate-500" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            onClick={(e) => {
                                e.preventDefault();
                                alert("Order placed! (This is a demo)");
                                // Here you would call POST /api/orders
                                navigate('home');
                                // You would also clear the cart here
                            }}
                            className="w-full bg-slate-900 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-slate-700 transition-colors mt-6"
                        >
                            Place Order
                        </button>
                    </form>
                </div>

                {/* Order Summary */}
                <div className="bg-white p-6 rounded-lg shadow-lg border border-slate-200 h-fit">
                    <h2 className="text-xl font-semibold mb-4 border-b pb-3">Order Summary</h2>
                    <ul className="divide-y divide-slate-200">
                        {cart.map(item => (
                            <li key={item.id} className="py-3 flex justify-between items-center">
                                <div>
                                    <h3 className="font-semibold">{item.name}</h3>
                                    <p className="text-sm text-slate-500">Quantity: {item.quantity}</p>
                                </div>
                                <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t pt-4 mt-4">
                        <div className="flex justify-between items-center text-lg font-semibold">
                            <span>Total</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Component: Footer ---
export const Footer = () => {
    return (
        <footer className="bg-slate-900 text-slate-300 py-12">
            <div className="container mx-auto px-6 text-center">
                <p>&copy; {new Date().getFullYear()} Artisan's Nook. All rights reserved.</p>
                <p className="text-sm text-slate-400 mt-2">You are welcome</p>
            </div>
        </footer>
    );
};
