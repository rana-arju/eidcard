import { Header } from '@/components/landing/header'
import { Hero } from '@/components/landing/hero'
import { HowItWorks } from '@/components/landing/how-it-works'
import { TemplateShowcase } from '@/components/landing/template-showcase'
import { Footer } from '@/components/landing/footer'

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <div className="pt-16">
        <Hero />
        <HowItWorks />
        <TemplateShowcase />
        <Footer />
      </div>
    </main>
  )
}
