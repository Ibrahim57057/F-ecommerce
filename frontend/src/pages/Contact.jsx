import { useState } from 'react';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import { useToast } from '../context/ToastContext';
import { endpoints } from '../api/client';
import Reveal from '../components/Reveal';
import { IconUser, IconHome } from '../components/ui/icons';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries(new FormData(e.target).entries());
    setSending(true);
    try {
      const json = await endpoints.contact(data);
      setSent(true);
      toast(json.message || 'Message sent');
      e.target.reset();
    } catch (err) {
      toast(err.message || 'Could not send message — try again');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHero title="Contact" current="Contact" />

      <section className="contact">
        <div className="container">
          <Reveal className="contact__intro">
            <h2 className="contact__title">Get In Touch With Us</h2>
            <p className="contact__desc">
              For More Information About Our Product &amp; Services. Please Feel
              Free To Drop Us An Email. Our Staff Always Be There To Help You
              Out. Do Not Hesitate!
            </p>
          </Reveal>

          <Reveal className="contact__layout" delay={0.12}>
            {/* ------------------------- info card ------------------------- */}
            <div className="contact__card contact__info">
              <div className="contact__info-item">
                <IconHome size={26} className="contact__info-icon" />
                <div>
                  <h3>Address</h3>
                  <p>236 5th SE Avenue, New York NY10000, United States</p>
                </div>
              </div>
              <div className="contact__info-item">
                <IconUser size={26} className="contact__info-icon" />
                <div>
                  <h3>Phone</h3>
                  <p>Mobile: +(84) 546-6789</p>
                  <p>Hotline: +(84) 456-6789</p>
                </div>
              </div>
              <div className="contact__info-item">
                <ClockIcon />
                <div>
                  <h3>Working Time</h3>
                  <p>Monday-Friday: 9:00 - 22:00</p>
                  <p>Saturday-Sunday: 9:00 - 21:00</p>
                </div>
              </div>
            </div>

            {/* -------------------------- form -------------------------- */}
            <div className="contact__card">
              {sent ? (
                <div className="contact__success">
                  <h3>Thank you!</h3>
                  <p>Your message has been sent. We'll get back to you soon.</p>
                  <button className="btn btn--ghost-gold" onClick={() => setSent(false)}>
                    Send another
                  </button>
                </div>
              ) : (
                <form
                  className="contact__form"
                  onSubmit={handleSubmit}
                >
                  <label className="field">
                    <span className="field__label">Your name</span>
                    <input name="name" className="field__input" placeholder="Jane Doe" required autoComplete="name" />
                  </label>
                  <label className="field">
                    <span className="field__label">Email address</span>
                    <input
                      name="email"
                      className="field__input"
                      type="email"
                      placeholder="you@example.com"
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Subject</span>
                    <input
                      name="subject"
                      className="field__input"
                      placeholder="How can we help?"
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Message</span>
                    <textarea
                      name="message"
                      className="field__textarea"
                      style={{ minHeight: 120 }}
                      placeholder="Tell us what you need — product questions, order help, or custom requests"
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    className="btn btn--gold-fill contact__submit"
                    disabled={sending}
                  >
                    {sending ? 'Sending…' : 'Submit'}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <Features />
    </>
  );
}

function ClockIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="contact__info-icon">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.6V7h-2v6.2l4.7 2.8 1-1.7-3.7-2.3Z" />
    </svg>
  );
}
