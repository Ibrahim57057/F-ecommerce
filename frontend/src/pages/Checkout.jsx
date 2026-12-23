import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { endpoints } from '../api/client';
import { formatPrice } from '../data/products';
import Reveal from '../components/Reveal';

const COUNTRIES = ['Sri Lanka', 'Indonesia', 'United States', 'India'];
const PROVINCES = ['Western Province', 'Central Province', 'Northern Province'];

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { isLoggedIn, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('bank');
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    company: '',
    country: 'Sri Lanka',
    address: '',
    town: '',
    province: 'Western Province',
    zip: '',
    phone: '',
    email: '',
    notes: '',
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // prefill the phone registered on the account — checkout rejects
  // any number that doesn't match it
  useEffect(() => {
    if (user?.phone) {
      setForm((f) => (f.phone ? f : { ...f, phone: user.phone }));
    }
  }, [user?.phone]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (placing) return;

    if (!isLoggedIn) {
      toast('Please sign in to place your order');
      navigate('/account');
      return;
    }

    setPlacing(true);
    try {
      const json = await endpoints.createOrder({
        items: items.map((i) => ({ product: i.product.id, qty: i.qty })),
        shipping: {
          fullName: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email || user.email,
          phone: form.phone,
          address: form.address,
          city: form.town,
          zip: form.zip,
          country: form.country,
        },
        paymentMethod:
          payment === 'bank'
            ? 'Bank Transfer'
            : payment === 'flutterwave'
              ? 'Flutterwave'
              : 'Cash on Delivery',
      });

      // online payment → send the customer to Flutterwave's hosted checkout
      if (json.data.paymentLink) {
        window.location.href = json.data.paymentLink;
        return;
      }

      clearCart();
      toast(`Order #${json.data.order._id.slice(-6).toUpperCase()} placed successfully`);
      navigate('/order-success');
    } catch (err) {
      toast(err.message || 'Could not place order — try again');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <PageHero title="Checkout" current="Checkout" />

      <section className="checkout">
        <div className="container">
          {items.length === 0 ? (
            <div className="empty-state">
              <p>Your cart is empty — nothing to check out.</p>
              <Link to="/shop" className="btn btn--ghost-gold">
                Continue shopping
              </Link>
            </div>
          ) : !isLoggedIn ? (
            <div className="empty-state">
              <p>Please sign in to complete your checkout.</p>
              <Link to="/account" className="btn btn--gold-fill">
                Sign in
              </Link>
            </div>
          ) : (
            <Reveal as="form" className="checkout__layout" onSubmit={handleSubmit}>
              {/* ------------------------- billing ------------------------- */}
              <div className="checkout__card">
                <h2 className="checkout__card-title">Billing details</h2>

                <div className="checkout__row">
                  <label className="field">
                    <span className="field__label">First Name</span>
                    <input
                      className="field__input"
                      placeholder="Jane"
                      value={form.firstName}
                      onChange={set('firstName')}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Last Name</span>
                    <input
                      className="field__input"
                      placeholder="Jane"
                      value={form.lastName}
                      onChange={set('lastName')}
                      required
                    />
                  </label>
                </div>

                <label className="field">
                  <span className="field__label">Company Name (Optional)</span>
                  <input
                    className="field__input"
                    placeholder="Company name"
                    value={form.company}
                    onChange={set('company')}
                  />
                </label>

                <div className="checkout__row">
                  <label className="field">
                    <span className="field__label">Country / Region</span>
                    <select
                      className="field__select"
                      value={form.country}
                      onChange={set('country')}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span className="field__label">Province</span>
                    <select
                      className="field__select"
                      value={form.province}
                      onChange={set('province')}
                    >
                      {PROVINCES.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="field">
                  <span className="field__label">Street address</span>
                  <input
                    className="field__input"
                    placeholder="House number, street name"
                    value={form.address}
                    onChange={set('address')}
                    required
                  />
                </label>

                <div className="checkout__row">
                  <label className="field">
                    <span className="field__label">Town / City</span>
                    <input
                      className="field__input"
                      placeholder="City"
                      value={form.town}
                      onChange={set('town')}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">ZIP code</span>
                    <input
                      className="field__input"
                      placeholder="ZIP"
                      value={form.zip}
                      onChange={set('zip')}
                    />
                  </label>
                </div>

                <label className="field">
                  <span className="field__label">Phone</span>
                  <input
                    className="field__input"
                    placeholder="Phone number"
                    value={form.phone}
                    onChange={set('phone')}
                    required
                  />
                </label>

                <label className="field">
                  <span className="field__label">Email address</span>
                  <input
                    className="field__input"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={set('email')}
                    required
                  />
                </label>

                <label className="field">
                  <span className="field__label">Additional information</span>
                  <textarea
                    className="field__textarea"
                    placeholder="Notes about your order"
                    value={form.notes}
                    onChange={set('notes')}
                  />
                </label>
              </div>

              {/* ------------------------- summary ------------------------- */}
              <div className="checkout__card checkout__summary">
                <div className="checkout__summary-head">
                  <span>Product</span>
                  <span>Subtotal</span>
                </div>

                {items.map((item) => (
                  <div className="checkout__item" key={item.key}>
                    <span>
                      {item.product.name} <b>X</b> {item.qty}
                    </span>
                    <span>{formatPrice(item.qty * item.product.price)}</span>
                  </div>
                ))}

                <div className="checkout__totals">
                  <div className="checkout__total-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="checkout__total-row">
                    <span>Shipping</span>
                    <span>{formatPrice(shipping)}</span>
                  </div>
                  <div className="checkout__total-row checkout__total-row--grand">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="checkout__payments">
                  <label className="checkout__payment">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === 'bank'}
                      onChange={() => setPayment('bank')}
                    />
                    <span>
                      <strong>Direct Bank Transfer</strong>
                      <em>
                        Make your payment directly into our bank account. Please
                        use your Order ID as the payment reference. Your order
                        will not be shipped until the funds have cleared in our
                        account.
                      </em>
                    </span>
                  </label>

                  <label className="checkout__payment">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === 'flutterwave'}
                      onChange={() => setPayment('flutterwave')}
                    />
                    <span>
                      <strong>Flutterwave</strong>
                      <em>
                        Pay securely online by card — you'll be redirected to
                        Flutterwave's checkout and brought back here.
                      </em>
                    </span>
                  </label>

                  <label className="checkout__payment">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === 'cod'}
                      onChange={() => setPayment('cod')}
                    />
                    <span>
                      <strong>Cash On Delivery</strong>
                    </span>
                  </label>
                </div>

                <p className="checkout__privacy">
                  Your personal data will be used to support your experience
                  throughout this website, to manage access to your account, and
                  for other purposes described in our privacy policy.
                </p>

                <button
                  type="submit"
                  className="btn btn--gold-fill checkout__place"
                  disabled={placing}
                >
                  {placing ? 'Placing order…' : 'Place order'}
                </button>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <Features />
    </>
  );
}
