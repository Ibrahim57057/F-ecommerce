import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import { endpoints } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  IconFacebook,
  IconTwitter,
  IconInstagram,
  IconLinkedIn,
  IconYouTube,
} from './ui/icons';

const LINK_COLS = [
  {
    title: 'Links',
    links: ['Home', 'Shop', 'About', 'Contact'],
    to: { Home: '/', Shop: '/shop', About: '/about', Contact: '/contact' },
  },
  {
    title: 'Help',
    links: ['Payment Options', 'Returns', 'Privacy Policies'],
    to: {},
  },
];

export default function Footer() {
  const { toast } = useToast();

  const subscribe = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    try {
      const json = await endpoints.newsletter(email);
      toast(json.message);
      e.target.reset();
    } catch (err) {
      toast(err.message || 'Subscription failed — try again');
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <Reveal className="site-footer__brand" delay={0}>
            <p className="site-footer__name">Furniro.</p>
            <p className="site-footer__address">
              400 University Drive Suite 200
              <br />
              Coral Gables, FL 33134 USA
            </p>
          </Reveal>

          {LINK_COLS.map((col, i) => (
            <Reveal
              className="site-footer__col"
              key={col.title}
              delay={0.08 * (i + 1)}
            >
              <p className="site-footer__col-title">{col.title}</p>
              {col.links.map((link) => (
                <Link
                  key={link}
                  to={col.to[link] || '#'}
                  className="site-footer__link"
                >
                  {link}
                </Link>
              ))}
            </Reveal>
          ))}

          <Reveal
            className="site-footer__col site-footer__col--news"
            delay={0.24}
          >
            <p className="site-footer__col-title">Newsletter</p>
            <form
              className="site-footer__news"
              onSubmit={subscribe}
            >
              <input
                name="email"
                type="email"
                placeholder="Enter Your Email Address"
                required
              />
              <button type="submit">SUBSCRIBE</button>
            </form>
          </Reveal>
        </div>

        <Reveal className="site-footer__socials" delay={0.32}>
          <a href="#" aria-label="Facebook"><IconFacebook size={22} /></a>
          <a href="#" aria-label="Twitter"><IconTwitter size={22} /></a>
          <a href="#" aria-label="Instagram"><IconInstagram size={22} /></a>
          <a href="#" aria-label="LinkedIn"><IconLinkedIn size={22} /></a>
          <a href="#" aria-label="YouTube"><IconYouTube size={22} /></a>
        </Reveal>

        <Reveal className="site-footer__bottom" delay={0.4}>
          <p>2023 furniro. All rights reserved</p>
        </Reveal>
      </div>
    </footer>
  );
}
