
import { useState, useEffect } from "react";
import "./mainorder.css";
import donmacLogo from "../../assets/donmac/images-removebg-preview 1.png";
import { load, save, remove, slug } from "../storage.js";
import darkoPhoto from "../../assets/figma/donmac-iced-don-darko-cutout.png";
import macchiatoPhoto from "../../assets/figma/donmac-iced-caramel-macchiato-cutout.png";
import iceCoffeeIcon from "../../assets/figma/icons/icons8-ice-coffee-96.png";
import iceTeaIcon from "../../assets/figma/icons/icons8-ice-tea-96.png";
import coffeeIcon from "../../assets/figma/icons/icons8-coffee-64.png";
import cakeIcon from "../../assets/figma/icons/icons8-cake-96.png";

import piceddonvanilla from "../../assets/products/iced-don-vanilla.png";
import picedspanishlatte from "../../assets/products/iced-spanish-latte.png";
import picedhazelnutcraze from "../../assets/products/iced-hazelnut-craze.png";
import picedmochacloud from "../../assets/products/iced-mocha-cloud.png";
import picedsaltedcaramel from "../../assets/products/iced-salted-caramel.png";
import picedokinawacoffee from "../../assets/products/iced-okinawa-coffee.png";
import picedespressojelly from "../../assets/products/iced-espresso-jelly.png";
import picedblackforestcoffee from "../../assets/products/iced-black-forest-coffee.png";
import picedvanillacoldfoam from "../../assets/products/iced-vanilla-cold-foam.png";
import picedmatchagreentea from "../../assets/products/iced-matcha-green-tea.png";
import picedwintermelontea from "../../assets/products/iced-wintermelon-tea.png";
import picedstrawberrymilk from "../../assets/products/iced-strawberry-milk.png";
import picedtarocloud from "../../assets/products/iced-taro-cloud.png";
import picedcookiescream from "../../assets/products/iced-cookies-and-cream.png";
import picedmangosparkle from "../../assets/products/iced-mango-sparkle.png";
import photdondarko from "../../assets/products/hot-don-darko.png";
import photcaramelmacchiato from "../../assets/products/hot-caramel-macchiato.png";
import photcreamycappuccino from "../../assets/products/hot-creamy-cappuccino.png";
import photspanishlatte from "../../assets/products/hot-spanish-latte.png";
import photmatchalatte from "../../assets/products/hot-matcha-latte.png";
import photcocoafudge from "../../assets/products/hot-cocoa-fudge.png";
import pcarameldonutdrop from "../../assets/products/caramel-donut-drop.png";
import pchocofudgebrownie from "../../assets/products/choco-fudge-brownie.png";
import pclassiccinnamonroll from "../../assets/products/classic-cinnamon-roll.png";
import pbuttercroissant from "../../assets/products/butter-croissant.png";
import pcheesyensaymada from "../../assets/products/cheesy-ensaymada.png";
import predvelvetcrinklecookie from "../../assets/products/red-velvet-crinkle-cookie.png";

const categoryIcons = {
    "Iced Coffee": iceCoffeeIcon,
    "Non-Coffee": iceTeaIcon,
    "Hot Drinks": coffeeIcon,
    Pastries: cakeIcon,
};

// Photo if the product has one, else its category icon; emoji only if neither exists.
function ProductImg({ product }) {
    const src = product.photo || categoryIcons[product.category];
    return src ? <img src={src} alt="" className={product.photo ? "product-img" : "product-img placeholder"} /> : product.image;
}

const products = [
    // Iced Coffee
    { id: 1, name: "Iced Don Darko", price: 39, points: 2, category: "Iced Coffee", image: "☕", photo: darkoPhoto },
    { id: 2, name: "Iced Caramel Macchiato", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: macchiatoPhoto },
    { id: 3, name: "Iced Don Vanilla", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: piceddonvanilla },
    { id: 4, name: "Iced Spanish Latte", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedspanishlatte },
    { id: 5, name: "Iced Hazelnut Craze", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedhazelnutcraze },
    { id: 6, name: "Iced Mocha Cloud", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedmochacloud },
    { id: 7, name: "Iced Salted Caramel", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedsaltedcaramel },
    { id: 8, name: "Iced White Don", price: 39, points: 1, category: "Iced Coffee", image: "🥤" },
    { id: 9, name: "Iced Okinawa Coffee", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedokinawacoffee },
    { id: 10, name: "Iced Espresso Jelly", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedespressojelly },
    { id: 11, name: "Iced Black Forest Coffee", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedblackforestcoffee },
    { id: 12, name: "Iced Vanilla Cold Foam", price: 39, points: 1, category: "Iced Coffee", image: "🥤", photo: picedvanillacoldfoam },

    // Non-Coffee
    { id: 13, name: "Iced Matcha Green Tea", price: 39, points: 1, category: "Non-Coffee", image: "🍵", photo: picedmatchagreentea },
    { id: 14, name: "Iced Wintermelon Tea", price: 39, points: 1, category: "Non-Coffee", image: "🥤", photo: picedwintermelontea },
    { id: 15, name: "Iced Strawberry Milk", price: 39, points: 1, category: "Non-Coffee", image: "🥤", photo: picedstrawberrymilk },
    { id: 16, name: "Iced Taro Cloud", price: 39, points: 1, category: "Non-Coffee", image: "🥤", photo: picedtarocloud },
    { id: 17, name: "Iced Cookies & Cream", price: 39, points: 1, category: "Non-Coffee", image: "🥤", photo: picedcookiescream },
    { id: 18, name: "Iced Mango Sparkle", price: 39, points: 1, category: "Non-Coffee", image: "🥤", photo: picedmangosparkle },

    // Hot Drinks
    { id: 19, name: "Hot Don Darko", price: 39, points: 1, category: "Hot Drinks", image: "☕", photo: photdondarko },
    { id: 20, name: "Hot Caramel Macchiato", price: 39, points: 1, category: "Hot Drinks", image: "☕", photo: photcaramelmacchiato },
    { id: 21, name: "Hot Creamy Cappuccino", price: 39, points: 1, category: "Hot Drinks", image: "☕", photo: photcreamycappuccino },
    { id: 22, name: "Hot Spanish Latte", price: 39, points: 1, category: "Hot Drinks", image: "☕", photo: photspanishlatte },
    { id: 23, name: "Hot Matcha Latte", price: 39, points: 1, category: "Hot Drinks", image: "🍵", photo: photmatchalatte },
    { id: 24, name: "Hot Cocoa Fudge", price: 39, points: 1, category: "Hot Drinks", image: "☕", photo: photcocoafudge },

    // Pastries
    { id: 25, name: "Caramel Donut Drop", price: 39, points: 1, category: "Pastries", image: "🍩", photo: pcarameldonutdrop },
    { id: 26, name: "Choco Fudge Brownie", price: 39, points: 1, category: "Pastries", image: "🍫", photo: pchocofudgebrownie },
    { id: 27, name: "Classic Cinnamon Roll", price: 39, points: 1, category: "Pastries", image: "🥐", photo: pclassiccinnamonroll },
    { id: 28, name: "Butter Croissant", price: 39, points: 1, category: "Pastries", image: "🥐", photo: pbuttercroissant },
    { id: 29, name: "Cheesy Ensaymada", price: 39, points: 1, category: "Pastries", image: "🍞", photo: pcheesyensaymada },
    { id: 30, name: "Red Velvet Crinkle Cookie", price: 39, points: 1, category: "Pastries", image: "🍪", photo: predvelvetcrinklecookie },
];

const categories = [
    { name: "Iced Coffee", icon: categoryIcons["Iced Coffee"] },
    { name: "Non-Coffee", icon: categoryIcons["Non-Coffee"] },
    { name: "Hot Drinks", icon: categoryIcons["Hot Drinks"] },
    { name: "Pastries", icon: categoryIcons["Pastries"] },
];

const sizePrices = {
    Small: 0,
    Medium: 5,
    Large: 10,
};

function MainOrder({ onCheckout, onWallet }) {
    const [selectedCategory, setSelectedCategory] = useState("Iced Coffee");
    const [cart, setCart] = useState(() => load("cart", []));
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(0);

    // Product customization
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedSize, setSelectedSize] = useState("Small");
    const [modalQuantity, setModalQuantity] = useState(1);

    // Order confirmation
    const [confirmation, setConfirmation] = useState(null);

    const currentPrice = selectedProduct
        ? selectedProduct.price + sizePrices[selectedSize]
        : 0;

    // Filter products
    const filteredProducts = products.filter((product) => {
        return (
            product.category === selectedCategory &&
            product.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    // Display six products per page
    const displayedProducts = filteredProducts.slice(
        page * 6,
        page * 6 + 6
    );

    // Open customization modal
    const handleProductClick = (product) => {
        setSelectedProduct(product);
        setSelectedSize("Small");
        setModalQuantity(1);
    };

    // Add product to cart
    const handleAddToOrder = () => {
        if (!selectedProduct) return;

        // Same product and size will have the same cart key
        const cartKey = `${selectedProduct.id}-${selectedSize}`;

        const newCartItem = {
            ...selectedProduct,
            cartKey: cartKey,
            size: selectedSize,
            price: currentPrice,
            quantity: modalQuantity,
        };

        setCart((previousCart) => {
            const existingItem = previousCart.some(
                (item) => item.cartKey === cartKey
            );

            if (existingItem) {
                // Increase quantity if product already exists
                return previousCart.map((item) =>
                    item.cartKey === cartKey
                        ? {
                            ...item,
                            quantity: item.quantity + modalQuantity,
                        }
                        : item
                );
            }

            // Add a new row if product and size do not exist
            return [...previousCart, newCartItem];
        });

        // Show confirmation modal
        setConfirmation({
            product: selectedProduct,
            message: `${modalQuantity}x ${selectedSize} ${selectedProduct.name} successfully added to your order!`,
        });

        setSelectedProduct(null);
    };

    // Keep the cart across screens
    useEffect(() => {
        save("cart", cart);
    }, [cart]);

    // Automatically close confirmation after 2.5 seconds
    useEffect(() => {
        if (!confirmation) return;

        const timer = setTimeout(() => {
            setConfirmation(null);
        }, 2500);

        return () => clearTimeout(timer);
    }, [confirmation]);

    // Change cart quantity
    const changeQuantity = (cartKey, amount) => {
        setCart((previousCart) =>
            previousCart
                .map((item) =>
                    item.cartKey === cartKey
                        ? {
                            ...item,
                            quantity: item.quantity + amount,
                        }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    // Cart calculations
    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const totalPoints = cart.reduce(
        (total, item) => total + item.points * item.quantity,
        0
    );

    // Change category
    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        setPage(0);
        setSearchTerm("");
    };

    // Cancel order
    const handleCancelOrder = () => {
        if (window.confirm("Are you sure you want to cancel your order?")) {
            setCart([]);
            remove("cart");
            setSelectedProduct(null);
            setConfirmation(null);
            setSelectedCategory("Iced Coffee");
            setSearchTerm("");
            setPage(0);
        }
    };

    return (
        <div className="order-page">

            {/* Order Confirmation Modal */}
            {confirmation && (
                <div
                    className="confirmation-overlay"
                    onClick={() => setConfirmation(null)}
                >
                    <div
                        className="confirmation-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="confirmation-image">
                            <ProductImg product={confirmation.product} />
                        </div>

                        <h2>Added to Order!</h2>

                        <p>{confirmation.message}</p>

                        <button
                            id="btn-confirmation-ok"
                            className="confirmation-button"
                            onClick={() => setConfirmation(null)}
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="order-header">
                <div className="brand">
                    <img src={donmacLogo} alt="Don Macchiatos Logo" />
                    <h1>DON MACCHIATOS</h1>
                </div>

                <button id="btn-wallet" className="wallet" onClick={onWallet}>
                    <span className="wallet-icon">₱</span>
                    <span>Wallet &<br />Reward</span>
                </button>
            </header>

            {/* Main Content */}
            <main className="order-content">

                {/* Categories */}
                <aside className="category-sidebar">
                    {categories.map((category) => (
                        <button
                            key={category.name}
                            id={`btn-category-${slug(category.name)}`}
                            className={`category-button ${
                                selectedCategory === category.name ? "active" : ""
                            }`}
                            onClick={() => handleCategoryChange(category.name)}
                        >
                            <span className="category-icon">
                                <img src={category.icon} alt="" className="product-img" />
                            </span>

                            <span>{category.name}</span>
                        </button>
                    ))}
                </aside>

                {/* Product Section */}
                <section className="product-section">

                    <div className="product-navigation">
                        <button
                            id="btn-page-prev"
                            onClick={() =>
                                setPage((previous) => Math.max(0, previous - 1))
                            }
                            disabled={page === 0}
                        >
                            ←
                        </button>

                        <button
                            id="btn-page-next"
                            onClick={() =>
                                setPage((previous) =>
                                    Math.min(
                                        Math.max(0, Math.ceil(filteredProducts.length / 6) - 1),
                                        previous + 1
                                    )
                                )
                            }
                            disabled={
                                page >= Math.ceil(filteredProducts.length / 6) - 1
                            }
                        >
                            →
                        </button>
                    </div>

                    <div className="product-grid">
                        {displayedProducts.length > 0 ? (
                            displayedProducts.map((product) => (
                                <button
                                    className="product-card"
                                    key={product.id}
                                    id={`btn-product-${product.id}`}
                                    onClick={() => handleProductClick(product)}
                                >
                                    <span className="product-image">
                                        <ProductImg product={product} />
                                    </span>

                                    <h3>{product.name}</h3>

                                    <p>₱{product.price.toFixed(2)}</p>
                                </button>
                            ))
                        ) : (
                            <p className="no-products">
                                No products found.
                            </p>
                        )}
                    </div>

                </section>

                {/* Cart Section */}
                <aside className="cart-section">

                    <div className="search-box">
                        <input
                            id="input-search"
                            className="search-input"
                            type="text"
                            placeholder="⌕ Search"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPage(0);
                            }}
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                id="btn-search-clear"
                                className="search-clear"
                                aria-label="Clear search"
                                onClick={() => { setSearchTerm(""); setPage(0); }}
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <div className="cart-receipt">

                        <h2>Your Order</h2>

                        <p className="item-count">
                            ({totalItems} items)
                        </p>

                        <hr />

                        {cart.length === 0 ? (
                            <p className="empty-cart">
                                Your cart is empty.
                                <br />
                                Select a product to get started.
                            </p>
                        ) : (
                            <div className="cart-items">

                                {cart.map((item) => (
                                    <div
                                        className="cart-item"
                                        key={item.cartKey}
                                    >
                                        <span className="cart-item-image">
                                            <ProductImg product={products.find((p) => p.id === item.id) || item} />
                                        </span>

                                        <div className="cart-item-details">

                                            <h3>{item.name}</h3>

                                            <p>Size - {item.size}</p>

                                            <p>
                                                Points - {item.points * item.quantity}
                                            </p>

                                            <p>
                                                Price - ₱
                                                {(item.price * item.quantity).toFixed(2)}
                                            </p>

                                            <div className="quantity-controls">

                                                <button
                                                    id={`btn-cart-add-${item.cartKey}`}
                                                    aria-label={`Add one ${item.name}`}
                                                    onClick={() =>
                                                        changeQuantity(item.cartKey, 1)
                                                    }
                                                >
                                                    +
                                                </button>

                                                <strong>{item.quantity}</strong>

                                                <button
                                                    id={`btn-cart-remove-${item.cartKey}`}
                                                    aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Remove one ${item.name}`}
                                                    onClick={() =>
                                                        changeQuantity(item.cartKey, -1)
                                                    }
                                                >
                                                    -
                                                </button>

                                            </div>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                        <div className="cart-summary">
                            <hr />

                            <p>
                                Subtotal - ₱{subtotal.toFixed(2)}
                            </p>

                            <hr />

                            <p>Total Points - {totalPoints}</p>

                            <h2>
                                Total - ₱{subtotal.toFixed(2)}
                            </h2>
                        </div>

                    </div>

                    <button
                        id="btn-checkout"
                        className="checkout-button"
                        disabled={cart.length === 0}
                        onClick={onCheckout}
                    >
                        PROCEED TO<br />CHECKOUT →
                    </button>

                    <button
                        id="btn-cancel-order"
                        className="cancel-button"
                        disabled={cart.length === 0}
                        onClick={handleCancelOrder}
                    >
                        X CANCEL ORDER
                    </button>

                </aside>

            </main>

            {/* Product Customization Modal */}
            {selectedProduct && (
                <div
                    className="modal-overlay"
                    onClick={() => setSelectedProduct(null)}
                >
                    <div
                        className="customization-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <span className="modal-product-image">
                            <ProductImg product={selectedProduct} />
                        </span>

                        <h2>{selectedProduct.name}</h2>

                        <p className="modal-price">
                            ₱{currentPrice.toFixed(2)}
                        </p>

                        <hr />

                        {/* Size Selection */}
                        <h3>Size</h3>

                        <div className="size-options">

                            {["Small", "Medium", "Large"].map((size) => (
                                <button
                                    key={size}
                                    id={`btn-size-${slug(size)}`}
                                    className={
                                        selectedSize === size
                                            ? "size-button active"
                                            : "size-button"
                                    }
                                    onClick={() => setSelectedSize(size)}
                                >
                                    {size}

                                    {size === "Medium" && (
                                        <span>+ ₱5.00</span>
                                    )}

                                    {size === "Large" && (
                                        <span>+ ₱10.00</span>
                                    )}
                                </button>
                            ))}

                        </div>

                        {/* Quantity Selection */}
                        <h3>Quantity</h3>

                        <div className="quantity-controls modal-quantity">

                            <button
                                id="btn-qty-minus"
                                onClick={() =>
                                    setModalQuantity((previous) =>
                                        Math.max(1, previous - 1)
                                    )
                                }
                            >
                                -
                            </button>

                            <strong>{modalQuantity}</strong>

                            <button
                                id="btn-qty-plus"
                                onClick={() =>
                                    setModalQuantity((previous) => previous + 1)
                                }
                            >
                                +
                            </button>

                        </div>

                        {/* Total Price */}
                        <h3 className="modal-total">
                            Total: ₱
                            {(currentPrice * modalQuantity).toFixed(2)}
                        </h3>

                        <button
                            id="btn-add-to-order"
                            className="checkout-button"
                            onClick={handleAddToOrder}
                        >
                            ADD TO ORDER
                        </button>

                        <button
                            id="btn-modal-cancel"
                            className="cancel-button"
                            onClick={() => setSelectedProduct(null)}
                        >
                            CANCEL
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MainOrder;
