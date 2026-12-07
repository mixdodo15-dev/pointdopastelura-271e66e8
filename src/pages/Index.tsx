import { useState, useEffect, useRef, useMemo } from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import BottomNav from '@/components/BottomNav';
import CategoryTabs from '@/components/CategoryTabs';
import MenuSection from '@/components/MenuSection';
import MenuSearch from '@/components/MenuSearch';
import AiRecommender from '@/components/AiRecommender';
import Footer from '@/components/Footer';
import { CartProvider } from '@/contexts/CartContext';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/hooks/useProducts';
import { filterProducts, matchingCategories } from '@/lib/menuSearch';
import AnimatedCard from '@/components/AnimatedCard';
import SectionTitle from '@/components/SectionTitle';
import TopDaSemana from '@/components/TopDaSemana';
import AuthBanner from '@/components/AuthBanner';
import { Button } from '@/components/ui/button';
import { SearchX } from 'lucide-react';

const Index = () => {
  const { categories, loading } = useCategories();
  const { products } = useProducts();
  const [activeCategory, setActiveCategory] = useState('');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const isScrollingTo = useRef(false);
  const categoryScrollFrame = useRef<number | null>(null);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [compactMenu, setCompactMenu] = useState(false);

  // Busca do cardápio
  const [searchInput, setSearchInput] = useState('');
  const [activeTerm, setActiveTerm] = useState('');

  const searching = activeTerm.trim().length > 0;
  // Só entram na busca os produtos de categorias que realmente aparecem no cardápio.
  const searchable = useMemo(() => {
    const visible = new Set(categories.map(c => c.slug));
    return products.filter(p => visible.has(p.category));
  }, [products, categories]);
  const matched = useMemo(() => matchingCategories(searchable, activeTerm), [searchable, activeTerm]);
  const matchCount = useMemo(() => filterProducts(searchable, activeTerm).length, [searchable, activeTerm]);
  const visibleCategories = searching ? categories.filter(c => matched.has(c.slug)) : categories;

  // Auto-open cart after registration
  useEffect(() => {
    const shouldOpen = localStorage.getItem('open_cart_after_signup');
    if (shouldOpen === 'true') {
      localStorage.removeItem('open_cart_after_signup');
      // Small delay to ensure page and auth are ready
      const timer = setTimeout(() => {
        setCartSheetOpen(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].slug);
    }
  }, [categories, activeCategory]);

  const handleCategoryChange = (slug: string) => {
    if (categoryScrollFrame.current !== null) {
      cancelAnimationFrame(categoryScrollFrame.current);
    }
    const el = sectionRefs.current[slug];
    if (!el) {
      isScrollingTo.current = false;
      return;
    }
    isScrollingTo.current = true;
    setActiveCategory(slug);
    const targetTop = () => {
      const bar = document.querySelector<HTMLElement>('[data-menu-navigation]');
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(maxScroll, Math.max(0, el.getBoundingClientRect().top + window.scrollY - (bar?.offsetHeight ?? 60) - 12));
    };
    window.scrollTo({
      top: targetTop(),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });

    // Wait for smooth scrolling, the compact bar and section animations to settle.
    const startedAt = performance.now();
    let previousY = window.scrollY;
    let stableFrames = 0;
    const alignSection = () => {
      const currentY = window.scrollY;
      stableFrames = Math.abs(currentY - previousY) < 1 ? stableFrames + 1 : 0;
      previousY = currentY;
      const elapsed = performance.now() - startedAt;
      if ((stableFrames >= 8 && elapsed > 500) || elapsed > 2500) {
        const top = targetTop();
        if (Math.abs(top - currentY) > 1) {
          window.scrollTo({ top, behavior: 'instant' });
          stableFrames = 0;
        } else {
          isScrollingTo.current = false;
          categoryScrollFrame.current = null;
          return;
        }
        if (elapsed > 2500) {
          isScrollingTo.current = false;
          categoryScrollFrame.current = null;
          return;
        }
      }
      categoryScrollFrame.current = requestAnimationFrame(alignSection);
    };
    categoryScrollFrame.current = requestAnimationFrame(alignSection);
  };

  useEffect(() => () => {
    if (categoryScrollFrame.current !== null) cancelAnimationFrame(categoryScrollFrame.current);
  }, []);

  const handleSearch = () => {
    const term = searchInput.trim();
    setActiveTerm(term);
    if (term) {
      const el = document.getElementById('cardapio');
      if (el) {
        const bar = document.querySelector('.sticky.top-0') as HTMLElement | null;
        const offset = (bar?.offsetHeight ?? 60) + 12;
        const top = el.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  };

  const pickRecommendation = (name: string) => {
    setSearchInput(name);
    setActiveTerm(name);
    setTimeout(() => {
      const el = document.getElementById('cardapio');
      if (el) {
        const bar = document.querySelector('.sticky.top-0') as HTMLElement | null;
        const top = el.getBoundingClientRect().top + window.scrollY - ((bar?.offsetHeight ?? 60) + 12);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }, 150);
  };

  const clearSearch = () => {
    setSearchInput('');
    setActiveTerm('');
  };

  useEffect(() => {
    const handleScroll = () => {
      setCompactMenu(window.scrollY > 100);
      if (isScrollingTo.current) return;
      const bar = document.querySelector<HTMLElement>('[data-menu-navigation]');
      const sectionThreshold = (bar?.offsetHeight ?? 60) + 24;
      let current = visibleCategories[0]?.slug || '';
      for (const cat of visibleCategories) {
        const el = sectionRefs.current[cat.slug];
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= sectionThreshold) {
            current = cat.slug;
          }
        }
      }
      setActiveCategory(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleCategories]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <CartProvider>
      <div className="min-h-screen bg-background pb-24">
        <HeroSection />
        <AuthBanner />
        <Header cartOpen={cartSheetOpen} setCartOpen={setCartSheetOpen} />

        <div className="px-4">
          <AiRecommender products={searchable} onPick={pickRecommendation} />
        </div>

        <TopDaSemana />

        <CategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          categories={visibleCategories}
          compact={compactMenu}
        >
          <MenuSearch
            value={searchInput}
            onChange={setSearchInput}
            onSearch={handleSearch}
            onClear={clearSearch}
            activeTerm={activeTerm}
            resultCount={searching ? matchCount : null}
            compact={compactMenu}
          />
        </CategoryTabs>

        <main id="cardapio" className="max-w-3xl mx-auto scroll-mt-20 px-4 py-6 space-y-10">
          {searching && matchCount === 0 ? (
            <div className="rounded-[14px] border-2 border-dashed border-border bg-card p-8 text-center">
              <SearchX className="mx-auto h-10 w-10 text-primary" />
              <h3 className="mt-3 text-base font-extrabold text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Nenhum produto encontrado
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Não achamos nada para "<span className="font-bold text-primary">{activeTerm}</span>". Tente outro nome.
              </p>
              <Button className="mt-4 rounded-full bg-primary font-extrabold text-primary-foreground" onClick={clearSearch}>
                Ver cardápio completo
              </Button>
            </div>
          ) : (
            visibleCategories.map((cat, idx) => (
              <AnimatedCard
                key={cat.slug}
                index={idx}
                className="scroll-mt-20"
              >
                <div
                  ref={el => { sectionRefs.current[cat.slug] = el; }}
                  id={`section-${cat.slug}`}
                >
                  <SectionTitle icon={cat.icon} label={cat.label} />
                  <MenuSection category={cat.slug} searchTerm={activeTerm} />
                </div>
              </AnimatedCard>
            ))
          )}
        </main>

        <Footer />
        <BottomNav onCartOpen={() => setCartSheetOpen(true)} />
      </div>
    </CartProvider>
  );
};

export default Index;
