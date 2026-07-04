import { Header } from '../components/layout/Header.jsx'
import { Footer } from '../components/layout/Footer.jsx'
import { HeroSection } from '../components/sections/HeroSection.jsx'
import { FeaturesSection } from '../components/sections/FeaturesSection.jsx'
import { DashboardPreview } from '../components/sections/DashboardPreview.jsx'
import { PricingSection } from '../components/sections/PricingSection.jsx'
import { AboutSection } from '../components/sections/AboutSection.jsx'
import { CTASection } from '../components/sections/CTASection.jsx'

export default function Index() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <DashboardPreview />
        <PricingSection />
        <AboutSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
