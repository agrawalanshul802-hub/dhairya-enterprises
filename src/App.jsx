import AnnouncementBar from './components/AnnouncementBar.jsx';
import BulkSection from './components/BulkSection.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CategoryGrid from './components/CategoryGrid.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import HeroSlider from './components/HeroSlider.jsx';
import OwnerPanelModal from './components/OwnerPanelModal.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import QuickViewModal from './components/QuickViewModal.jsx';
import Toast from './components/Toast.jsx';
import ValueStrip from './components/ValueStrip.jsx';
import WhatsAppFab from './components/WhatsAppFab.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import ClickSpark from './components/reactbits/ClickSpark.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <ClickSpark
        sparkColor="#a88346"
        sparkSize={5}
        sparkRadius={12}
        sparkCount={5}
        duration={280}
      >
        <AnnouncementBar />
        <Header />
        <main>
          <HeroSlider />
          <ValueStrip />
          <CategoryGrid />
          <ProductGrid />
          <BulkSection />
        </main>
        <Footer />
        <WhatsAppFab />
        <Toast />
        <QuickViewModal />
        <WishlistDrawer />
        <CartDrawer />
        <OwnerPanelModal />
      </ClickSpark>
    </div>
  );
}
