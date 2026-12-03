import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  Code2,
  Palette,
  ShoppingBag,
  Wrench,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

function MainWebsite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });

  const services = [
    {
      icon: <Code2 />,
      number: "01",
      title: "Business Websites",
      description: "Professional websites that build trust and help your business grow.",
    },
    {
      icon: <Palette />,
      number: "02",
      title: "Landing Pages",
      description: "Focused, high-converting pages designed to turn visitors into customers.",
    },
    {
      icon: <ShoppingBag />,
      number: "03",
      title: "E-commerce Stores",
      description: "Online stores that make showcasing and selling products easier.",
    },
    {
      icon: <Wrench />,
      number: "04",
      title: "Website Maintenance",
      description: "Reliable updates, improvements and ongoing website support.",
    },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback({ type: "", message: "" });

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit your enquiry.");
      }

      setFeedback({
        type: "success",
        message: "Thank you! Your enquiry has been received. We will get in touch soon.",
      });

      setForm({
        name: "",
        email: "",
        phone: "",
        service: "",
        message: "",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main>
      <header className="navbar">
        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-mark">W</span>
          <span>ECIRA<span className="brand-dot">.</span></span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#process" onClick={closeMenu}>Our Process</a>
          <a href="#contact" className="nav-cta" onClick={closeMenu}>
            Let's Talk <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-glow"></div>
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line"></span>
            WEB & CREATIVE STUDIO
          </div>

          <h1>
            From Ideas
            <br />
            to <span>Vision.</span>
          </h1>

          <p className="hero-description">
            We create meaningful digital experiences that help businesses
            build their presence, connect with people and grow with confidence.
          </p>

          <div className="hero-actions">
            <a href="#contact" className="button-primary">
              Start a Project <ArrowUpRight size={18} />
            </a>
            <a href="#services" className="button-secondary">
              Explore Services <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-bottom">
            <span>THINK.</span>
            <span>CREATE.</span>
            <span>GROW.</span>
          </div>
        </div>

        <div className="hero-side-note">
          <span>01 / 04</span>
          <span className="side-line"></span>
          <span>DIGITAL EXPERIENCES</span>
        </div>
        <div className="hero-scroll">SCROLL TO EXPLORE</div>
      </section>

      <section className="intro-strip">
        <p>GOOD IDEAS DESERVE <span>GREAT EXECUTION.</span></p>
        <Sparkles size={20} />
        <p>BUILT WITH PURPOSE. DESIGNED FOR GROWTH.</p>
      </section>

      <section className="about-section section-padding" id="about">
        <div className="section-label">
          <span>01</span> / ABOUT WECIRA
        </div>

        <div className="about-grid">
          <h2>
            Your vision.
            <br />
            Our <span>digital craft.</span>
          </h2>

          <div className="about-copy">
            <p>
              WECIRA is a web and creative studio focused on helping businesses
              turn ideas into impactful digital experiences.
            </p>
            <p>
              From your first online presence to a complete e-commerce
              experience, we combine thoughtful design and practical
              technology to create websites that work for your business.
            </p>
            <a href="#contact" className="text-link">
              Let's build something meaningful <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="services-section section-padding" id="services">
        <div className="section-label">
          <span>02</span> / WHAT WE DO
        </div>

        <div className="section-heading">
          <div>
            <h2>Digital solutions.<br /><span>Real impact.</span></h2>
          </div>
          <p>
            Everything your business needs to create a strong and effective
            online presence.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-top">
                <span>{service.number}</span>
                <div className="service-icon">{service.icon}</div>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#contact" aria-label={`Enquire about ${service.title}`}>
                <ArrowUpRight />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="process-section section-padding" id="process">
        <div className="section-label">
          <span>03</span> / HOW WE WORK
        </div>

        <div className="section-heading">
          <h2>Simple process.<br /><span>Thoughtful results.</span></h2>
          <p>Clear communication and a focused approach at every step.</p>
        </div>

        <div className="process-grid">
          <article>
            <span>01</span>
            <h3>Discover</h3>
            <p>We understand your business, audience and goals.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Design</h3>
            <p>We plan the experience and create a design direction.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Develop</h3>
            <p>We build and test your website across devices.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Deliver</h3>
            <p>We launch your website and help you move forward.</p>
          </article>
        </div>
      </section>

      <section className="contact-section section-padding" id="contact">
        <div className="section-label">
          <span>04</span> / GET IN TOUCH
        </div>

        <div className="contact-grid">
          <div className="contact-copy">
            <h2>
              Have an idea?
              <br />
              Let's make it <span>real.</span>
            </h2>
            <p>
              Tell us a little about your project. Let's explore how we can
              bring your vision to life.
            </p>
            <div className="contact-note">
              <CheckCircle2 size={19} />
              Your enquiry goes directly to our project database.
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label>
                Your name *
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  maxLength={100}
                  required
                />
              </label>
              <label>
                Email address *
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  maxLength={255}
                  required
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Phone number
                <input
                  type="tel"
                  placeholder="Your contact number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  maxLength={20}
                />
              </label>
              <label>
                Service required *
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  required
                >
                  <option value="">Select a service</option>
                  <option value="Business Website">Business Website</option>
                  <option value="Landing Page">Landing Page</option>
                  <option value="E-commerce Store">E-commerce Store</option>
                  <option value="Portfolio Website">Portfolio Website</option>
                  <option value="Website Maintenance">Website Maintenance</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>

            <label>
              Tell us about your project *
              <textarea
                placeholder="What would you like to create?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                maxLength={5000}
                rows={5}
                required
              />
            </label>

            {feedback.message && (
              <div className={`form-feedback ${feedback.type}`} role="status">
                {feedback.message}
              </div>
            )}

            <button
              className="button-primary submit-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Enquiry"}
              {!loading && <ArrowUpRight size={18} />}
            </button>
          </form>
        </div>
      </section>

      <footer className="footer">
        <a href="#home" className="brand footer-brand">
          <span className="brand-mark">W</span>
          <span>ECIRA<span className="brand-dot">.</span></span>
        </a>
        <p>From Ideas to Vision.</p>
        <span className="footer-copy">
          © {new Date().getFullYear()} WECIRA. All rights reserved.
        </span>
        <a href="#home" className="back-top">BACK TO TOP</a>
      </footer>
    </main>
  );
}

function App() {
  const currentPath = window.location.pathname;

  if (currentPath === "/admin") {
    return <AdminLogin />;
  }

  if (currentPath === "/admin/dashboard") {
    return <AdminDashboard />;
  }

  return <MainWebsite />;
}

export default App;


