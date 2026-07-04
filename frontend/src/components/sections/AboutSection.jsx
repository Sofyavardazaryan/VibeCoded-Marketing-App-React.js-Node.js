import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, TrendingUp, Users, Mail, Award } from 'lucide-react'

const stats = [
  { icon: Mail,      value: '2M+',   label: 'Emails sent daily' },
  { icon: Users,     value: '14k',   label: 'Active customers' },
  { icon: TrendingUp,value: '99.2%', label: 'Deliverability rate' },
  { icon: Award,     value: '4 yrs', label: 'In business' },
]

const items = [
  {
    q: 'Our mission',
    a: 'MarketFlow exists to give every marketer — regardless of team size or budget — the same campaign power that used to require an agency. We built a platform where creating, sending, and analyzing campaigns is genuinely enjoyable, not a chore.',
  },
  {
    q: 'Our values',
    a: "We ship fast, stay honest, and never lock you in. No hidden limits, no surprise overages, no dark patterns designed to trap you on a plan you don't need. If MarketFlow isn't the right fit, we'll tell you — and point you somewhere better.",
  },
  {
    q: "How we're different",
    a: "We obsess over the details other platforms ignore: the speed of the editor, the accuracy of open tracking, the clarity of your analytics. MarketFlow is built on a modern stack with real-time data, clean APIs, and a UI your team will actually enjoy opening every morning.",
  },
  {
    q: "What's next",
    a: "AI-powered send-time optimization, deeper audience segmentation, and a visual automation builder are all in active development. Our roadmap is public and shaped by our users — the people building real campaigns every day.",
  },
]

export function AboutSection() {
  const [open, setOpen] = useState(0)

  return (
    <section className="about-section" id="about">
      <div className="section-inner">

        {/* Header */}
        <motion.div
          className="about-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-label">About</span>
          <h2>Built for marketers<br />who mean business.</h2>
        </motion.div>

        {/* Stats row */}
        <div className="about-stats">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="about-stat"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.45 }}
            >
              <div className="about-stat-icon">
                <s.icon size={16} />
              </div>
              <div className="about-stat-value">{s.value}</div>
              <div className="about-stat-label">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Body: blurb + accordion */}
        <div className="about-body">

          {/* Left */}
          <motion.div
            className="about-blurb"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <p>
              MarketFlow was born out of frustration. Every email platform we tried
              was either too complicated, too expensive, or built for a company ten
              times our size. So we built our own — and then decided to share it.
            </p>
            <p>
              Today, MarketFlow helps thousands of marketers send smarter campaigns,
              understand their audiences, and grow revenue through email — without
              needing a developer or a six-figure budget. We handle the infrastructure.
              You focus on the message.
            </p>
            <div className="about-tagline">"The email platform that gets out of your way."</div>
          </motion.div>

          {/* Right: accordion */}
          <motion.div
            className="about-accordion"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {items.map((item, i) => (
              <div
                key={item.q}
                className={`about-accordion-item ${open === i ? 'open' : ''}`}
              >
                <button
                  className="about-accordion-trigger"
                  onClick={() => setOpen(open === i ? -1 : i)}
                  aria-expanded={open === i}
                >
                  <span>{item.q}</span>
                  <span className="about-accordion-icon">
                    {open === i ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      className="about-accordion-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                    >
                      <p>{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        </div>

      </div>
    </section>
  )
}
