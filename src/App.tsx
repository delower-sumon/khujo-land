import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Places } from "./components/Places";
import { usePageMotion } from "./hooks";

export function App() {
  usePageMotion();

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Places />
      </main>
      <Footer />
    </>
  );
}

export default App;
