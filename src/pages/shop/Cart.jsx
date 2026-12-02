import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

import {
  fetchCart,
  removeFromCart,
  setCartItemQuantity,
} from "../../redux/cartSlice";
import { formatCurrency } from "../../utils/formatters";
import { publicAssetUrl } from "../../utils/publicAssetUrl";

function CartFooter() {
  return (
    <footer className="cart-footer-bar">
      <p className="cart-footer-brand">Gymkhana</p>
      <p className="cart-footer-copy">
        Copyright &copy; {new Date().getFullYear()}. All rights reserved
      </p>
    </footer>
  );
}

export default function Cart() {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.cart.items);
  const loading = useSelector((s) => s.cart.loading);
  const loaded = useSelector((s) => s.cart.loaded);
  const error = useSelector((s) => s.cart.error);
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  useEffect(() => {
    if (isAuthenticated && !loading && !loaded) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated, loaded, loading]);

  let content;

  if (loading || !loaded) {
    content = (
      <div className="cart-container">
        <div className="cart-empty-cart" role="status">
          <span className="cart-eyebrow">YOUR SELECTIONS</span>
          <h1 className="cart-empty-title">Loading your shopping bag…</h1>
        </div>
      </div>
    );
  } else if (error && items.length === 0) {
    content = (
      <div className="cart-container">
        <div className="cart-empty-cart">
          <span className="cart-eyebrow">YOUR SELECTIONS</span>
          <h1 className="cart-empty-title">Your shopping bag couldn’t be loaded.</h1>
          <p className="cart-empty-desc" role="alert">{error}</p>
          <button
            type="button"
            className="cart-btn-checkout cart-empty-cta"
            onClick={() => dispatch(fetchCart())}
          >
            <span>Try Again</span>
            <ArrowRight size={15} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    );
  } else if (items.length === 0) {
    content = (
      <div className="cart-container">
        <div className="cart-empty-cart">
          <span className="cart-eyebrow">YOUR SELECTIONS</span>
          <h1 className="cart-empty-title">Your cart is empty.</h1>
          <p className="cart-empty-desc">
            There are currently no items in your bag. Explore our collection of premium sports nutrition, recovery formulas, and gym essentials.
          </p>
          <Link to="/shop" className="cart-btn-checkout cart-empty-cta">
            <span>Explore the Collection</span>
            <ArrowRight size={15} strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    );
  } else {
    content = (
      <div className="cart-container">
        <div className="cart-layout">
          {/* Left Column: Cart */}
          <section className="cart-items-section" aria-label="Selected products">
            <h1 className="cart-column-title">Cart</h1>

            <div className="cart-items-list">
              {items.map((item) => {
                const stock = Math.max(0, Number(item.stock ?? 0));
                const maxQty = Math.max(
                  Number(item.quantity) || 1,
                  stock > 0 ? Math.min(stock, 20) : 10,
                );

                return (
                  <article className="cart-row" key={item.id}>
                    <Link
                      to={`/products/${item.productId || item.id}`}
                      className="cart-item-image-wrap"
                      tabIndex={-1}
                    >
                      <img
                        src={publicAssetUrl(item.image)}
                        alt={item.name}
                        className="cart-item-image"
                        loading="lazy"
                      />
                    </Link>

                    <div className="cart-item-details">
                      <h2 className="cart-item-name">
                        <Link to={`/products/${item.productId || item.id}`}>
                          {item.name}
                        </Link>
                      </h2>
                      <p className="cart-item-unit-price">
                        {formatCurrency(item.price)}
                      </p>

                      <div className="cart-item-meta">
                        {(item.size || item.category) && (
                          <div className="cart-meta-row">
                            <span className="cart-meta-label">
                              {item.size ? "Size:" : "Category:"}
                            </span>
                            <span className="cart-meta-value">
                              {item.size || item.category}
                            </span>
                          </div>
                        )}

                        <div className="cart-meta-row">
                          <label
                            className="cart-meta-label"
                            htmlFor={`cart-qty-${item.id}`}
                          >
                            Quantity:
                          </label>
                          <div className="cart-qty-select-wrap">
                            <select
                              id={`cart-qty-${item.id}`}
                              className="cart-qty-select"
                              value={item.quantity}
                              onChange={(e) =>
                                dispatch(
                                  setCartItemQuantity({
                                    id: item.id,
                                    quantity: Number(e.target.value),
                                  }),
                                )
                              }
                              aria-label={`Quantity for ${item.name}`}
                            >
                              {Array.from({ length: maxQty }, (_, idx) => idx + 1).map(
                                (num) => (
                                  <option key={num} value={num}>
                                    {num}
                                  </option>
                                ),
                              )}
                            </select>
                            <ChevronDown
                              size={12}
                              strokeWidth={1.6}
                              className="cart-qty-chevron"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </div>

                      {stock > 0 && stock <= 3 && (
                        <span className="cart-low-stock">
                          Only {stock} left in stock
                        </span>
                      )}

                      <button
                        type="button"
                        className="cart-remove-link"
                        onClick={() => dispatch(removeFromCart(item.id))}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="cart-footer-nav">
              <Link to="/shop" className="cart-back-link">
                <ArrowLeft size={13} strokeWidth={1.7} />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </section>

          {/* Right Column: Payment */}
          <aside className="cart-summary-section" aria-label="Payment summary">
            <h2 className="cart-column-title">Payment</h2>

            <div className="cart-summary-card">
              <dl className="cart-ledger">
                <div className="cart-ledger-row">
                  <dt>Subtotal:</dt>
                  <dd>{formatCurrency(subtotal)}</dd>
                </div>
                <div className="cart-ledger-row">
                  <dt>Shipping:</dt>
                  <dd>Free</dd>
                </div>

                <div className="cart-ledger-divider" />

                <div className="cart-ledger-row cart-ledger-total">
                  <dt>Total:</dt>
                  <dd className="cart-total-amount">{formatCurrency(subtotal)}</dd>
                </div>
              </dl>

              <Link to="/checkout" className="cart-btn-checkout">
                <span>Checkout</span>
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <main className="cart-page">
      {content}
      <CartFooter />
    </main>
  );
}
