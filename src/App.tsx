import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { BishopSection } from './components/BishopSection';
import { BranchesSection } from './components/BranchesSection';
import { ContactSection } from './components/ContactSection';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MembershipAndBranchesSection } from './components/MembershipAndBranchesSection';
import { MinistriesSection } from './components/MinistriesSection';
import { OfferingSection } from './components/OfferingSection';
import { PrayerRequestSection } from './components/PrayerRequestSection';
import { PromiseWordSection } from './components/PromiseWordSection';
import { PublicationsSection } from './components/PublicationsSection';
import { SeoHead } from './components/SeoHead';
import { SermonsSection } from './components/SermonsSection';
import { ServicesSection } from './components/ServicesSection';
import { SocialMediaSection } from './components/SocialMediaSection';
import { SongsSection } from './components/SongsSection';
import { SubPageBar } from './components/SubPageBar';
import { TestimoniesSection } from './components/TestimoniesSection';
import { VideoModal, type ActiveVideo } from './components/VideoModal';
import { VisitModal } from './components/VisitModal';
import { ChurchContentProvider } from './context/ChurchContentContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { ThemeProvider } from './context/ThemeContext';
import { prefersReducedMotion, refreshScrollTriggers } from './lib/gsapConfig';

const AdminPage = lazy(() =>
  import('./components/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

function ChurchAppContent() {
  const { t } = useLanguage();
  const { currentPage } = useNavigation();
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const backToTopSentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        refreshScrollTriggers();
      });
    }
  }, []);

  useEffect(() => {
    const sentinel = backToTopSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBackToTop(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const renderPageContent = () => {
    switch (currentPage) {
      case 'home':
        return (
          <>
            <Hero onOpenVisitModal={() => setVisitModalOpen(true)} />
            <TestimoniesSection />
            <PromiseWordSection />
            <BishopSection />
            <EventsSection />
            <SermonsSection homePreview onSelectVideo={setActiveVideo} />
            <SongsSection homePreview onSelectVideo={setActiveVideo} />
          </>
        );
      case 'about':
        return <AboutSection />;
      case 'branches':
        return <BranchesSection />;
      case 'services':
        return <ServicesSection />;
      case 'sermons':
        return <SermonsSection onSelectVideo={setActiveVideo} />;
      case 'songs':
        return <SongsSection onSelectVideo={setActiveVideo} />;
      case 'ministries':
        return <MinistriesSection />;
      case 'publications':
        return <PublicationsSection />;
      case 'membership':
        return <MembershipAndBranchesSection />;
      case 'testimonies':
        return <TestimoniesSection isMainPage />;
      case 'prayer-request':
        return <PrayerRequestSection />;
      case 'offering':
        return <OfferingSection />;
      case 'contact':
        return (
          <>
            <ContactSection />
            <SocialMediaSection />
          </>
        );
      case 'admin':
        return (
          <Suspense
            fallback={
              <div className="mx-auto max-w-5xl px-4 py-16">
                <div className="h-64 animate-pulse rounded-3xl bg-slate-100 dark:bg-[#10285A]" />
              </div>
            }
          >
            <AdminPage />
          </Suspense>
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <SeoHead />
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FFFFFF] text-[#0B1E47] transition-colors duration-200 dark:bg-[#10091A] dark:text-white">
        <div
          ref={backToTopSentinelRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[560px] w-px"
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#F4B41A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B1E47] focus:shadow-lg"
        >
          {t('Skip to main content', 'முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்')}
        </a>

        <Header />
        <SubPageBar />

        <main id="main-content" className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderPageContent()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />

        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              type="button"
              onClick={scrollToTop}
              aria-label={t('Back to top', 'மேலே செல்லவும்')}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed right-5 bottom-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-[#8B1E3F] shadow-lg transition-colors hover:border-[#D4AF65] hover:bg-[#8B1E3F] hover:text-white dark:border-[#D4AF65]/40 dark:bg-[#1B102C] dark:text-[#D4AF65] dark:hover:border-[#D4AF65] dark:hover:bg-[#D4AF65] dark:hover:text-[#10091A]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>

        <VisitModal open={visitModalOpen} onClose={() => setVisitModalOpen(false)} />
        <VideoModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
          onSelectVideo={setActiveVideo}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ChurchContentProvider>
          <NavigationProvider>
            <ChurchAppContent />
          </NavigationProvider>
        </ChurchContentProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
